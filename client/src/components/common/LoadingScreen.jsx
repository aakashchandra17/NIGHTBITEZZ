import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CyberWolf2D from './CyberWolf2D';

export default function LoadingScreen() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem('nb_intro_shown');
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('nb_intro_shown', '1');
    const timer = setTimeout(() => setVisible(false), 950);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-0 z-[100] bg-[#050610] flex flex-col items-center justify-center cyber-grid"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center gap-4"
          >
            <CyberWolf2D className="w-24 h-24" showHalo />
            <div className="font-display text-2xl tracking-[0.28em] font-black neon-text-gradient">
              NIGHTBITEZZ
            </div>
            <div className="w-48 h-1 rounded-full bg-[#101426] overflow-hidden border border-[#A855F7]/30">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-[#A855F7] via-[#00D9FF] to-[#FF36C9]"
              />
            </div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#A7AEC2]">
              Initializing Midnight Grid...
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
