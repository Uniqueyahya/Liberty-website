import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CreditCard, CheckCircle2, XCircle, ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import { api } from '../services/api';
import { formatPrice } from '../utils/formatters';

export const PaymentSimulation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const reference = searchParams.get('reference') || '';
  const orderNumber = searchParams.get('orderNumber') || '';
  const amountStr = searchParams.get('amount') || '0';
  const amount = Number(amountStr);

  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<'CARD' | 'TRANSFER' | 'USSD'>('CARD');

  const handleSimulateSuccess = async () => {
    try {
      setLoading(true);
      await api.post('/payments/verify', {
        reference,
        status: 'SUCCESSFUL',
      });
      navigate(`/order-success?orderNumber=${orderNumber}&reference=${reference}`);
    } catch (err) {
      console.error('Payment callback simulation failed:', err);
      navigate(`/order-success?orderNumber=${orderNumber}&reference=${reference}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateCancel = () => {
    navigate('/checkout');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 rounded-lg max-w-md w-full p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 pb-4 border-b border-gray-100">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-[#1E40AF] text-xs font-bold rounded">
            <Lock className="w-3.5 h-3.5" />
            <span>Zzipi Payment Sandbox</span>
          </div>
          <h1 className="font-extrabold text-xl text-gray-900">
            Liberty Electronics Checkout
          </h1>
          <p className="text-xs text-gray-500 font-mono">
            Ref: {reference || 'ZZIPI-LE-DEMO'}
          </p>
        </div>

        {/* Amount */}
        <div className="bg-[#F8F9FA] p-4 rounded-md border border-gray-100 text-center">
          <span className="text-xs text-gray-500">Total Payable Amount</span>
          <p className="font-extrabold text-2xl text-gray-900 mt-0.5">
            {formatPrice(amount)}
          </p>
        </div>

        {/* Payment Methods */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700">Choose Test Channel</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'CARD', label: 'Debit Card' },
              { id: 'TRANSFER', label: 'Transfer' },
              { id: 'USSD', label: 'USSD' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id as any)}
                className={`py-2 px-3 rounded-md text-xs font-bold border transition-colors ${
                  method === m.id
                    ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleSimulateSuccess}
            disabled={loading}
            className="w-full py-3 px-4 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{loading ? 'Confirming Payment...' : `Complete Test Payment (${formatPrice(amount)})`}</span>
          </button>

          <button
            onClick={handleSimulateCancel}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-md border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold text-xs uppercase transition-colors"
          >
            Cancel and Return
          </button>
        </div>
      </div>
    </div>
  );
};
