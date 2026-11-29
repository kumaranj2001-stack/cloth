import React, { useState, useMemo } from 'react';
import { X, Check, Building, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { PartyGroup } from '../../types/erpTypes';

export const CreateCustomerModal: React.FC = () => {
  const isCreateCustomerModalOpen = useCuratechStore((s) => s.isCreateCustomerModalOpen);
  const setIsCreateCustomerModalOpen = useCuratechStore((s) => s.setIsCreateCustomerModalOpen);
  const createCustomer = useCuratechStore((s) => s.createCustomer);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const [account, setAccount] = useState('');
  const [printName, setPrintName] = useState('');
  const [underGroup, setUnderGroup] = useState<PartyGroup>('Sundry Debtors');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState(activeCompany.state || 'TAMIL NADU');
  const [stateCode, setStateCode] = useState(activeCompany.stateCode || '33');
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [openingBalanceType, setOpeningBalanceType] = useState<'Dr' | 'Cr'>('Dr');
  const [creditLimit, setCreditLimit] = useState<number>(100000);
  const [creditDays, setCreditDays] = useState<number>(30);
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [gstinVerified, setGstinVerified] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isCreateCustomerModalOpen) return null;

  // Real-time GSTIN validation and PAN/State extraction
  const handleGstinChange = (val: string) => {
    const cleaned = val.toUpperCase().trim();
    setGstin(cleaned);

    if (cleaned.length === 15) {
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (gstinRegex.test(cleaned)) {
        setGstinVerified(true);
        const extractedPan = cleaned.slice(2, 12);
        setPan(extractedPan);

        const extractedStateCode = cleaned.slice(0, 2);
        setStateCode(extractedStateCode);
        if (extractedStateCode === '33') setState('TAMIL NADU');
        else if (extractedStateCode === '27') setState('MAHARASHTRA');
        else if (extractedStateCode === '29') setState('KARNATAKA');
        else if (extractedStateCode === '24') setState('GUJARAT');
      } else {
        setGstinVerified(false);
      }
    } else {
      setGstinVerified(false);
    }
  };

  const handleSave = (createAnother: boolean = false) => {
    if (!account.trim()) {
      setFormError('Account/Party Name is required.');
      return;
    }

    createCustomer({
      account: account.trim(),
      printName: printName.trim() || account.trim(),
      underGroup,
      mobileNo: mobileNo.trim() || '-',
      email: email.trim() || '-',
      city: city.trim() || '-',
      state,
      stateCode,
      gstin: gstin.trim() || undefined,
      pan: pan.trim() || undefined,
      openingBalance: Number(openingBalance) || 0,
      openingBalanceType,
      closingBalance: Number(openingBalance) || 0,
      closingBalanceType: openingBalanceType,
      status: 'Active',
      creditLimit: Number(creditLimit) || 0,
      creditDays: Number(creditDays) || 0,
      address: address.trim() || 'Head Office',
      pincode: pincode.trim() || '600001',
      isFavorite: false,
    });

    if (createAnother) {
      setAccount('');
      setPrintName('');
      setMobileNo('');
      setEmail('');
      setGstin('');
      setPan('');
      setOpeningBalance(0);
      setGstinVerified(false);
      setFormError(null);
    } else {
      setIsCreateCustomerModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-modal">
      <div className="w-full max-w-2xl bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-slate-50 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1B59F8] border border-blue-200 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] sm:text-[17px] font-bold text-slate-900 tracking-tight">
                Create Customer
              </h2>
              <p className="text-xs text-slate-500">
                Setup Sundry Debtor account for {activeCompany.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateCustomerModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Row 1: Account Name & Print Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Account Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Kumaran Silks & Sarees"
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value);
                  if (!printName) setPrintName(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Print / Display Name
              </label>
              <input
                type="text"
                placeholder="e.g. Kumaran Silks Retail"
                value={printName}
                onChange={(e) => setPrintName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>
          </div>

          {/* Row 2: Under Group & GSTIN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Under Group
              </label>
              <select
                value={underGroup}
                onChange={(e) => setUnderGroup(e.target.value as PartyGroup)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 font-semibold focus:outline-none"
              >
                <option value="Sundry Debtors">Sundry Debtors (Customers)</option>
                <option value="Sundry Creditors">Sundry Creditors (Vendors)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 flex items-center justify-between">
                <span>GSTIN (15 Digits)</span>
                {gstinVerified && (
                  <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified GSTIN
                  </span>
                )}
              </label>
              <input
                type="text"
                maxLength={15}
                placeholder="e.g. 33AAACK4421M1ZR"
                value={gstin}
                onChange={(e) => handleGstinChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 font-mono uppercase focus:outline-none"
              />
            </div>
          </div>

          {/* Row 3: Mobile & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                placeholder="e.g. 98421 55678"
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. billing@customer.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-[#1B59F8] rounded-lg px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 4: State, City, Pincode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                State
              </label>
              <select
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  if (e.target.value === 'TAMIL NADU') setStateCode('33');
                  else if (e.target.value === 'KARNATAKA') setStateCode('29');
                  else if (e.target.value === 'MAHARASHTRA') setStateCode('27');
                }}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold"
              >
                <option value="TAMIL NADU">TAMIL NADU (33)</option>
                <option value="KARNATAKA">KARNATAKA (29)</option>
                <option value="MAHARASHTRA">MAHARASHTRA (27)</option>
                <option value="GUJARAT">GUJARAT (24)</option>
                <option value="KERALA">KERALA (32)</option>
                <option value="DELHI">DELHI (07)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Coimbatore"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Pincode
              </label>
              <input
                type="text"
                placeholder="e.g. 641004"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono"
              />
            </div>
          </div>

          {/* Row 5: Billing Address */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">
              Billing & Shipping Address
            </label>
            <textarea
              rows={2}
              placeholder="Door / Building No, Street, Landmark..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none"
            />
          </div>

          {/* Row 6: Opening Balance, Type, Credit Limit */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8FAFC] p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Opening Balance (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Balance Type
              </label>
              <select
                value={openingBalanceType}
                onChange={(e) => setOpeningBalanceType(e.target.value as 'Dr' | 'Cr')}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold text-slate-800"
              >
                <option value="Dr">Dr (Receivable from Party)</option>
                <option value="Cr">Cr (Payable / Advance)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Credit Limit (₹)
              </label>
              <input
                type="number"
                min="0"
                value={creditLimit}
                onChange={(e) => setCreditLimit(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-slate-400 font-mono">
            Press Tab to cycle • Enter to submit
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 bg-white hover:bg-slate-100 border border-[#E5E7EB] text-slate-700 rounded-lg font-bold text-xs cursor-pointer transition-colors"
            >
              Save & Add Another
            </button>

            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-5 py-2 bg-[#1B59F8] hover:bg-[#1546C4] text-white rounded-lg font-bold text-xs cursor-pointer transition-colors shadow-xs shadow-blue-500/20"
            >
              Save Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
