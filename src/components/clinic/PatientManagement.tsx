import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Patient, MedicalHistory } from '@/types/clinic';
import { Search, Plus, Edit2, Trash2, X, User, Phone, Mail, MapPin, Heart, AlertCircle, Clock, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Swal from 'sweetalert2';

const PatientManagement: React.FC = () => {
  const { register } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [history, setHistory] = useState<MedicalHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState({
    full_name: '', email: '', phone: '', date_of_birth: '', gender: 'male',
    blood_group: '', address: '', emergency_contact: '', allergies: '', chronic_conditions: '', notes: ''
  });

  useEffect(() => { loadPatients(); }, []);

  const loadPatients = async () => {
    setLoading(true);
    const { data } = await supabase.from('patients').select('*').order('full_name');
    setPatients(data || []);
    setLoading(false);
  };

  const loadHistory = async (patientId: string) => {
    const { data } = await supabase.from('medical_history').select('*').eq('patient_id', patientId).order('event_date', { ascending: false });
    setHistory(data || []);
  };

  const filteredPatients = patients.filter(p =>
    p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.phone?.includes(searchQuery)
  );

  const openForm = (patient?: Patient) => {
    if (patient) {
      setEditingPatient(patient);
      setFormData({
        full_name: patient.full_name, email: patient.email || '', phone: patient.phone || '',
        date_of_birth: patient.date_of_birth || '', gender: patient.gender || 'male',
        blood_group: patient.blood_group || '', address: patient.address || '',
        emergency_contact: patient.emergency_contact || '',
        allergies: patient.allergies?.join(', ') || '',
        chronic_conditions: patient.chronic_conditions?.join(', ') || '',
        notes: patient.notes || ''
      });
    } else {
      setEditingPatient(null);
      setFormData({ full_name: '', email: '', phone: '', date_of_birth: '', gender: 'male', blood_group: '', address: '', emergency_contact: '', allergies: '', chronic_conditions: '', notes: '' });
    }
    setShowForm(true);
  };

  const savePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()).filter(Boolean) : [],
      chronic_conditions: formData.chronic_conditions ? formData.chronic_conditions.split(',').map(s => s.trim()).filter(Boolean) : [],
    };
    if (editingPatient) {
      await supabase.from('patients').update(payload).eq('id', editingPatient.id);
      Swal.fire({
        title: 'Updated!',
        text: 'Patient details have been updated.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    } else {
      await supabase.from('patients').insert(payload);

      // Auto-register the patient for login access
      const success = await register(formData.full_name, formData.email || '', 'password123', 'patient');

      if (success) {
        Swal.fire({
          title: 'Patient Created!',
          text: `Patient ${formData.full_name} has been created and can log in with password "password123".`,
          icon: 'success',
          confirmButtonColor: '#2563eb'
        });
      } else {
        Swal.fire({
          title: 'Partial Success',
          text: 'Patient record created, but a login account with this email already exists.',
          icon: 'info',
        });
      }
    }
    setShowForm(false);
    loadPatients();
  };

  const deletePatient = async (id: string) => {
    if (!confirm('Are you sure you want to delete this patient?')) return;
    await supabase.from('patients').delete().eq('id', id);
    if (selectedPatient?.id === id) setSelectedPatient(null);
    loadPatients();
  };

  const viewProfile = (patient: Patient) => {
    setSelectedPatient(patient);
    loadHistory(patient.id);
  };

  const eventTypeColors: Record<string, string> = {
    diagnosis: 'bg-blue-500', surgery: 'bg-red-500', 'lab-result': 'bg-emerald-500',
    vaccination: 'bg-purple-500', allergy: 'bg-amber-500', prescription: 'bg-teal-500', visit: 'bg-gray-500',
  };

  if (loading) {
    return <div className="space-y-4 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="bg-white rounded-xl border p-4 h-16" />)}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Patient Management</h2>
          <p className="text-sm text-gray-500">{patients.length} patients registered</p>
        </div>
        <button onClick={() => openForm()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Add Patient
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text" placeholder="Search patients by name, email, or phone..."
          value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className={`${selectedPatient ? 'lg:col-span-1' : 'lg:col-span-3'} space-y-2`}>
          {filteredPatients.map(patient => (
            <div key={patient.id} onClick={() => viewProfile(patient)}
              className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${selectedPatient?.id === patient.id ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-300'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                    {patient.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{patient.full_name}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      {patient.gender && <span className="capitalize">{patient.gender}</span>}
                      {patient.blood_group && <span className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-medium">{patient.blood_group}</span>}
                      {patient.phone && <span>{patient.phone}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={(e) => { e.stopPropagation(); openForm(patient); }} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit2 size={14} className="text-gray-400" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); deletePatient(patient.id); }} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              </div>
              {!selectedPatient && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {patient.chronic_conditions?.map((c, i) => (
                    <span key={i} className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">{c}</span>
                  ))}
                  {patient.allergies?.filter(Boolean).map((a, i) => (
                    <span key={i} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">{a}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {filteredPatients.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <User size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">No patients found</p>
            </div>
          )}
        </div>

        {/* Patient Profile & History */}
        {selectedPatient && (
          <div className="lg:col-span-2 space-y-4">
            {/* Profile Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Patient Profile</h3>
                <button onClick={() => setSelectedPatient(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={16} className="text-gray-400" /></button>
              </div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                  {selectedPatient.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{selectedPatient.full_name}</h4>
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="capitalize">{selectedPatient.gender}</span>
                    {selectedPatient.date_of_birth && <span>Born {new Date(selectedPatient.date_of_birth).toLocaleDateString()}</span>}
                    {selectedPatient.blood_group && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded font-medium text-xs">{selectedPatient.blood_group}</span>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {selectedPatient.email && <div className="flex items-center gap-2 text-gray-600"><Mail size={14} className="text-gray-400" />{selectedPatient.email}</div>}
                {selectedPatient.phone && <div className="flex items-center gap-2 text-gray-600"><Phone size={14} className="text-gray-400" />{selectedPatient.phone}</div>}
                {selectedPatient.address && <div className="flex items-center gap-2 text-gray-600 sm:col-span-2"><MapPin size={14} className="text-gray-400" />{selectedPatient.address}</div>}
              </div>
              {(selectedPatient.allergies?.filter(Boolean).length || 0) > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1"><AlertCircle size={12} /> Allergies</p>
                  <div className="flex flex-wrap gap-1.5">{selectedPatient.allergies?.filter(Boolean).map((a, i) => <span key={i} className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded-full border border-red-100">{a}</span>)}</div>
                </div>
              )}
              {(selectedPatient.chronic_conditions?.filter(Boolean).length || 0) > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1"><Heart size={12} /> Chronic Conditions</p>
                  <div className="flex flex-wrap gap-1.5">{selectedPatient.chronic_conditions?.filter(Boolean).map((c, i) => <span key={i} className="text-xs bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full border border-amber-100">{c}</span>)}</div>
                </div>
              )}
            </div>

            {/* Medical History Timeline */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2"><Clock size={16} /> Medical History Timeline</h3>
              {history.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No medical history records found.</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                  <div className="space-y-4">
                    {history.map((event) => (
                      <div key={event.id} className="relative pl-10">
                        <div className={`absolute left-2.5 top-1 w-3.5 h-3.5 rounded-full border-2 border-white ${eventTypeColors[event.event_type] || 'bg-gray-400'}`} />
                        <div className="bg-gray-50 rounded-lg p-3.5 hover:bg-gray-100 transition-colors">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{event.event_type.replace('-', ' ')}</span>
                            <span className="text-xs text-gray-400">{new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">{event.title}</p>
                          {event.description && <p className="text-xs text-gray-600 mt-1">{event.description}</p>}
                          {event.doctor_name && <p className="text-xs text-gray-400 mt-1">By {event.doctor_name}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">{editingPatient ? 'Edit Patient' : 'Add New Patient'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={savePatient} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input required value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                  <input type="date" value={formData.date_of_birth} onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                    <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                  <select value={formData.blood_group} onChange={e => setFormData({ ...formData, blood_group: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                  <input value={formData.emergency_contact} onChange={e => setFormData({ ...formData, emergency_contact: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Allergies (comma-separated)</label>
                  <input value={formData.allergies} onChange={e => setFormData({ ...formData, allergies: e.target.value })} placeholder="Penicillin, Aspirin" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chronic Conditions (comma-separated)</label>
                  <input value={formData.chronic_conditions} onChange={e => setFormData({ ...formData, chronic_conditions: e.target.value })} placeholder="Hypertension, Diabetes" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea rows={2} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">{editingPatient ? 'Update' : 'Add'} Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientManagement;
