import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Building2, Banknote, Clock } from 'lucide-react';
import { customerApi } from '../../api/client';

const STATUS_BADGE = {
  PENDING: 'bg-[#FF762E]/15 border-[#FF762E]/40 text-[#FF762E]',
  ACCEPTED: 'bg-[#00D9FF]/15 border-[#00D9FF]/40 text-[#00D9FF]',
  PREPARING: 'bg-[#A855F7]/15 border-[#A855F7]/40 text-[#A855F7]',
  COMPLETED: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300',
  REJECTED: 'bg-[#FF36C9]/15 border-[#FF36C9]/40 text-[#FF36C9]',
  CANCELLED: 'bg-white/10 border-white/20 text-[#A7AEC2]',
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerApi
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-heading uppercase tracking-[0.25em] text-[#00D9FF] mb-2">
            ORDER ARCHIVE
          </p>
          <h1 className="font-display font-black text-3xl sm:text-4xl">MY ORDERS</h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-36 rounded-2xl bg-[#101426] animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
            <Package className="w-12 h-12 text-[#A855F7] mx-auto" />
            <h2 className="font-display font-bold text-xl">No orders placed yet</h2>
            <p className="text-sm text-[#A7AEC2]">
              Your midnight snack drops will appear here once placed.
            </p>
            <Link
              to="/snacks"
              className="inline-block px-6 py-3 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-widest shadow-neon-orange"
            >
              BROWSE SNACKS
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border border-white/10"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <span className="font-display font-bold text-base text-[#00D9FF]">
                      {order.orderCode}
                    </span>
                    <p className="text-xs text-[#A7AEC2] flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full border text-xs font-display font-bold tracking-wider ${
                      STATUS_BADGE[order.status] || STATUS_BADGE.PENDING
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-white">
                        {item.name}
                        {item.extraCheese ? (
                          <span className="text-[#FF762E] text-xs ml-1.5">
                            (+Extra Cheese ₹{item.extraCheeseFee ?? 10})
                          </span>
                        ) : null}{' '}
                        <span className="text-[#A7AEC2]">× {item.quantity}</span>
                      </span>
                      <span className="font-heading font-semibold text-white">
                        ₹{item.lineTotal}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A7AEC2]">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-1.5 text-white font-semibold">
                      <Building2 className="w-4 h-4 text-[#A855F7]" />
                      Hostel: {order.deliveryInfo.hostelName} • Room {order.deliveryInfo.roomNumber}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Banknote className="w-4 h-4 text-[#FF762E]" />
                      COD (incl. ₹{order.deliveryFee ?? 5} drop fee)
                    </span>
                  </div>
                  <div className="font-display font-black text-lg text-white">
                    ₹{order.totalAmount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
