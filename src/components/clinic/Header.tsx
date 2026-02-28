import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PageView } from '@/types/clinic';
import { Search, Bell, Menu, X, ChevronDown, Settings, LogOut, User, Crown } from 'lucide-react';

interface HeaderProps {
  currentPage: PageView;
  onMenuToggle: () => void;
  onNavigate: (page: PageView) => void;
}

const pageTitles: Record<PageView, string> = {
  dashboard: 'Dashboard',
  patients: 'Patient Management',
  doctors: 'Doctors',
  appointments: 'Appointments',
  prescriptions: 'Prescriptions',
  'ai-diagnosis': 'AI Smart Diagnosis',
  analytics: 'Analytics & Reports',
  pricing: 'Plans & Pricing',
  settings: 'Settings',
  schedule: 'My Schedule',
};

const notifications = [
  { id: 1, text: 'New appointment request from Maria Garcia', time: '5 min ago', unread: true },
  { id: 2, text: 'Lab results ready for John Smith', time: '15 min ago', unread: true },
  { id: 3, text: 'Dr. Chen updated prescription for David Johnson', time: '1 hour ago', unread: false },
  { id: 4, text: 'Appointment cancelled by Sarah Williams', time: '2 hours ago', unread: false },
  { id: 5, text: 'New patient registration: Amanda Thomas', time: '3 hours ago', unread: false },
];

const Header: React.FC<HeaderProps> = ({ currentPage, onMenuToggle, onNavigate }) => {
  const { currentUser, currentRole, isPro, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button onClick={onMenuToggle} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Menu size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{pageTitles[currentPage]}</h2>
          <p className="text-xs text-gray-500 hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Center - Search */}
      <div className="hidden md:flex flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients, doctors, appointments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Plan Badge */}
        {isPro && (
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-full">
            <Crown size={12} className="text-amber-600" />
            <span className="text-[11px] font-semibold text-amber-700">PRO</span>
          </div>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
            className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Bell size={20} className="text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-gray-900">Notifications</h3>
                <button className="text-xs text-blue-600 hover:text-blue-700">Mark all read</button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map(n => (
                  <div key={n.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${n.unread ? 'bg-blue-50/50' : ''}`}>
                    <p className="text-sm text-gray-700">{n.text}</p>
                    <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-100">
                <button className="text-xs text-blue-600 hover:text-blue-700 font-medium w-full text-center">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {currentUser?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700 leading-tight">{currentUser?.full_name}</p>
              <p className="text-[11px] text-gray-400 capitalize">{currentRole}</p>
            </div>
            <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{currentUser?.full_name}</p>
                <p className="text-xs text-gray-500">{currentUser?.email}</p>
              </div>
              <div className="py-1">
                <button onClick={() => { onNavigate('settings'); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <User size={16} className="text-gray-400" />
                  My Profile
                </button>
                <button onClick={() => { onNavigate('settings'); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <Settings size={16} className="text-gray-400" />
                  Settings
                </button>
                <button onClick={() => { onNavigate('pricing'); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <Crown size={16} className="text-gray-400" />
                  Upgrade Plan
                </button>
              </div>
              <div className="border-t border-gray-100 py-1">
                <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside handler */}
      {(showNotifications || showUserMenu) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowNotifications(false); setShowUserMenu(false); }} />
      )}
    </header>
  );
};

export default Header;
