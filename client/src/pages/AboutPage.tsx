import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Clock, Award } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold text-[#1E40AF] uppercase tracking-wider">
          Company Overview
        </span>
        <h1 className="font-extrabold text-3xl text-gray-900">
          About Liberty Electronics
        </h1>
        <p className="text-xs text-gray-500 max-w-lg mx-auto">
          Delivering genuine mobile accessories, certified GaN chargers, and consumer electronics in Nigeria.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-6 text-xs text-gray-700 leading-relaxed">
        <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100">
          Our Story
        </h2>
        <p>
          Founded in Lagos, Nigeria, Liberty Electronics is dedicated to providing phone users and technology enthusiasts with dependable, tested electronics. In a market flooded with substandard charging equipment, we source certified MagSafe charging docks, GaN fast power adapters, reinforced braided cables, and military-grade drop-tested phone cases directly from trusted international manufacturers.
        </p>
        <p>
          Our operations hub in Computer Village, Ikeja, enables fast dispatch across all 36 Nigerian states and the Federal Capital Territory (Abuja).
        </p>

        <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pt-4 pb-2 border-b border-gray-100">
          Quality Standards
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#F8F9FA] rounded-md border border-gray-100 space-y-1">
            <p className="font-bold text-gray-900">100% Tested Authentic Hardware</p>
            <p className="text-gray-600">Every charger and power bank is bench-tested for thermal stability and overvoltage protection.</p>
          </div>
          <div className="p-4 bg-[#F8F9FA] rounded-md border border-gray-100 space-y-1">
            <p className="font-bold text-gray-900">Direct Warranty Support</p>
            <p className="text-gray-600">All electronics are backed by a minimum 12-month standard replacement warranty.</p>
          </div>
        </div>

        <div className="pt-4 text-center">
          <Link
            to="/shop"
            className="inline-block px-6 py-2.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
};
