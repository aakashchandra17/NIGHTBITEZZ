import React, { useEffect, useState } from 'react';
import { Check, ChefHat, CheckCircle2, XCircle, Building2, Banknote } from 'lucide-react';
import { adminApi } from '../../api/client';

const FILTERS = ['ALL', 'PENDING', 'ACCEPTED', 'PREPARING', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');

  const load = async (statusFilter = filter) => {
    const { data } = await adminApi.get(`/orders?status=${statusFilter}`);
    setOrders(data.orders || []);
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const updateStatus = async (orderId, status) => {
    setError('');
    let reason = '';
    if (status === 'REJECTED' || status === 'CANCELLED') {
      reason = window.prompt(`Optional reason for marking order ${status}:`, '') || '';
    }
    try {
      await adminApi.patch(`/orders/${orderId}/status`, { status, reason });
      await load(filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-black text-2xl">ORDERS ADMINISTRATION</h1>
        <p className="text-xs text-[#A7AEC2]">
          Manage incoming COD orders. Rejecting or cancelling automatically restores inventory once.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9]">
          {error}
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold tracking-wider transition ${
              filter === f
                ? 'bg-[#A855F7] text-white'
                : 'bg-[#101426] border border-white/10 text-[#A7AEC2]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#101426] border border-white/10 p-8 text-center text-sm text-[#A7AEC2]">
            No orders match this status.
          </div>
        ) : (
          orders.map((o) => {
            const finalized = ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(o.status);
            return (
              <div
                key={o._id}
                className="rounded-2xl bg-[#101426] border border-white/10 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-display font-bold text-base text-[#00D9FF]">
                        {o.orderCode}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold">
                        {o.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#A7AEC2] mt-1">
                      Customer: <strong className="text-white">{o.customer?.name}</strong> (
                      {o.customer?.phone || o.customer?.email}) •{' '}
                      {new Date(o.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-display font-black text-xl text-white">₹{o.totalAmount}</p>
                    <p className="text-[11px] text-[#FF762E] flex items-center justify-end gap-1">
                      <Banknote className="w-3.5 h-3.5" />
                      COD (incl. ₹{o.deliveryFee ?? 5} drop fee)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    {o.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <span>
                          {item.name}
                          {item.extraCheese ? (
                            <span className="text-[#FF762E] ml-1">(+Extra Cheese ₹{item.extraCheeseFee ?? 10})</span>
                          ) : null}{' '}
                          × {item.quantity}
                        </span>
                        <span className="font-bold">₹{item.lineTotal}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-xs text-[#A7AEC2] pt-1 border-t border-white/5">
                      <span>Hostel Drop Fee</span>
                      <span>₹{o.deliveryFee ?? 5}</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#050610] border border-[#00D9FF]/30 p-3 text-xs space-y-1">
                    <p className="text-[#00D9FF] font-bold flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      Hostel: {o.deliveryInfo.hostelName} • Room: {o.deliveryInfo.roomNumber}
                    </p>
                    {o.deliveryInfo.instructions && (
                      <p className="text-[#A7AEC2]">Note: {o.deliveryInfo.instructions}</p>
                    )}
                    {o.stockRestored && (
                      <p className="text-emerald-400">Inventory restored to catalog.</p>
                    )}
                  </div>
                </div>

                {!finalized && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {o.status === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(o._id, 'ACCEPTED')}
                        className="px-3.5 py-2 rounded-xl bg-[#00D9FF]/20 border border-[#00D9FF] text-xs font-heading font-bold text-[#00D9FF] flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                    )}
                    {['PENDING', 'ACCEPTED'].includes(o.status) && (
                      <button
                        type="button"
                        onClick={() => updateStatus(o._id, 'PREPARING')}
                        className="px-3.5 py-2 rounded-xl bg-[#A855F7]/20 border border-[#A855F7] text-xs font-heading font-bold text-[#A855F7] flex items-center gap-1.5"
                      >
                        <ChefHat className="w-3.5 h-3.5" />
                        Mark Preparing
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateStatus(o._id, 'COMPLETED')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-xs font-heading font-bold text-emerald-300 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(o._id, 'REJECTED')}
                      className="px-3.5 py-2 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/50 text-xs font-heading font-bold text-[#FF36C9] flex items-center gap-1.5 ml-auto"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject & Restore Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(o._id, 'CANCELLED')}
                      className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-heading font-bold text-[#A7AEC2]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
