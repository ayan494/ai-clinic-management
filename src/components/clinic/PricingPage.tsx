import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Check, X, Crown, Zap, Shield, Brain, Users, Calendar, FileText, BarChart3, Star } from 'lucide-react';

const PricingPage: React.FC = () => {
  const { subscriptionPlan } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Free',
      price: billingCycle === 'monthly' ? 0 : 0,
      description: 'Perfect for small clinics getting started',
      color: 'border-gray-200',
      buttonColor: 'bg-gray-900 hover:bg-gray-800',
      current: subscriptionPlan === 'free',
      features: [
        { text: 'Up to 5 patients', included: true },
        { text: 'Basic appointment scheduling', included: true },
        { text: 'Simple prescriptions', included: true },
        { text: '1 doctor account', included: true },
        { text: 'Basic dashboard', included: true },
        { text: 'Email support', included: true },
        { text: 'AI Symptom Checker', included: false },
        { text: 'AI Risk Assessment', included: false },
        { text: 'Predictive Analytics', included: false },
        { text: 'AI Prescription Explanation', included: false },
        { text: 'Advanced Analytics', included: false },
        { text: 'Priority Support', included: false },
        { text: 'Custom Branding', included: false },
        { text: 'API Access', included: false },
      ],
    },
    {
      name: 'Pro',
      price: billingCycle === 'monthly' ? 49 : 39,
      description: 'Full-featured for growing clinics',
      color: 'border-blue-500 ring-2 ring-blue-100',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      popular: true,
      current: subscriptionPlan === 'pro',
      features: [
        { text: 'Unlimited patients', included: true },
        { text: 'Advanced appointment system', included: true },
        { text: 'Full prescription management', included: true },
        { text: 'Unlimited doctor accounts', included: true },
        { text: 'Role-based dashboards', included: true },
        { text: 'Priority email & chat support', included: true },
        { text: 'AI Symptom Checker', included: true },
        { text: 'AI Risk Assessment', included: true },
        { text: 'Predictive Analytics', included: true },
        { text: 'AI Prescription Explanation', included: true },
        { text: 'Advanced Analytics & Reports', included: true },
        { text: 'Priority Support', included: true },
        { text: 'Custom Branding', included: true },
        { text: 'API Access', included: true },
      ],
    },
  ];

  const testimonials = [
    { name: 'Dr. Emily Watson', role: 'Dermatologist', text: 'The AI diagnosis feature has transformed how we handle initial patient assessments. Incredibly accurate and saves us hours.', rating: 5 },
    { name: 'Dr. Robert Kim', role: 'General Practitioner', text: 'Best clinic management system I\'ve used. The prescription management and analytics are top-notch.', rating: 5 },
    { name: 'Jane Cooper', role: 'Clinic Manager', text: 'Streamlined our entire workflow. Patient scheduling and management has never been easier.', rating: 5 },
  ];

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full text-xs font-medium mb-4">
          <Zap size={12} /> SaaS Plans
        </div>
        <h2 className="text-3xl font-bold text-gray-900">Simple, Transparent Pricing</h2>
        <p className="text-gray-500 mt-2 max-w-lg mx-auto">
          Choose the plan that fits your clinic. Upgrade anytime to unlock AI-powered features.
        </p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <span className={`text-sm ${billingCycle === 'monthly' ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>Monthly</span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className={`relative w-12 h-6 rounded-full transition-colors ${billingCycle === 'yearly' ? 'bg-blue-600' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0.5'}`} />
          </button>
          <span className={`text-sm ${billingCycle === 'yearly' ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
            Yearly <span className="text-emerald-600 text-xs font-medium ml-1">Save 20%</span>
          </span>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {plans.map((plan) => (
          <div key={plan.name} className={`bg-white rounded-2xl border-2 ${plan.color} p-6 relative transition-all hover:shadow-lg`}>
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                MOST POPULAR
              </div>
            )}
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
              <div className="mt-4">
                <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                {plan.price > 0 && <span className="text-gray-500 text-sm">/month</span>}
              </div>
              {billingCycle === 'yearly' && plan.price > 0 && (
                <p className="text-xs text-emerald-600 mt-1">Billed ${plan.price * 12}/year</p>
              )}
            </div>

            <button
              className={`w-full py-3 rounded-xl text-sm font-semibold text-white transition-colors ${
                plan.current ? 'bg-gray-400 cursor-default' : plan.buttonColor
              }`}
              disabled={plan.current}
            >
              {plan.current ? 'Current Plan' : plan.price === 0 ? 'Get Started Free' : 'Upgrade to Pro'}
            </button>

            <div className="mt-6 space-y-3">
              {plan.features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  {feature.included ? (
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Check size={12} className="text-emerald-600" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <X size={12} className="text-gray-400" />
                    </div>
                  )}
                  <span className={`text-sm ${feature.included ? 'text-gray-700' : 'text-gray-400'}`}>
                    {feature.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Feature Highlights */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8">
        <h3 className="text-xl font-bold text-gray-900 text-center mb-8">Why Upgrade to Pro?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <Brain size={24} />, title: 'AI Diagnosis', desc: 'Smart symptom analysis powered by GPT-4', color: 'text-purple-600 bg-purple-100' },
            { icon: <Shield size={24} />, title: 'Risk Assessment', desc: 'Automated patient risk flagging', color: 'text-red-600 bg-red-100' },
            { icon: <BarChart3 size={24} />, title: 'Advanced Analytics', desc: 'Deep insights into clinic performance', color: 'text-blue-600 bg-blue-100' },
            { icon: <Users size={24} />, title: 'Unlimited Scale', desc: 'No limits on patients or doctors', color: 'text-emerald-600 bg-emerald-100' },
          ].map((feature, i) => (
            <div key={i} className="text-center">
              <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mx-auto mb-3`}>
                {feature.icon}
              </div>
              <h4 className="text-sm font-semibold text-gray-900">{feature.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 text-center mb-6">Trusted by Healthcare Professionals</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex gap-0.5 mb-3">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} size={14} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 mb-4 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                  {t.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h3 className="text-xl font-bold text-gray-900 text-center mb-6">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {[
            { q: 'Can I switch plans anytime?', a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.' },
            { q: 'Is there a free trial for Pro?', a: 'Yes! All new accounts get a 14-day free trial of Pro features. No credit card required.' },
            { q: 'How does the AI diagnosis work?', a: 'Our AI uses GPT-4 to analyze symptoms and patient data, suggesting possible conditions and recommended tests. It\'s designed to assist, not replace, medical professionals.' },
            { q: 'Is patient data secure?', a: 'Absolutely. All data is encrypted at rest and in transit. We comply with HIPAA regulations and follow industry best practices.' },
          ].map((faq, i) => (
            <details key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden group">
              <summary className="px-5 py-4 text-sm font-medium text-gray-900 cursor-pointer hover:bg-gray-50 transition-colors list-none flex items-center justify-between">
                {faq.q}
                <span className="text-gray-400 group-open:rotate-180 transition-transform">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
                </span>
              </summary>
              <div className="px-5 pb-4 text-sm text-gray-600">{faq.a}</div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
