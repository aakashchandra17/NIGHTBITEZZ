import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';

export class HttpError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Atomically decrements stock for each requested product using conditional
 * `stock: { $gte: quantity }` updates. If any item fails (insufficient stock,
 * inactive, or unavailable), all prior decrements in the batch are rolled back.
 */
export async function reserveAndDeductOrderStock(requestedItems) {
  const sorted = [...requestedItems].sort((a, b) =>
    String(a.productId).localeCompare(String(b.productId))
  );

  const deducted = [];

  try {
    for (const item of sorted) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          isAvailable: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { new: true }
      ).lean();

      if (!updated) {
        const existing = await Product.findById(item.productId).lean();
        if (!existing || !existing.isActive || !existing.isAvailable) {
          throw new HttpError(409, `${existing?.name || 'A selected snack'} is currently unavailable.`);
        }
        throw new HttpError(
          409,
          `Insufficient stock for ${existing.name}. Only ${existing.stock} left.`
        );
      }

      deducted.push({
        product: updated,
        quantity: item.quantity,
        previousStock: updated.stock + item.quantity,
        newStock: updated.stock,
      });
    }

    return deducted;
  } catch (err) {
    // Roll back any already-decremented items
    await Promise.all(
      deducted.map((entry) =>
        Product.updateOne(
          { _id: entry.product._id },
          { $inc: { stock: entry.quantity } }
        )
      )
    );
    throw err;
  }
}

export async function recordOrderDeductionTransactions(order, deductedEntries) {
  if (!deductedEntries.length) return;
  const docs = deductedEntries.map((entry) => ({
    product: entry.product._id,
    type: 'ORDER_DEDUCTION',
    quantityDelta: -entry.quantity,
    previousStock: entry.previousStock,
    newStock: entry.newStock,
    reason: `Order ${order.orderCode} placed`,
    order: order._id,
  }));
  await InventoryTransaction.insertMany(docs);
}

/**
 * Transitions an order to REJECTED or CANCELLED and restores stock EXACTLY ONCE
 * using an atomic conditional update on `stockRestored: false`.
 */
export async function cancelOrRejectOrderAndRestoreStock({
  orderId,
  targetStatus,
  adminId = null,
  reason = '',
}) {
  if (!['REJECTED', 'CANCELLED'].includes(targetStatus)) {
    throw new HttpError(400, 'Invalid cancellation status');
  }

  const note = reason || (targetStatus === 'REJECTED' ? 'Rejected by admin' : 'Cancelled by admin');

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      status: { $nin: ['COMPLETED', 'REJECTED', 'CANCELLED'] },
      stockRestored: false,
    },
    {
      $set: {
        status: targetStatus,
        stockRestored: true,
        rejectionReason: reason || '',
      },
      $push: {
        statusHistory: {
          status: targetStatus,
          note,
          changedAt: new Date(),
          changedByAdmin: adminId,
        },
      },
    },
    { new: true }
  );

  if (!updatedOrder) {
    const existing = await Order.findById(orderId).lean();
    if (!existing) {
      throw new HttpError(404, 'Order not found');
    }
    if (existing.status === 'COMPLETED') {
      throw new HttpError(409, 'Completed orders cannot be rejected or cancelled');
    }
    if (existing.stockRestored || ['REJECTED', 'CANCELLED'].includes(existing.status)) {
      throw new HttpError(409, 'Order is already cancelled/rejected and inventory was already restored');
    }
    throw new HttpError(409, 'Unable to update order state');
  }

  for (const item of updatedOrder.items) {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: item.product },
      { $inc: { stock: item.quantity } },
      { new: true }
    ).lean();

    if (updatedProduct) {
      await InventoryTransaction.create({
        product: updatedProduct._id,
        type: 'ORDER_RESTORE',
        quantityDelta: item.quantity,
        previousStock: updatedProduct.stock - item.quantity,
        newStock: updatedProduct.stock,
        reason: `Stock restored for ${targetStatus.toLowerCase()} order ${updatedOrder.orderCode}`,
        order: updatedOrder._id,
        performedByAdmin: adminId,
      });
    }
  }

  return updatedOrder;
}
