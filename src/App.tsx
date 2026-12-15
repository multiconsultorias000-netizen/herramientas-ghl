import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppHeader } from './components/AppHeader';
import { DiagnosticoTab } from './components/DiagnosticoTab';
import {
  CotizacionServiciosModal,
  SavedCasesModal,
  TextoResumidoModal,
  ToastStack,
} from './components/Modals';
import { PrintReportView } from './components/PrintReportView';
import type {
  CalcHistoryItem,
  ClientProfile,
  CommissionRatesState,
  DiagnosticData,
  LiquidationState,
  RepairSelection,
  SavedCase,
  SimulatorState,
  TabId,
  ToastItem,
} from './types/advisory';
import { calculateAmortization, parseDecimalInput } from './utils/finance';

const SimuladorTab = lazy(() =>
  import('./components/SimuladorTab').then((m) => ({ default: m.SimuladorTab }))
);
const LiquidacionTab = lazy(() =>
  import('./components/LiquidacionTab').then((m) => ({ default: m.LiquidacionTab }))
);
const ResumenTab = lazy(() =>
  import('./components/ResumenTab').then((m) => ({ default: m.ResumenTab }))
);
const ReparacionTab = lazy(() =>
  import('./components/ReparacionTab').then((m) => ({ default: m.ReparacionTab }))
);
const CalculadoraTab = lazy(() =>
  import('./components/CalculadoraTab').then((m) => ({ default: m.CalculadoraTab }))
);
const ComisionesTab = lazy(() =>
  import('./components/ComisionesTab').then((m) => ({ default: m.ComisionesTab }))
);
const MetasTab = lazy(() =>
  import('./components/MetasTab').then((m) => ({ default: m.MetasTab }))
);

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
    commissionPercent: '15',
  };
}

function createInitialLiquidation(): LiquidationState {
  return {
    totalDebt: 0,
    interestPercent: '30',
    cashPercent: '15',
    agreementPercent: '20',
    agreementPercentManual: false,
    initialPayment: 0,
    installments: '',
    selectedMode: 'contado',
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
    negociacionPercent: '15',
    prescripcionPercent: '20',
  };
}

function createInitialCommissions(): CommissionRatesState {
  return {
    baseAmount: 0,
    honorariosPercent: '15',
  };
}

