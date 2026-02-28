import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { User, Bell, Shield, Palette, Globe, Save, Camera } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { currentUser, currentRole } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    full_name: currentUser?.full_name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    specialization: currentUser?.specialization || '',
  });
  const [notifications, setNotifications] = useState({
    email_appointments: true, email_prescriptions: true, email_marketing: false,
    push_appointments: true, push_reminders: true, push_updates: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
    { id: 'security', label: 'Security', icon: <Shield size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500">Manage your account and preferences</p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Tabs */}
        <div className="lg:w-56 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
              }`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="text-base font-semibold text-gray-900">Profile Information</h3>
              
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold relative group">
                  {currentUser?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                    <Camera size={20} className="text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{currentUser?.full_name}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentRole}</p>
                  <button className="text-xs text-blue-600 hover:text-blue-700 mt-1 font-medium">Change avatar</button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input value={profile.full_name} onChange={e => setProfile({ ...profile, full_name: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                {currentRole === 'doctor' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                    <input value={profile.specialization} onChange={e => setProfile({ ...profile, specialization: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                )}
              </div>

              <button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                <Save size={16} /> {saved ? 'Saved!' : 'Save Changes'}
              </button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-base font-semibold text-gray-900">Notification Preferences</h3>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Email Notifications</h4>
                <div className="space-y-3">
                  {[
                    { key: 'email_appointments', label: 'Appointment reminders and updates' },
                    { key: 'email_prescriptions', label: 'Prescription notifications' },
                    { key: 'email_marketing', label: 'Marketing and promotional emails' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-600">{item.label}</span>
                      <button
                        onClick={() => setNotifications({ ...notifications, [item.key]: !(notifications as any)[item.key] })}
                        className={`relative w-10 h-5 rounded-full transition-colors ${(notifications as any)[item.key] ? 'bg-blue-600' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(notifications as any)[item.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                      </button>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Push Notifications</h4>
                <div className="space-y-3">
                  {[
                    { key: 'push_appointments', label: 'Appointment alerts' },
                    { key: 'push_reminders', label: 'Medication reminders' },
                    { key: 'push_updates', label: 'System updates' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-600">{item.label}</span>
                      <button
                        onClick={() => setNotifications({ ...notifications, [item.key]: !(notifications as any)[item.key] })}
                        className={`relative w-10 h-5 rounded-full transition-colors ${(notifications as any)[item.key] ? 'bg-blue-600' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(notifications as any)[item.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                      </button>
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                <Save size={16} /> {saved ? 'Saved!' : 'Save Preferences'}
              </button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-base font-semibold text-gray-900">Security Settings</h3>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Change Password</h4>
                <div className="space-y-3 max-w-md">
                  <input type="password" placeholder="Current password" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  <input type="password" placeholder="New password" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  <input type="password" placeholder="Confirm new password" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Two-Factor Authentication</h4>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">2FA is currently disabled</p>
                    <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
                  </div>
                  <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors">Enable 2FA</button>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Active Sessions</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Globe size={16} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-700">Chrome on Windows</p>
                        <p className="text-xs text-gray-400">Current session</p>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">Active</span>
                  </div>
                </div>
              </div>

              <button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                <Save size={16} /> {saved ? 'Saved!' : 'Update Security'}
              </button>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-base font-semibold text-gray-900">Appearance</h3>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Theme</h4>
                <div className="grid grid-cols-3 gap-3 max-w-md">
                  {['Light', 'Dark', 'System'].map(theme => (
                    <button key={theme} className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all ${theme === 'Light' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                      {theme}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Sidebar</h4>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-600">Compact sidebar by default</span>
                  <button className="relative w-10 h-5 rounded-full bg-gray-300 transition-colors">
                    <div className="absolute top-0.5 translate-x-0.5 w-4 h-4 bg-white rounded-full shadow" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
