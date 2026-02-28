import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import StatCard from './StatCard';
import { Users, Calendar, Clock, PhoneCall, UserPlus, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { PageView } from '@/types/clinic';

interface Props {
  onNavigate: (page: PageView) => void;
}

const ReceptionistDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data } = await supabase
        .from('appointments')
        .select('*, patients(full_name, phone), doctors(full_name, specialization)')
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true })
        .limit(12);
      setAppointments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('appointments').update({ status }).eq('id', id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const statusBadge: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const pending = appointments.filter(a => a.status === 'pending').length;
  const confirmed = appointments.filter(a => a.status === 'confirmed').length;

  if (loading) {
    return <div className="space-y-6 animate-pulse"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-xl border p-5 h-24" />)}</div></div>;
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <h2 className="text-2xl font-bold">Welcome, Jane!</h2>
        <p className="text-purple-200 mt-1">Manage today's appointments and patient check-ins.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Queue" value={appointments.length} icon={<Users size={22} />} color="text-purple-600" bgColor="bg-purple-50" />
        <StatCard title="Pending Confirm" value={pending} icon={<Clock size={22} />} color="text-amber-600" bgColor="bg-amber-50" />
        <StatCard title="Confirmed" value={confirmed} icon={<CheckCircle size={22} />} color="text-blue-600" bgColor="bg-blue-50" />
        <StatCard title="Walk-ins Today" value={3} icon={<UserPlus size={22} />} color="text-emerald-600" bgColor="bg-emerald-50" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'New Patient', icon: <UserPlus size={20} />, color: 'bg-blue-50 text-blue-600 hover:bg-blue-100', page: 'patients' as PageView },
          { label: 'Book Appointment', icon: <Calendar size={20} />, color: 'bg-teal-50 text-teal-600 hover:bg-teal-100', page: 'appointments' as PageView },
          { label: 'View Doctors', icon: <Users size={20} />, color: 'bg-purple-50 text-purple-600 hover:bg-purple-100', page: 'doctors' as PageView },
          { label: 'Emergency', icon: <AlertCircle size={20} />, color: 'bg-red-50 text-red-600 hover:bg-red-100', page: 'appointments' as PageView },
        ].map((action, i) => (
          <button key={i} onClick={() => onNavigate(action.page)} className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border border-gray-200 ${action.color} transition-all`}>
            {action.icon}
            <span className="text-sm font-medium">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Appointment Queue */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Appointment Queue</h3>
          <button onClick={() => onNavigate('appointments')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
            View All <ArrowRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Patient</th>
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Doctor</th>
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Time</th>
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Type</th>
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Status</th>
                <th className="text-right text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3">
                    <p className="text-sm font-medium text-gray-900">{apt.patients?.full_name}</p>
                    <p className="text-xs text-gray-400">{apt.patients?.phone}</p>
                  </td>
                  <td className="py-3">
                    <p className="text-sm text-gray-700">{apt.doctors?.full_name}</p>
                    <p className="text-xs text-gray-400">{apt.doctors?.specialization}</p>
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {new Date(apt.appointment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} {apt.appointment_time?.slice(0, 5)}
                  </td>
                  <td className="py-3 text-sm text-gray-600 capitalize">{apt.type?.replace('-', ' ')}</td>
                  <td className="py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusBadge[apt.status]}`}>{apt.status}</span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center gap-1 justify-end">
                      {apt.status === 'pending' && (
                        <button onClick={() => updateStatus(apt.id, 'confirmed')} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors font-medium">
                          Confirm
                        </button>
                      )}
                      {(apt.status === 'pending' || apt.status === 'confirmed') && (
                        <button onClick={() => updateStatus(apt.id, 'cancelled')} className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded-lg hover:bg-red-100 transition-colors font-medium">
                          Cancel
                        </button>
                      )}
                      {apt.status === 'confirmed' && (
                        <button onClick={() => updateStatus(apt.id, 'in-progress')} className="text-xs bg-purple-50 text-purple-600 px-2.5 py-1 rounded-lg hover:bg-purple-100 transition-colors font-medium">
                          Start
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
