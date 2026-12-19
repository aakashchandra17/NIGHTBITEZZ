import express from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { z } from 'zod';
import { authenticateCustomer } from '../middleware/auth.js';
import { orderLimiter } from '../middleware/rateLimiter.js';
import { Hostel } from '../models/Hostel.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { evaluateStoreStatus } from '../utils/storeHours.js';
import { getOrCreateStoreSettings } from './publicRoutes.js';
import {
  recordOrderDeductionTransactions,
  reserveAndDeductOrderStock,
} from '../utils/inventory.js';
import { broadcastCatalogUpdate } from '../utils/liveEvents.js';

const router = express.Router();

const createOrderSchema = z.object({
  hostelId: z.string().refine(mongoose.isValidObjectId, 'Please select a valid hostel'),
  roomNumber: z.string().trim().min(1, 'Room number is required').max(20),
  instructions: z.string().trim().max(300).optional().default(''),
  confirmCod: z.literal(true, {
    errorMap: () => ({ message: 'You must confirm Cash on Delivery before placing the order.' }),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().refine(mongoose.isValidObjectId, 'Invalid product ID'),
        quantity: z.number().int().min(1).max(50),
        extraCheese: z.boolean().optional().default(false),
      })
    )
    .optional(),
});

function generateOrderCode() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NB-${y}${m}${day}-${rand}`;
}

router.use(authenticateCustomer);

router.post('/', orderLimiter, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.parse(req.body);

    // 1. Server-side operating hours / manual closure enforcement
    const settings = await getOrCreateStoreSettings();
    const storeStatus = evaluateStoreStatus(settings, new Date());
    if (!storeStatus.isOpen) {
      return res.status(403).json({
        message: `${storeStatus.closedMessage} (${storeStatus.nextOpeningLabel})`,
        storeStatus,
      });
    }

    // 2. Validate active configured hostel
    const hostel = await Hostel.findOne({ _id: parsed.hostelId, isActive: true }).lean();
    if (!hostel) {
      return res.status(400).json({
        message: 'Selected hostel is unavailable or not configured for delivery.',
      });
    }

    // 3. Determine requested items (from DB cart or validated payload, aggregating duplicate productIds)
    const rawItems =
      parsed.items && parsed.items.length > 0
        ? parsed.items
        : req.customer.cart.map((c) => ({
            productId: String(c.product),
            quantity: c.quantity,
            extraCheese: Boolean(c.extraCheese),
          }));

    if (!rawItems.length) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const qtyByProduct = new Map();
    const extraCheeseByProduct = new Map();
    for (const item of rawItems) {
      const pid = String(item.productId);
      qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + item.quantity);
      if (item.extraCheese) {
        extraCheeseByProduct.set(pid, true);
      }
    }

    const aggregatedItems = Array.from(qtyByProduct.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));

    // 4. Atomically reserve & deduct inventory (prevents overselling)
    const deductedEntries = await reserveAndDeductOrderStock(aggregatedItems);

    try {
      // 5. Build historical order items using authoritative DB prices (NEVER trust frontend prices)
      const orderItems = deductedEntries.map((entry) => {
        const pid = String(entry.product._id);
        const extraCheese = Boolean(
          extraCheeseByProduct.get(pid) && entry.product.extraCheeseAvailable
        );
        const extraCheeseFee = extraCheese ? entry.product.extraCheesePrice ?? 10 : 0;
        const unitPrice = entry.product.price + extraCheeseFee;
        const lineTotal = unitPrice * entry.quantity;
        return {
          product: entry.product._id,
          name: entry.product.name,
          imageUrl: entry.product.imageUrl || '',
          unitPrice,
          extraCheese,
          extraCheeseFee,
          quantity: entry.quantity,
          lineTotal,
        };
      });

      const HOSTEL_DROP_FEE = 5;
      const subtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
      const deliveryFee = HOSTEL_DROP_FEE;
      const totalAmount = subtotal + deliveryFee;

      const order = await Order.create({
        orderCode: generateOrderCode(),
        customer: req.customer._id,
        items: orderItems,
        subtotal,
        deliveryFee,
        totalAmount,
        paymentMethod: 'COD',
        deliveryInfo: {
          hostel: hostel._id,
          hostelName: hostel.name,
          blockName: hostel.block || '',
          roomNumber: parsed.roomNumber,
          instructions: parsed.instructions || '',
        },
        status: 'PENDING',
        stockDeducted: true,
        stockRestored: false,
        statusHistory: [
          {
            status: 'PENDING',
            note: 'Order placed via Cash on Delivery',
            changedAt: new Date(),
          },
        ],
      });

      await recordOrderDeductionTransactions(order, deductedEntries);

      // Save customer's default hostel/room & clear DB cart
      req.customer.cart = [];
      req.customer.defaultHostel = hostel._id;
      req.customer.defaultRoom = parsed.roomNumber;
      await req.customer.save();

      broadcastCatalogUpdate('orders');

      return res.status(201).json({
        message: 'MISSION ACCOMPLISHED! YOUR CRAVINGS ARE LOCKED IN.',
        order,
      });
    } catch (orderErr) {
      // Roll back deducted inventory if order creation fails
      await Promise.all(
        deductedEntries.map((entry) =>
          Product.updateOne(
            { _id: entry.product._id },
            { $inc: { stock: entry.quantity } }
          )
        )
      );
      throw orderErr;
    }
  } catch (err) {
    return next(err);
  }
});

router.get('/my', async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.customer._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/my/:id', async (req, res, next) => {
  try {
    const param = String(req.params.id).trim();
    const query = mongoose.isValidObjectId(param)
      ? { _id: param }
      : { orderCode: param.toUpperCase() };

    const order = await Order.findOne(query).lean();
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Strict ownership check
    if (String(order.customer) !== String(req.customer._id)) {
      return res.status(403).json({ message: 'You do not have permission to view this order.' });
    }

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

export default router;
