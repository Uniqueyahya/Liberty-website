import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#111827] text-gray-300 border-t border-gray-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo variant="white" />
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm">
              Liberty Electronics is an electronics and premium mobile accessories store based in Lagos, Nigeria. Delivering authentic devices, certified MagSafe chargers, protective cases, and audio accessories nationwide.
            </p>
            <div className="text-gray-400 text-xs space-y-1">
              <p><strong className="text-white">Store Address:</strong> Computer Village, Ikeja, Lagos, Nigeria</p>
              <p><strong className="text-white">Phone:</strong> +234 803 123 4567 / +234 809 988 7766</p>
              <p><strong className="text-white">Email:</strong> sales@libertyelectronics.ng</p>
            </div>
          </div>

          {/* Quick Shop */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              Shop Categories
            </p>
            <ul className="space-y-2">
              <li>
                <Link to="/shop?category=cases" className="hover:text-white transition-colors">
                  Phone Cases
                </Link>
              </li>
              <li>
                <Link to="/shop?category=magsafe" className="hover:text-white transition-colors">
                  MagSafe Accessories
                </Link>
              </li>
              <li>
                <Link to="/shop?category=chargers" className="hover:text-white transition-colors">
                  GaN Fast Chargers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=power-banks" className="hover:text-white transition-colors">
                  Power Banks
                </Link>
              </li>
              <li>
                <Link to="/shop?category=apple-watch-straps" className="hover:text-white transition-colors">
                  Apple Watch Straps
                </Link>
              </li>
              <li>
                <Link to="/shop?category=cables" className="hover:text-white transition-colors">
                  Fast Charging Cables
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              Customer Support
            </p>
            <ul className="space-y-2">
              <li>
                <Link to="/orders/track" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-white transition-colors">
                  Shipping and Delivery
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-white transition-colors">
                  Returns and Refunds
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Admin */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              Company and Policies
            </p>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Liberty
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors text-blue-400">
                  Staff Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500 text-[11px]">
          <p>&copy; {new Date().getFullYear()} Liberty Electronics Nigeria. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Prices in Nigerian Naira (NGN)</span>
            <span>-</span>
            <span>Secured with Zzipi Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
