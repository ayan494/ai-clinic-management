import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Brain, Search, AlertTriangle, TrendingUp, Loader2, X, Plus, Shield, Activity, Zap, Lock } from 'lucide-react';

const symptomsList = [
  'Headache', 'Fever', 'Cough', 'Fatigue', 'Chest Pain', 'Shortness of Breath',
  'Nausea', 'Dizziness', 'Back Pain', 'Joint Pain', 'Abdominal Pain', 'Sore Throat',
  'Runny Nose', 'Muscle Aches', 'Skin Rash', 'Blurred Vision', 'Weight Loss',
  'Insomnia', 'Anxiety', 'Heart Palpitations', 'Numbness', 'Swelling',
  'Loss of Appetite', 'Frequent Urination', 'Night Sweats'
];

const AIFeatures: React.FC = () => {
  const { isPro } = useAuth();
  const [activeTab, setActiveTab] = useState<'symptom' | 'risk' | 'predictive'>('symptom');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('');
  const [chronicConditions, setChronicConditions] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const runSymptomCheck = async () => {
    if (selectedSymptoms.length === 0) { setError('Please select at least one symptom'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-diagnosis', {
        body: {
          action: 'symptom-check',
          symptoms: selectedSymptoms,
          patientData: {
            age: patientAge || undefined,
            gender: patientGender || undefined,
            chronicConditions: chronicConditions ? chronicConditions.split(',').map(s => s.trim()) : undefined
          }
        }
      });
      if (fnError) throw fnError;
      setResult({ type: 'symptom', data });
    } catch (err: any) {
      setError(err.message || 'AI service temporarily unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const runRiskAssessment = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-diagnosis', {
        body: {
          action: 'risk-flag',
          patientData: {
            age: patientAge || '45',
            gender: patientGender || 'male',
            chronicConditions: chronicConditions ? chronicConditions.split(',').map(s => s.trim()) : ['Hypertension'],
            symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : ['Chest Pain', 'Fatigue'],
            medications: ['Aspirin', 'Atorvastatin'],
            recentLabResults: { cholesterol: '245mg/dL', bloodPressure: '145/92' }
          }
        }
      });
      if (fnError) throw fnError;
      setResult({ type: 'risk', data });
    } catch (err: any) {
      setError(err.message || 'AI service temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const runPredictiveAnalytics = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-diagnosis', {
        body: {
          action: 'predictive-analytics',
          patientData: {
            totalPatients: 12, totalDoctors: 8, monthlyAppointments: 234,
            commonConditions: ['Hypertension', 'Diabetes', 'Respiratory Issues'],
            monthlyRevenue: [18500, 21200, 24800, 19600, 27500, 31200],
            patientGrowthRate: '12.5%', averageWaitTime: '12 minutes'
          }
        }
      });
      if (fnError) throw fnError;
      setResult({ type: 'predictive', data });
    } catch (err: any) {
      setError(err.message || 'AI service temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const urgencyColors: Record<string, string> = {
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    moderate: 'bg-amber-100 text-amber-700 border-amber-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    emergency: 'bg-red-100 text-red-700 border-red-200',
    critical: 'bg-red-100 text-red-700 border-red-200',
  };

  const probColors: Record<string, string> = {
    high: 'text-red-600 bg-red-50', medium: 'text-amber-600 bg-amber-50', low: 'text-emerald-600 bg-emerald-50',
  };

  if (!isPro) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center mb-6">
          <Lock size={36} className="text-purple-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Features Require Pro Plan</h2>
        <p className="text-gray-500 text-center max-w-md mb-6">
          Unlock AI-powered symptom checking, risk assessment, and predictive analytics with our Pro plan.
        </p>
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium cursor-pointer hover:shadow-lg transition-shadow">
          Upgrade to Pro - $49/month
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 bg-white/15 rounded-xl flex items-center justify-center">
            <Brain size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">AI Smart Diagnosis</h2>
            <p className="text-purple-200 mt-0.5">Powered by advanced AI for intelligent medical insights</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: 'symptom' as const, label: 'Symptom Checker', icon: <Search size={16} /> },
          { id: 'risk' as const, label: 'Risk Assessment', icon: <AlertTriangle size={16} /> },
          { id: 'predictive' as const, label: 'Predictive Analytics', icon: <TrendingUp size={16} /> },
        ].map(tab => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); setResult(null); setError(''); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {activeTab === 'symptom' && (
            <>
              <h3 className="text-base font-semibold text-gray-900 mb-4">Select Symptoms</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {symptomsList.map(symptom => (
                  <button key={symptom} onClick={() => toggleSymptom(symptom)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      selectedSymptoms.includes(symptom)
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {symptom}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Age (optional)</label>
                  <input type="number" value={patientAge} onChange={e => setPatientAge(e.target.value)} placeholder="e.g., 45"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Gender (optional)</label>
                  <select value={patientGender} onChange={e => setPatientGender(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400">
                    <option value="">Select</option><option value="male">Male</option><option value="female">Female</option>
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 mb-1">Known Conditions (optional, comma-separated)</label>
                <input value={chronicConditions} onChange={e => setChronicConditions(e.target.value)} placeholder="Hypertension, Diabetes"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400" />
              </div>
              <button onClick={runSymptomCheck} disabled={loading || selectedSymptoms.length === 0}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Brain size={16} />}
                {loading ? 'Analyzing...' : 'Check Symptoms'}
              </button>
            </>
          )}

          {activeTab === 'risk' && (
            <>
              <h3 className="text-base font-semibold text-gray-900 mb-2">Risk Assessment</h3>
              <p className="text-sm text-gray-500 mb-4">AI will analyze patient data to flag potential health risks and provide recommendations.</p>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Age</label>
                  <input type="number" value={patientAge} onChange={e => setPatientAge(e.target.value)} placeholder="45"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Gender</label>
                  <select value={patientGender} onChange={e => setPatientGender(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400">
                    <option value="">Select</option><option value="male">Male</option><option value="female">Female</option>
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 mb-1">Chronic Conditions</label>
                <input value={chronicConditions} onChange={e => setChronicConditions(e.target.value)} placeholder="Hypertension, Diabetes"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400" />
              </div>
              <button onClick={runRiskAssessment} disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />}
                {loading ? 'Assessing...' : 'Run Risk Assessment'}
              </button>
            </>
          )}

          {activeTab === 'predictive' && (
            <>
              <h3 className="text-base font-semibold text-gray-900 mb-2">Predictive Analytics</h3>
              <p className="text-sm text-gray-500 mb-4">AI analyzes clinic data to predict trends, patient flow, and revenue forecasts.</p>
              <div className="space-y-3 mb-4">
                {[
                  { label: 'Total Patients', value: '12' },
                  { label: 'Monthly Appointments', value: '234' },
                  { label: 'Monthly Revenue', value: '$31,200' },
                  { label: 'Patient Growth', value: '+12.5%' },
                  { label: 'Common Conditions', value: 'Hypertension, Diabetes, Respiratory' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500">{item.label}</span>
                    <span className="text-sm font-medium text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
              <button onClick={runPredictiveAnalytics} disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                {loading ? 'Analyzing...' : 'Generate Predictions'}
              </button>
            </>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">AI Analysis Results</h3>

          {loading && (
            <div className="flex flex-col items-center py-16">
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-4">
                <Loader2 size={28} className="text-purple-600 animate-spin" />
              </div>
              <p className="text-sm text-gray-500">AI is processing your request...</p>
              <p className="text-xs text-gray-400 mt-1">This may take a few seconds</p>
            </div>
          )}

          {!loading && !result && (
            <div className="flex flex-col items-center py-16 text-gray-400">
              <Brain size={48} className="mb-4 opacity-30" />
              <p className="text-sm">Results will appear here</p>
              <p className="text-xs mt-1">Select symptoms and run analysis</p>
            </div>
          )}

          {result?.type === 'symptom' && result.data && (
            <div className="space-y-4">
              <div className={`px-4 py-3 rounded-lg border font-medium text-sm ${urgencyColors[result.data.urgencyLevel] || 'bg-gray-100 text-gray-700'}`}>
                Urgency Level: <span className="uppercase">{result.data.urgencyLevel}</span>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Possible Conditions</p>
                <div className="space-y-2">
                  {result.data.possibleConditions?.map((c: any, i: number) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${probColors[c.probability] || 'bg-gray-100 text-gray-600'}`}>
                          {c.probability}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">{c.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              {result.data.recommendedTests?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Recommended Tests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.data.recommendedTests.map((t: string, i: number) => (
                      <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {result.data.recommendation && (
                <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                  <p className="text-xs font-medium text-emerald-800 mb-1">Recommendation</p>
                  <p className="text-sm text-emerald-700">{result.data.recommendation}</p>
                </div>
              )}
              {result.data.disclaimer && (
                <p className="text-xs text-gray-400 italic">{result.data.disclaimer}</p>
              )}
            </div>
          )}

          {result?.type === 'risk' && result.data && (
            <div className="space-y-4">
              <div className={`px-4 py-3 rounded-lg border font-medium text-sm ${urgencyColors[result.data.riskLevel] || 'bg-gray-100 text-gray-700'}`}>
                Overall Risk: <span className="uppercase">{result.data.riskLevel}</span>
              </div>
              {result.data.flags?.map((f: any, i: number) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle size={14} className={f.severity === 'high' ? 'text-red-500' : f.severity === 'moderate' ? 'text-amber-500' : 'text-emerald-500'} />
                    <p className="text-sm font-semibold text-gray-900">{f.risk}</p>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">{f.description}</p>
                  <p className="text-xs text-blue-600">{f.recommendation}</p>
                </div>
              ))}
              {result.data.preventiveActions?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Preventive Actions</p>
                  <ul className="space-y-1">
                    {result.data.preventiveActions.map((a: string, i: number) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <Activity size={12} className="text-emerald-500 mt-1 flex-shrink-0" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {result?.type === 'predictive' && result.data && (
            <div className="space-y-4">
              {result.data.predictions?.map((p: any, i: number) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-semibold text-gray-900">{p.metric}</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      p.trend === 'increasing' ? 'bg-emerald-50 text-emerald-600' : p.trend === 'decreasing' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'
                    }`}>{p.trend}</span>
                  </div>
                  <p className="text-xs text-gray-600">{p.prediction}</p>
                </div>
              ))}
              {result.data.insights?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Key Insights</p>
                  <ul className="space-y-1.5">
                    {result.data.insights.map((ins: string, i: number) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <Zap size={12} className="text-blue-500 mt-1 flex-shrink-0" />
                        {ins}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.data.recommendations?.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                  <p className="text-xs font-medium text-blue-800 mb-2">Recommendations</p>
                  <ul className="space-y-1">
                    {result.data.recommendations.map((r: string, i: number) => (
                      <li key={i} className="text-sm text-blue-700">{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIFeatures;
