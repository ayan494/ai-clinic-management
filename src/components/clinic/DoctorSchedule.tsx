import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Clock, User, Calendar, CheckCircle, XCircle, Play } from 'lucide-react';

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

const DoctorSchedule: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => { loadSchedule(); }, [selectedDate]);

  const loadSchedule = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('appointments')
      .select('*, patients(full_name, phone, blood_group, allergies)')
      .eq('appointment_date', selectedDate)
      .order('appointment_time', { ascending: true });
    setAppointments(data || []);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('appointments').update({ status }).eq('id', id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const getAppointmentForSlot = (time: string) => {
    return appointments.find(a => a.appointment_time?.slice(0, 5) === time);
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-50 border-amber-200 text-amber-800',
    confirmed: 'bg-blue-50 border-blue-200 text-blue-800',
    'in-progress': 'bg-purple-50 border-purple-200 text-purple-800',
    completed: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    cancelled: 'bg-red-50 border-red-200 text-red-300',
  };

  // Generate week dates
  const weekDates = [];
  const startDate = new Date(selectedDate);
  const dayOfWeek = startDate.getDay();
  const monday = new Date(startDate);
  monday.setDate(startDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    weekDates.push(d);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Schedule</h2>
          <p className="text-sm text-gray-500">{appointments.length} appointments for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
      </div>

      {/* Week View */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {weekDates.map((date, i) => {
          const dateStr = date.toISOString().slice(0, 10);
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === new Date().toISOString().slice(0, 10);
          return (
            <button key={i} onClick={() => setSelectedDate(dateStr)}
              className={`flex flex-col items-center px-4 py-3 rounded-xl min-w-[72px] transition-all ${
                isSelected ? 'bg-teal-600 text-white shadow-lg' : isToday ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              <span className="text-[10px] uppercase font-medium opacity-70">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <span className="text-lg font-bold">{date.getDate()}</span>
            </button>
          );
        })}
      </div>

      {/* Schedule Grid */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400 animate-pulse">Loading schedule...</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {timeSlots.map(time => {
              const apt = getAppointmentForSlot(time);
              return (
                <div key={time} className="flex items-stretch">
                  <div className="w-20 flex-shrink-0 px-4 py-4 bg-gray-50 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-500">{time}</span>
                  </div>
                  <div className="flex-1 p-3">
                    {apt ? (
                      <div className={`rounded-lg border p-3 ${statusColors[apt.status] || 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center">
                              <User size={14} className="text-gray-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{apt.patients?.full_name}</p>
                              <p className="text-xs opacity-70 capitalize">{apt.type?.replace('-', ' ')} — {apt.reason}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {apt.status === 'pending' && (
                              <button onClick={() => updateStatus(apt.id, 'confirmed')} className="p-1.5 bg-white/60 hover:bg-white rounded-lg transition-colors" title="Confirm">
                                <CheckCircle size={14} className="text-blue-600" />
                              </button>
                            )}
                            {apt.status === 'confirmed' && (
                              <button onClick={() => updateStatus(apt.id, 'in-progress')} className="p-1.5 bg-white/60 hover:bg-white rounded-lg transition-colors" title="Start">
                                <Play size={14} className="text-purple-600" />
                              </button>
                            )}
                            {apt.status === 'in-progress' && (
                              <button onClick={() => updateStatus(apt.id, 'completed')} className="p-1.5 bg-white/60 hover:bg-white rounded-lg transition-colors" title="Complete">
                                <CheckCircle size={14} className="text-emerald-600" />
                              </button>
                            )}
                            {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                              <button onClick={() => updateStatus(apt.id, 'cancelled')} className="p-1.5 bg-white/60 hover:bg-white rounded-lg transition-colors" title="Cancel">
                                <XCircle size={14} className="text-red-400" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center px-3">
                        <span className="text-xs text-gray-300">Available</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorSchedule;
