import React from 'react';
import { Settings, Bell, Shield, Globe } from 'lucide-react';

const SettingsPage: React.FC = () => (
  <div className="page-container max-w-2xl">
    <div className="mb-8">
      <h1 className="section-header">Settings</h1>
      <p className="text-gray-500">Configure your CurricuForge preferences.</p>
    </div>

    <div className="space-y-5">
      {[
        {
          icon: <Bell size={18} className="text-primary-600" />,
          title: 'Notifications',
          desc: 'Email notifications when curriculum generation completes',
          setting: true,
        },
        {
          icon: <Globe size={18} className="text-primary-600" />,
          title: 'Default Language',
          desc: 'Set the default language for generated curricula',
          select: ['English', 'Spanish', 'French', 'Arabic', 'Chinese'],
        },
        {
          icon: <Shield size={18} className="text-primary-600" />,
          title: 'Two-Factor Authentication',
          desc: 'Add an extra layer of security to your account',
          setting: false,
          comingSoon: true,
        },
      ].map((item) => (
        <div key={item.title} className="card flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-50 rounded-lg flex-shrink-0">{item.icon}</div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-900">{item.title}</p>
                {item.comingSoon && <span className="badge bg-yellow-100 text-yellow-700 text-xs">Coming Soon</span>}
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
            </div>
          </div>
          {item.setting !== undefined && !item.comingSoon && (
            <div className={`relative inline-flex h-6 w-11 cursor-pointer rounded-full transition-colors ${item.setting ? 'bg-primary-600' : 'bg-gray-300'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${item.setting ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          )}
          {item.select && (
            <select className="input w-32">
              {item.select.map(s => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
      ))}
    </div>
  </div>
);

export default SettingsPage;
