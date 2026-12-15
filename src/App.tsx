import { useCallback, useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { CalculadoraTab } from './components/CalculadoraTab';
import { ComisionesTab } from './components/ComisionesTab';
import { DiagnosticoTab } from './components/DiagnosticoTab';
import { LiquidacionTab } from './components/LiquidacionTab';
import { MetasTab } from './components/MetasTab';
import {
  CotizacionServiciosModal,
  SavedCasesModal,
  TextoResumidoModal,
  ToastStack,
} from './components/Modals';
import { PrintReportView } from './components/PrintReportView';
import { ReparacionTab } from './components/ReparacionTab';
import { ResumenTab } from './components/ResumenTab';
import { SimuladorTab } from './components/SimuladorTab';
import type {
  CalcHistoryItem,
  ClientProfile,
  DiagnosticData,
  LiquidationState,
  RepairSelection,
  SavedCase,
  SimulatorState,
  TabId,
  ToastItem,
} from './types/advisory';

const STORAGE_STATE_KEY = 'multiconsultorias_workspace_v1';
const STORAGE_CASES_KEY = 'multiconsultorias_saved_cases_v1';
const STORAGE_CALC_HISTORY_KEY = 'multiconsultorias_calc_history_v1';

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createInitialClient(): ClientProfile {
  return {
    companyName: 'Multiconsultorias',
    fullName: '',
    cedula: '',
  };
}

function createInitialDiagnostic(): DiagnosticData {
  return {
    whatsapp: '',
    entryDate: todayIso(),
    advisor: 'Diego',
    source: '',
    requestedAmount: 0,
    purpose: '',
    creditReportStatus: '',
    employmentType: '',
    employmentDetails: '',
    previousCredits: '',
    activeCredits: '',
    hasHouse: '',
    hasCar: '',
  };
}

function createInitialSimulator(): SimulatorState {
  return {
    amount: 0,
    interestRate: '',
    rateType: 'MV',
    term: '',
    termUnit: 'Meses',
  };
}

function createInitialLiquidation(): LiquidationState {
  return {
    totalDebt: 0,
    cashPercent: '15',
    initialPayment: 0,
    installments: '',
  };
}

function createInitialRepair(): RepairSelection {
  return {
    eliminacionCastigosQty: 0,
    aumentoPuntaje: false,
    experienciasCrediticias: false,
    consultaDatacredito: false,
    negociacionCarteras: false,
    prescripcionDeudas: false,
    levantamientoEmbargo: false,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('diagnostico');
  const [client, setClient] = useState<ClientProfile>(createInitialClient);
  const [diag, setDiag] = useState<DiagnosticData>(createInitialDiagnostic);
  const [sim, setSim] = useState<SimulatorState>(createInitialSimulator);
  const [liq, setLiq] = useState<LiquidationState>(createInitialLiquidation);
  const [repair, setRepair] = useState<RepairSelection>(createInitialRepair);
  const [commBaseAmount, setCommBaseAmount] = useState<number>(0);
  const [monthlySalesTarget, setMonthlySalesTarget] = useState<number>(10);
  const [businessDays, setBusinessDays] = useState<number>(20);

  const [savedCases, setSavedCases] = useState<SavedCase[]>([]);
  const [calcHistory, setCalcHistory] = useState<CalcHistoryItem[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [savedCasesModalOpen, setSavedCasesModalOpen] = useState(false);

  const notify = useCallback(
    (title: string, description?: string, variant: 'success' | 'info' | 'error' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  // Hydrate workspace & saved cases from localStorage + backend API
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.client) setClient(parsed.client);
        if (parsed.diag) setDiag(parsed.diag);
        if (parsed.sim) setSim(parsed.sim);
        if (parsed.liq) setLiq(parsed.liq);
        if (parsed.repair) setRepair(parsed.repair);
        if (typeof parsed.commBaseAmount === 'number') setCommBaseAmount(parsed.commBaseAmount);
        if (typeof parsed.monthlySalesTarget === 'number')
          setMonthlySalesTarget(parsed.monthlySalesTarget);
        if (typeof parsed.businessDays === 'number') setBusinessDays(parsed.businessDays);
      }
      const histRaw = localStorage.getItem(STORAGE_CALC_HISTORY_KEY);
      if (histRaw) {
        setCalcHistory(JSON.parse(histRaw));
      }
      const casesRaw = localStorage.getItem(STORAGE_CASES_KEY);
      if (casesRaw) {
        setSavedCases(JSON.parse(casesRaw));
      }
    } catch {
      // Ignore malformed localStorage entries
    }

    fetch('/api/cases')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.cases)) {
          setSavedCases(data.cases);
          localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(data.cases));
        }
      })
      .catch(() => {
        // Offline / localStorage fallback remains active
      });
  }, []);

  // Persist active workspace state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({
          client,
          diag,
          sim,
          liq,
          repair,
          commBaseAmount,
          monthlySalesTarget,
          businessDays,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [client, diag, sim, liq, repair, commBaseAmount, monthlySalesTarget, businessDays]);

  const handleClientChange = (patch: Partial<ClientProfile>) => {
    setClient((prev) => ({ ...prev, ...patch }));
  };

  // Synchronize requestedAmount in Diagnóstico <-> amount in Simulador
  const handleDiagChange = (patch: Partial<DiagnosticData>) => {
    setDiag((prev) => ({ ...prev, ...patch }));
    if (typeof patch.requestedAmount === 'number') {
      setSim((prev) => ({ ...prev, amount: patch.requestedAmount! }));
    }
  };

  const handleSimChange = (patch: Partial<SimulatorState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
    if (typeof patch.amount === 'number') {
      setDiag((prev) => ({ ...prev, requestedAmount: patch.amount! }));
    }
  };

  const handleLiqChange = (patch: Partial<LiquidationState>) => {
    setLiq((prev) => ({ ...prev, ...patch }));
  };

  const handleRepairChange = (patch: Partial<RepairSelection>) => {
    setRepair((prev) => ({ ...prev, ...patch }));
  };

  const handleClearData = () => {
    setClient((prev) => ({
      companyName: prev.companyName || 'Multiconsultorias',
      fullName: '',
      cedula: '',
    }));
    setDiag(createInitialDiagnostic());
    setSim(createInitialSimulator());
    setLiq(createInitialLiquidation());
    setRepair(createInitialRepair());
    setCommBaseAmount(0);
    notify('Datos limpiados', 'El formulario del cliente fue reiniciado.', 'info');
  };

  const handleSaveCase = async () => {
    const newCase: SavedCase = {
      id: `case-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      client,
      diagnostic: diag,
      simulator: sim,
      liquidation: liq,
      repair,
    };

    const nextCases = [newCase, ...savedCases];
    setSavedCases(nextCases);
    try {
      localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(nextCases));
    } catch {
      // Ignore
    }

    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCase),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.cases)) {
          setSavedCases(data.cases);
          localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(data.cases));
        }
      }
    } catch {
      // Saved locally even if offline
    }

    notify(
      'Caso guardado',
      `Expediente de ${client.fullName.trim() || 'Cliente'} almacenado correctamente.`
    );
  };

  const handleLoadCase = (item: SavedCase) => {
    setClient(item.client);
    setDiag(item.diagnostic);
    setSim(item.simulator);
    setLiq(item.liquidation);
    setRepair(item.repair);
    notify('Caso cargado', `Trabajando con ${item.client.fullName || 'Cliente'}.`);
  };

  const handleDeleteCase = async (id: string) => {
    const nextCases = savedCases.filter((c) => c.id !== id);
    setSavedCases(nextCases);
    localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(nextCases));

    try {
      await fetch(`/api/cases/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Local state already updated
    }
    notify('Caso eliminado', 'El registro fue eliminado de la lista.', 'info');
  };

  const handleAddCalcHistory = (expression: string, result: string) => {
    const item: CalcHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      expression,
      result,
      timestamp: new Date().toISOString(),
    };
    const next = [item, ...calcHistory].slice(0, 30);
    setCalcHistory(next);
    localStorage.setItem(STORAGE_CALC_HISTORY_KEY, JSON.stringify(next));
  };

  const handleClearCalcHistory = () => {
    setCalcHistory([]);
    localStorage.removeItem(STORAGE_CALC_HISTORY_KEY);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#050806] text-zinc-100 flex flex-col">
      <AppHeader
        client={client}
        onClientChange={handleClientChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onClearData={handleClearData}
        savedCount={savedCases.length}
        onOpenSavedCases={() => setSavedCasesModalOpen(true)}
      />

      <main className="no-print flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-16 pt-2">
        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'diagnostico' && (
            <DiagnosticoTab
              client={client}
              onClientChange={handleClientChange}
              diag={diag}
              onDiagChange={handleDiagChange}
              onOpenSummaryModal={() => setSummaryModalOpen(true)}
              onSaveCase={handleSaveCase}
              onPrintPdf={handlePrintPdf}
              onNotify={notify}
            />
          )}

          {activeTab === 'simulador' && (
            <SimuladorTab
              client={client}
              sim={sim}
              onSimChange={handleSimChange}
              onPrintPdf={handlePrintPdf}
              onNotify={notify}
            />
          )}

          {activeTab === 'liquidacion' && (
            <LiquidacionTab
              client={client}
              liq={liq}
              onLiqChange={handleLiqChange}
              onPrintPdf={handlePrintPdf}
              onNotify={notify}
            />
          )}

          {activeTab === 'resumen' && (
            <ResumenTab
              client={client}
              sim={sim}
              liq={liq}
              onPrintPdf={handlePrintPdf}
              onNotify={notify}
            />
          )}

          {activeTab === 'reparacion' && (
            <ReparacionTab
              repair={repair}
              onRepairChange={handleRepairChange}
              onResetRepair={() => setRepair(createInitialRepair())}
              onOpenQuoteModal={() => setQuoteModalOpen(true)}
            />
          )}

          {activeTab === 'calculadora' && (
            <CalculadoraTab
              history={calcHistory}
              onAddHistory={handleAddCalcHistory}
              onClearHistory={handleClearCalcHistory}
            />
          )}

          {activeTab === 'comisiones' && (
            <ComisionesTab
              baseAmount={commBaseAmount}
              onBaseAmountChange={setCommBaseAmount}
              syncedCreditAmount={sim.amount || diag.requestedAmount}
            />
          )}

          {activeTab === 'metas' && (
            <MetasTab
              monthlySalesTarget={monthlySalesTarget}
              businessDays={businessDays}
              onMonthlySalesChange={setMonthlySalesTarget}
              onBusinessDaysChange={setBusinessDays}
            />
          )}
        </div>
      </main>

      <footer className="no-print border-t border-zinc-900 py-5 px-4 text-center text-xs text-zinc-500">
        {client.companyName || 'Multiconsultorias'} · Plataforma de Diagnóstico, Crédito y
        Liquidación Legal
      </footer>

      {/* Printable PDF Report */}
      <PrintReportView client={client} diag={diag} sim={sim} liq={liq} repair={repair} />

      {/* Modals & Toasts */}
      <TextoResumidoModal
        open={summaryModalOpen}
        onClose={() => setSummaryModalOpen(false)}
        client={client}
        diag={diag}
        onNotify={notify}
      />

      <CotizacionServiciosModal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        client={client}
        repair={repair}
        onPrintPdf={handlePrintPdf}
        onNotify={notify}
      />

      <SavedCasesModal
        open={savedCasesModalOpen}
        onClose={() => setSavedCasesModalOpen(false)}
        cases={savedCases}
        onLoadCase={handleLoadCase}
        onDeleteCase={handleDeleteCase}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
    </div>
  );
}
