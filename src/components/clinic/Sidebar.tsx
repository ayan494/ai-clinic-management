import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PageView, UserRole } from '@/types/clinic';
import {
  LayoutDashboard, Users, Calendar, FileText, Brain, BarChart3,
  CreditCard, Settings, Stethoscope, UserCircle, ClipboardList,
  Clock, ChevronLeft, ChevronRight, Activity, Shield, LogOut, Heart
} from 'lucide-react';

interface SidebarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  collapsed: boolean;
  onToggle: () => void;
}

interface MenuItem {
  id: PageView;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  badge?: string;
  proOnly?: boolean;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
  { id: 'patients', label: 'Patients', icon: <Users size={20} />, roles: ['admin', 'doctor', 'receptionist'] },
  { id: 'doctors', label: 'Doctors', icon: <Stethoscope size={20} />, roles: ['admin', 'receptionist', 'patient'] },
  { id: 'appointments', label: 'Appointments', icon: <Calendar size={20} />, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
  { id: 'schedule', label: 'My Schedule', icon: <Clock size={20} />, roles: ['doctor'] },
  { id: 'prescriptions', label: 'Prescriptions', icon: <FileText size={20} />, roles: ['admin', 'doctor', 'patient'] },
  { id: 'ai-diagnosis', label: 'AI Diagnosis', icon: <Brain size={20} />, roles: ['admin', 'doctor', 'patient'], proOnly: true },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} />, roles: ['admin', 'doctor'] },
  { id: 'pricing', label: 'Plans & Pricing', icon: <CreditCard size={20} />, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} />, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, collapsed, onToggle }) => {
  const { currentUser, currentRole, isPro, logout, switchRole } = useAuth();

  const filteredItems = menuItems.filter(item => item.roles.includes(currentRole));

  const roleColors: Record<UserRole, string> = {
    admin: 'from-blue-600 to-blue-800',
    doctor: 'from-teal-600 to-teal-800',
    receptionist: 'from-purple-600 to-purple-800',
    patient: 'from-emerald-600 to-emerald-800',
  };

  const roleLabels: Record<UserRole, string> = {
    admin: 'Administrator',
    doctor: 'Doctor',
    receptionist: 'Receptionist',
    patient: 'Patient',
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-gradient-to-b ${roleColors[currentRole]} text-white z-40 transition-all duration-300 flex flex-col ${collapsed ? 'w-[68px]' : 'w-64'
        }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
          <Activity size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="font-bold text-lg leading-tight">AI Clinic</h1>
            <p className="text-[10px] text-white/60 uppercase tracking-wider">Smart Diagnosis SaaS</p>
          </div>
        )}
      </div>

      {/* User Info */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
              {currentUser?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser?.full_name}</p>
              <div className="flex items-center gap-1.5">
                <Shield size={10} />
                <span className="text-[11px] text-white/70">{roleLabels[currentRole]}</span>
              </div>
            </div>
          </div>
          {isPro && (
            <div className="mt-2 px-2 py-0.5 bg-amber-500/20 border border-amber-400/30 rounded text-[10px] text-amber-200 text-center font-medium">
              PRO PLAN
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto">
        <div className="space-y-0.5">
          {filteredItems.map(item => {
            const isActive = currentPage === item.id;
            const isLocked = item.proOnly && !isPro;
            return (
              <button
                key={item.id}
                onClick={() => !isLocked && onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group relative ${isActive
                    ? 'bg-white/20 text-white font-medium shadow-lg shadow-black/10'
                    : isLocked
                      ? 'text-white/30 cursor-not-allowed'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                title={collapsed ? item.label : undefined}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {isLocked && (
                      <span className="text-[9px] bg-amber-500/30 text-amber-200 px-1.5 py-0.5 rounded font-medium">PRO</span>
                    )}
                    {item.badge && (
                      <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{item.badge}</span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </nav>


      {/* Collapse Toggle & Logout */}
      <div className="px-2 py-3 border-t border-white/10 space-y-1">
        <button
          onClick={onToggle}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-all text-sm"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span>Collapse</span>}
        </button>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-300/70 hover:bg-red-500/20 hover:text-red-200 transition-all text-sm"
        >
          <LogOut size={18} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
