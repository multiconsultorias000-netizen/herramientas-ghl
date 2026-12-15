import React, { useMemo } from 'react';
import {
  ArrowRight,
  Copy,
  DollarSign,
  FileText,
  Percent,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import type {
  ClientProfile,
  LiquidationMode,
  LiquidationState,
  SimulatorState,
  TabId,
} from '../types/advisory';
import { calculateSummary, formatCOP, parseDecimalInput } from '../utils/finance';

interface ResumenTabProps {
  client: ClientProfile;
  sim: SimulatorState;
  liq: LiquidationState;
  onSimChange: (patch: Partial<SimulatorState>) => void;
  onLiqChange: (patch: Partial<LiquidationState>) => void;
  onNavigateTab?: (tab: TabId) => void;
  onSaveCase?: () => void;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const ResumenTab: React.FC<ResumenTabProps> = ({
  client,
  sim,
  liq,
  onSimChange,
  onLiqChange,
  onNavigateTab,
  onSaveCase,
  onPrintPdf,
  onNotify,
}) => {
  const creditCommissionPct = Math.min(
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
  const activeMode: LiquidationMode = liq.selectedMode || 'contado';
  const activeLiqPct = activeMode === 'acuerdo' ? agreementPct : cashPct;
  const activeModeLabel = activeMode === 'acuerdo' ? 'Financiado' : 'Pago de Contado';

  const interestPct =
    liq.interestPercent.trim() === '' ? 0 : Math.min(500, Math.max(0, parseDecimalInput(liq.interestPercent)));
  const projectedInterestAmount = liq.totalDebt * (interestPct / 100);
  const totalDebtWithInterest = liq.totalDebt + projectedInterestAmount;

  const summary = useMemo(
    () =>
      calculateSummary({
        creditAmount: sim.amount,
        debtAmount: liq.totalDebt,
        creditCommissionPct,
        liquidationPct: activeLiqPct,
        liquidationMode: activeMode,
      }),
    [sim.amount, liq.totalDebt, creditCommissionPct, activeLiqPct, activeMode]
  );

  const savingsIncludingInterest = Math.max(0, totalDebtWithInterest - summary.liquidationFee);
  const isLiquidationOnly = summary.creditAmount === 0 && summary.debtAmount > 0;
  const isEmpty = summary.creditAmount === 0 && summary.debtAmount === 0;

  const handleActiveLiqPercentEdit = (raw: string) => {
    const clean = raw.replace(/[^\d.,]/g, '');
    if (activeMode === 'acuerdo') {
      onLiqChange({
        agreementPercent: clean,
        agreementPercentManual: clean.trim().length > 0,
      });
    } else {
      const numeric = parseDecimalInput(clean);
      if (!liq.agreementPercentManual && numeric > 0) {
        onLiqChange({
          cashPercent: clean,
          agreementPercent: String(Number(Math.min(100, numeric + 5).toFixed(2))),
        });
      } else {
        onLiqChange({ cashPercent: clean });
      }
    }
  };

  const handleCopySummary = async () => {
    const text = [
      `*PROYECCIÓN FINAL Y DESEMBOLSO — ${(client.companyName || 'Multiconsultorias').toUpperCase()}*`,
      client.fullName ? `*Cliente:* ${client.fullName}` : '',
      '',
      '*Detalle de Comisiones y Liquidación:*',
      `• Honorarios Crédito (${summary.creditCommissionPct}% · cobro único): ${formatCOP(summary.creditCommission)}`,
      `• Liquidación ${activeModeLabel} (${summary.liquidationPct}%): ${formatCOP(summary.liquidationFee)}`,
      `• *TOTAL COSTO OPERACIÓN:* ${formatCOP(summary.totalCommissions)}`,
      '',
      isLiquidationOnly
        ? `*Inversión para Liquidar Deudas:* ${formatCOP(summary.liquidationFee)}`
        : '*Dinero Disponible:*',
      !isLiquidationOnly ? `• Crédito Desembolsado: +${formatCOP(summary.creditAmount)}` : '',
      !isLiquidationOnly && summary.debtAmount > 0
        ? `• Pago Liquidación Deuda (${summary.liquidationPct}%): -${formatCOP(summary.liquidationFee)}`
        : '',
      !isLiquidationOnly
        ? `• Honorarios Crédito (${summary.creditCommissionPct}%): -${formatCOP(summary.creditCommission)}`
        : '',
      !isLiquidationOnly
        ? `• *TOTAL DISPONIBLE PARA EL CLIENTE:* ${formatCOP(summary.netAvailableForClient)}`
        : '',
      summary.debtAmount > 0
        ? `• *Ahorro Total en Deuda${projectedInterestAmount > 0 ? ' (+ Intereses)' : ''}:* ${formatCOP(savingsIncludingInterest)}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      onNotify('Resumen copiado', 'Proyección final copiada al portapapeles.');
    } catch {
      onNotify('Error al copiar', 'No se pudo acceder al portapapeles.', 'error');
    }
  };

  return (
    <section className="framer-card rounded-3xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
      <div className="p-5 sm:p-8 space-y-7">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
            Proyección Final y Desembolso
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Resumen sincronizado en tiempo real con tu Simulador de Crédito y tu Liquidación Legal.
          </p>
        </div>

        {/* Synchronized Editable Percentages Control Bar */}
        <div className="bg-[#06100A]/95 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Porcentajes Aplicados en la Operación</span>
            </div>
            <div
              role="radiogroup"
              aria-label="Modalidad de liquidación en resumen"
              className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1.5 bg-[#040A06] border border-emerald-500/20 rounded-xl"
            >
              <button
                type="button"
                role="radio"
                aria-checked={activeMode === 'contado'}
                onClick={() => onLiqChange({ selectedMode: 'contado' })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeMode === 'contado'
                    ? 'emerald-cta'
                    : 'text-zinc-400 hover:text-emerald-200'
                }`}
              >
                Contado ({cashPct}%)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={activeMode === 'acuerdo'}
                onClick={() => onLiqChange({ selectedMode: 'acuerdo' })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeMode === 'acuerdo'
                    ? 'bg-emerald-600 text-white'
                    : 'text-zinc-400 hover:text-emerald-200'
                }`}
              >
                Financiado ({agreementPct}%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="resumen-credit-pct"
                className="block text-xs font-medium text-emerald-200/85"
              >
                Honorarios Crédito — Cobro Único (15% - 20%)
              </label>
              <div className="relative">
                <Percent
                  className="w-3.5 h-3.5 text-emerald-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="resumen-credit-pct"
                  type="text"
                  inputMode="decimal"
                  value={sim.commissionPercent}
                  onChange={(e) =>
                    onSimChange({ commissionPercent: e.target.value.replace(/[^\d.,]/g, '') })
                  }
                  placeholder="15"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white outline-none transition-colors"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['15', '18', '20'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onSimChange({ commissionPercent: preset })}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                      sim.commissionPercent === preset
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                        : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="resumen-liq-pct"
                className="block text-xs font-medium text-emerald-200/85"
              >
                Porcentaje Liquidación — {activeModeLabel} (%)
              </label>
              <div className="relative">
                <Percent
                  className="w-3.5 h-3.5 text-emerald-300/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="resumen-liq-pct"
                  type="text"
                  inputMode="decimal"
                  value={activeMode === 'acuerdo' ? liq.agreementPercent : liq.cashPercent}
                  onChange={(e) => handleActiveLiqPercentEdit(e.target.value)}
                  placeholder={activeMode === 'acuerdo' ? '20' : '15'}
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white outline-none transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {isEmpty && (
          <div className="bg-[#06120B] border border-emerald-500/25 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">Aún no hay montos cargados</p>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Ingresa el crédito solicitado en Simulador o las deudas en Liquidación para ver el cálculo neto del cliente.
              </p>
            </div>
            {onNavigateTab && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateTab('simulador')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <span>Ir a Simulador</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('liquidacion')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#0D1A13] text-zinc-200 border border-emerald-500/25 hover:border-emerald-400/50 cursor-pointer"
                >
                  <span>Ir a Liquidación</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {/* Deductions & Commissions */}
          <div className="bg-[#060E09]/95 border border-emerald-500/20 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-emerald-500/15">
                <DollarSign className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <h3 className="text-base font-bold text-white">Detalle de Comisiones y Pagos</h3>
              </div>

              <div className="divide-y divide-emerald-500/10 mt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                  <span className="text-zinc-300 leading-snug">
                    Honorarios Crédito ({summary.creditCommissionPct}% · cobro único)
                  </span>
                  <span
                    data-testid="resumen-credit-comm"
                    className="font-bold text-white font-mono-num whitespace-nowrap"
                  >
                    {formatCOP(summary.creditCommission)}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                  <span className="text-zinc-300 leading-snug">
                    Liquidación {activeModeLabel} ({summary.liquidationPct}%)
                  </span>
                  <span
                    data-testid="resumen-liq-fee"
                    className="font-bold text-white font-mono-num whitespace-nowrap"
                  >
                    {formatCOP(summary.liquidationFee)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-emerald-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                TOTAL COMISIONES Y LIQUIDACIÓN
              </span>
              <span
                data-testid="resumen-total-comm"
                className="text-xl font-extrabold text-rose-400 font-mono-num whitespace-nowrap"
              >
                {formatCOP(summary.totalCommissions)}
              </span>
            </div>
          </div>

          {/* Net Available or Liquidation-only Investment */}
          <div className="bg-[#06150D]/95 border border-emerald-400/30 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-emerald-500/20">
                <Wallet className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <h3 className="text-base font-bold text-white">
                  {isLiquidationOnly ? 'Resumen de Liquidación Legal' : 'Dinero Disponible'}
                </h3>
              </div>

              {isLiquidationOnly ? (
                <div className="divide-y divide-emerald-500/15 mt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                    <span className="text-zinc-300 leading-snug">
                      Deuda Original{projectedInterestAmount > 0 ? ` + ${interestPct}% Int.` : ''}
                    </span>
                    <span className="font-bold text-amber-300 font-mono-num whitespace-nowrap">
                      {formatCOP(totalDebtWithInterest)}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                    <span className="text-zinc-300 leading-snug">Ahorro Total Proyectado</span>
                    <span className="font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                      {formatCOP(savingsIncludingInterest)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-emerald-500/15 mt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                    <span className="text-zinc-300 leading-snug">Crédito Desembolsado</span>
                    <span className="font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                      +{formatCOP(summary.creditAmount)}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                    <span className="text-zinc-300 leading-snug">
                      Pago Liquidación Deuda ({summary.liquidationPct}%)
                    </span>
                    <span className="font-bold text-rose-400 font-mono-num whitespace-nowrap">
                      -{formatCOP(summary.liquidationFee)}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-4 text-sm">
                    <span className="text-zinc-300 leading-snug">
                      Honorarios Crédito ({summary.creditCommissionPct}%)
                    </span>
                    <span className="font-bold text-rose-400 font-mono-num whitespace-nowrap">
                      -{formatCOP(summary.creditCommission)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-emerald-500/20 text-center space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {isLiquidationOnly
                  ? `VALOR TOTAL PARA LIQUIDAR (${summary.liquidationPct}%)`
                  : 'TOTAL DISPONIBLE PARA EL CLIENTE'}
              </p>
              <div
                data-testid="resumen-net-available"
                className={`text-3xl sm:text-4xl font-extrabold font-mono-num ${
                  isLiquidationOnly || summary.netAvailableForClient >= 0
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {formatCOP(
                  isLiquidationOnly ? summary.liquidationFee : summary.netAvailableForClient
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Integral Client Benefit Summary when Debt is also present */}
        {!isLiquidationOnly && summary.debtAmount > 0 && (
          <div className="bg-[#071D12] border border-emerald-400/35 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Resultado Integral
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Sin deudas y con capital libre en tu cuenta.
                </p>
              </div>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                Deuda + Intereses Eliminados
              </p>
              <p className="text-lg font-extrabold text-white font-mono-num">
                {formatCOP(totalDebtWithInterest)}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                Ahorro Neto en Liquidación
              </p>
              <p className="text-lg font-extrabold text-emerald-300 font-mono-num">
                {formatCOP(savingsIncludingInterest)}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="emerald-cta inline-flex items-center gap-2 font-semibold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copiar Resumen</span>
          </button>
          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center gap-2 bg-[#0D1A13] hover:bg-emerald-950/60 text-zinc-100 border border-emerald-500/25 font-medium text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>PDF Profesional</span>
          </button>
          {onSaveCase && (
            <button
              type="button"
              onClick={onSaveCase}
              className="inline-flex items-center gap-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Guardar Caso</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
