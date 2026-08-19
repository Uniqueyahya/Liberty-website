import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { WhatsAppButton } from '../components/common/WhatsAppButton';

export const ContactPage: React.FC = () => {
  const { success, error } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/contact', {
        name,
        email,
        phone,
        subject,
        message,
      });
      success('Thank you! Your message has been sent to our customer care team.');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      error(err.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="text-center space-y-2">
        <h1 className="font-extrabold text-3xl text-gray-900">
          Contact Customer Care
        </h1>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Have an inquiry regarding our products, wholesale orders, or your delivery? Reach out to us.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Info Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
            <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900 pb-3 border-b border-gray-100">
              Store Information
            </h2>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Physical Store</p>
                  <p className="text-gray-600">Computer Village, Ikeja, Lagos, Nigeria</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Telephone Lines</p>
                  <p className="text-gray-600">+234 803 123 4567</p>
                  <p className="text-gray-600">+234 809 988 7766</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Email Support</p>
                  <p className="text-gray-600">sales@libertyelectronics.ng</p>
                  <p className="text-gray-600">support@libertyelectronics.ng</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900">Working Hours</p>
                  <p className="text-gray-600">Monday - Saturday: 8:00 AM - 6:30 PM</p>
                  <p className="text-gray-600">Sunday: Closed (Online orders processed)</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <WhatsAppButton
                isFloating={false}
                phone="2348031234567"
                message="Hello Liberty Electronics, I need help with an order."
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Right Form Column (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-6">
          <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900 pb-3 border-b border-gray-100">
            Send an Inquiry
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Order Tracking or Product Warranty"
                  className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Message *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider rounded-md transition-colors"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
