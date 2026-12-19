import express from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { authenticateAdmin } from '../middleware/auth.js';
import { Admin } from '../models/Admin.js';
import { uploadMiddleware, saveProductImage } from '../middleware/upload.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { Customer } from '../models/Customer.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';
import { Hostel } from '../models/Hostel.js';
import { Offer } from '../models/Offer.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { getOrCreateStoreSettings } from './publicRoutes.js';
import { evaluateStoreStatus } from '../utils/storeHours.js';
import { cancelOrRejectOrderAndRestoreStock } from '../utils/inventory.js';
import { broadcastCatalogUpdate } from '../utils/liveEvents.js';
import { seedCatalogAndDefaults } from '../scripts/seedAll.js';

const router = express.Router();
router.use(authenticateAdmin);

// Broadcast live catalog/settings updates to connected customer clients on successful admin mutations
router.use((req, res, next) => {
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        broadcastCatalogUpdate(req.path);
      }
    });
  }
  next();
});

function toSlug(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getStartOfDayInZone(timeZone = 'Asia/Kolkata') {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  // Compute UTC timestamp corresponding to 00:00 in that timezone
  const localMidnightStr = `${map.year}-${map.month}-${map.day}T00:00:00`;
  const utcDate = new Date(
    new Date(localMidnightStr + 'Z').getTime() -
      (new Date(now.toLocaleString('en-US', { timeZone })).getTime() -
        new Date(now.toLocaleString('en-US', { timeZone: 'UTC' })).getTime())
  );
  return utcDate;
}

// ==========================================
// 1. OVERVIEW & ANALYTICS
// ==========================================
router.get('/overview', async (_req, res, next) => {
  try {
    const settings = await getOrCreateStoreSettings();
    const storeStatus = evaluateStoreStatus(settings, new Date());
    const todayStart = getStartOfDayInZone(settings.timezone || 'Asia/Kolkata');
    const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);

    const [
      totalOrders,
      todaysOrders,
      pendingOrders,
      revenueAgg,
      todaysRevenueAgg,
      totalProducts,
      availableProducts,
      outOfStockProducts,
      lowStockProducts,
      recentOrders,
      dailySeries,
      statusBreakdown,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: todayStart } }),
      Order.countDocuments({ status: { $in: ['PENDING', 'ACCEPTED', 'PREPARING'] } }),
      Order.aggregate([
        { $match: { status: { $nin: ['REJECTED', 'CANCELLED'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: todayStart },
            status: { $nin: ['REJECTED', 'CANCELLED'] },
          },
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true, isAvailable: true, stock: { $gt: 0 } }),
      Product.countDocuments({ $or: [{ stock: { $lte: 0 } }, { isAvailable: false }] }),
      Product.countDocuments({
        $expr: { $and: [{ $gt: ['$stock', 0] }, { $lte: ['$stock', '$lowStockThreshold'] }] },
      }),
      Order.find()
        .populate('customer', 'name phone email')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
            status: { $nin: ['REJECTED', 'CANCELLED'] },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: settings.timezone || 'Asia/Kolkata',
              },
            },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    res.json({
      kpis: {
        totalOrders,
        todaysOrders,
        totalRevenue: revenueAgg[0]?.total || 0,
        todaysRevenue: todaysRevenueAgg[0]?.total || 0,
        totalProducts,
        availableProducts,
        outOfStockProducts,
        lowStockProducts,
        pendingOrders,
      },
      recentOrders,
      dailySeries,
      statusBreakdown,
      storeStatus,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/analytics', async (_req, res, next) => {
  try {
    const settings = await getOrCreateStoreSettings();
    const tz = settings.timezone || 'Asia/Kolkata';
    const fourteenDaysAgo = new Date(Date.now() - 13 * 24 * 60 * 60 * 1000);

    const [dailyRevenue, topProducts, hostelBreakdown, codStats] = await Promise.all([
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: fourteenDaysAgo },
            status: { $nin: ['REJECTED', 'CANCELLED'] },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: tz } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { status: { $nin: ['REJECTED', 'CANCELLED'] } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            unitsSold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 8 },
      ]),
      Order.aggregate([
        { $match: { status: { $nin: ['REJECTED', 'CANCELLED'] } } },
        {
          $group: {
            _id: '$deliveryInfo.hostelName',
            orders: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$status',
            amount: { $sum: '$totalAmount' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    res.json({ dailyRevenue, topProducts, hostelBreakdown, codStats });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 2. PRODUCTS MANAGEMENT
// ==========================================
const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(3).max(800),
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).nullable().optional(),
  category: z.string().refine(mongoose.isValidObjectId, 'Valid category ID is required'),
  imageUrl: z.string().trim().optional().default(''),
  modelPreset: z
    .enum(['chips', 'chocolate', 'biscuits', 'noodles', 'drink', 'snack'])
    .optional()
    .default('snack'),
  accentColor: z.string().trim().optional().default('#00D9FF'),
  stock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  isActive: z.boolean().optional().default(true),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  extraCheeseAvailable: z.boolean().optional().default(false),
  extraCheesePrice: z.number().min(0).optional().default(10),
  isSampleData: z.boolean().optional().default(false),
  tags: z.array(z.string().trim()).optional().default([]),
});

router.post(
  '/products/upload-image',
  uploadMiddleware.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Image file is required.' });
      }
      const result = await saveProductImage(req.file);
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/products', async (_req, res, next) => {
  try {
    const products = await Product.find()
      .populate('category', 'name slug isActive')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const parsed = productSchema.parse(req.body);
    const category = await Category.findById(parsed.category);
    if (!category) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    const baseSlug = toSlug(parsed.slug || parsed.name);
    const existingSlug = await Product.findOne({ slug: baseSlug }).lean();
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await Product.create({
      ...parsed,
      slug,
    });

    if (product.stock > 0) {
      await InventoryTransaction.create({
        product: product._id,
        type: 'RESTOCK',
        quantityDelta: product.stock,
        previousStock: 0,
        newStock: product.stock,
        reason: 'Initial stock on product creation',
        performedByAdmin: req.admin._id,
      });
    }

    const populated = await Product.findById(product._id).populate('category', 'name slug isActive');
    return res.status(201).json({ product: populated });
  } catch (err) {
    return next(err);
  }
});

router.patch('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const parsed = productSchema.partial().parse(req.body);
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (parsed.category) {
      const cat = await Category.findById(parsed.category);
      if (!cat) return res.status(400).json({ message: 'Invalid category ID' });
    }

    const prevStock = existing.stock;
    Object.assign(existing, parsed);
    if (parsed.slug) {
      existing.slug = toSlug(parsed.slug);
    }

    await existing.save();

    if (parsed.stock !== undefined && parsed.stock !== prevStock) {
      await InventoryTransaction.create({
        product: existing._id,
        type: 'SET',
        quantityDelta: existing.stock - prevStock,
        previousStock: prevStock,
        newStock: existing.stock,
        reason: 'Stock updated from product editor',
        performedByAdmin: req.admin._id,
      });
    }

    const populated = await Product.findById(existing._id).populate('category', 'name slug isActive');
    return res.json({ product: populated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ message: 'Product deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 3. CATEGORIES MANAGEMENT
// ==========================================
const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(240).optional().default(''),
  icon: z.string().trim().optional().default('Zap'),
  accentColor: z.string().trim().optional().default('#A855F7'),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', async (req, res, next) => {
  try {
    const parsed = categorySchema.parse(req.body);
    const slug = toSlug(parsed.slug || parsed.name);
    const category = await Category.create({ ...parsed, slug });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

router.patch('/categories/:id', async (req, res, next) => {
  try {
    const parsed = categorySchema.partial().parse(req.body);
    if (parsed.slug) parsed.slug = toSlug(parsed.slug);
    const category = await Category.findByIdAndUpdate(req.params.id, parsed, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    return res.json({ category });
  } catch (err) {
    return next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return res.status(409).json({
        message: `Cannot delete category while ${productCount} product(s) belong to it. Deactivate it or reassign products first.`,
      });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found' });
    return res.json({ message: 'Category deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 4. INVENTORY MANAGEMENT
// ==========================================
const inventoryAdjustSchema = z.object({
  productId: z.string().refine(mongoose.isValidObjectId, 'Valid product ID required'),
  action: z.enum(['RESTOCK', 'REDUCTION', 'SET']),
  quantity: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).optional(),
  reason: z.string().trim().max(240).optional().default(''),
});

router.get('/inventory', async (_req, res, next) => {
  try {
    const [products, transactions] = await Promise.all([
      Product.find()
        .populate('category', 'name')
        .sort({ stock: 1, name: 1 })
        .lean(),
      InventoryTransaction.find()
        .populate('product', 'name slug')
        .populate('performedByAdmin', 'name email')
        .populate('order', 'orderCode')
        .sort({ createdAt: -1 })
        .limit(60)
        .lean(),
    ]);
    res.json({ products, transactions });
  } catch (err) {
    next(err);
  }
});

router.post('/inventory/adjust', async (req, res, next) => {
  try {
    const parsed = inventoryAdjustSchema.parse(req.body);
    const product = await Product.findById(parsed.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const previousStock = product.stock;
    let newStock = previousStock;

    if (parsed.action === 'RESTOCK') {
      if (parsed.quantity <= 0) {
        return res.status(400).json({ message: 'Restock quantity must be greater than 0.' });
      }
      newStock = previousStock + parsed.quantity;
    } else if (parsed.action === 'REDUCTION') {
      if (parsed.quantity <= 0) {
        return res.status(400).json({ message: 'Reduction quantity must be greater than 0.' });
      }
      if (previousStock - parsed.quantity < 0) {
        return res.status(409).json({
          message: `Cannot reduce stock by ${parsed.quantity}. Only ${previousStock} units in stock.`,
        });
      }
      newStock = previousStock - parsed.quantity;
    } else {
      newStock = parsed.quantity;
    }

    product.stock = newStock;
    if (parsed.lowStockThreshold !== undefined) {
      product.lowStockThreshold = parsed.lowStockThreshold;
    }
    await product.save();

    const tx = await InventoryTransaction.create({
      product: product._id,
      type: parsed.action,
      quantityDelta: newStock - previousStock,
      previousStock,
      newStock,
      reason: parsed.reason || `Admin ${parsed.action.toLowerCase()}`,
      performedByAdmin: req.admin._id,
    });

    return res.json({ product, transaction: tx });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 5. ORDERS ADMINISTRATION
// ==========================================
const orderStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'PREPARING', 'COMPLETED', 'REJECTED', 'CANCELLED']),
  reason: z.string().trim().max(240).optional().default(''),
});

router.get('/orders', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'ALL') {
      filter.status = String(req.query.status).toUpperCase();
    }
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/orders/:id', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    const { status, reason } = orderStatusSchema.parse(req.body);

    if (status === 'REJECTED' || status === 'CANCELLED') {
      const updated = await cancelOrRejectOrderAndRestoreStock({
        orderId: req.params.id,
        targetStatus: status,
        adminId: req.admin._id,
        reason,
      });
      const populated = await Order.findById(updated._id).populate(
        'customer',
        'name email phone'
      );
      return res.json({ order: populated });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (['REJECTED', 'CANCELLED', 'COMPLETED'].includes(order.status)) {
      return res.status(409).json({
        message: `Cannot change status of a ${order.status.toLowerCase()} order.`,
      });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      note: reason || `Order marked as ${status}`,
      changedAt: new Date(),
      changedByAdmin: req.admin._id,
    });
    await order.save();

    const populated = await Order.findById(order._id).populate(
      'customer',
      'name email phone'
    );
    return res.json({ order: populated });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 6. CUSTOMERS MANAGEMENT
// ==========================================
router.get('/customers', async (_req, res, next) => {
  try {
    const [customers, orderStats] = await Promise.all([
      Customer.find()
        .populate('defaultHostel', 'name block code')
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate([
        {
          $group: {
            _id: '$customer',
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['REJECTED', 'CANCELLED']] },
                  0,
                  '$totalAmount',
                ],
              },
            },
            lastOrderAt: { $max: '$createdAt' },
          },
        },
      ]),
    ]);

    const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
    const enriched = customers.map((c) => {
      const stat = statsMap.get(String(c._id)) || {
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
      };
      return {
        _id: c._id,
        name: c.name,
        email: c.email || null,
        phone: c.phone || null,
        defaultHostel: c.defaultHostel || null,
        defaultRoom: c.defaultRoom || '',
        isActive: c.isActive,
        createdAt: c.createdAt,
        lastLoginAt: c.lastLoginAt,
        orderCount: stat.orderCount,
        totalSpent: stat.totalSpent,
        lastOrderAt: stat.lastOrderAt,
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 7. OFFERS MANAGEMENT
// ==========================================
const offerSchema = z.object({
  title: z.string().trim().min(2).max(100),
  subtitle: z.string().trim().max(240).optional().default(''),
  badgeText: z.string().trim().max(40).optional().default('MIDNIGHT DROP'),
  discountNote: z.string().trim().max(80).optional().default(''),
  bannerImageUrl: z.string().trim().optional().default(''),
  accentColor: z.string().trim().optional().default('#A855F7'),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
});

router.get('/offers', async (_req, res, next) => {
  try {
    const offers = await Offer.find().sort({ sortOrder: 1, createdAt: -1 }).lean();
    res.json({ offers });
  } catch (err) {
    next(err);
  }
});

router.post('/offers', async (req, res, next) => {
  try {
    const parsed = offerSchema.parse(req.body);
    const offer = await Offer.create({
      ...parsed,
      startsAt: parsed.startsAt ? new Date(parsed.startsAt) : null,
      endsAt: parsed.endsAt ? new Date(parsed.endsAt) : null,
    });
    res.status(201).json({ offer });
  } catch (err) {
    next(err);
  }
});

router.patch('/offers/:id', async (req, res, next) => {
  try {
    const parsed = offerSchema.partial().parse(req.body);
    const update = { ...parsed };
    if (parsed.startsAt !== undefined) {
      update.startsAt = parsed.startsAt ? new Date(parsed.startsAt) : null;
    }
    if (parsed.endsAt !== undefined) {
      update.endsAt = parsed.endsAt ? new Date(parsed.endsAt) : null;
    }
    const offer = await Offer.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    return res.json({ offer });
  } catch (err) {
    return next(err);
  }
});

router.delete('/offers/:id', async (req, res, next) => {
  try {
    const deleted = await Offer.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Offer not found' });
    return res.json({ message: 'Offer deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 8. HOSTELS MANAGEMENT
// ==========================================
const hostelSchema = z.object({
  name: z.string().trim().min(2).max(80),
  block: z.string().trim().max(40).optional().default(''),
  code: z.string().trim().max(20).toUpperCase().optional(),
  deliveryNote: z.string().trim().max(200).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

router.get('/hostels', async (_req, res, next) => {
  try {
    const hostels = await Hostel.find().sort({ name: 1, block: 1 }).lean();
    res.json({ hostels });
  } catch (err) {
    next(err);
  }
});

router.post('/hostels', async (req, res, next) => {
  try {
    const parsed = hostelSchema.parse(req.body);
    const autoCode =
      parsed.code && parsed.code.length >= 2
        ? parsed.code
        : `${parsed.name
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 12) || 'HOSTEL'}-${Date.now().toString().slice(-4)}`;
    const hostel = await Hostel.create({
      ...parsed,
      code: autoCode,
    });
    res.status(201).json({ hostel });
  } catch (err) {
    next(err);
  }
});

router.patch('/hostels/:id', async (req, res, next) => {
  try {
    const parsed = hostelSchema.partial().parse(req.body);
    const hostel = await Hostel.findByIdAndUpdate(req.params.id, parsed, {
      new: true,
      runValidators: true,
    });
    if (!hostel) return res.status(404).json({ message: 'Hostel not found' });
    return res.json({ hostel });
  } catch (err) {
    return next(err);
  }
});

router.delete('/hostels/:id', async (req, res, next) => {
  try {
    const deleted = await Hostel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Hostel not found' });
    return res.json({ message: 'Hostel deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// 9. STORE SETTINGS
// ==========================================
const settingsSchema = z.object({
  openTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Open time must be HH:MM (24-hour)')
    .optional(),
  closeTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Close time must be HH:MM (24-hour)')
    .optional(),
  timezone: z.string().trim().min(2).optional(),
  manualOverride: z.enum(['AUTO', 'FORCE_OPEN', 'FORCE_CLOSED']).optional(),
  closedMessage: z.string().trim().max(240).optional(),
  contactEmail: z.string().trim().max(120).optional(),
  contactPhone: z.string().trim().max(40).optional(),
  supportHandle: z.string().trim().max(60).optional(),
  deliveryNote: z.string().trim().max(160).optional(),
  codNote: z.string().trim().max(160).optional(),
});

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await getOrCreateStoreSettings();
    const status = evaluateStoreStatus(settings, new Date());
    res.json({ settings, status });
  } catch (err) {
    next(err);
  }
});

router.patch('/settings', async (req, res, next) => {
  try {
    const parsed = settingsSchema.parse(req.body);
    const settings = await getOrCreateStoreSettings();
    Object.assign(settings, parsed);
    await settings.save();
    const status = evaluateStoreStatus(settings, new Date());
    res.json({ settings, status });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 10. AUTHORIZED ADMINS MANAGEMENT
// ==========================================
const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8).max(128).optional().or(z.literal('')),
});

router.get('/admins', async (_req, res, next) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 }).lean();
    res.json({
      admins: admins.map((a) => ({
        _id: a._id,
        name: a.name,
        email: a.email,
        role: a.role,
        isActive: a.isActive,
        hasGoogleLinked: Boolean(a.googleId),
        lastLoginAt: a.lastLoginAt,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/admins', async (req, res, next) => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount >= 4) {
      return res.status(403).json({
        message: 'Maximum limit of 4 admin accounts has been reached.',
      });
    }
    const parsed = createAdminSchema.parse(req.body);
    const email = parsed.email.toLowerCase();
    const existing = await Admin.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ message: 'An admin with this email already exists.' });
    }

    const passwordHash = parsed.password ? await bcrypt.hash(parsed.password, 12) : undefined;
    const admin = await Admin.create({
      name: parsed.name,
      email,
      ...(passwordHash ? { passwordHash } : {}),
      role: 'ADMIN',
      isActive: true,
    });

    return res.status(201).json({
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
        hasGoogleLinked: false,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/admins/:id', async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.admin._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }
    const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);
    const updated = await Admin.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ message: 'Admin account not found' });
    return res.json({ admin: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/admins/:id', async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.admin._id)) {
      return res.status(400).json({ message: 'You cannot delete your own active admin account.' });
    }
    const deleted = await Admin.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Admin account not found' });
    return res.json({ message: 'Admin account removed.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/bootstrap-catalog', async (req, res, next) => {
  try {
    const count = await seedCatalogAndDefaults(req.admin._id);
    res.json({ message: `Loaded ${count} catalog snacks, categories, and default hostels.`, count });
  } catch (err) {
    next(err);
  }
});

export default router;
