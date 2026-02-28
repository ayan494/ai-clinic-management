import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend } from 'recharts';
import { TrendingUp, Users, Calendar, DollarSign, Download, Filter } from 'lucide-react';

const revenueData = [
  { month: 'Jul', revenue: 15200, expenses: 8400 }, { month: 'Aug', revenue: 17800, expenses: 9100 },
  { month: 'Sep', revenue: 18500, expenses: 8800 }, { month: 'Oct', revenue: 21200, expenses: 9500 },
  { month: 'Nov', revenue: 24800, expenses: 10200 }, { month: 'Dec', revenue: 19600, expenses: 9800 },
  { month: 'Jan', revenue: 27500, expenses: 11000 }, { month: 'Feb', revenue: 31200, expenses: 11500 },
];

const appointmentsByType = [
  { name: 'Consultation', value: 45, color: '#3B82F6' },
  { name: 'Follow-up', value: 25, color: '#10B981' },
  { name: 'Routine Checkup', value: 20, color: '#F59E0B' },
  { name: 'Emergency', value: 10, color: '#EF4444' },
];

const doctorPerformance = [
  { name: 'Dr. Mitchell', patients: 48, rating: 4.9, revenue: 7200 },
  { name: 'Dr. Chen', patients: 42, rating: 4.8, revenue: 7350 },
  { name: 'Dr. Sharma', patients: 38, rating: 4.7, revenue: 4560 },
  { name: 'Dr. Torres', patients: 35, rating: 4.8, revenue: 7000 },
  { name: 'Dr. Watson', patients: 32, rating: 4.6, revenue: 4160 },
  { name: 'Dr. Kim', patients: 52, rating: 4.9, revenue: 5200 },
  { name: 'Dr. Anderson', patients: 28, rating: 4.7, revenue: 4480 },
  { name: 'Dr. Park', patients: 25, rating: 4.8, revenue: 4500 },
];

const patientDemographics = [
  { age: '0-18', male: 8, female: 12 }, { age: '19-30', male: 15, female: 18 },
  { age: '31-45', male: 22, female: 20 }, { age: '46-60', male: 28, female: 25 },
  { age: '61-75', male: 18, female: 15 }, { age: '75+', male: 8, female: 10 },
];

const weeklyTrend = [
  { week: 'W1', appointments: 52, newPatients: 8 }, { week: 'W2', appointments: 58, newPatients: 12 },
  { week: 'W3', appointments: 48, newPatients: 6 }, { week: 'W4', appointments: 62, newPatients: 14 },
];

const Analytics: React.FC = () => {
  const { currentRole } = useAuth();
  const [timeRange, setTimeRange] = useState('month');
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [pRes, aRes] = await Promise.all([
      supabase.from('patients').select('id', { count: 'exact', head: true }),
      supabase.from('appointments').select('id', { count: 'exact', head: true }),
    ]);
    setTotalPatients(pRes.count || 0);
    setTotalAppointments(aRes.count || 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Analytics & Reports</h2>
          <p className="text-sm text-gray-500">Comprehensive clinic performance insights</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'quarter', 'year'].map(range => (
            <button key={range} onClick={() => setTimeRange(range)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                timeRange === range ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: '$31,200', change: '+13.4%', icon: <DollarSign size={20} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Patients', value: totalPatients.toString(), change: '+12.5%', icon: <Users size={20} />, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Appointments', value: totalAppointments.toString(), change: '+18.2%', icon: <Calendar size={20} />, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Growth Rate', value: '15.8%', change: '+3.2%', icon: <TrendingUp size={20} />, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">{kpi.label}</span>
              <div className={`w-10 h-10 rounded-lg ${kpi.bg} flex items-center justify-center ${kpi.color}`}>{kpi.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">{kpi.change} vs last period</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue vs Expenses */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Revenue vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Legend />
              <Area type="monotone" dataKey="revenue" stroke="#10B981" fill="url(#revGrad)" strokeWidth={2.5} name="Revenue ($)" />
              <Area type="monotone" dataKey="expenses" stroke="#EF4444" fill="url(#expGrad)" strokeWidth={2} name="Expenses ($)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Appointments by Type */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Appointments by Type</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={280}>
              <PieChart>
                <Pie data={appointmentsByType} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {appointmentsByType.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {appointmentsByType.map((d, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-sm text-gray-600 flex-1">{d.name}</span>
                  <span className="text-sm font-bold text-gray-900">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Demographics */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Patient Demographics</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={patientDemographics}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="age" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Legend />
              <Bar dataKey="male" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Male" />
              <Bar dataKey="female" fill="#EC4899" radius={[4, 4, 0, 0]} name="Female" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Trend */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Weekly Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
              <Legend />
              <Line type="monotone" dataKey="appointments" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4 }} name="Appointments" />
              <Line type="monotone" dataKey="newPatients" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4 }} name="New Patients" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Doctor Performance Table */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Doctor Performance</h3>
          <button className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium">
            <Download size={14} /> Export Report
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Doctor</th>
                <th className="text-center text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Patients</th>
                <th className="text-center text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Rating</th>
                <th className="text-right text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Revenue</th>
                <th className="text-right text-xs font-medium text-gray-500 pb-3 uppercase tracking-wider">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {doctorPerformance.map((doc, i) => {
                const perf = Math.round((doc.patients / 52) * 100);
                return (
                  <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 text-sm font-medium text-gray-900">{doc.name}</td>
                    <td className="py-3 text-sm text-gray-600 text-center">{doc.patients}</td>
                    <td className="py-3 text-center">
                      <span className="text-sm font-medium text-amber-600">{doc.rating}</span>
                    </td>
                    <td className="py-3 text-sm font-medium text-gray-900 text-right">${doc.revenue.toLocaleString()}</td>
                    <td className="py-3 text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${perf}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 w-8">{perf}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
