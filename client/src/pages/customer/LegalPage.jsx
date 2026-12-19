import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function LegalPage({ type = 'terms' }) {
  const isTerms = type === 'terms';

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-heading text-[#A7AEC2] hover:text-[#00D9FF] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to NIGHTBITEZZ
        </Link>

        <div className="glass-panel rounded-3xl p-8 space-y-5">
          <h1 className="font-display font-black text-3xl">
            {isTerms ? 'TERMS OF SERVICE' : 'PRIVACY POLICY'}
          </h1>
          {isTerms ? (
            <div className="space-y-4 text-sm text-[#A7AEC2] leading-relaxed">
              <p>
                NIGHTBITEZZ operates exclusively for campus hostel residents during configured
                late-night hours (default 10:00 PM – 3:00 AM IST).
              </p>
              <p>
                All orders are fulfilled strictly via Cash on Delivery (COD) at the selected
                configured hostel and room number. Inventory is reserved upon order placement.
              </p>
              <p>
                Orders placed with inaccurate hostel or room information may be rejected by store
                operations.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-[#A7AEC2] leading-relaxed">
              <p>
                NIGHTBITEZZ collects only the minimum information required to authenticate your
                player account and deliver snacks to your hostel room (name, email/phone, hostel
                block, and room number).
              </p>
              <p>
                Passwords are salted and hashed with bcrypt, and authentication sessions are secured
                with HTTP-only cookies and signed tokens.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
