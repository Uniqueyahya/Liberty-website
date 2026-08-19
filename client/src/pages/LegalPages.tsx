import React from 'react';

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-extrabold text-2xl text-gray-900">Privacy Policy</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>Last updated: August 2026</p>
        <h2 className="font-bold text-sm text-gray-900">1. Information We Collect</h2>
        <p>Liberty Electronics collects customer names, delivery addresses, telephone numbers, and email addresses solely for order processing, logistics delivery, and transactional notifications.</p>
        <h2 className="font-bold text-sm text-gray-900">2. Payment Security</h2>
        <p>We do not store complete credit card or debit card credentials on our servers. All transactions are securely routed through PCI-DSS certified payment processors (Zzipi Payments).</p>
      </div>
    </div>
  );
};

export const TermsOfService: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-extrabold text-2xl text-gray-900">Terms of Service</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>Last updated: August 2026</p>
        <h2 className="font-bold text-sm text-gray-900">1. Order Placement and Acceptance</h2>
        <p>By placing an order on Liberty Electronics, you agree that all provided delivery details are accurate. We reserve the right to verify payment references prior to package dispatch.</p>
        <h2 className="font-bold text-sm text-gray-900">2. Pricing and Availability</h2>
        <p>All prices are quoted in Nigerian Naira (NGN). We strive to maintain accurate stock availability. In the rare event of inventory discrepancy, customers are offered an instant replacement or complete refund.</p>
      </div>
    </div>
  );
};

export const ShippingPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-extrabold text-2xl text-gray-900">Shipping and Delivery Policy</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-4 text-xs text-gray-700 leading-relaxed">
        <h2 className="font-bold text-sm text-gray-900">Delivery Timelines</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Lagos State:</strong> 1 - 2 business days.</li>
          <li><strong>Abuja (FCT), Port Harcourt, Ibadan, Enugu:</strong> 2 - 3 business days.</li>
          <li><strong>Other States:</strong> 3 - 5 business days via regional courier partners.</li>
        </ul>
      </div>
    </div>
  );
};

export const ReturnPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-extrabold text-2xl text-gray-900">Return and Warranty Policy</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-4 text-xs text-gray-700 leading-relaxed">
        <p>Liberty Electronics offers a 7-day return policy for unopened items and a 12-month standard warranty on all charging electronics against manufacturer defects.</p>
      </div>
    </div>
  );
};
