import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../common/ProductCard';

export default function FeaturedProducts({ products = [], loading, sectionRef }) {
  return (
    <section ref={sectionRef} id="featured-snacks" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-heading uppercase tracking-[0.25em] text-[#FF762E] mb-2">
              MOST LOOTED AFTER MIDNIGHT
            </p>
            <h2 className="font-display font-black text-2xl sm:text-4xl tracking-wide">
              PLAYER <span className="neon-text-gradient">FAVOURITES</span>
            </h2>
          </div>
          <Link
            to="/snacks"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101426] border border-[#A855F7]/35 hover:border-[#00D9FF] text-xs font-display font-bold tracking-wider text-white transition"
          >
            <span>ALL SNACKS</span>
            <ArrowRight className="w-4 h-4 text-[#00D9FF]" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 rounded-2xl bg-[#101426] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl bg-[#101426] border border-white/10 p-10 text-center">
            <p className="font-heading text-lg text-white">No snacks available right now.</p>
            <p className="text-sm text-[#A7AEC2] mt-1">Check back soon for a fresh midnight restock.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
