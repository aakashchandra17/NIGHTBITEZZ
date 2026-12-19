import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Banknote, Building2, Package, Sparkles } from 'lucide-react';
import { customerApi } from '../../api/client';
import CyberWolf2D from '../../components/common/CyberWolf2D';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    customerApi
      .get(`/orders/my/${orderId}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [order, orderId]);

  if (loading) {
    return (
      <div className="pt-32 pb-20 flex justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#00D9FF] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pt-32 pb-20 text-center px-4">
        <h1 className="font-display text-2xl font-bold mb-4">Order details unavailable</h1>
        <Link to="/orders" className="text-[#00D9FF] underline">
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-full max-w-2xl glass-panel rounded-3xl p-7 sm:p-10 hud-corner space-y-6 relative overflow-hidden"
      >
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-[110px] opacity-30 pointer-events-none"
          style={{ background: '#00D9FF' }}
        />

        <div className="relative z-10 text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <CyberWolf2D className="w-16 h-16" showHalo />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-14 h-14 rounded-2xl bg-[#00D9FF]/15 border border-[#00D9FF] flex items-center justify-center shadow-neon-blue"
            >
              <CheckCircle2 className="w-8 h-8 text-[#00D9FF]" />
            </motion.div>
          </div>

          <p className="text-xs font-display font-bold tracking-[0.25em] text-[#A855F7] flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            ORDER CONFIRMED
          </p>

          <h1 className="font-display font-black text-2xl sm:text-3xl neon-text-gradient leading-snug">
            MISSION ACCOMPLISHED! YOUR CRAVINGS ARE LOCKED IN.
          </h1>

          <div className="inline-block px-4 py-1.5 rounded-xl bg-[#050610] border border-[#00D9FF]/40 font-display text-sm text-[#00D9FF]">
            ORDER ID: {order.orderCode}
          </div>
        </div>

        {/* Delivery & Payment Cards */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#050610]/90 border border-[#00D9FF]/45 space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#A7AEC2]">
              <Building2 className="w-4 h-4 text-[#A855F7]" />
              <span>HOSTEL &amp; ROOM NUMBER</span>
            </div>
            <p className="font-display font-bold text-lg text-white">
              Hostel: {order.deliveryInfo.hostelName}
              {order.deliveryInfo.blockName ? ` (${order.deliveryInfo.blockName})` : ''}
            </p>
            <p className="text-base font-display font-bold text-[#00D9FF]">
              Room Number: {order.deliveryInfo.roomNumber}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#050610]/90 border border-white/10 space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#A7AEC2]">
              <Banknote className="w-4 h-4 text-[#FF762E]" />
              <span>PAYMENT METHOD</span>
            </div>
            <p className="font-heading font-bold text-white">Cash on Delivery (COD)</p>
            <p className="text-xs text-[#A7AEC2]">
              Items: ₹{order.subtotal} + Hostel Drop Fee: ₹{order.deliveryFee ?? 5}
            </p>
            <p className="text-xl font-display font-black text-[#FF762E]">
              Total: ₹{order.totalAmount}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="relative z-10 rounded-2xl bg-[#050610]/80 border border-white/10 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-display tracking-wider text-[#A7AEC2]">
            <Package className="w-4 h-4 text-[#00D9FF]" />
            <span>ORDERED SNACKS</span>
          </div>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-sm py-2 border-b border-white/5 last:border-0"
            >
              <span className="text-white">
                {item.name}
                {item.extraCheese ? (
                  <span className="text-[#FF762E] text-xs ml-1.5">(+Extra Cheese ₹{item.extraCheeseFee ?? 10})</span>
                ) : null}{' '}
                <span className="text-[#A7AEC2]">× {item.quantity}</span>
              </span>
              <span className="font-heading font-bold text-white">₹{item.lineTotal}</span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex flex-wrap gap-3 justify-center pt-2">
          <Link
            to="/orders"
            className="px-6 py-3 rounded-xl bg-[#101426] border border-[#00D9FF]/45 hover:border-[#00D9FF] text-sm font-display font-bold tracking-wider"
          >
            VIEW MY ORDERS
          </Link>
          <Link
            to="/snacks"
            className="px-6 py-3 rounded-xl bg-[#FF762E] text-white text-sm font-display font-bold tracking-wider shadow-neon-orange"
          >
            ORDER MORE SNACKS
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
