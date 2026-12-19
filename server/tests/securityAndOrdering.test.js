import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { spawn } from 'node:child_process';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_CUSTOMER_SECRET = 'test_customer_secret_key_12345';
process.env.JWT_ADMIN_SECRET = 'test_admin_secret_key_67890';
process.env.CLIENT_URL = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { evaluateStoreStatus } = await import('../src/utils/storeHours.js');
const { Admin } = await import('../src/models/Admin.js');
const { Customer } = await import('../src/models/Customer.js');
const { Category } = await import('../src/models/Category.js');
const { Product } = await import('../src/models/Product.js');
const { Hostel } = await import('../src/models/Hostel.js');
const { StoreSettings } = await import('../src/models/StoreSettings.js');
const { Order } = await import('../src/models/Order.js');
const { InventoryTransaction } = await import('../src/models/InventoryTransaction.js');

let mongodProc;
let tempDbDir;
let mongod;
let app;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function waitForPort(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const sock = net.connect(port, '127.0.0.1', () => {
          sock.end();
          resolve();
        });
        sock.on('error', reject);
      });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error(`MongoDB did not listen on port ${port} in time`);
}

before(async () => {
  const localMongod = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
  let uri;
  if (fs.existsSync(localMongod)) {
    const port = await getFreePort();
    tempDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nightbite-mongo-'));
    mongodProc = spawn(localMongod, ['--dbpath', tempDbDir, '--port', String(port), '--bind_ip', '127.0.0.1'], {
      stdio: 'ignore',
    });
    await waitForPort(port);
    uri = `mongodb://127.0.0.1:${port}/nightbite_test`;
  } else {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
  }
  await mongoose.connect(uri);
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongodProc) {
    await new Promise((resolve) => {
      mongodProc.once('exit', resolve);
      mongodProc.kill();
      setTimeout(resolve, 3000);
    });
  }
  if (tempDbDir && fs.existsSync(tempDbDir)) {
    try {
      fs.rmSync(tempDbDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // Ignore Windows file handle lock delay on temp cleanup
    }
  }
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((col) => col.deleteMany({}))
  );
});

async function seedBaseFixtures() {
  const adminPassHash = await bcrypt.hash('AdminPass!2026', 10);
  const admin = await Admin.create({
    name: 'Test Admin',
    email: 'admin@nightbite.test',
    passwordHash: adminPassHash,
    role: 'ADMIN',
  });

  // Set FORCE_OPEN for order placement tests unless testing hours specifically
  await StoreSettings.create({
    key: 'default',
    openTime: '22:00',
    closeTime: '03:00',
    timezone: 'Asia/Kolkata',
    manualOverride: 'FORCE_OPEN',
  });

  const hostel = await Hostel.create({
    name: 'Aryabhatta Hostel',
    block: 'Block A',
    code: 'ARYA-A',
    isActive: true,
  });

  const inactiveHostel = await Hostel.create({
    name: 'Closed Hostel',
    block: 'Block Z',
    code: 'CLOSED-Z',
    isActive: false,
  });

  const cat = await Category.create({
    name: 'Chips & Namkeen',
    slug: 'chips-namkeen',
    isActive: true,
  });

  const product = await Product.create({
    name: 'Peri Peri Chips',
    slug: 'peri-peri-chips',
    description: 'Spicy chips',
    price: 40,
    category: cat._id,
    stock: 10,
    lowStockThreshold: 3,
    isActive: true,
    isAvailable: true,
    isFeatured: true,
  });

  return { admin, hostel, inactiveHostel, cat, product };
}

