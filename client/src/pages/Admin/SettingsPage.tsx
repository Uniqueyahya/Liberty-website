import React, { useState, useEffect } from 'react';
import { Save, Phone } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { BusinessSettingsDTO } from '@shared/types';
import { DEFAULT_BUSINESS_SETTINGS } from '@shared/constants';

export const AdminSettingsPage: React.FC = () => {
  const { success, error } = useToast();
  const [settings, setSettings] = useState<BusinessSettingsDTO>(DEFAULT_BUSINESS_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await api.get('/settings');
        if (res.data.data?.settings) {
          setSettings(res.data.data.settings);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put('/admin/settings', settings);
      success('Store business settings saved successfully');
    } catch (err: any) {
      error(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Store Configuration
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Update contact phone, WhatsApp line, address, and announcement banner
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
        {/* Contact Info Card */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
          <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#1E40AF]" />
            <span>Store Contact & WhatsApp</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Customer Care Phone
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                WhatsApp Phone Number
              </label>
              <input
                type="text"
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Store Physical Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
          </div>
        </div>

        {/* Top Announcement Bar Card */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
          <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900 pb-3 border-b border-gray-100">
            Top Announcement Bar
          </h2>

          <div className="space-y-3">
            <label className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.announcementBar?.enabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcementBar: { ...settings.announcementBar, enabled: e.target.checked },
                  })
                }
                className="rounded text-[#1E40AF]"
              />
              <span>Display Top Announcement Banner</span>
            </label>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Banner Message Text
              </label>
              <input
                type="text"
                value={settings.announcementBar?.text || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcementBar: { ...settings.announcementBar, text: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
