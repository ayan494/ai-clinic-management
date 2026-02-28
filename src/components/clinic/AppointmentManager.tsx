import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Appointment, Patient, Doctor } from '@/types/clinic';
import { Calendar, Plus, Search, Filter, Clock, X, CheckCircle, XCircle, Play, Eye } from 'lucide-react';

const AppointmentManager: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedApt, setSelectedApt] = useState<any>(null);
  const [formData, setFormData] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '',
    type: 'consultation', reason: '', fee: '100', notes: ''
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const [aRes, pRes, dRes] = await Promise.all([
      supabase.from('appointments').select('*, patients(full_name, phone, email), doctors(full_name, specialization, consultation_fee)').order('appointment_date', { ascending: false }).order('appointment_time', { ascending: true }),
      supabase.from('patients').select('*').order('full_name'),
      supabase.from('doctors').select('*').order('full_name'),
    ]);
    setAppointments(aRes.data || []);
    setPatients(pRes.data || []);
    setDoctors(dRes.data || []);
    setLoading(false);
  };

  const filtered = appointments.filter(a => {
    const matchSearch = a.patients?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.doctors?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.reason?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('appointments').update({ status }).eq('id', id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    if (selectedApt?.id === id) setSelectedApt({ ...selectedApt, status });
  };

  const bookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formData, fee: parseFloat(formData.fee), status: 'pending', is_paid: false, duration_minutes: 30 };
    await supabase.from('appointments').insert(payload);
    setShowForm(false);
    loadData();
  };

  const deleteAppointment = async (id: string) => {
    if (!confirm('Delete this appointment?')) return;
    await supabase.from('appointments').delete().eq('id', id);
    if (selectedApt?.id === id) setSelectedApt(null);
    loadData();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    'in-progress': 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
  };

  const typeColors: Record<string, string> = {
    consultation: 'bg-blue-50 text-blue-600',
    'follow-up': 'bg-teal-50 text-teal-600',
    emergency: 'bg-red-50 text-red-600',
    'routine-checkup': 'bg-gray-50 text-gray-600',
  };

  if (loading) {
    return <div className="space-y-4 animate-pulse">{[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-xl border p-4 h-20" />)}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Appointments</h2>
          <p className="text-sm text-gray-500">{appointments.length} total appointments</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Book Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by patient, doctor, or reason..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'confirmed', 'in-progress', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s === 'all' ? 'All' : s.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointment List */}
        <div className={`${selectedApt ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Patient</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Doctor</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Date & Time</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Type</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Status</th>
                    <th className="text-right text-xs font-medium text-gray-500 px-4 py-3 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(apt => (
                    <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => setSelectedApt(apt)}>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{apt.patients?.full_name}</p>
                        <p className="text-xs text-gray-400">{apt.patients?.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{apt.doctors?.full_name}</p>
                        <p className="text-xs text-gray-400">{apt.doctors?.specialization}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{new Date(apt.appointment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        <p className="text-xs text-gray-400">{apt.appointment_time?.slice(0, 5)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${typeColors[apt.type] || 'bg-gray-50 text-gray-600'}`}>
                          {apt.type?.replace('-', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize border ${statusColors[apt.status]}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end" onClick={e => e.stopPropagation()}>
                          {apt.status === 'pending' && (
                            <button onClick={() => updateStatus(apt.id, 'confirmed')} title="Confirm" className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors">
                              <CheckCircle size={15} className="text-blue-500" />
                            </button>
                          )}
                          {apt.status === 'confirmed' && (
                            <button onClick={() => updateStatus(apt.id, 'in-progress')} title="Start" className="p-1.5 hover:bg-purple-50 rounded-lg transition-colors">
                              <Play size={15} className="text-purple-500" />
                            </button>
                          )}
                          {apt.status === 'in-progress' && (
                            <button onClick={() => updateStatus(apt.id, 'completed')} title="Complete" className="p-1.5 hover:bg-emerald-50 rounded-lg transition-colors">
                              <CheckCircle size={15} className="text-emerald-500" />
                            </button>
                          )}
                          {(apt.status === 'pending' || apt.status === 'confirmed') && (
                            <button onClick={() => updateStatus(apt.id, 'cancelled')} title="Cancel" className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                              <XCircle size={15} className="text-red-400" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Calendar size={40} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm">No appointments found</p>
              </div>
            )}
          </div>
        </div>

        {/* Detail Panel */}
        {selectedApt && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 h-fit">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900">Appointment Details</h3>
              <button onClick={() => setSelectedApt(null)} className="p-1 hover:bg-gray-100 rounded"><X size={16} className="text-gray-400" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Patient</p>
                <p className="text-sm font-semibold text-gray-900">{selectedApt.patients?.full_name}</p>
                <p className="text-xs text-gray-500">{selectedApt.patients?.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Doctor</p>
                <p className="text-sm font-semibold text-gray-900">{selectedApt.doctors?.full_name}</p>
                <p className="text-xs text-gray-500">{selectedApt.doctors?.specialization}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Date</p>
                  <p className="text-sm text-gray-700">{new Date(selectedApt.appointment_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Time</p>
                  <p className="text-sm text-gray-700">{selectedApt.appointment_time?.slice(0, 5)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Reason</p>
                <p className="text-sm text-gray-700">{selectedApt.reason || 'Not specified'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Fee</p>
                  <p className="text-sm font-semibold text-gray-900">${selectedApt.fee}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Payment</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${selectedApt.is_paid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {selectedApt.is_paid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100 flex gap-2">
                {selectedApt.status === 'pending' && <button onClick={() => updateStatus(selectedApt.id, 'confirmed')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 rounded-lg font-medium transition-colors">Confirm</button>}
                {selectedApt.status === 'confirmed' && <button onClick={() => updateStatus(selectedApt.id, 'in-progress')} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 rounded-lg font-medium transition-colors">Start Visit</button>}
                {selectedApt.status === 'in-progress' && <button onClick={() => updateStatus(selectedApt.id, 'completed')} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm py-2 rounded-lg font-medium transition-colors">Complete</button>}
                <button onClick={() => deleteAppointment(selectedApt.id)} className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm rounded-lg font-medium transition-colors">Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Book New Appointment</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={bookAppointment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <select required value={formData.patient_id} onChange={e => setFormData({ ...formData, patient_id: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                  <option value="">Select patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                <select required value={formData.doctor_id} onChange={e => {
                  const doc = doctors.find(d => d.id === e.target.value);
                  setFormData({ ...formData, doctor_id: e.target.value, fee: doc?.consultation_fee?.toString() || '100' });
                }} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                  <option value="">Select doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name} - {d.specialization} (${d.consultation_fee})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input type="date" required value={formData.appointment_date} onChange={e => setFormData({ ...formData, appointment_date: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
                  <input type="time" required value={formData.appointment_time} onChange={e => setFormData({ ...formData, appointment_time: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                    <option value="consultation">Consultation</option>
                    <option value="follow-up">Follow-up</option>
                    <option value="emergency">Emergency</option>
                    <option value="routine-checkup">Routine Checkup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fee ($)</label>
                  <input type="number" value={formData.fee} onChange={e => setFormData({ ...formData, fee: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea rows={2} value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" placeholder="Describe the reason for visit..." />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentManager;
