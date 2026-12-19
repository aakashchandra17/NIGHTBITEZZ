import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Banknote } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, toggleExtraCheese, removeItem, busy } =
    useCart();
  const { storeStatus } = useStore();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[70]"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0B1020] border-l border-[#A855F7]/30 z-[80] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#00D9FF]" />
                <h2 className="font-display font-bold text-lg tracking-wider">
                  YOUR LOADOUT ({cart.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg bg-[#101426] hover:bg-[#1a203d] text-[#A7AEC2] hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-[#101426] border border-[#A855F7]/30 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-[#A855F7]" />
                  </div>
                  <p className="font-heading font-semibold text-white text-lg">
                    Your midnight crate is empty
                  </p>
                  <p className="text-sm text-[#A7AEC2] mt-1 mb-6">
                    Load up chips, chocolates, ramen, or chilled drinks.
                  </p>
                  <Link
                    to="/snacks"
                    onClick={() => setDrawerOpen(false)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-sm font-heading font-bold text-white shadow-neon-purple"
                  >
                    EXPLORE SNACKS
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <motion.div
                    layout
                    key={item.product._id}
                    className="p-3.5 rounded-2xl bg-[#101426] border border-white/10 flex gap-3.5 items-center"
                  >
                    <img
                      src={item.product.imageUrl || '/snacks/snack.svg'}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover bg-[#050610] border border-white/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-heading font-semibold text-sm text-white truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-[#00D9FF] font-semibold mt-0.5">
                        ₹{item.unitPrice ?? item.product.price} each
                        {item.extraCheese ? ' (incl. +₹10 Extra Cheese)' : ''}
                      </p>

                      {item.product.extraCheeseAvailable && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleExtraCheese(item.product._id, !item.extraCheese)}
                          className={`mt-2 px-2.5 py-1 rounded-lg text-[11px] font-heading font-bold border transition ${
                            item.extraCheese
                              ? 'bg-[#FF762E]/20 border-[#FF762E] text-[#FF762E]'
                              : 'bg-[#050610] border-[#A855F7]/40 text-[#A7AEC2] hover:border-[#00D9FF] hover:text-white'
                          }`}
                        >
                          {item.extraCheese
                            ? `✓ Extra Cheese Added (+₹${item.product.extraCheesePrice ?? 10})`
                            : `+ Add Extra Cheese (+₹${item.product.extraCheesePrice ?? 10})`}
                        </button>
                      )}

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-[#050610] border border-white/15 flex items-center justify-center hover:border-[#00D9FF]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={busy || item.quantity >= item.product.stock}
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-[#050610] border border-white/15 flex items-center justify-center hover:border-[#00D9FF] disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="font-heading font-bold text-sm text-white">
                        ₹{item.lineTotal}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeItem(item.product._id)}
                        className="text-[#A7AEC2] hover:text-[#FF36C9] transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.items.length > 0 && (
              <div className="p-5 border-t border-white/10 bg-[#050610]/80 space-y-4">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#101426] border border-[#00D9FF]/25 text-xs text-[#A7AEC2]">
                  <Banknote className="w-4 h-4 text-[#00D9FF] shrink-0" />
                  <span>PAYMENT METHOD: CASH ON DELIVERY (HOSTEL ONLY)</span>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#A7AEC2]">
                    <span>Subtotal</span>
                    <span>₹{cart.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#A7AEC2]">
                    <span>Hostel Drop Fee</span>
                    <span className="text-[#00D9FF]">₹{cart.deliveryFee ?? 5}</span>
                  </div>
                  <div className="flex justify-between text-base font-display font-bold text-white pt-1.5 border-t border-white/10">
                    <span>TOTAL (COD)</span>
                    <span className="text-[#00D9FF]">₹{cart.totalAmount}</span>
                  </div>
                </div>

                {!storeStatus.isOpen && (
                  <p className="text-xs text-[#FF36C9] text-center">
                    Store is closed right now ({storeStatus.nextOpeningLabel}).
                  </p>
                )}

                <button
                  type="button"
                  disabled={!storeStatus.isOpen}
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-xl bg-[#FF762E] hover:bg-[#ff8647] disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2 shadow-neon-orange transition-all"
                >
                  <span>{storeStatus.isOpen ? 'PROCEED TO CHECKOUT' : 'STORE CLOSED'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
