import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import StatCard from './StatCard';
import { Calendar, FileText, Heart, Clock, Activity, AlertCircle, ChevronRight } from 'lucide-react';
import { PageView } from '@/types/clinic';

interface Props {
  onNavigate: (page: PageView) => void;
}

const PatientDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [aRes, pRes] = await Promise.all([
        supabase.from('appointments').select('*, doctors(full_name, specialization)').order('appointment_date', { ascending: true }).limit(5),
        supabase.from('prescriptions').select('*, doctors(full_name), prescription_items(*)').order('created_at', { ascending: false }).limit(3),
      ]);
      setAppointments(aRes.data || []);
      setPrescriptions(pRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  if (loading) {
    return <div className="space-y-6 animate-pulse"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-xl border p-5 h-24" />)}</div></div>;
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <h2 className="text-2xl font-bold">Hello, John!</h2>
        <p className="text-emerald-200 mt-1">Here's your health overview and upcoming appointments.</p>
        <div className="flex gap-3 mt-4">
          <button onClick={() => onNavigate('appointments')} className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Book Appointment
          </button>
          <button onClick={() => onNavigate('ai-diagnosis')} className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            AI Symptom Check
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Upcoming Appointments" value={appointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled').length} icon={<Calendar size={22} />} color="text-emerald-600" bgColor="bg-emerald-50" />
        <StatCard title="Active Prescriptions" value={prescriptions.filter(p => p.status === 'active').length} icon={<FileText size={22} />} color="text-blue-600" bgColor="bg-blue-50" />
        <StatCard title="Health Score" value="85/100" icon={<Heart size={22} />} color="text-pink-600" bgColor="bg-pink-50" />
        <StatCard title="Next Visit" value="Mar 1" icon={<Clock size={22} />} color="text-purple-600" bgColor="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Upcoming Appointments</h3>
            <button onClick={() => onNavigate('appointments')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              View All <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {appointments.filter(a => a.status !== 'cancelled').slice(0, 4).map((apt) => (
              <div key={apt.id} className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-emerald-50 flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-emerald-600">{new Date(apt.appointment_date).toLocaleDateString('en-US', { month: 'short' })}</span>
                  <span className="text-lg font-bold text-emerald-700 leading-none">{new Date(apt.appointment_date).getDate()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{apt.doctors?.full_name}</p>
                  <p className="text-xs text-gray-500">{apt.doctors?.specialization} — {apt.appointment_time?.slice(0, 5)}</p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusBadge[apt.status] || 'bg-gray-100 text-gray-600'}`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Prescriptions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Active Prescriptions</h3>
            <button onClick={() => onNavigate('prescriptions')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              View All <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="p-4 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-900">{rx.diagnosis}</p>
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium capitalize">{rx.status}</span>
                </div>
                <p className="text-xs text-gray-500 mb-2">By {rx.doctors?.full_name} — {new Date(rx.created_at).toLocaleDateString()}</p>
                <div className="flex flex-wrap gap-1.5">
                  {rx.prescription_items?.slice(0, 3).map((item: any) => (
                    <span key={item.id} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{item.medicine_name}</span>
                  ))}
                  {rx.prescription_items?.length > 3 && (
                    <span className="text-xs text-gray-400">+{rx.prescription_items.length - 3} more</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Health Alerts */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Health Reminders</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { title: 'Blood Pressure Check', desc: 'Due in 3 days', icon: <Activity size={18} />, color: 'bg-red-50 text-red-600 border-red-100' },
            { title: 'Medication Refill', desc: 'Aspirin running low', icon: <AlertCircle size={18} />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
            { title: 'Follow-up Visit', desc: 'Scheduled Mar 15', icon: <Calendar size={18} />, color: 'bg-blue-50 text-blue-600 border-blue-100' },
          ].map((alert, i) => (
            <div key={i} className={`flex items-center gap-3 p-3.5 rounded-lg border ${alert.color}`}>
              {alert.icon}
              <div>
                <p className="text-sm font-medium">{alert.title}</p>
                <p className="text-xs opacity-70">{alert.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
