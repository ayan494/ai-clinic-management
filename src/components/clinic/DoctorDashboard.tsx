import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import StatCard from './StatCard';
import { Calendar, FileText, Users, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const monthlyStats = [
  { month: 'Sep', appointments: 42, prescriptions: 38 },
  { month: 'Oct', appointments: 48, prescriptions: 44 },
  { month: 'Nov', appointments: 55, prescriptions: 50 },
  { month: 'Dec', appointments: 39, prescriptions: 35 },
  { month: 'Jan', appointments: 61, prescriptions: 56 },
  { month: 'Feb', appointments: 58, prescriptions: 52 },
];

import { useAuth } from '@/contexts/AuthContext';

const DoctorDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [todayAppointments, setTodayAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data } = await supabase
        .from('appointments')
        .select('*, patients(full_name, phone, blood_group, allergies)')
        .order('appointment_time', { ascending: true })
        .limit(10);
      setTodayAppointments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'border-l-amber-400 bg-amber-50/50',
    confirmed: 'border-l-blue-400 bg-blue-50/50',
    'in-progress': 'border-l-purple-400 bg-purple-50/50',
    completed: 'border-l-emerald-400 bg-emerald-50/50',
    cancelled: 'border-l-red-400 bg-red-50/30',
  };

  const statusBadge: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border p-5"><div className="h-4 bg-gray-200 rounded w-24 mb-3" /><div className="h-8 bg-gray-200 rounded w-16" /></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
        <h2 className="text-2xl font-bold">Good afternoon, {currentUser?.full_name || 'Doctor'}!</h2>
        <p className="text-teal-200 mt-1">You have {todayAppointments.length} appointments scheduled.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Appointments" value={todayAppointments.length} icon={<Calendar size={22} />} color="text-teal-600" bgColor="bg-teal-50" />
        <StatCard title="Completed Today" value={todayAppointments.filter(a => a.status === 'completed').length} icon={<CheckCircle size={22} />} color="text-emerald-600" bgColor="bg-emerald-50" />
        <StatCard title="Prescriptions (Month)" value={52} change={7.2} changeLabel="vs last month" icon={<FileText size={22} />} color="text-blue-600" bgColor="bg-blue-50" />
        <StatCard title="Patients Seen (Month)" value={48} change={12} changeLabel="vs last month" icon={<Users size={22} />} color="text-purple-600" bgColor="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Today's Schedule</h3>
          <div className="space-y-3">
            {todayAppointments.slice(0, 8).map((apt) => (
              <div key={apt.id} className={`border-l-4 rounded-lg p-4 ${statusColors[apt.status] || 'border-l-gray-300 bg-gray-50'}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <Clock size={14} />
                      <span className="font-medium">{apt.appointment_time?.slice(0, 5)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{apt.patients?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 capitalize">{apt.type?.replace('-', ' ')} — {apt.reason}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {apt.patients?.allergies?.length > 0 && (
                      <span className="flex items-center gap-1 text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-100">
                        <AlertCircle size={10} />
                        Allergies
                      </span>
                    )}
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusBadge[apt.status] || 'bg-gray-100 text-gray-600'}`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Performance */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Monthly Performance</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
              <YAxis dataKey="month" type="category" tick={{ fontSize: 11 }} stroke="#9CA3AF" width={35} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Bar dataKey="appointments" fill="#14B8A6" radius={[0, 4, 4, 0]} name="Appointments" />
              <Bar dataKey="prescriptions" fill="#3B82F6" radius={[0, 4, 4, 0]} name="Prescriptions" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
