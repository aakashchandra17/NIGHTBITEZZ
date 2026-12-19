import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, Banknote, Sparkles } from 'lucide-react';
import CyberWolf2D from '../common/CyberWolf2D';
import ErrorBoundary3D from '../three/ErrorBoundary3D';
import { useStore } from '../../context/StoreContext';

const HeroScene3D = lazy(() => import('../three/HeroScene3D'));

export default function HeroSection({ onOrderNow }) {
  const { storeStatus } = useStore();
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;
    if (!reduced && !isSmall) {
      setEnable3D(true);
    }
  }, []);

  const fallback2D = (
    <div className="relative flex flex-col items-center justify-center py-10">
      <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-[#A855F7]/25 via-[#00D9FF]/15 to-transparent border border-[#A855F7]/40 flex items-center justify-center animate-float-slow shadow-neon-purple">
        <CyberWolf2D className="w-44 h-44" showHalo />
      </div>
    </div>
  );

  return (
    <section className="relative min-h-[92vh] pt-28 pb-16 overflow-hidden flex items-center">
      {/* Ambient Background Layers */}
      <div className="absolute inset-0 cyber-grid opacity-40 pointer-events-none" />
      <div
        className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full blur-[140px] opacity-30 pointer-events-none"
        style={{ background: '#A855F7' }}
      />
      <div
        className="absolute top-1/4 -right-32 w-[480px] h-[480px] rounded-full blur-[140px] opacity-25 pointer-events-none"
        style={{ background: '#00D9FF' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Live Store Availability HUD Pill */}
          <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-2xl glass-panel">
            <span
              className={`inline-flex items-center gap-2 text-xs font-display font-bold tracking-wider ${
                storeStatus.isOpen ? 'text-[#00D9FF]' : 'text-[#FF36C9]'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  storeStatus.isOpen ? 'bg-[#00D9FF] animate-ping' : 'bg-[#FF36C9]'
                }`}
              />
              {storeStatus.isOpen ? 'STORE ONLINE' : 'STORE CLOSED'}
            </span>
            <span className="text-white/20">|</span>
            <span className="text-xs font-heading text-[#A7AEC2] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#A855F7]" />
              {storeStatus.openTimeFormatted} – {storeStatus.closeTimeFormatted}
            </span>
            {!storeStatus.isOpen && (
              <span className="text-xs text-[#FF762E] font-heading">
                ({storeStatus.nextOpeningLabel})
              </span>
            )}
          </div>

          <div className="space-y-3">
            <p className="font-heading text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-[#00D9FF] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A855F7]" />
              MIDNIGHT HOSTEL SNACK UNIVERSE
            </p>
            <h1 className="font-display font-black text-4xl sm:text-5xl xl:text-6xl tracking-tight leading-[1.06]">
              CRAVINGS DON&apos;T{' '}
              <span className="neon-text-gradient block sm:inline">SLEEP.</span>
            </h1>
            <h2 className="font-heading font-bold text-lg sm:text-2xl text-[#A855F7] tracking-wide">
              LEVEL UP YOUR MIDNIGHT SNACK GAME.
            </h2>
          </div>

          <p className="text-base sm:text-lg text-[#A7AEC2] max-w-xl leading-relaxed">
            Your favourite snacks, chocolates and midnight cravings delivered straight to your
            hostel.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onOrderNow}
              className="px-7 py-4 rounded-2xl bg-[#FF762E] hover:bg-[#ff8646] text-white font-display font-bold text-sm tracking-widest flex items-center gap-2.5 shadow-neon-orange transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <span>ORDER NOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/snacks"
              className="px-7 py-4 rounded-2xl bg-[#101426]/90 border border-[#00D9FF]/45 hover:border-[#00D9FF] text-white font-display font-bold text-sm tracking-widest flex items-center gap-2 shadow-neon-blue/40 hover:shadow-neon-blue transition-all hover:-translate-y-0.5"
            >
              <span>EXPLORE SNACKS</span>
            </Link>
          </div>

          {/* Quick Trust Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#101426]/70 border border-white/10 flex items-center gap-2 text-xs text-[#A7AEC2]">
              <MapPin className="w-4 h-4 text-[#00D9FF] shrink-0" />
              <span>Hostel Delivery Only</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#101426]/70 border border-white/10 flex items-center gap-2 text-xs text-[#A7AEC2]">
              <Banknote className="w-4 h-4 text-[#FF762E] shrink-0" />
              <span>Cash on Delivery Only</span>
            </div>
            <div className="col-span-2 sm:col-span-1 px-3.5 py-2.5 rounded-xl bg-[#101426]/70 border border-white/10 flex items-center gap-2 text-xs text-[#A7AEC2]">
              <Clock className="w-4 h-4 text-[#A855F7] shrink-0" />
              <span>10 PM – 3 AM Drop</span>
            </div>
          </div>
        </motion.div>

        {/* Right 3D Wolf & Midnight City Canvas */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="lg:col-span-6 h-[380px] sm:h-[460px] lg:h-[540px] relative rounded-3xl overflow-hidden border border-[#A855F7]/25 bg-gradient-to-b from-[#0B1020]/60 to-[#050610]/80 shadow-neon-purple/40 hud-corner"
        >
          {enable3D ? (
            <ErrorBoundary3D fallback={fallback2D}>
              <Suspense fallback={fallback2D}>
                <HeroScene3D />
              </Suspense>
            </ErrorBoundary3D>
          ) : (
            fallback2D
          )}

          {/* Subtle HUD Overlay Label */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-heading tracking-widest text-[#A7AEC2] pointer-events-none">
            <span className="px-2.5 py-1 rounded-lg bg-[#050610]/80 border border-white/10">
              UNIT: CYBER-WOLF // 01
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#050610]/80 border border-[#00D9FF]/30 text-[#00D9FF]">
              {enable3D ? 'MOVE CURSOR TO INTERACT' : 'NIGHTBITEZZ MASCOT'}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
