import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';

export default function PromoSection({ offers = [] }) {
  return (
    <section className="py-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#101426] via-[#0B1020] to-[#170E2E] border border-[#A855F7]/35 p-8 sm:p-12 relative overflow-hidden hud-corner">
          <div
            className="absolute -right-24 -top-24 w-72 h-72 rounded-full blur-[110px] opacity-30 pointer-events-none"
            style={{ background: '#FF36C9' }}
          />
          <div
            className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full blur-[110px] opacity-25 pointer-events-none"
            style={{ background: '#00D9FF' }}
          />

          <div className="relative z-10 max-w-3xl mb-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A855F7]/15 border border-[#A855F7]/40 text-xs font-display font-bold tracking-widest text-[#A855F7] mb-4">
              <Zap className="w-3.5 h-3.5" />
              MIDNIGHT ARENA DROPS
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl tracking-wide leading-tight">
              THE NIGHT IS YOUNG.{' '}
              <span className="text-[#00D9FF]">THE CRAVINGS ARE REAL.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#A7AEC2] mt-3">
              Active campus offers and midnight snack perks configured directly for hostel drops.
            </p>
          </div>

          {offers.length > 0 ? (
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {offers.map((offer, idx) => (
                <motion.div
                  key={offer._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className="rounded-2xl bg-[#050610]/80 border border-white/10 p-6 flex flex-col justify-between hover:border-[#00D9FF]/50 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className="text-[11px] font-display font-bold tracking-widest px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: `${offer.accentColor || '#A855F7'}22`,
                          color: offer.accentColor || '#A855F7',
                          border: `1px solid ${offer.accentColor || '#A855F7'}55`,
                        }}
                      >
                        {offer.badgeText || 'MIDNIGHT OFFER'}
                      </span>
                      {offer.discountNote && (
                        <span className="text-xs font-heading font-semibold text-[#00D9FF]">
                          {offer.discountNote}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">{offer.title}</h3>
                    <p className="text-sm text-[#A7AEC2] mt-2 leading-relaxed">{offer.subtitle}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-[#A7AEC2]">Valid 10:00 PM – 3:00 AM • COD</span>
                    <Link
                      to="/snacks"
                      className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#FF762E] hover:text-white transition"
                    >
                      <span>CLAIM NOW</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#050610]/70 border border-white/10 p-6">
              <div>
                <h3 className="font-display font-bold text-lg text-white">
                  ZERO DELIVERY FEE ON HOSTEL COD DROPS
                </h3>
                <p className="text-sm text-[#A7AEC2] mt-1">
                  Order between 10 PM and 3 AM and pay Cash on Delivery at your hostel room.
                </p>
              </div>
              <Link
                to="/snacks"
                className="px-6 py-3 rounded-xl bg-[#FF762E] text-white font-display font-bold text-xs tracking-wider shadow-neon-orange"
              >
                ORDER NOW
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
