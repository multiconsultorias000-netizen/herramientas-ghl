import React, { useState } from 'react';
import { BarChart3, PieChart, Sparkles, TrendingDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatCOP, type LiquidationResult } from '../utils/finance';

interface LiquidationComparisonChartProps {
  result: LiquidationResult;
}

type ChartMode = 'barras' | 'circular';
type FocusOption = 'contado' | 'financiado' | 'ahorro' | 'deuda' | 'intereses' | null;

function formatCompactCOP(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    const m = amount / 1_000_000;
    return `$${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `$${Math.round(amount / 1_000)}K`;
  }
  return `$${Math.round(amount)}`;
}

export const LiquidationComparisonChart: React.FC<LiquidationComparisonChartProps> = ({
  result,
}) => {
  const [chartType, setChartType] = useState<ChartMode>('barras');
  const [focused, setFocused] = useState<FocusOption>(null);

  if (!result.valid) return null;

  const {
    totalDebt,
    interestPercent,
    projectedInterestAmount,
    totalDebtWithInterest,
    cashPercent,
    cashPaymentTotal,
    cashSavingsTotal,
    cashSavingsWithInterest,
    agreementPercent,
    agreementTotal,
    agreementSavingsTotal,
    agreementSavingsWithInterest,
    savingsBetweenModes,
    savingsBetweenModesPercent,
  } = result;

  const extraSavingsAbs = Math.abs(savingsBetweenModes);
  const diffPctAbs = Math.abs(savingsBetweenModesPercent);
  const cashIsCheaper = savingsBetweenModes >= 0;
  const hasInterest = projectedInterestAmount > 0;
  const chartBaseMax = Math.max(totalDebtWithInterest, totalDebt, 1);

  const barColumns = [
    {
      id: 'deuda' as const,
      label: hasInterest ? 'Deuda + Intereses' : 'Deuda Original',
      mobileLabel: hasInterest ? 'Deuda+Int' : 'Deuda',
      sublabel: hasInterest ? `100%+${interestPercent}%` : '100%',
      amount: totalDebtWithInterest,
      pctOfMax: 100,
      baseShareOfBar: (totalDebt / chartBaseMax) * 100,
      interestShareOfBar: (projectedInterestAmount / chartBaseMax) * 100,
      fillStart: '#3f3f46',
      fillEnd: '#71717a',
      badgeText: hasInterest ? 'text-amber-300' : 'text-zinc-300',
      ringClass: 'border-amber-400/50',
    },
    {
      id: 'financiado' as const,
      label: 'Financiado',
      mobileLabel: 'Financ.',
      sublabel: `${agreementPercent}%`,
      amount: agreementTotal,
      pctOfMax: Math.min(100, Math.max(4, (agreementTotal / chartBaseMax) * 100)),
      baseShareOfBar: 100,
      interestShareOfBar: 0,
      fillStart: '#047857',
      fillEnd: '#10b981',
      badgeText: 'text-emerald-300',
      ringClass: 'border-emerald-400/50',
    },
    {
      id: 'contado' as const,
      label: 'Contado',
      mobileLabel: 'Contado',
      sublabel: `${cashPercent}%`,
      amount: cashPaymentTotal,
      pctOfMax: Math.min(100, Math.max(4, (cashPaymentTotal / chartBaseMax) * 100)),
      baseShareOfBar: 100,
      interestShareOfBar: 0,
      fillStart: '#059669',
      fillEnd: '#34d399',
      badgeText: 'text-emerald-200',
      ringClass: 'border-emerald-300/60',
    },
    {
      id: 'ahorro' as const,
      label: 'Ahorro Extra',
      mobileLabel: 'Ahorro',
      sublabel: `${diffPctAbs}%`,
      amount: extraSavingsAbs,
      pctOfMax: Math.min(100, Math.max(4, (extraSavingsAbs / chartBaseMax) * 100)),
      baseShareOfBar: 100,
      interestShareOfBar: 0,
      fillStart: '#10b981',
      fillEnd: '#6ee7b7',
      badgeText: 'text-emerald-200',
      ringClass: 'border-emerald-200/70',
    },
  ];

  // Dynamic Donut Segments summing to 100% of totalDebtWithInterest (Deuda Original + Intereses)
  const lowerPayAmount = Math.min(cashPaymentTotal, agreementTotal);
  const condonedCapitalAmount = Math.max(0, totalDebt - Math.max(cashPaymentTotal, agreementTotal));
  const donutTotal = Math.max(totalDebtWithInterest, 1);

  const lowerArcPct = (lowerPayAmount / donutTotal) * 100;
  const diffArcPct = (extraSavingsAbs / donutTotal) * 100;
  const condonedArcPct = (condonedCapitalAmount / donutTotal) * 100;
  const interestArcPct = Math.max(0, 100 - lowerArcPct - diffArcPct - condonedArcPct);

  const donutRadius = 78;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const donutSegments = [
    {
      id: 'contado' as const,
      label: `Contado (${cashPercent}%)`,
      amount: cashPaymentTotal,
      arcPct: lowerArcPct,
      color: '#34d399',
    },
    {
      id: 'ahorro' as const,
      label: `Diferencia Financiado (${diffPctAbs}%)`,
      amount: extraSavingsAbs,
      arcPct: diffArcPct,
      color: '#10b981',
    },
    {
      id: 'financiado' as const,
      label: 'Capital Condonado',
      amount: condonedCapitalAmount,
      arcPct: condonedArcPct,
      color: '#064e3b',
    },
    ...(hasInterest
      ? [
          {
            id: 'intereses' as const,
            label: `Intereses Evitados (+${interestPercent}%)`,
            amount: projectedInterestAmount,
            arcPct: interestArcPct,
            color: '#f59e0b',
          },
        ]
      : []),
  ];

  const centerReadout =
    focused === 'contado'
      ? {
          kicker: `PAGO CONTADO (${cashPercent}%)`,
          value: formatCOP(cashPaymentTotal),
          sub: hasInterest
            ? `Ahorras ${formatCOP(cashSavingsWithInterest)}`
            : `Condonas ${formatCOP(cashSavingsTotal)}`,
        }
      : focused === 'financiado'
        ? {
            kicker: `FINANCIADO (${agreementPercent}%)`,
            value: formatCOP(agreementTotal),
            sub: hasInterest
              ? `Ahorras ${formatCOP(agreementSavingsWithInterest)}`
              : `Condonas ${formatCOP(agreementSavingsTotal)}`,
          }
        : focused === 'deuda'
          ? {
              kicker: hasInterest ? 'DEUDA + INTERESES' : 'DEUDA ORIGINAL (100%)',
              value: formatCOP(totalDebtWithInterest),
              sub: hasInterest
                ? `Capital + ${interestPercent}% int.`
                : 'Sin liquidación legal',
            }
          : focused === 'intereses'
            ? {
                kicker: `INTERESES EVITADOS`,
                value: formatCOP(projectedInterestAmount),
                sub: `${interestPercent}% sin liquidar`,
              }
            : {
                kicker: `AHORRO ${cashPercent}% VS ${agreementPercent}%`,
                value: formatCOP(extraSavingsAbs),
                sub: cashIsCheaper
                  ? `${diffPctAbs}% menos de contado`
                  : `${diffPctAbs}% diferencia`,
              };

  const activeInfo =
    focused === 'contado'
      ? {
          title: `Contado (${cashPercent}%)`,
          body: hasInterest
            ? `Pagas ${formatCOP(cashPaymentTotal)} en un solo pago (0% intereses) y te ahorras ${formatCOP(cashSavingsWithInterest)} frente a deuda + intereses (${formatCOP(totalDebtWithInterest)}).`
            : `Pagas ${formatCOP(cashPaymentTotal)} en un solo pago y condonas ${formatCOP(cashSavingsTotal)} de la deuda original.`,
        }
      : focused === 'financiado'
        ? {
            title: `Financiado (${agreementPercent}%)`,
            body: hasInterest
              ? `Pagas ${formatCOP(agreementTotal)} en cuotas sin intereses y evitas ${formatCOP(agreementSavingsWithInterest)} frente al escenario sin liquidación.`
              : `Pagas ${formatCOP(agreementTotal)} financiado en cuotas y condonas ${formatCOP(agreementSavingsTotal)} de la deuda original.`,
          }
        : focused === 'deuda' || focused === 'intereses'
          ? {
              title: hasInterest ? 'Deuda Original + Intereses' : 'Deuda Original (100%)',
              body: hasInterest
                ? `Sin Ley de Insolvencia pagarías ${formatCOP(totalDebt)} de capital más ${formatCOP(projectedInterestAmount)} en intereses (${interestPercent}%), sumando ${formatCOP(totalDebtWithInterest)}.`
                : `Valor total sin acogerse a liquidación legal: ${formatCOP(totalDebt)}.`,
            }
          : {
              title: `Ahorro entre Contado (${cashPercent}%) y Financiado (${agreementPercent}%)`,
              body: cashIsCheaper
                ? `Pagando de Contado (${cashPercent}%) en lugar de Financiado (${agreementPercent}%), te ahorras ${formatCOP(extraSavingsAbs)} adicionales (${diffPctAbs}% menos sobre el capital), además de evitar ${formatCOP(projectedInterestAmount)} en intereses.`
                : `Diferencia neta de ${formatCOP(extraSavingsAbs)} entre la opción Contado (${cashPercent}%) y Financiado (${agreementPercent}%).`,
            };

  return (
    <div
      data-testid="liquidation-claude-chart"
      className="framer-card rounded-3xl p-5 sm:p-7 space-y-6"
    >
      {/* Editorial Header + Chart Type Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Gráfica Comparativa · Deuda + Intereses vs. Liquidación</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug">
            Contado ({cashPercent}%) vs. Financiado ({agreementPercent}%)
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          {/* Dynamic Chart Mode Switcher: Barras vs Circular */}
          <div
            role="tablist"
            aria-label="Tipo de gráfica"
            className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1.5 bg-[#040A06] border border-emerald-500/25 rounded-2xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartType === 'barras'}
              onClick={() => setChartType('barras')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                chartType === 'barras'
                  ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                  : 'text-zinc-300 hover:text-emerald-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Barras</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartType === 'circular'}
              onClick={() => setChartType('circular')}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                chartType === 'circular'
                  ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                  : 'text-zinc-300 hover:text-emerald-200'
              }`}
            >
              <PieChart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Circular</span>
            </button>
          </div>

          {/* Savings Highlight Pill */}
          <button
            type="button"
            onClick={() => setFocused((prev) => (prev === 'ahorro' ? null : 'ahorro'))}
            className="text-left sm:text-right bg-emerald-500/[0.14] hover:bg-emerald-500/[0.22] border border-emerald-400/40 rounded-2xl px-4 py-2.5 transition-colors cursor-pointer shrink-0 active:scale-[0.985]"
          >
            <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-emerald-300">
              Ahorro ({cashPercent}% vs {agreementPercent}%)
            </span>
            <div className="flex items-baseline sm:justify-end gap-2 mt-0.5">
              <span
                data-testid="chart-savings-between"
                className="text-lg font-extrabold text-white font-mono-num whitespace-nowrap"
              >
                {formatCOP(extraSavingsAbs)}
              </span>
              <span className="text-xs font-bold text-emerald-300 font-mono-num">
                ({diffPctAbs}%)
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Main Dynamic Visualization Area */}
      <AnimatePresence mode="wait">
        {chartType === 'barras' ? (
          <motion.div
            key="barras"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            data-testid="chart-view-barras"
            className="bg-[#040906]/95 border border-emerald-500/15 rounded-2xl p-4 sm:p-6 space-y-5"
          >
            {/* Clear Deuda Original + Intereses Breakdown Legend */}
            {hasInterest && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-amber-500/[0.07] border border-amber-400/25 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-zinc-200 font-mono-num">
                    <span className="w-2.5 h-2.5 rounded-sm bg-zinc-500 shrink-0" />
                    <span>Deuda: {formatCOP(totalDebt)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-mono-num font-semibold">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" />
                    <span>+ Intereses ({interestPercent}%): {formatCOP(projectedInterestAmount)}</span>
                  </span>
                </div>
                <span className="font-bold text-white font-mono-num">
                  Sin liquidar: {formatCOP(totalDebtWithInterest)}
                </span>
              </div>
            )}

            {/* Vertical Animated Bar Columns */}
            <div className="relative h-64 sm:h-72 pl-9 sm:pl-11 pr-1 pt-6 pb-0 border-b border-emerald-500/20">
              {[25, 50, 75, 100].map((tick) => (
                <div
                  key={tick}
                  aria-hidden="true"
                  style={{ bottom: `${tick}%` }}
                  className="absolute left-0 right-0 border-t border-dashed border-emerald-500/15 pointer-events-none"
                >
                  <span className="absolute left-0 -top-2 text-[10px] font-mono-num text-emerald-200/50">
                    {tick}%
                  </span>
                </div>
              ))}

              <div className="relative z-10 h-full flex items-end justify-around gap-3 sm:gap-5">
                {barColumns.map((col) => {
                  const isFocused = focused === col.id;
                  const isDimmed = focused !== null && !isFocused;
                  const visualHeightPct = Math.max(8, Math.round(col.pctOfMax * 0.86));

                  return (
                    <button
                      key={col.id}
                      type="button"
                      onMouseEnter={() => setFocused(col.id)}
                      onMouseLeave={() => setFocused(null)}
                      onClick={() => setFocused((prev) => (prev === col.id ? null : col.id))}
                      style={{ opacity: isDimmed ? 0.42 : 1 }}
                      className="flex-1 max-w-[120px] h-full flex flex-col items-center justify-end group cursor-pointer transition-opacity duration-150 focus:outline-none"
                    >
                      <span
                        className={`text-[11px] sm:text-xs font-bold font-mono-num mb-2 whitespace-nowrap transition-transform duration-150 ${
                          isFocused ? 'scale-105 text-white' : col.badgeText
                        }`}
                      >
                        {formatCompactCOP(col.amount)}
                      </span>

                      {col.id === 'deuda' && hasInterest ? (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${visualHeightPct}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                          className={`w-full max-w-[58px] rounded-t-2xl border overflow-hidden flex flex-col justify-end transition-shadow ${
                            isFocused
                              ? 'border-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.3)]'
                              : 'border-amber-400/30'
                          }`}
                        >
                          <div
                            style={{
                              height: `${col.interestShareOfBar}%`,
                              background: 'linear-gradient(180deg, #fbbf24 0%, #d97706 100%)',
                            }}
                            title={`Intereses proyectados: ${formatCOP(projectedInterestAmount)}`}
                          />
                          <div
                            style={{
                              height: `${col.baseShareOfBar}%`,
                              background: 'linear-gradient(180deg, #71717a 0%, #3f3f46 100%)',
                            }}
                            title={`Deuda Original: ${formatCOP(totalDebt)}`}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${visualHeightPct}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                          style={{
                            background: `linear-gradient(180deg, ${col.fillEnd} 0%, ${col.fillStart} 100%)`,
                          }}
                          className={`w-full max-w-[58px] rounded-t-2xl border transition-shadow ${
                            isFocused
                              ? `${col.ringClass} shadow-[0_0_26px_rgba(16,185,129,0.45)]`
                              : 'border-emerald-300/15'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* X-Axis Labels */}
            <div className="pl-9 sm:pl-11 pr-1 grid grid-cols-4 gap-3 sm:gap-5 pt-1 text-center">
              {barColumns.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setFocused((prev) => (prev === col.id ? null : col.id))}
                  className="space-y-1 cursor-pointer"
                >
                  <span className="block sm:hidden text-xs font-semibold text-zinc-100 leading-snug">
                    {col.mobileLabel}
                  </span>
                  <span className="hidden sm:block text-xs font-semibold text-zinc-100 leading-snug">
                    {col.label}
                  </span>
                  <span className={`block text-[11px] font-mono-num font-bold ${col.badgeText}`}>
                    {col.sublabel}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="circular"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            data-testid="chart-view-circular"
            className="bg-[#040906]/95 border border-emerald-500/15 rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
          >
            {/* Animated Dynamic SVG Donut Ring */}
            <div className="md:col-span-5 flex items-center justify-center py-2">
              <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
                <svg
                  viewBox="0 0 200 200"
                  className="w-full h-full -rotate-90"
                  role="img"
                  aria-label={`Gráfica circular: Deuda más intereses ${formatCOP(totalDebtWithInterest)}, Contado ${formatCOP(cashPaymentTotal)}, Financiado ${formatCOP(agreementTotal)}`}
                >
                  <circle
                    cx="100"
                    cy="100"
                    r={donutRadius}
                    fill="none"
                    stroke="rgba(16,185,129,0.08)"
                    strokeWidth="22"
                  />

                  {(() => {
                    let accumulatedPct = 0;
                    return donutSegments.map((seg) => {
                      const segLength = (seg.arcPct / 100) * donutCircumference;
                      const offset = -((accumulatedPct / 100) * donutCircumference);
                      accumulatedPct += seg.arcPct;
                      const isFocused = focused === seg.id;

                      return (
                        <motion.circle
                          key={seg.id}
                          cx="100"
                          cy="100"
                          r={donutRadius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isFocused ? 26 : 22}
                          strokeLinecap="butt"
                          strokeDasharray={`${segLength} ${donutCircumference}`}
                          initial={{ strokeDashoffset: offset + segLength, opacity: 0.4 }}
                          animate={{ strokeDashoffset: offset, opacity: 1 }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                          onMouseEnter={() => setFocused(seg.id)}
                          onMouseLeave={() => setFocused(null)}
                          onClick={() =>
                            setFocused((prev) => (prev === seg.id ? null : seg.id))
                          }
                          className="cursor-pointer transition-[stroke-width] duration-150"
                        />
                      );
                    });
                  })()}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10 pointer-events-none">
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-400 leading-tight max-w-[118px]">
                    {centerReadout.kicker}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-white font-mono-num mt-1 whitespace-nowrap">
                    {centerReadout.value}
                  </span>
                  <span className="text-[10px] text-zinc-300 mt-1 leading-tight max-w-[118px]">
                    {centerReadout.sub}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Legend Breakdown */}
            <div className="md:col-span-7 space-y-3.5">
              {hasInterest && (
                <button
                  type="button"
                  onClick={() => setFocused((prev) => (prev === 'intereses' ? null : 'intereses'))}
                  className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
                    focused === 'intereses' || focused === 'deuda'
                      ? 'bg-amber-950/35 border-amber-400/60'
                      : 'bg-[#0C120B] border-amber-500/25 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-amber-400 shrink-0 mt-1 sm:mt-0" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-amber-200">
                        Deuda Original + Intereses ({interestPercent}%)
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {formatCOP(totalDebt)} + {formatCOP(projectedInterestAmount)} intereses evitados
                      </p>
                    </div>
                  </div>
                  <span className="text-base font-extrabold text-amber-300 font-mono-num whitespace-nowrap pl-6 sm:pl-0">
                    {formatCOP(totalDebtWithInterest)}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setFocused((prev) => (prev === 'contado' ? null : 'contado'))}
                className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
                  focused === 'contado'
                    ? 'bg-emerald-950/70 border-emerald-400/70'
                    : 'bg-[#07160E] border-emerald-500/20 hover:border-emerald-400/50'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 shrink-0 mt-1 sm:mt-0" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-white">Pago de Contado ({cashPercent}%)</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Ahorras {formatCOP(cashSavingsWithInterest)} en total
                    </p>
                  </div>
                </div>
                <span className="text-base font-extrabold text-emerald-300 font-mono-num whitespace-nowrap pl-6 sm:pl-0">
                  {formatCOP(cashPaymentTotal)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFocused((prev) => (prev === 'financiado' ? null : 'financiado'))}
                className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
                  focused === 'financiado'
                    ? 'bg-emerald-950/70 border-emerald-400/70'
                    : 'bg-[#07140E] border-emerald-500/20 hover:border-emerald-400/50'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0 mt-1 sm:mt-0" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-white">
                      Pago Financiado ({agreementPercent}%)
                    </p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      +{diffPctAbs}% ({formatCOP(extraSavingsAbs)}) frente a contado
                    </p>
                  </div>
                </div>
                <span className="text-base font-extrabold text-emerald-200 font-mono-num whitespace-nowrap pl-6 sm:pl-0">
                  {formatCOP(agreementTotal)}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 Interactive KPI Cards (including Deuda + Intereses) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => setFocused((prev) => (prev === 'deuda' ? null : 'deuda'))}
          className={`text-left rounded-2xl p-4 sm:p-5 border space-y-1.5 transition-all cursor-pointer active:scale-[0.985] ${
            focused === 'deuda' || focused === 'intereses'
              ? 'bg-amber-950/35 border-amber-400/70'
              : 'bg-[#0B110B] border-amber-500/25 hover:border-amber-400/50'
          }`}
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
            {hasInterest ? `Deuda + Int. (${interestPercent}%)` : 'Deuda Original'}
          </span>
          <p className="text-lg font-extrabold text-white font-mono-num whitespace-nowrap">
            {formatCOP(totalDebtWithInterest)}
          </p>
          <p className="text-xs text-zinc-400 font-mono-num">
            {hasInterest ? `+${formatCOP(projectedInterestAmount)} intereses` : 'Capital 100%'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFocused((prev) => (prev === 'contado' ? null : 'contado'))}
          className={`text-left rounded-2xl p-4 sm:p-5 border space-y-1.5 transition-all cursor-pointer active:scale-[0.985] ${
            focused === 'contado'
              ? 'bg-emerald-950/70 border-emerald-400/70 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
              : 'bg-[#07160E] border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Contado ({cashPercent}%)
            </span>
            <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-lg font-extrabold text-white font-mono-num whitespace-nowrap">
            {formatCOP(cashPaymentTotal)}
          </p>
          <p className="text-xs text-zinc-400 font-mono-num">
            Ahorras {formatCOP(cashSavingsWithInterest)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFocused((prev) => (prev === 'financiado' ? null : 'financiado'))}
          className={`text-left rounded-2xl p-4 sm:p-5 border space-y-1.5 transition-all cursor-pointer active:scale-[0.985] ${
            focused === 'financiado'
              ? 'bg-emerald-950/70 border-emerald-400/70 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
              : 'bg-[#07140E] border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Financiado ({agreementPercent}%)
            </span>
            <TrendingDown className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-lg font-extrabold text-white font-mono-num whitespace-nowrap">
            {formatCOP(agreementTotal)}
          </p>
          <p className="text-xs text-zinc-400 font-mono-num">
            Ahorras {formatCOP(agreementSavingsWithInterest)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFocused((prev) => (prev === 'ahorro' ? null : 'ahorro'))}
          className={`text-left rounded-2xl p-4 sm:p-5 border space-y-1.5 transition-all cursor-pointer active:scale-[0.985] ${
            focused === 'ahorro'
              ? 'bg-emerald-500/25 border-emerald-300/75 shadow-[0_0_24px_rgba(16,185,129,0.25)]'
              : 'bg-emerald-950/45 border-emerald-400/35 hover:border-emerald-300/60'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Diferencia Ahorro
            </span>
            <span className="text-xs font-bold font-mono-num text-emerald-300">
              {diffPctAbs}%
            </span>
          </div>
          <p className="text-lg font-extrabold text-emerald-300 font-mono-num whitespace-nowrap">
            {formatCOP(extraSavingsAbs)}
          </p>
          <p className="text-xs text-zinc-300 font-mono-num">
            Contado vs. Financiado
          </p>
        </button>
      </div>

      {/* Dynamic Contextual Explanation */}
      <div className="rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 px-4 sm:px-5 py-3.5 text-xs sm:text-sm text-zinc-200 leading-relaxed">
        <span className="font-semibold text-emerald-300">{activeInfo.title}: </span>
        <span>{activeInfo.body}</span>
      </div>
    </div>
  );
};