describe('NIGHTBITE Security, Inventory & Ordering Suite', () => {
  it('1. Store hours: closes automatically at 3:00 AM IST and opens at 10:00 PM IST', () => {
    const settings = {
      openTime: '22:00',
      closeTime: '03:00',
      timezone: 'Asia/Kolkata',
      manualOverride: 'AUTO',
    };

    // 21:59 IST = 16:29 UTC -> CLOSED
    const at2159IST = new Date('2026-12-18T16:29:00Z');
    assert.equal(evaluateStoreStatus(settings, at2159IST).isOpen, false);

    // 22:00 IST = 16:30 UTC -> OPEN
    const at2200IST = new Date('2026-12-18T16:30:00Z');
    assert.equal(evaluateStoreStatus(settings, at2200IST).isOpen, true);

    // 02:59 IST = 21:29 UTC -> OPEN
    const at0259IST = new Date('2026-12-18T21:29:00Z');
    assert.equal(evaluateStoreStatus(settings, at0259IST).isOpen, true);

    // 03:00 IST = 21:30 UTC -> CLOSED
    const at0300IST = new Date('2026-12-18T21:30:00Z');
    assert.equal(evaluateStoreStatus(settings, at0300IST).isOpen, false);
  });

  it('2. Customer registration blocks role escalation and assigns CUSTOMER role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sneaky Student',
        email: 'sneaky@campus.edu',
        password: 'Password123!',
        role: 'ADMIN', // Attempt privilege escalation
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.customer.role, 'CUSTOMER');

    const dbUser = await Customer.findOne({ email: 'sneaky@campus.edu' }).lean();
    assert.equal(dbUser.role, 'CUSTOMER');
    const adminCheck = await Admin.findOne({ email: 'sneaky@campus.edu' }).lean();
    assert.equal(adminCheck, null);
  });

  it('3. Unauthenticated request to admin API returns 401; Customer token returns 403', async () => {
    await seedBaseFixtures();

    const unauth = await request(app).get('/api/admin/overview');
    assert.equal(unauth.status, 401);

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Normal Customer',
      phone: '9876543210',
      password: 'Password123!',
    });
    const custToken = reg.body.token;

    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${custToken}`);
    assert.equal(forbidden.status, 403);
  });

  it('4. Phone+OTP and Google login do not fake success when external credentials are missing', async () => {
    const otpRes = await request(app)
      .post('/api/auth/otp/send')
      .send({ phone: '9876543210' });
    assert.equal(otpRes.status, 503);

    const googleRes = await request(app)
      .post('/api/auth/google')
      .send({ credential: 'fake-google-id-token-12345' });
    assert.equal(googleRes.status, 503);
  });

  it('5. Customer cart, hostel validation, backend price authority, COD order, stock deduction & single-time restore', async () => {
    const { hostel, inactiveHostel, product } = await seedBaseFixtures();

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Gamer Student',
      email: 'gamer@campus.edu',
      password: 'Password123!',
    });
    const custToken = reg.body.token;

    // Add to cart (subtotal 120 + mandatory ₹5 hostel drop fee = 125)
    const addCart = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ productId: String(product._id), quantity: 3 });
    assert.equal(addCart.status, 200);
    assert.equal(addCart.body.subtotal, 120);
    assert.equal(addCart.body.deliveryFee, 5);
    assert.equal(addCart.body.totalAmount, 125);

    // Reject inactive hostel
    const badHostelOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${custToken}`)
      .send({
        hostelId: String(inactiveHostel._id),
        roomNumber: '404',
        confirmCod: true,
      });
    assert.equal(badHostelOrder.status, 400);

    // Place valid COD order (attempting to spoof price/total in body is ignored)
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${custToken}`)
      .send({
        hostelId: String(hostel._id),
        roomNumber: 'B-204',
        instructions: 'Knock softly',
        confirmCod: true,
        totalAmount: 1, // ignored!
      });

    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.subtotal, 120);
    assert.equal(orderRes.body.order.deliveryFee, 5);
    assert.equal(orderRes.body.order.totalAmount, 125);
    assert.equal(orderRes.body.order.paymentMethod, 'COD');
    assert.equal(orderRes.body.order.deliveryInfo.roomNumber, 'B-204');

    // Verify stock deducted from 10 to 7
    const prodAfterOrder = await Product.findById(product._id).lean();
    assert.equal(prodAfterOrder.stock, 7);

    // Another customer cannot read this order
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Other Student',
      email: 'other@campus.edu',
      password: 'Password123!',
    });
    const stealOrder = await request(app)
      .get(`/api/orders/my/${orderRes.body.order._id}`)
      .set('Authorization', `Bearer ${reg2.body.token}`);
    assert.equal(stealOrder.status, 403);

    // Admin logs in separately
    const adminLogin = await request(app).post('/api/admin/auth/login').send({
      email: 'admin@nightbite.test',
      password: 'AdminPass!2026',
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.body.token;

    // Cancel order -> restores stock to 10
    const cancelRes = await request(app)
      .patch(`/api/admin/orders/${orderRes.body.order._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CANCELLED', reason: 'Customer requested cancel' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.order.stockRestored, true);

    const prodAfterCancel = await Product.findById(product._id).lean();
    assert.equal(prodAfterCancel.stock, 10);

    // Attempting second cancel/reject MUST NOT restore stock twice
    const secondCancel = await request(app)
      .patch(`/api/admin/orders/${orderRes.body.order._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'REJECTED', reason: 'Duplicate restore attempt' });
    assert.equal(secondCancel.status, 409);

    const prodAfterSecond = await Product.findById(product._id).lean();
    assert.equal(prodAfterSecond.stock, 10);

    const restoreLogs = await InventoryTransaction.find({
      order: orderRes.body.order._id,
      type: 'ORDER_RESTORE',
    }).lean();
    assert.equal(restoreLogs.length, 1);
  });

  it('6. Prevents overselling and rejects orders when store is closed', async () => {
    const { hostel, product } = await seedBaseFixtures();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Hungry Student',
      phone: '9998887776',
      password: 'Password123!',
    });
    const token = reg.body.token;

    // Try ordering 15 when stock is 10
    const oversell = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        hostelId: String(hostel._id),
        roomNumber: '101',
        confirmCod: true,
        items: [{ productId: String(product._id), quantity: 15 }],
      });
    assert.equal(oversell.status, 409);

    const unchanged = await Product.findById(product._id).lean();
    assert.equal(unchanged.stock, 10);

    // Force store closed -> order must fail with 403
    await StoreSettings.updateOne({ key: 'default' }, { manualOverride: 'FORCE_CLOSED' });
    const closedOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        hostelId: String(hostel._id),
        roomNumber: '101',
        confirmCod: true,
        items: [{ productId: String(product._id), quantity: 1 }],
      });
    assert.equal(closedOrder.status, 403);
  });

  it('7. Admin can CRUD products, adjust inventory, and historical order prices remain immutable', async () => {
    const { hostel, cat, product } = await seedBaseFixtures();
    const adminLogin = await request(app).post('/api/admin/auth/login').send({
      email: 'admin@nightbite.test',
      password: 'AdminPass!2026',
    });
    const adminToken = adminLogin.body.token;

    // Place order at price 40
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Price Check Student',
      email: 'price@campus.edu',
      password: 'Password123!',
    });
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({
        hostelId: String(hostel._id),
        roomNumber: '302',
        confirmCod: true,
        items: [{ productId: String(product._id), quantity: 2 }],
      });
    assert.equal(orderRes.status, 201);

    // Admin updates product price from 40 to 99
    const updateProd = await request(app)
      .patch(`/api/admin/products/${product._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 99 });
    assert.equal(updateProd.status, 200);
    assert.equal(updateProd.body.product.price, 99);

    // Historical order MUST still reflect 40 * 2 = 80 subtotal + 5 delivery = 85 total
    const savedOrder = await Order.findById(orderRes.body.order._id).lean();
    assert.equal(savedOrder.items[0].unitPrice, 40);
    assert.equal(savedOrder.deliveryFee, 5);
    assert.equal(savedOrder.totalAmount, 85);

    // Admin creates a new product
    const createProd = await request(app)
      .post('/api/admin/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Cyber Chocolate',
        description: 'Rich cocoa bar',
        price: 70,
        category: String(cat._id),
        stock: 15,
      });
    assert.equal(createProd.status, 201);

    // Admin adjusts inventory
    const adjRes = await request(app)
      .post('/api/admin/inventory/adjust')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        productId: String(createProd.body.product._id),
        action: 'RESTOCK',
        quantity: 5,
        reason: 'Nightly restock',
      });
    assert.equal(adjRes.status, 200);
    assert.equal(adjRes.body.product.stock, 20);
  });

  it('8. Admin account creation supports up to 4 admins, blocks 5th with 403, and Google login requires GOOGLE_CLIENT_ID', async () => {
    const provBefore = await request(app).get('/api/admin/auth/providers');
    assert.equal(provBefore.status, 200);
    assert.equal(provBefore.body.canCreateAdmin, true);
    assert.equal(provBefore.body.maxAdmins, 4);

    // Create 4 admin accounts (1..4)
    const tokens = [];
    for (let i = 1; i <= 4; i++) {
      const regRes = await request(app).post('/api/admin/auth/register').send({
        name: `Admin ${i}`,
        email: `admin${i}@nightbite.test`,
        password: 'OwnerPassword123!',
      });
      assert.equal(regRes.status, 201);
      assert.equal(regRes.body.admin.role, 'ADMIN');
      tokens.push(regRes.body.token);
    }

    // 5th admin creation MUST be blocked with 403
    const fifthAttempt = await request(app).post('/api/admin/auth/register').send({
      name: 'Admin 5',
      email: 'admin5@nightbite.test',
      password: 'Password123!',
    });
    assert.equal(fifthAttempt.status, 403);

    // Admin team endpoint also blocks adding a 5th admin
    const inviteRes = await request(app)
      .post('/api/admin/admins')
      .set('Authorization', `Bearer ${tokens[0]}`)
      .send({
        name: 'Ops Manager',
        email: 'ops@gmail.com',
      });
    assert.equal(inviteRes.status, 403);

    // Admin Google login returns 503 when GOOGLE_CLIENT_ID is unconfigured (never simulated)
    const googleRes = await request(app)
      .post('/api/admin/auth/google')
      .send({ credential: 'fake-google-id-token-12345' });
    assert.equal(googleRes.status, 503);
  });

  it('9. Extra Cheese (+Rs 10) works for noodle items and is ignored for non-noodle items', async () => {
    const { hostel, cat, product } = await seedBaseFixtures();
    const cheeseMaggie = await Product.create({
      name: 'Cheese Maggie',
      slug: 'cheese-maggie',
      description: 'Cheesy Maggie',
      price: 40,
      category: cat._id,
      stock: 10,
      isActive: true,
      isAvailable: true,
      extraCheeseAvailable: true,
      extraCheesePrice: 10,
    });

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Cheese Lover',
      email: 'cheese@campus.edu',
      password: 'Password123!',
    });
    const token = reg.body.token;

    // Add Cheese Maggie without cheese, then toggle Extra Cheese in cart
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: String(cheeseMaggie._id), quantity: 2 });

    const toggleRes = await request(app)
      .patch(`/api/cart/items/${cheeseMaggie._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ extraCheese: true });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.items[0].unitPrice, 50);
    assert.equal(toggleRes.body.subtotal, 100);
    assert.equal(toggleRes.body.totalAmount, 105);

    // Place order including non-noodle chips with spoofed extraCheese=true -> ignored for chips
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        hostelId: String(hostel._id),
        roomNumber: '108',
        confirmCod: true,
        items: [
          { productId: String(cheeseMaggie._id), quantity: 2, extraCheese: true },
          { productId: String(product._id), quantity: 1, extraCheese: true },
        ],
      });
    assert.equal(orderRes.status, 201);
    const maggieOrderItem = orderRes.body.order.items.find(
      (i) => String(i.product) === String(cheeseMaggie._id)
    );
    const chipsOrderItem = orderRes.body.order.items.find(
      (i) => String(i.product) === String(product._id)
    );
    assert.equal(maggieOrderItem.extraCheese, true);
    assert.equal(maggieOrderItem.unitPrice, 50);
    assert.equal(chipsOrderItem.extraCheese, false);
    assert.equal(chipsOrderItem.unitPrice, 40);
    assert.equal(orderRes.body.order.totalAmount, 145);
  });
});
