import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import StatCard from './StatCard';
import { Users, Stethoscope, Calendar, DollarSign, Activity, TrendingUp, Clock, AlertTriangle, Plus, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import Swal from 'sweetalert2';

const monthlyData = [
  { month: 'Sep', appointments: 145, revenue: 18500, patients: 32 },
  { month: 'Oct', appointments: 168, revenue: 21200, patients: 41 },
  { month: 'Nov', appointments: 192, revenue: 24800, patients: 38 },
  { month: 'Dec', appointments: 156, revenue: 19600, patients: 29 },
  { month: 'Jan', appointments: 210, revenue: 27500, patients: 45 },
  { month: 'Feb', appointments: 234, revenue: 31200, patients: 52 },
];

const diseaseData = [
  { name: 'Hypertension', value: 28, color: '#3B82F6' },
  { name: 'Diabetes', value: 22, color: '#10B981' },
  { name: 'Respiratory', value: 18, color: '#F59E0B' },
  { name: 'Orthopedic', value: 15, color: '#8B5CF6' },
  { name: 'Cardiac', value: 12, color: '#EF4444' },
  { name: 'Other', value: 5, color: '#6B7280' },
];

const weeklyAppointments = [
  { day: 'Mon', count: 18 }, { day: 'Tue', count: 24 }, { day: 'Wed', count: 21 },
  { day: 'Thu', count: 28 }, { day: 'Fri', count: 22 }, { day: 'Sat', count: 12 }, { day: 'Sun', count: 5 },
];

const AdminDashboard: React.FC = () => {
  const { register } = useAuth();
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Staff Form State
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({ name: '', email: '', password: '', role: 'doctor' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pRes, dRes, aRes, raRes] = await Promise.all([
        supabase.from('patients').select('id', { count: 'exact', head: true }),
        supabase.from('doctors').select('id', { count: 'exact', head: true }),
        supabase.from('appointments').select('id', { count: 'exact', head: true }),
        supabase.from('appointments').select('*, patients(full_name), doctors(full_name, specialization)').order('appointment_date', { ascending: false }).limit(5),
      ]);
      setTotalPatients(pRes.count || 0);
      setTotalDoctors(dRes.count || 0);
      setTotalAppointments(aRes.count || 0);
      setRecentAppointments(raRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Create the user in AuthContext
    const success = await register(staffForm.name, staffForm.email, staffForm.password, staffForm.role as any);

    if (success) {
      if (staffForm.role === 'doctor') {
        const payload = {
          full_name: staffForm.name,
          email: staffForm.email,
          specialization: 'General Medicine', // Default for now
          experience_years: 0,
          consultation_fee: 100
        };
        await supabase.from('doctors').insert(payload);
        loadData(); // refresh counts
      }

      Swal.fire({
        title: 'Staff Created!',
        text: `Successfully added ${staffForm.name} as a ${staffForm.role}.`,
        icon: 'success',
        confirmButtonColor: '#2563eb'
      });
      setShowStaffModal(false);
      setStaffForm({ name: '', email: '', password: '', role: 'doctor' });
    } else {
      Swal.fire({
        title: 'Error',
        text: 'An account with this email already exists.',
        icon: 'error',
        confirmButtonColor: '#dc2626'
      });
    }
    setIsSubmitting(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 h-80 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-4" />
              <div className="h-full bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute right-20 bottom-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />

        <div className="absolute top-6 right-6">
          <button
            onClick={() => setShowStaffModal(true)}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-white/20 shadow-lg"
          >
            <Plus size={16} /> Add Staff
          </button>
        </div>

        <div className="relative">
          <h2 className="text-2xl font-bold">Welcome back, Admin!</h2>
          <p className="text-blue-200 mt-1">Here's what's happening at your clinic today.</p>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <p className="text-xs text-blue-200">Today's Appointments</p>
              <p className="text-xl font-bold">9</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <p className="text-xs text-blue-200">Pending Reviews</p>
              <p className="text-xl font-bold">3</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <p className="text-xs text-blue-200">Revenue Today</p>
              <p className="text-xl font-bold">$1,850</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Patients" value={totalPatients} change={12.5} changeLabel="vs last month" icon={<Users size={22} />} color="text-blue-600" bgColor="bg-blue-50" />
        <StatCard title="Total Doctors" value={totalDoctors} change={0} changeLabel="no change" icon={<Stethoscope size={22} />} color="text-teal-600" bgColor="bg-teal-50" />
        <StatCard title="Appointments" value={totalAppointments} change={18.2} changeLabel="vs last month" icon={<Calendar size={22} />} color="text-purple-600" bgColor="bg-purple-50" />
        <StatCard title="Monthly Revenue" value="$31,200" change={13.4} changeLabel="vs last month" icon={<DollarSign size={22} />} color="text-emerald-600" bgColor="bg-emerald-50" />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Prescriptions" value={6} change={8} changeLabel="this week" icon={<Activity size={22} />} color="text-orange-600" bgColor="bg-orange-50" />
        <StatCard title="Avg Wait Time" value="12 min" change={-5.3} changeLabel="improved" icon={<Clock size={22} />} color="text-indigo-600" bgColor="bg-indigo-50" />
        <StatCard title="Patient Satisfaction" value="4.8/5" change={2.1} changeLabel="vs last month" icon={<TrendingUp size={22} />} color="text-pink-600" bgColor="bg-pink-50" />
        <StatCard title="Critical Alerts" value={2} change={-50} changeLabel="vs last week" icon={<AlertTriangle size={22} />} color="text-red-600" bgColor="bg-red-50" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue & Appointments Trend */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Revenue & Appointments Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="url(#colorRevenue)" strokeWidth={2.5} name="Revenue ($)" />
              <Line type="monotone" dataKey="appointments" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Appointments" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Disease Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Most Common Conditions</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={240}>
              <PieChart>
                <Pie data={diseaseData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {diseaseData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2.5">
              {diseaseData.map((d, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-sm text-gray-600 flex-1">{d.name}</span>
                  <span className="text-sm font-semibold text-gray-900">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Appointments */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Weekly Appointments</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyAppointments}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Appointments" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Recent Appointments</h3>
            <span className="text-xs text-blue-600 font-medium cursor-pointer hover:text-blue-700">View All</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Patient</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Doctor</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Date</th>
                  <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Status</th>
                  <th className="text-right text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 text-sm font-medium text-gray-900">{apt.patients?.full_name || 'N/A'}</td>
                    <td className="py-3 text-sm text-gray-600">{apt.doctors?.full_name || 'N/A'}</td>
                    <td className="py-3 text-sm text-gray-600">
                      {new Date(apt.appointment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at {apt.appointment_time?.slice(0, 5)}
                    </td>
                    <td className="py-3">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusColors[apt.status] || 'bg-gray-100 text-gray-600'}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="py-3 text-sm font-medium text-gray-900 text-right">${apt.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Users size={20} /> Add New Staff
              </h3>
              <button onClick={() => setShowStaffModal(false)} className="text-white/70 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input required type="text" value={staffForm.name} onChange={e => setStaffForm({ ...staffForm, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="e.g. Dr. Jane Smith" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input required type="email" value={staffForm.email} onChange={e => setStaffForm({ ...staffForm, email: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="jane@clinic.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input required type="password" value={staffForm.password} onChange={e => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="Create a temporary password" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select value={staffForm.role} onChange={e => setStaffForm({ ...staffForm, role: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowStaffModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Creating...' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
