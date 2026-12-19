import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { authenticateCustomer } from '../middleware/auth.js';
import { Product } from '../models/Product.js';

const router = express.Router();

const addItemSchema = z.object({
  productId: z.string().refine(mongoose.isValidObjectId, 'Invalid product ID'),
  quantity: z.number().int().min(1).max(50).default(1),
  extraCheese: z.boolean().optional().default(false),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(0).max(50).optional(),
  extraCheese: z.boolean().optional(),
});

const syncCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().refine(mongoose.isValidObjectId, 'Invalid product ID'),
        quantity: z.number().int().min(1).max(50),
        extraCheese: z.boolean().optional().default(false),
      })
    )
    .max(50),
});

async function buildSerializedCart(customer) {
  await customer.populate({
    path: 'cart.product',
    populate: { path: 'category', select: 'name slug isActive' },
  });

  const validItems = [];
  let changed = false;

  for (const entry of customer.cart) {
    const prod = entry.product;
    if (!prod || !prod.isActive || !prod.category?.isActive) {
      changed = true;
      continue;
    }
    const clampedQty = prod.isAvailable && prod.stock > 0 ? Math.min(entry.quantity, prod.stock) : entry.quantity;
    if (clampedQty !== entry.quantity) changed = true;

    const extraCheese = Boolean(entry.extraCheese && prod.extraCheeseAvailable);
    if (extraCheese !== Boolean(entry.extraCheese)) changed = true;
    const extraCheeseFee = extraCheese ? prod.extraCheesePrice ?? 10 : 0;
    const unitPrice = prod.price + extraCheeseFee;

    validItems.push({
      product: {
        _id: prod._id,
        name: prod.name,
        slug: prod.slug,
        price: prod.price,
        imageUrl: prod.imageUrl,
        modelPreset: prod.modelPreset,
        accentColor: prod.accentColor,
        stock: prod.stock,
        isAvailable: prod.isAvailable,
        extraCheeseAvailable: Boolean(prod.extraCheeseAvailable),
        extraCheesePrice: prod.extraCheesePrice ?? 10,
        category: prod.category,
      },
      quantity: clampedQty,
      extraCheese,
      extraCheeseFee,
      unitPrice,
      lineTotal: unitPrice * clampedQty,
      inStock: prod.isAvailable && prod.stock >= clampedQty && prod.stock > 0,
    });
  }

  if (changed) {
    customer.cart = validItems.map((i) => ({
      product: i.product._id,
      quantity: i.quantity,
      extraCheese: i.extraCheese,
    }));
    await customer.save();
  }

  const HOSTEL_DROP_FEE = 5;
  const subtotal = validItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee = validItems.length > 0 ? HOSTEL_DROP_FEE : 0;
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: validItems,
    subtotal,
    deliveryFee,
    totalAmount: subtotal + deliveryFee,
    itemCount,
  };
}

router.use(authenticateCustomer);

router.get('/', async (req, res, next) => {
  try {
    const cart = await buildSerializedCart(req.customer);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.post('/items', async (req, res, next) => {
  try {
    const { productId, quantity, extraCheese } = addItemSchema.parse(req.body);
    const product = await Product.findOne({ _id: productId, isActive: true }).populate('category');

    if (!product || !product.category?.isActive) {
      return res.status(404).json({ message: 'Snack not found.' });
    }
    if (!product.isAvailable || product.stock <= 0) {
      return res.status(409).json({ message: `${product.name} is currently unavailable.` });
    }

    const existingIndex = req.customer.cart.findIndex(
      (item) => String(item.product) === String(product._id)
    );

    const newQuantity =
      existingIndex >= 0 ? req.customer.cart[existingIndex].quantity + quantity : quantity;

    if (newQuantity > product.stock) {
      return res.status(409).json({
        message: `Only ${product.stock} unit(s) of ${product.name} available in stock.`,
      });
    }

    const applyExtraCheese = Boolean(extraCheese && product.extraCheeseAvailable);

    if (existingIndex >= 0) {
      req.customer.cart[existingIndex].quantity = newQuantity;
      if (applyExtraCheese) {
        req.customer.cart[existingIndex].extraCheese = true;
      }
    } else {
      req.customer.cart.push({
        product: product._id,
        quantity: newQuantity,
        extraCheese: applyExtraCheese,
      });
    }

    await req.customer.save();
    const cart = await buildSerializedCart(req.customer);
    return res.json(cart);
  } catch (err) {
    return next(err);
  }
});

router.patch('/items/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const { quantity, extraCheese } = updateItemSchema.parse(req.body);

    if (quantity === 0) {
      req.customer.cart = req.customer.cart.filter(
        (item) => String(item.product) !== String(productId)
      );
      await req.customer.save();
      const cart = await buildSerializedCart(req.customer);
      return res.json(cart);
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product || !product.isAvailable || product.stock <= 0) {
      return res.status(409).json({ message: 'This snack is currently unavailable.' });
    }

    const idx = req.customer.cart.findIndex((i) => String(i.product) === String(productId));
    const nextQty = quantity !== undefined ? quantity : idx >= 0 ? req.customer.cart[idx].quantity : 1;

    if (nextQty > product.stock) {
      return res.status(409).json({
        message: `Only ${product.stock} unit(s) of ${product.name} available.`,
      });
    }

    if (idx >= 0) {
      req.customer.cart[idx].quantity = nextQty;
      if (extraCheese !== undefined) {
        req.customer.cart[idx].extraCheese = Boolean(extraCheese && product.extraCheeseAvailable);
      }
    } else {
      req.customer.cart.push({
        product: product._id,
        quantity: nextQty,
        extraCheese: Boolean(extraCheese && product.extraCheeseAvailable),
      });
    }

    await req.customer.save();
    const cart = await buildSerializedCart(req.customer);
    return res.json(cart);
  } catch (err) {
    return next(err);
  }
});

router.delete('/items/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    req.customer.cart = req.customer.cart.filter(
      (item) => String(item.product) !== String(productId)
    );
    await req.customer.save();
    const cart = await buildSerializedCart(req.customer);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.post('/sync', async (req, res, next) => {
  try {
    const { items } = syncCartSchema.parse(req.body);
    for (const incoming of items) {
      const product = await Product.findOne({
        _id: incoming.productId,
        isActive: true,
        isAvailable: true,
        stock: { $gt: 0 },
      });
      if (!product) continue;

      const idx = req.customer.cart.findIndex(
        (i) => String(i.product) === String(product._id)
      );
      if (idx >= 0) {
        req.customer.cart[idx].quantity = Math.min(
          product.stock,
          Math.max(req.customer.cart[idx].quantity, incoming.quantity)
        );
        if (incoming.extraCheese && product.extraCheeseAvailable) {
          req.customer.cart[idx].extraCheese = true;
        }
      } else {
        req.customer.cart.push({
          product: product._id,
          quantity: Math.min(product.stock, incoming.quantity),
          extraCheese: Boolean(incoming.extraCheese && product.extraCheeseAvailable),
        });
      }
    }

    await req.customer.save();
    const cart = await buildSerializedCart(req.customer);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    req.customer.cart = [];
    await req.customer.save();
    res.json({ items: [], subtotal: 0, deliveryFee: 0, totalAmount: 0, itemCount: 0 });
  } catch (err) {
    next(err);
  }
});

export default router;
