import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Banknote, Mail, Phone, MessageSquare } from 'lucide-react';
import CyberWolf2D from './CyberWolf2D';
import { useStore } from '../../context/StoreContext';

export default function Footer() {
  const { storeStatus } = useStore();

  return (
    <footer className="relative border-t border-[#A855F7]/20 bg-[#050610] pt-14 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CyberWolf2D className="w-11 h-11" />
              <div>
                <h3 className="font-display font-black text-xl tracking-[0.16em]">
                  NIGHT<span className="text-[#00D9FF]">BITEZZ</span>
                </h3>
                <p className="text-xs font-heading tracking-[0.2em] text-[#A855F7] uppercase">
                  CRAVINGS DON&apos;T SLEEP.
                </p>
              </div>
            </div>
            <p className="text-sm text-[#A7AEC2] leading-relaxed">
              The midnight snack grid built for campus hostel legends. Fueling late-night study
              sessions, ranked queues, and midnight hangouts.
            </p>
          </div>

          {/* Drop Operations */}
          <div className="space-y-3">
            <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-white">
              Operations
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A7AEC2]">
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#00D9FF] shrink-0" />
                <span>
                  {storeStatus.openTimeFormatted} – {storeStatus.closeTimeFormatted} (Nightly)
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#A855F7] shrink-0" />
                <span>{storeStatus.deliveryNote || 'Hostel Delivery Only'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Banknote className="w-4 h-4 text-[#FF762E] shrink-0" />
                <span>{storeStatus.codNote || 'Cash on Delivery (COD) Only'}</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-white">
              Navigate
            </h4>
            <ul className="space-y-2 text-sm text-[#A7AEC2]">
              <li>
                <Link to="/" className="hover:text-[#00D9FF] transition-colors">
                  Home Grid
                </Link>
              </li>
              <li>
                <Link to="/snacks" className="hover:text-[#00D9FF] transition-colors">
                  Explore Snacks
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#00D9FF] transition-colors">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#00D9FF] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#00D9FF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Configurable Support */}
          <div className="space-y-3">
            <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-white">
              Campus Support
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A7AEC2]">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#00D9FF] shrink-0" />
                <span>{storeStatus.contactEmail}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A855F7] shrink-0" />
                <span>{storeStatus.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#FF36C9] shrink-0" />
                <span>{storeStatus.supportHandle}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A7AEC2]">
          <p>© {new Date().getFullYear()} NIGHTBITEZZ. All rights reserved. Hostel delivery only.</p>
          <p className="text-[#A7AEC2]/80">Payment Mode: Cash on Delivery (COD) Only</p>
        </div>
      </div>
    </footer>
  );
}