const TabSkeleton = () => (
  <div className="framer-card rounded-3xl p-8 animate-pulse space-y-4">
    <div className="h-6 w-48 bg-white/[0.06] rounded-xl" />
    <div className="h-32 w-full bg-white/[0.04] rounded-2xl" />
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('diagnostico');
  const [client, setClient] = useState<ClientProfile>(createInitialClient);
  const [diag, setDiag] = useState<DiagnosticData>(createInitialDiagnostic);
  const [sim, setSim] = useState<SimulatorState>(createInitialSimulator);
  const [liq, setLiq] = useState<LiquidationState>(createInitialLiquidation);
  const [repair, setRepair] = useState<RepairSelection>(createInitialRepair);
  const [commissions, setCommissions] = useState<CommissionRatesState>(createInitialCommissions);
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

  // Hydrate workspace & saved cases from localStorage + backend API (with backward compatibility)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.client) setClient({ ...createInitialClient(), ...parsed.client });
        if (parsed.diag) setDiag({ ...createInitialDiagnostic(), ...parsed.diag });
        if (parsed.sim) setSim({ ...createInitialSimulator(), ...parsed.sim });
        if (parsed.liq) setLiq({ ...createInitialLiquidation(), ...parsed.liq });
        if (parsed.repair) setRepair({ ...createInitialRepair(), ...parsed.repair });
        if (parsed.commissions) {
          const legacyHon = parsed.commissions.honorariosPercent;
          const migratedHon =
            parsed.schemaVersion !== 2 && legacyHon === '30' ? '15' : legacyHon;
          setCommissions({
            baseAmount:
              typeof parsed.commissions.baseAmount === 'number'
                ? parsed.commissions.baseAmount
                : 0,
            honorariosPercent: migratedHon || '15',
          });
        } else if (typeof parsed.commBaseAmount === 'number') {
          setCommissions((prev) => ({ ...prev, baseAmount: parsed.commBaseAmount }));
        }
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
          schemaVersion: 2,
          client,
          diag,
          sim,
          liq,
          repair,
          commissions,
          monthlySalesTarget,
          businessDays,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [client, diag, sim, liq, repair, commissions, monthlySalesTarget, businessDays]);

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

  const handleCommissionsChange = (patch: Partial<CommissionRatesState>) => {
    setCommissions((prev) => ({ ...prev, ...patch }));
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
    setCommissions(createInitialCommissions());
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
      commissions,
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
    setClient({ ...createInitialClient(), ...item.client });
    setDiag({ ...createInitialDiagnostic(), ...item.diagnostic });
    setSim({ ...createInitialSimulator(), ...item.simulator });
    setLiq({ ...createInitialLiquidation(), ...item.liquidation });
    setRepair({ ...createInitialRepair(), ...item.repair });
    if (item.commissions) {
      setCommissions({
        baseAmount:
          typeof item.commissions.baseAmount === 'number' ? item.commissions.baseAmount : 0,
        honorariosPercent: item.commissions.honorariosPercent || '15',
      });
    }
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

  const activeCreditPct = Math.min(
    100,
    Math.max(0, sim.commissionPercent.trim() === '' ? 15 : parseDecimalInput(sim.commissionPercent))
  );
  const cashPct = Math.min(100, Math.max(1, parseDecimalInput(liq.cashPercent) || 15));
  const agreementPct = Math.min(
    100,
    Math.max(
      1,
      liq.agreementPercentManual && parseDecimalInput(liq.agreementPercent) > 0
        ? parseDecimalInput(liq.agreementPercent)
        : cashPct + 5
    )
  );
  const activeLiquidationPct = liq.selectedMode === 'acuerdo' ? agreementPct : cashPct;
  const simPreview = calculateAmortization({
    principal: sim.amount,
    ratePercent: parseDecimalInput(sim.interestRate),
    rateType: sim.rateType,
    termValue: parseDecimalInput(sim.term),
    termUnit: sim.termUnit,
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen framer-bg text-zinc-100 flex flex-col">
        <AppHeader
          client={client}
          onClientChange={handleClientChange}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onClearData={handleClearData}
          onSaveCase={handleSaveCase}
          savedCount={savedCases.length}
          onOpenSavedCases={() => setSavedCasesModalOpen(true)}
        />

        <main className="no-print flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-16 pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <Suspense fallback={<TabSkeleton />}>
                {activeTab === 'diagnostico' && (
                  <DiagnosticoTab
                    client={client}
                    onClientChange={handleClientChange}
                    diag={diag}
                    onDiagChange={handleDiagChange}
                    creditCommissionPct={activeCreditPct}
                    liquidationPct={activeLiquidationPct}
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
                    onNavigateTab={setActiveTab}
                    onPrintPdf={handlePrintPdf}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'liquidacion' && (
                  <LiquidacionTab
                    client={client}
                    liq={liq}
                    simInterestAmount={simPreview.valid ? simPreview.totalInterest : 0}
                    onLiqChange={handleLiqChange}
                    onNavigateTab={setActiveTab}
                    onPrintPdf={handlePrintPdf}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'resumen' && (
                  <ResumenTab
                    client={client}
                    sim={sim}
                    liq={liq}
                    onSimChange={handleSimChange}
                    onLiqChange={handleLiqChange}
                    onNavigateTab={setActiveTab}
                    onSaveCase={handleSaveCase}
                    onPrintPdf={handlePrintPdf}
                    onNotify={notify}
                  />
                )}

                {activeTab === 'reparacion' && (
                  <ReparacionTab
                    repair={repair}
                    debtBase={liq.totalDebt}
                    onDebtBaseChange={(val) => handleLiqChange({ totalDebt: val })}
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
                    commissions={commissions}
                    onCommissionsChange={handleCommissionsChange}
                    syncedCreditAmount={sim.amount || diag.requestedAmount}
                    syncedCreditPercent={sim.commissionPercent}
                    onApplyToSimulator={(pct) => handleSimChange({ commissionPercent: pct })}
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
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="no-print border-t border-white/[0.06] py-5 px-4 text-center text-xs text-zinc-500">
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
          debtBase={liq.totalDebt}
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
    </MotionConfig>
  );
}
