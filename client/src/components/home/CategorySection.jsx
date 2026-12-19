import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Cookie, Zap, Snowflake, Package, ChevronRight } from 'lucide-react';

const ICON_MAP = {
  Flame,
  Sparkles,
  Cookie,
  Zap,
  Snowflake,
  Package,
};

export default function CategorySection({ categories = [], loading }) {
  return (
    <section className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-heading uppercase tracking-[0.25em] text-[#00D9FF] mb-2">
              LOADOUT SELECTOR
            </p>
            <h2 className="font-display font-black text-2xl sm:text-4xl tracking-wide">
              CHOOSE YOUR <span className="text-[#A855F7]">CRAVING</span>
            </h2>
          </div>
          <Link
            to="/snacks"
            className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-[#00D9FF] hover:text-white transition"
          >
            <span>View Full Grid</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 rounded-2xl bg-[#101426] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, idx) => {
              const Icon = ICON_MAP[cat.icon] || Zap;
              const accent = cat.accentColor || '#A855F7';
              return (
                <motion.div
                  key={cat._id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <Link
                    to={`/snacks?category=${cat.slug}`}
                    className="group block h-full rounded-2xl bg-[#101426] border border-white/10 hover:border-[#00D9FF]/60 p-5 transition-all duration-300 hover:-translate-y-1.5 relative overflow-hidden"
                    style={{
                      boxShadow: `0 0 0 1px rgba(255,255,255,0.04)`,
                    }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `${accent}22`,
                        border: `1px solid ${accent}55`,
                      }}
                    >
                      <Icon className="w-6 h-6" style={{ color: accent }} />
                    </div>
                    <h3 className="font-heading font-bold text-sm sm:text-base text-white group-hover:text-[#00D9FF] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#A7AEC2] mt-1.5 line-clamp-2">
                      {cat.description || 'Midnight snacks ready to drop'}
                    </p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
