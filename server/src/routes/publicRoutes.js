import express from 'express';
import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Hostel } from '../models/Hostel.js';
import { Offer } from '../models/Offer.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { evaluateStoreStatus } from '../utils/storeHours.js';
import { subscribePublicEvents } from '../utils/liveEvents.js';

const router = express.Router();

router.get('/events', subscribePublicEvents);

export async function getOrCreateStoreSettings() {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ key: 'default' });
  }
  return settings;
}

router.get('/store-status', async (_req, res, next) => {
  try {
    const settings = await getOrCreateStoreSettings();
    const status = evaluateStoreStatus(settings, new Date());
    res.json({
      ...status,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      supportHandle: settings.supportHandle,
      deliveryNote: settings.deliveryNote,
      codNote: settings.codNote,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const activeCategories = await Category.find({ isActive: true }).select('_id slug').lean();
    const activeCategoryIds = activeCategories.map((c) => c._id);

    const filter = {
      isActive: true,
      category: { $in: activeCategoryIds },
    };

    if (req.query.category && req.query.category !== 'all') {
      const catParam = String(req.query.category).trim();
      if (mongoose.isValidObjectId(catParam)) {
        const matches = activeCategories.some((c) => String(c._id) === catParam);
        if (!matches) return res.json({ products: [] });
        filter.category = catParam;
      } else {
        const cat = activeCategories.find((c) => c.slug === catParam.toLowerCase());
        if (!cat) return res.json({ products: [] });
        filter.category = cat._id;
      }
    }

    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }

    if (req.query.inStock === 'true') {
      filter.isAvailable = true;
      filter.stock = { $gt: 0 };
    }

    if (req.query.search) {
      const q = String(req.query.search).trim();
      if (q) {
        const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ name: safeRegex }, { description: safeRegex }, { tags: safeRegex }];
      }
    }

    let sortObj = { isFeatured: -1, createdAt: -1 };
    switch (req.query.sort) {
      case 'price_asc':
        sortObj = { price: 1 };
        break;
      case 'price_desc':
        sortObj = { price: -1 };
        break;
      case 'newest':
        sortObj = { createdAt: -1 };
        break;
      default:
        sortObj = { isFeatured: -1, createdAt: -1 };
    }

    const products = await Product.find(filter)
      .populate('category', 'name slug accentColor icon')
      .sort(sortObj)
      .lean();

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:idOrSlug', async (req, res, next) => {
  try {
    const param = String(req.params.idOrSlug).trim();
    const query = mongoose.isValidObjectId(param)
      ? { _id: param, isActive: true }
      : { slug: param.toLowerCase(), isActive: true };

    const product = await Product.findOne(query)
      .populate('category', 'name slug accentColor icon isActive')
      .lean();

    if (!product || !product.category || !product.category.isActive) {
      return res.status(404).json({ message: 'Snack not found' });
    }

    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

router.get('/hostels', async (_req, res, next) => {
  try {
    const hostels = await Hostel.find({ isActive: true }).sort({ name: 1, block: 1 }).lean();
    res.json({ hostels });
  } catch (err) {
    next(err);
  }
});

router.get('/offers', async (_req, res, next) => {
  try {
    const now = new Date();
    const offers = await Offer.find({
      isActive: true,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
      ],
    })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    res.json({ offers });
  } catch (err) {
    next(err);
  }
});

export default router;
