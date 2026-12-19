import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart, Banknote, ShieldCheck, Box } from 'lucide-react';
import { customerApi } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import ErrorBoundary3D from '../../components/three/ErrorBoundary3D';

const SnackViewer3D = lazy(() => import('../../components/three/SnackViewer3D'));

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { catalogVersion } = useStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [extraCheese, setExtraCheese] = useState(false);
  const [viewMode, setViewMode] = useState('image');
  const { addToCart, busy } = useCart();

  useEffect(() => {
    let active = true;
    if (!product) setLoading(true);
    customerApi
      .get(`/public/products/${idOrSlug}`)
      .then((res) => {
        if (active) setProduct(res.data.product);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idOrSlug, catalogVersion]);

  if (loading) {
    return (
      <div className="pt-28 pb-16 max-w-6xl mx-auto px-4">
        <div className="h-[460px] rounded-3xl bg-[#101426] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-32 pb-20 max-w-3xl mx-auto px-4 text-center">
        <h1 className="font-display text-2xl font-bold mb-3">Snack Not Found</h1>
        <Link
          to="/snacks"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A855F7] text-sm font-heading font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore Snacks
        </Link>
      </div>
    );
  }

  const unavailable = !product.isAvailable;
  const outOfStock = unavailable || product.stock <= 0;

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/snacks"
          className="inline-flex items-center gap-2 text-sm font-heading text-[#A7AEC2] hover:text-[#00D9FF] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Snack Grid
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center glass-panel rounded-3xl p-6 sm:p-10 hud-corner">
          {/* Left Visual / 3D Switcher */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className={`aspect-square rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center relative ${
                viewMode === '3d' ? 'bg-[#050610]' : 'bg-white/95 p-6'
              }`}
            >
              {viewMode === '3d' ? (
                <ErrorBoundary3D
                  fallback={
                    <img
                      src={product.imageUrl || '/snacks/snack.svg'}
                      alt={product.name}
                      className="w-3/4 h-3/4 object-contain"
                    />
                  }
                >
                  <Suspense
                    fallback={
                      <div className="text-xs font-heading text-[#00D9FF] animate-pulse">
                        Loading 3D Display...
                      </div>
                    }
                  >
                    <SnackViewer3D
                      preset={product.modelPreset}
                      accentColor={product.accentColor || '#00D9FF'}
                    />
                  </Suspense>
                </ErrorBoundary3D>
              ) : (
                <img
                  src={product.imageUrl || '/snacks/snack.svg'}
                  alt={product.name}
                  className="w-3/4 h-3/4 object-contain"
                />
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('image')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-display font-bold tracking-wider border transition ${
                  viewMode === 'image'
                    ? 'bg-[#A855F7]/20 border-[#A855F7] text-white'
                    : 'bg-[#050610] border-white/10 text-[#A7AEC2]'
                }`}
              >
                PRODUCT ART
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-display font-bold tracking-wider border flex items-center justify-center gap-1.5 transition ${
                  viewMode === '3d'
                    ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-white'
                    : 'bg-[#050610] border-white/10 text-[#A7AEC2]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                INTERACTIVE 3D
              </button>
            </div>
          </div>

          {/* Right Info */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#00D9FF]/15 border border-[#00D9FF]/40 text-xs font-heading text-[#00D9FF]">
                {product.category?.name}
              </span>
              {product.isSampleData && (
                <span className="px-3 py-1 rounded-full bg-[#A855F7]/15 border border-[#A855F7]/40 text-xs font-heading text-[#A855F7]">
                  Sample Catalog Item
                </span>
              )}
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl text-white">
              {product.name}
            </h1>

            <p className="text-base text-[#A7AEC2] leading-relaxed">{product.description}</p>

            <div className="flex items-baseline gap-4">
              <span className="font-display font-black text-4xl text-white">₹{product.price}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-lg text-[#A7AEC2] line-through">
                  ₹{product.compareAtPrice}
                </span>
              )}
              <span
                className={`ml-auto text-sm font-heading font-semibold ${
                  outOfStock ? 'text-[#FF36C9]' : 'text-[#00D9FF]'
                }`}
              >
                {unavailable
                  ? 'Currently Unavailable'
                  : outOfStock
                  ? 'Out of Stock'
                  : `${product.stock} units available`}
              </span>
            </div>

            {/* Extra Cheese Add-On */}
            {product.extraCheeseAvailable && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => setExtraCheese((v) => !v)}
                className={`px-4 py-2.5 rounded-xl text-xs font-heading font-bold border transition disabled:opacity-40 ${
                  extraCheese
                    ? 'bg-[#FF762E]/20 border-[#FF762E] text-[#FF762E]'
                    : 'bg-[#050610] border-[#A855F7]/40 text-[#A7AEC2] hover:border-[#00D9FF] hover:text-white'
                }`}
              >
                {extraCheese
                  ? `✓ Extra Cheese Added (+₹${product.extraCheesePrice ?? 10})`
                  : `+ Add Extra Cheese (+₹${product.extraCheesePrice ?? 10})`}
              </button>
            )}

            {/* Quantity & Add */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center rounded-2xl bg-[#050610] border border-white/15 px-3 py-2">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#A7AEC2] hover:text-white disabled:opacity-30"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-display font-bold text-lg">{qty}</span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="p-2 text-[#A7AEC2] hover:text-white disabled:opacity-30"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock || busy}
                onClick={() => addToCart(product, qty, extraCheese)}
                className="flex-1 min-w-[200px] py-4 px-6 rounded-2xl bg-[#FF762E] hover:bg-[#ff8647] disabled:bg-white/10 disabled:text-[#A7AEC2] text-white font-display font-bold text-sm tracking-widest flex items-center justify-center gap-2 shadow-neon-orange transition-all"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>
                  {unavailable ? 'CURRENTLY UNAVAILABLE' : outOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2.5 text-xs text-[#A7AEC2]">
                <Banknote className="w-4 h-4 text-[#FF762E]" />
                <span>Cash on Delivery (COD) Only</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#A7AEC2]">
                <ShieldCheck className="w-4 h-4 text-[#00D9FF]" />
                <span>Hostel Room Delivery Only</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
