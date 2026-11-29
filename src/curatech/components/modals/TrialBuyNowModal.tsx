import React, { useMemo } from 'react';
import { X, Check, ShieldCheck, Zap, Award, Star } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const TrialBuyNowModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isTrialBuyNowOpen);
  const onClose = () => useCuratechStore.getState().setIsTrialBuyNowOpen(false);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  if (!isOpen) return null;

  const plans = [
    {
      name: 'Starter Plan',
      tagline: 'Ideal for single retail shops & sole proprietors',
      price: '₹2,499',
      period: '/year + GST',
      popular: false,
      color: 'border-gray-200',
      badge: 'Basic',
      features: [
        'Single user login with role protection',
        'Unlimited GST B2B/B2C Invoices & Orders',
        'WhatsApp Invoice & Payment Sharing',
        'Standard Chart of Accounts & Ledgers',
        'Barcode Generation & Thermal Printing',
      ],
    },
    {
      name: 'Professional Plan',
      tagline: 'Best for growing multi-category apparel brands',
      price: '₹4,999',
      period: '/year + GST',
      popular: true,
      color: 'border-[#1B59F8] ring-2 ring-[#1B59F8]/20',
      badge: 'Most Popular',
      features: [
        '3 Staff Logins + CA Auditor Access',
        'Multi-godown & Batch/Expiry Tracking',
        'Direct E-Invoice IRN & E-Way Bill Portal',
        'Real-time Bank Statement Reconciliation',
        '30+ BI Reports, GSTR-1, 2B & 3B Filing',
        'Priority Call & WhatsApp Desk Support',
      ],
    },
    {
      name: 'Enterprise ERP',
      tagline: 'For wholesale distributors and retail chains',
      price: '₹8,999',
      period: '/year + GST',
      popular: false,
      color: 'border-purple-300',
      badge: 'Comprehensive',
      features: [
        'Unlimited Multi-Branch & Multi-Company',
        'Job Work In/Out & BOM Manufacturing',
        'Dedicated Cloud Database & Instant Backup',
        'Tally & Vyapar Auto Sync Bridge',
        'Dedicated Account Manager & SLA Support',
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-2 sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden border border-gray-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B59F8] text-white flex items-center justify-center shadow-xs">
              <Zap size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  Upgrade {activeCompany.name} to Curatech Cloud Pro
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-rose-100 text-rose-700 rounded-full border border-rose-200">
                  {activeCompany.trialDaysRemaining} days remaining in trial
                </span>
              </div>
              <p className="text-xs text-gray-600">
                Unlock high-speed billing, automated GST filing, and unlimited ledger accounts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white/80 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl p-5 border flex flex-col justify-between relative bg-white transition-all hover:shadow-md ${plan.color}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#1B59F8] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                  <Star size={10} className="fill-white" /> {plan.badge}
                </div>
              )}
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-bold text-gray-900">{plan.name}</h3>
                  {!plan.popular && (
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 mb-4 h-8">{plan.tagline}</p>
                <div className="mb-4">
                  <span className="text-2xl font-black text-gray-900">{plan.price}</span>
                  <span className="text-xs text-gray-500 font-medium ml-1">{plan.period}</span>
                </div>
                <div className="border-t border-gray-100 pt-3 space-y-2.5">
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start text-xs text-gray-700">
                      <Check size={14} className="text-[#1B59F8] mr-2 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    alert(`Selected ${plan.name}! Redirecting to secure UPI / Razorpay payment gateway...`);
                    onClose();
                  }}
                  className={`w-full py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    plan.popular
                      ? 'bg-[#1B59F8] text-white hover:bg-blue-700 shadow-sm'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Award size={14} /> Subscribe Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Guarantee */}
        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-green-600" />
            <span>100% Tax Compliant • 256-Bit SSL Encryption • Instant Activation</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400">Need a custom enterprise quote?</span>
            <a
              href="tel:+919842177890"
              className="text-[#1B59F8] font-semibold hover:underline"
            >
              Call +91 98421 77890
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
