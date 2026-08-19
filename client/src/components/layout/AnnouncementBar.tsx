import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { BusinessSettingsDTO } from '@shared/types';
import { DEFAULT_BUSINESS_SETTINGS } from '@shared/constants';

export const AnnouncementBar: React.FC = () => {
  const [settings, setSettings] = useState<BusinessSettingsDTO>(DEFAULT_BUSINESS_SETTINGS);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.data?.settings) {
          setSettings(res.data.data.settings);
        }
      } catch {
        // Fallback to default
      }
    };
    fetchSettings();
  }, []);

  if (!settings.announcementBar?.enabled) return null;

  // Clean, solid top bar without gradients or emojis
  const cleanText = (settings.announcementBar.text || 'Fast Nationwide Delivery Across Nigeria | Free Delivery in Lagos on Orders Over ₦50,000')
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F018}-\u{1F270}\u{2388}\u{2B05}-\u{2B07}\u{2B12}-\u{2B13}\u{2B1B}-\u{2B1C}\u{2B50}\u{2B55}]/gu, '')
    .trim();

  return (
    <div className="bg-[#1E40AF] text-white text-xs font-medium py-2 px-4 text-center border-b border-[#1E3A8A]">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
        <span>{cleanText}</span>
        <span className="hidden md:inline text-blue-200">|</span>
        <span className="hidden md:inline text-blue-100">
          Support: {settings.phone}
        </span>
      </div>
    </div>
  );
};
