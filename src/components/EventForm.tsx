import { useState } from 'react';
import { postEvent } from '../services/api';
import type { ApiError, EventResponse, EventType } from '../types';

// ─── Tab configuration ───────────────────────────────────────────────────────

const TABS: { id: EventType; label: string; color: string; icon: string }[] = [
  { id: 'deposit',  label: 'Depósito',     color: 'emerald', icon: '↓' },
  { id: 'withdraw', label: 'Saque',        color: 'amber',   icon: '↑' },
  { id: 'transfer', label: 'Transferência', color: 'violet',  icon: '⇄' },
];

const TAB_ACTIVE: Record<string, string> = {
  emerald: 'border-emerald-500 text-emerald-600 bg-emerald-50',
  amber:   'border-amber-500   text-amber-600   bg-amber-50',
  violet:  'border-violet-500  text-violet-600  bg-violet-50',
};

const BTN_COLOR: Record<string, string> = {
  emerald: 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300',
  amber:   'bg-amber-500   hover:bg-amber-600   disabled:bg-amber-300',
  violet:  'bg-violet-600  hover:bg-violet-700  disabled:bg-violet-300',
};

// ─── Result display ──────────────────────────────────────────────────────────

function ResultBox({ data }: { data: EventResponse }) {
  const accounts = [
    data.origin      && { label: 'Origem',   account: data.origin },
    data.destination && { label: 'Destino',  account: data.destination },
  ].filter(Boolean) as { label: string; account: { id: string; balance: number } }[];

  return (
    <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
      <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-3 flex items-center gap-1">
        <span>✓</span> Operação realizada com sucesso
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {accounts.map(({ label, account }) => (
          <div key={label} className="bg-white border border-green-100 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-400 font-medium">{label}</p>
            <p className="text-sm font-semibold text-gray-700 mt-0.5">{account.id}</p>
            <p className="text-lg font-bold text-green-700 mt-1">
              {account.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function EventForm() {
  const [activeTab, setActiveTab] = useState<EventType>('deposit');
  const [origin, setOrigin]           = useState('');
  const [destination, setDestination] = useState('');
  const [amount, setAmount]           = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [result, setResult]     = useState<EventResponse | null>(null);

  const currentTab = TABS.find((t) => t.id === activeTab)!;

  function reset() {
    setError(null);
    setResult(null);
  }

  function changeTab(tab: EventType) {
    setActiveTab(tab);
    reset();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    reset();

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Informe um valor positivo.');
      return;
    }

    setLoading(true);
    try {
      let response: EventResponse;

      if (activeTab === 'deposit') {
        response = await postEvent({ type: 'deposit', destination: destination.trim(), amount: parsedAmount });
      } else if (activeTab === 'withdraw') {
        response = await postEvent({ type: 'withdraw', origin: origin.trim(), amount: parsedAmount });
      } else {
        response = await postEvent({ type: 'transfer', origin: origin.trim(), destination: destination.trim(), amount: parsedAmount });
      }

      setResult(response);
      setOrigin('');
      setDestination('');
      setAmount('');
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setLoading(false);
    }
  }

  const needsOrigin      = activeTab === 'withdraw' || activeTab === 'transfer';
  const needsDestination = activeTab === 'deposit'  || activeTab === 'transfer';

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Tab header */}
      <div className="flex border-b border-gray-100">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => changeTab(tab.id)}
            className={`flex-1 py-3.5 text-sm font-medium border-b-2 transition-all duration-200 ${
              activeTab === tab.id
                ? TAB_ACTIVE[tab.color]
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span className="mr-1.5">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form body */}
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {needsOrigin && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                Conta Origem
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="ex: acc-1"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          )}

          {needsDestination && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
                Conta Destino
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="ex: acc-2"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
              Valor (R$)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="1"
              step="1"
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-3 rounded-xl text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2 ${BTN_COLOR[currentTab.color]}`}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Processando…
              </>
            ) : (
              <>
                <span>{currentTab.icon}</span>
                Confirmar {currentTab.label}
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4a1 1 0 102 0V7zm0 6a1 1 0 10-2 0 1 1 0 002 0z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {result && <ResultBox data={result} />}
      </div>
    </div>
  );
}
