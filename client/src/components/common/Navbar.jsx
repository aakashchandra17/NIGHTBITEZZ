import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, Clock } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import CyberWolf2D from './CyberWolf2D';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, customer } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { storeStatus } = useStore();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-heading font-medium tracking-wide transition-colors ${
      isActive ? 'text-[#00D9FF]' : 'text-[#A7AEC2] hover:text-white'
    }`;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3' : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <CyberWolf2D className="w-10 h-10 transition-transform duration-300 group-hover:scale-105" />
          <div>
            <span className="font-display font-black text-lg sm:text-xl tracking-[0.16em] text-white block leading-none">
              NIGHT<span className="text-[#00D9FF]">BITEZZ</span>
            </span>
            <span className="text-[10px] tracking-[0.22em] text-[#A855F7] font-heading uppercase">
              Cravings Don&apos;t Sleep
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/snacks" className={navLinkClass}>
            Explore Snacks
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            My Orders
          </NavLink>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="text-sm font-heading font-medium tracking-wide text-[#A7AEC2] hover:text-white transition-colors"
          >
            Cart
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Live Store Availability Pill */}
          <div
            className={`hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading border ${
              storeStatus.isOpen
                ? 'bg-[#00D9FF]/10 border-[#00D9FF]/40 text-[#00D9FF]'
                : 'bg-[#FF36C9]/10 border-[#FF36C9]/40 text-[#FF36C9]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                storeStatus.isOpen ? 'bg-[#00D9FF] animate-pulse' : 'bg-[#FF36C9]'
              }`}
            />
            <span>{storeStatus.isOpen ? 'LIVE NOW' : 'CLOSED'}</span>
            <span className="text-[#A7AEC2] flex items-center gap-1 ml-1">
              <Clock className="w-3 h-3" />
              {storeStatus.openTimeFormatted} – {storeStatus.closeTimeFormatted}
            </span>
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Cart"
            className="relative p-2.5 rounded-xl bg-[#101426]/90 border border-[#A855F7]/30 hover:border-[#00D9FF] transition-all hover:shadow-neon-blue"
          >
            <ShoppingBag className="w-5 h-5 text-white" />
            {cart.itemCount > 0 && (
              <motion.span
                key={cart.itemCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#FF762E] text-white text-[11px] font-bold flex items-center justify-center shadow-neon-orange"
              >
                {cart.itemCount}
              </motion.span>
            )}
          </button>

          {/* Login / Account */}
          <Link
            to={isAuthenticated ? '/account' : '/login'}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101426]/90 border border-[#A855F7]/35 hover:border-[#A855F7] text-sm font-heading font-medium text-white transition-all hover:shadow-neon-purple"
          >
            <User className="w-4 h-4 text-[#00D9FF]" />
            <span>{isAuthenticated ? customer?.name?.split(' ')[0] : 'Login'}</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden p-2.5 rounded-xl bg-[#101426]/90 border border-[#A855F7]/30 text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="md:hidden glass-nav mt-2 mx-4 rounded-2xl p-4 flex flex-col gap-3 border border-[#A855F7]/30"
          >
            <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10">
              <span className={storeStatus.isOpen ? 'text-[#00D9FF]' : 'text-[#FF36C9]'}>
                ● {storeStatus.isOpen ? 'STORE LIVE' : 'STORE CLOSED'}
              </span>
              <span className="text-[#A7AEC2]">
                {storeStatus.openTimeFormatted} – {storeStatus.closeTimeFormatted}
              </span>
            </div>
            <Link to="/" className="py-2 text-sm font-heading text-white">
              Home
            </Link>
            <Link to="/snacks" className="py-2 text-sm font-heading text-white">
              Explore Snacks
            </Link>
            <Link to="/orders" className="py-2 text-sm font-heading text-white">
              My Orders
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setDrawerOpen(true);
              }}
              className="py-2 text-left text-sm font-heading text-white"
            >
              Cart ({cart.itemCount})
            </button>
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="mt-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#00D9FF] text-center text-sm font-heading font-bold text-white"
            >
              {isAuthenticated ? `Account (${customer?.name})` : 'Login / Register'}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
