import React from 'react';
import { MessageCircle } from 'lucide-react';

interface WhatsAppButtonProps {
  phone?: string;
  message?: string;
  className?: string;
  isFloating?: boolean;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  phone = '2348031234567',
  message = 'Hello Liberty Electronics, I would like to inquire about your products.',
  className = '',
  isFloating = true,
}) => {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  if (isFloating) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Liberty Electronics on WhatsApp"
        className={`fixed bottom-6 right-6 z-30 flex items-center gap-2 bg-[#25D366] text-white px-3.5 py-2.5 rounded-full font-bold text-xs border border-green-600 transition-colors hover:bg-green-600 ${className}`}
      >
        <MessageCircle className="w-4 h-4 fill-white" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-green-600 text-white font-bold text-xs uppercase px-4 py-2.5 rounded-md transition-colors ${className}`}
    >
      <MessageCircle className="w-4 h-4 fill-white" />
      <span>Order / Inquire on WhatsApp</span>
    </a>
  );
};
