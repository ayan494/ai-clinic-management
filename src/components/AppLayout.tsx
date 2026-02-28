import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PageView } from '@/types/clinic';
import Sidebar from './clinic/Sidebar';
import Header from './clinic/Header';
import LoginModal from './clinic/LoginModal';
import AdminDashboard from './clinic/AdminDashboard';
import DoctorDashboard from './clinic/DoctorDashboard';
import ReceptionistDashboard from './clinic/ReceptionistDashboard';
import PatientDashboard from './clinic/PatientDashboard';
import PatientManagement from './clinic/PatientManagement';
import AppointmentManager from './clinic/AppointmentManager';
import PrescriptionManager from './clinic/PrescriptionManager';
import AIFeatures from './clinic/AIFeatures';
import Analytics from './clinic/Analytics';
import PricingPage from './clinic/PricingPage';
import DoctorsList from './clinic/DoctorsList';
import SettingsPage from './clinic/SettingsPage';
import DoctorSchedule from './clinic/DoctorSchedule';

const AppLayout: React.FC = () => {
  const { isAuthenticated, currentRole, setShowLoginModal, switchRole } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const renderDashboard = () => {
    switch (currentRole) {
      case 'admin': return <AdminDashboard />;
      case 'doctor': return <DoctorDashboard />;
      case 'receptionist': return <ReceptionistDashboard onNavigate={setCurrentPage} />;
      case 'patient': return <PatientDashboard onNavigate={setCurrentPage} />;
      default: return <AdminDashboard />;
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard': return renderDashboard();
      case 'patients': return <PatientManagement />;
      case 'doctors': return <DoctorsList />;
      case 'appointments': return <AppointmentManager />;
      case 'schedule': return <DoctorSchedule />;
      case 'prescriptions': return <PrescriptionManager />;
      case 'ai-diagnosis': return <AIFeatures />;
      case 'analytics': return <Analytics />;
      case 'pricing': return <PricingPage />;
      case 'settings': return <SettingsPage />;
      default: return renderDashboard();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <LoginModal />
        <div className="flex flex-col items-center justify-center min-h-screen px-4">
          <div className="text-center max-w-2xl">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/20">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              AI Clinic <span className="text-blue-600">Management</span>
            </h1>
            <p className="text-lg text-gray-500 mb-8">
              Smart Diagnosis SaaS — Revolutionize your clinic with AI-powered patient management,
              intelligent diagnostics, and comprehensive analytics.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30"
              >
                Get Started Free
              </button>
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-white hover:bg-gray-50 text-gray-700 px-8 py-3.5 rounded-xl font-semibold text-sm border border-gray-200 transition-all"
              >
                Sign In
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12">
              {[
                { value: '12+', label: 'Patients' },
                { value: '8', label: 'Specialists' },
                { value: '99.9%', label: 'Uptime' },
                { value: 'GPT-4', label: 'AI Powered' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <Sidebar
          currentPage={currentPage}
          onNavigate={(page) => { setCurrentPage(page); setMobileSidebarOpen(false); }}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>
      {mobileSidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
          <div className="lg:hidden">
            <Sidebar
              currentPage={currentPage}
              onNavigate={(page) => { setCurrentPage(page); setMobileSidebarOpen(false); }}
              collapsed={false}
              onToggle={() => setMobileSidebarOpen(false)}
            />
          </div>
        </>
      )}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-[68px]' : 'lg:ml-64'}`}>
        <Header
          currentPage={currentPage}
          onMenuToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onNavigate={setCurrentPage}
        />
        <main className="p-4 lg:p-6">
          {renderContent()}
        </main>
      </div>
      <LoginModal />
    </div>
  );
};

export default AppLayout;
