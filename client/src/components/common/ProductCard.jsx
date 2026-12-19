import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ShoppingCart, Sparkles } from 'lucide-react';
import TiltCard from '../three/TiltCard';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product }) {
  const [qty, setQty] = useState(1);
  const [extraCheese, setExtraCheese] = useState(false);
  const { addToCart, busy } = useCart();

  const unavailable = !product.isAvailable;
  const outOfStock = unavailable || product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= (product.lowStockThreshold ?? 5);

  const handleAdd = async () => {
    if (outOfStock) return;
    await addToCart(product, qty, extraCheese);
    setQty(1);
  };

  return (
    <TiltCard
      glowColor={product.accentColor || '#A855F7'}
      className="group relative rounded-2xl bg-[#101426] border border-white/10 hover:border-[#A855F7]/60 p-4 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Badges */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-heading uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#050610] border border-white/10 text-[#00D9FF]">
          {product.category?.name || 'Snack'}
        </span>
        {product.isSampleData && (
          <span className="text-[10px] font-heading uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#A855F7]/15 border border-[#A855F7]/40 text-[#A855F7] flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Sample
          </span>
        )}
      </div>

      {/* Product Visual */}
      <Link to={`/snacks/${product.slug || product._id}`} className="block relative mb-4">
        <div className="aspect-square rounded-xl bg-white/95 border border-white/15 overflow-hidden flex items-center justify-center p-3 shadow-inner">
          <img
            src={product.imageUrl || '/snacks/snack.svg'}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        {outOfStock && (
          <div className="absolute inset-0 rounded-xl bg-[#050610]/75 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-[#FF36C9]/20 border border-[#FF36C9] text-[#FF36C9] font-display text-xs font-bold tracking-widest">
              {unavailable ? 'UNAVAILABLE' : 'OUT OF STOCK'}
            </span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex-1 flex flex-col">
        <Link
          to={`/snacks/${product.slug || product._id}`}
          className="font-heading font-bold text-base text-white group-hover:text-[#00D9FF] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-xs text-[#A7AEC2] mt-1 line-clamp-2 flex-1">{product.description}</p>

        {/* Price & Stock */}
        <div className="flex items-baseline justify-between mt-4 mb-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-xl text-white">₹{product.price}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#A7AEC2] line-through">₹{product.compareAtPrice}</span>
            )}
          </div>
          <span
            className={`text-xs font-heading ${
              outOfStock
                ? 'text-[#FF36C9]'
                : lowStock
                ? 'text-[#FF762E]'
                : 'text-[#00D9FF]'
            }`}
          >
            {outOfStock
              ? 'Unavailable'
              : lowStock
              ? `Only ${product.stock} left`
              : `${product.stock} in stock`}
          </span>
        </div>

        {/* Extra Cheese Add-On Option for Noodle/Pasta items */}
        {product.extraCheeseAvailable && (
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => setExtraCheese((v) => !v)}
            className={`mb-3 w-full py-1.5 px-3 rounded-xl text-[11px] font-heading font-bold border transition disabled:opacity-40 ${
              extraCheese
                ? 'bg-[#FF762E]/20 border-[#FF762E] text-[#FF762E]'
                : 'bg-[#050610] border-[#A855F7]/35 text-[#A7AEC2] hover:border-[#00D9FF] hover:text-white'
            }`}
          >
            {extraCheese
              ? `✓ Extra Cheese (+₹${product.extraCheesePrice ?? 10})`
              : `+ Add Extra Cheese (₹${product.extraCheesePrice ?? 10})`}
          </button>
        )}

        {/* Quantity + Add to Cart */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl bg-[#050610] border border-white/10 px-1.5 py-1">
            <button
              type="button"
              disabled={outOfStock || qty <= 1}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="p-1 text-[#A7AEC2] hover:text-white disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-bold">{qty}</span>
            <button
              type="button"
              disabled={outOfStock || qty >= product.stock}
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              className="p-1 text-[#A7AEC2] hover:text-white disabled:opacity-30"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={outOfStock || busy}
            onClick={handleAdd}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#FF762E] hover:bg-[#ff8748] disabled:bg-white/10 disabled:text-[#A7AEC2] disabled:cursor-not-allowed text-white font-display font-bold text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-neon-orange/60 transition-all active:scale-95"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{unavailable ? 'UNAVAILABLE' : outOfStock ? 'SOLD OUT' : 'ADD TO CART'}</span>
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
