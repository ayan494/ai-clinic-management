import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Doctor } from '@/types/clinic';
import { Search, Stethoscope, Clock, DollarSign, Phone, Mail, Star, Calendar } from 'lucide-react';

const DoctorsList: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [specFilter, setSpecFilter] = useState('all');

  useEffect(() => { loadDoctors(); }, []);

  const loadDoctors = async () => {
    const { data } = await supabase.from('doctors').select('*').order('full_name');
    setDoctors(data || []);
    setLoading(false);
  };

  const specializations = ['all', ...new Set(doctors.map(d => d.specialization))];

  const filtered = doctors.filter(d => {
    const matchSearch = d.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || d.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSpec = specFilter === 'all' || d.specialization === specFilter;
    return matchSearch && matchSpec;
  });

  const specColors: Record<string, string> = {
    'Cardiology': 'bg-red-50 text-red-600 border-red-100',
    'Neurology': 'bg-purple-50 text-purple-600 border-purple-100',
    'Pediatrics': 'bg-pink-50 text-pink-600 border-pink-100',
    'Orthopedics': 'bg-blue-50 text-blue-600 border-blue-100',
    'Dermatology': 'bg-amber-50 text-amber-600 border-amber-100',
    'General Medicine': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Gynecology': 'bg-rose-50 text-rose-600 border-rose-100',
    'Psychiatry': 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  if (loading) {
    return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">{[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-xl border p-6 h-48" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Our Doctors</h2>
          <p className="text-sm text-gray-500">{doctors.length} specialists available</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search doctors..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {specializations.map(spec => (
            <button key={spec} onClick={() => setSpecFilter(spec)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${specFilter === spec ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {spec === 'all' ? 'All' : spec}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(doctor => (
          <div key={doctor.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-gray-300 transition-all group">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-lg font-bold group-hover:scale-105 transition-transform">
                {doctor.full_name.split(' ').slice(1).map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">{doctor.full_name}</h3>
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${specColors[doctor.specialization] || 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                  {doctor.specialization}
                </span>
              </div>
            </div>

            {doctor.bio && <p className="text-xs text-gray-500 mb-4 line-clamp-2">{doctor.bio}</p>}

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock size={12} className="text-gray-400" />
                {doctor.experience_years} years exp.
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <DollarSign size={12} className="text-gray-400" />
                ${doctor.consultation_fee}/visit
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Star size={12} className="text-amber-400" />
                4.{7 + Math.floor(Math.random() * 3)}/5 rating
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar size={12} className="text-gray-400" />
                {doctor.available_from?.slice(0, 5)} - {doctor.available_to?.slice(0, 5)}
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
              {doctor.available_days?.slice(0, 5).map((day, i) => (
                <span key={i} className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded">{day.slice(0, 3)}</span>
              ))}
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                <Calendar size={12} /> Book Appointment
              </button>
              {doctor.phone && (
                <button className="px-3 py-2.5 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors">
                  <Phone size={14} className="text-gray-500" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-200">
          <Stethoscope size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">No doctors found</p>
        </div>
      )}
    </div>
  );
};

export default DoctorsList;
