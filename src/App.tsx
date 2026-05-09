import { useState } from "react";
import BalanceCard from "./components/BalanceCard";
import EventForm from "./components/EventForm";
import { resetAccounts } from "./services/api";

export default function App() {
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  async function handleReset() {
    setResetting(true);
    setResetMsg(null);
    try {
      await resetAccounts();
      setResetMsg("Estado resetado com sucesso!");
    } catch {
      setResetMsg("Falha ao resetar. Verifique o backend.");
    } finally {
      setResetting(false);
      setTimeout(() => setResetMsg(null), 3000);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      {/* ─── Header ───────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold text-lg shadow">
              EB
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">
                EBANX Financial
              </h1>
              <p className="text-xs text-gray-400">
                Take-home challenge · Java 21 + React
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {resetMsg && (
              <span className="text-xs text-emerald-600 font-medium animate-pulse">
                {resetMsg}
              </span>
            )}
            <button
              onClick={handleReset}
              disabled={resetting}
              className="text-xs text-gray-500 border border-gray-200 hover:border-red-300 hover:text-red-500 rounded-lg px-3 py-1.5 transition-colors duration-200 disabled:opacity-50"
            >
              {resetting ? "Resetando…" : "⟳ Reset Estado"}
            </button>
          </div>
        </div>
      </header>

      {/* ─── Main ─────────────────────────────────────────────────────── */}
      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        {/* Balance lookup */}
        <BalanceCard />

        {/* Divider */}
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-gray-200" />
          <span className="mx-4 text-xs text-gray-400 uppercase tracking-widest">
            Operações
          </span>
          <div className="flex-grow border-t border-gray-200" />
        </div>

        {/* Events */}
        <EventForm />
      </main>

      {/* ─── Footer ───────────────────────────────────────────────────── */}
      <footer className="text-center py-6 text-xs text-gray-400">
        Backend: <span className="font-mono">http://localhost:8080</span> ·
        Proxy via Vite
      </footer>
    </div>
  );
}
