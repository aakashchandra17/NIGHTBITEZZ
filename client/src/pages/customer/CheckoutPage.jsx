import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, DoorOpen, MessageSquare, Banknote, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { customer } = useAuth();
  const { storeStatus, catalogVersion } = useStore();
  const navigate = useNavigate();

  const [hostels, setHostels] = useState([]);
  const [hostelId, setHostelId] = useState(customer?.defaultHostel || '');
  const [roomNumber, setRoomNumber] = useState(customer?.defaultRoom || '');
  const [instructions, setInstructions] = useState('');
  const [confirmCod, setConfirmCod] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    customerApi
      .get('/public/hostels')
      .then((res) => {
        const list = res.data.hostels || [];
        setHostels(list);
        if (!hostelId && list.length > 0) {
          setHostelId(customer?.defaultHostel || list[0]._id);
        }
      })
      .catch(() => {});
  }, [customer?.defaultHostel, catalogVersion]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!storeStatus.isOpen) {
      setError(`${storeStatus.closedMessage} (${storeStatus.nextOpeningLabel})`);
      return;
    }
    if (!hostelId) {
      setError('Please select your hostel / block.');
      return;
    }
    if (!confirmCod) {
      setError('Please confirm Cash on Delivery and review your order before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await customerApi.post('/orders', {
        hostelId,
        roomNumber: roomNumber.trim(),
        instructions: instructions.trim(),
        confirmCod: true,
        items: cart.items.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
          extraCheese: Boolean(i.extraCheese),
        })),
      });

      await clearCart();
      navigate(`/orders/success/${data.order.orderCode}`, {
        state: { order: data.order },
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="pt-32 pb-20 max-w-2xl mx-auto px-4 text-center space-y-5">
        <h1 className="font-display font-black text-3xl">YOUR CRATE IS EMPTY</h1>
        <p className="text-sm text-[#A7AEC2]">
          Add snacks to your cart before launching a hostel drop.
        </p>
        <Link
          to="/snacks"
          className="inline-block px-6 py-3.5 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-widest shadow-neon-orange"
        >
          EXPLORE SNACKS
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-heading uppercase tracking-[0.25em] text-[#00D9FF] mb-2">
            FINAL DEPLOYMENT
          </p>
          <h1 className="font-display font-black text-3xl sm:text-4xl">HOSTEL CHECKOUT</h1>
        </div>

        {!storeStatus.isOpen && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FF36C9]/15 border border-[#FF36C9]/45 flex items-center gap-3 text-sm text-[#FF36C9]">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-heading font-bold">Store is currently closed</p>
              <p className="text-xs text-white/80">
                {storeStatus.closedMessage} — {storeStatus.nextOpeningLabel}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Hostel Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-6 hud-corner"
          >
            <h2 className="font-display font-bold text-lg tracking-wider text-white">
              HOSTEL DELIVERY DETAILS
            </h2>

            {error && (
              <div className="p-3.5 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-2">
                Hostel Name / Number *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#00D9FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  required
                  value={hostelId}
                  onChange={(e) => setHostelId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#050610] border border-white/15 focus:border-[#00D9FF] outline-none text-sm text-white"
                >
                  <option value="">-- Choose configured hostel --</option>
                  {hostels.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} {h.block ? `(${h.block})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-2">
                Room Number *
              </label>
              <div className="relative">
                <DoorOpen className="w-4 h-4 text-[#A855F7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. 204 or B-312"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#050610] border border-white/15 focus:border-[#00D9FF] outline-none text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading text-[#A7AEC2] mb-2">
                Optional Delivery Instructions
              </label>
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-[#A7AEC2] absolute left-3.5 top-3.5" />
                <textarea
                  rows={3}
                  maxLength={300}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Call on arrival / leave at wing desk..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#050610] border border-white/15 focus:border-[#00D9FF] outline-none text-sm text-white resize-none"
                />
              </div>
            </div>

            {/* COD ONLY Banner */}
            <div className="p-4 rounded-2xl bg-[#050610] border border-[#00D9FF]/35 flex items-center gap-3">
              <Banknote className="w-6 h-6 text-[#00D9FF] shrink-0" />
              <div>
                <p className="font-display font-bold text-xs tracking-widest text-[#00D9FF]">
                  PAYMENT METHOD: CASH ON DELIVERY
                </p>
                <p className="text-xs text-[#A7AEC2] mt-0.5">
                  Pay ₹{cart.totalAmount} in cash when your snacks arrive at your hostel.
                </p>
              </div>
            </div>

            {/* Confirmation Checkbox */}
            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#101426] border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmCod}
                onChange={(e) => setConfirmCod(e.target.checked)}
                className="mt-1 accent-[#FF762E] w-4 h-4"
              />
              <span className="text-xs text-[#A7AEC2] leading-relaxed">
                I confirm my hostel room details and agree to pay{' '}
                <strong className="text-white">₹{cart.totalAmount} via Cash on Delivery</strong>.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !storeStatus.isOpen}
              className="w-full py-4 rounded-2xl bg-[#FF762E] hover:bg-[#ff8646] disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-display font-bold text-sm tracking-widest flex items-center justify-center gap-2 shadow-neon-orange transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{submitting ? 'LOCKING IN ORDER...' : 'CONFIRM & PLACE COD ORDER'}</span>
            </button>
          </form>

          {/* Order Summary */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 h-fit space-y-5">
            <h2 className="font-display font-bold text-lg tracking-wider">ORDER SUMMARY</h2>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div
                  key={item.product._id}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-white/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.imageUrl || '/snacks/snack.svg'}
                      alt={item.product.name}
                      className="w-11 h-11 rounded-lg bg-[#050610] object-contain p-1 border border-white/10"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-heading font-semibold text-white truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-[#A7AEC2]">
                        Qty {item.quantity} × ₹{item.unitPrice ?? item.product.price}
                        {item.extraCheese ? ' (+Extra Cheese ₹10)' : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-heading font-bold text-sm text-white">
                    ₹{item.lineTotal}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between text-[#A7AEC2]">
                <span>Subtotal</span>
                <span>₹{cart.subtotal}</span>
              </div>
              <div className="flex justify-between text-[#A7AEC2]">
                <span>Hostel Drop Fee (Mandatory)</span>
                <span className="text-[#00D9FF]">₹{cart.deliveryFee ?? 5}</span>
              </div>
              <div className="flex justify-between text-lg font-display font-black text-white pt-3 border-t border-white/10">
                <span>TOTAL (COD)</span>
                <span className="text-[#00D9FF]">₹{cart.totalAmount}</span>
              </div>
            </div>

            {hostelId && (
              <div className="p-3.5 rounded-2xl bg-[#050610] border border-[#A855F7]/35 text-xs space-y-1">
                <p className="text-[#A855F7] font-display font-bold tracking-wider">
                  DROP TARGET PREVIEW
                </p>
                <p className="text-white font-heading font-semibold">
                  Hostel: {hostels.find((h) => h._id === hostelId)?.name || 'Selected Hostel'}
                </p>
                <p className="text-[#00D9FF] font-heading font-semibold">
                  Room Number: {roomNumber.trim() || 'Enter room number'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
