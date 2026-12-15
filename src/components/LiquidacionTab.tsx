import React, { useMemo } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Handshake,
  Percent,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import type { ClientProfile, LiquidationMode, LiquidationState, TabId } from '../types/advisory';
import { buildLiquidationWhatsAppText, downloadSummaryCardPng } from '../utils/exporters';
import {
  calculateLiquidation,
  formatCOP,
  formatNumberInput,
  parseDecimalInput,
  parseFormattedNumber,
} from '../utils/finance';
import { LiquidationComparisonChart } from './LiquidationComparisonChart';

interface LiquidacionTabProps {
  client: ClientProfile;
  liq: LiquidationState;
  simInterestAmount?: number;
  onLiqChange: (patch: Partial<LiquidationState>) => void;
  onNavigateTab?: (tab: TabId) => void;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

const INSOLVENCY_BENEFITS = [
  {
    icon: Ban,
    title: 'Cero Intereses',
    desc: 'Se suspende la causación de intereses de mora y corrientes desde la aceptación.',
  },
  {
    icon: ShieldCheck,
    title: 'Protección de Bienes',
    desc: 'Se suspenden los embargos y remates de tus propiedades y salario.',
  },
  {
    icon: BadgeCheck,
    title: 'Respaldo Legal',
    desc: 'Proceso totalmente legal, avalado por centros de conciliación privados y autorizados.',
  },
  {
    icon: Handshake,
    title: 'Acuerdos Flexibles',
    desc: 'Paga tus deudas según tu capacidad real. Podrías llegar a ser eximido hasta del 100% de la deuda (costo cero de capital e intereses).',
  },
  {
    icon: RefreshCw,
    title: 'Reinicio Financiero',
    desc: 'Reinicia tu vida financiera sin deudas ni reportes negativos para volver a adquirir créditos en el futuro.',
  },
  {
    icon: Wallet,
    title: 'Ingresos Intactos',
    desc: 'Recibe toda tu nómina e ingresos completos sin descuentos por libranzas ni embargos.',
  },
];

export const LiquidacionTab: React.FC<LiquidacionTabProps> = ({
  client,
  liq,
  simInterestAmount = 0,
  onLiqChange,
  onNavigateTab,
  onPrintPdf,
  onNotify,
}) => {
  const cashPctParsed = parseDecimalInput(liq.cashPercent);
  const agreementPctParsed = parseDecimalInput(liq.agreementPercent);
  const interestPctParsed =
    liq.interestPercent.trim() === '' ? 0 : parseDecimalInput(liq.interestPercent);

  const result = useMemo(
    () =>
      calculateLiquidation({
        totalDebt: liq.totalDebt,
        interestPercent: interestPctParsed,
        cashPercent: cashPctParsed,
        agreementPercent: liq.agreementPercentManual ? agreementPctParsed : undefined,
        initialPayment: liq.initialPayment,
        installments: parseFormattedNumber(liq.installments),
      }),
    [
      liq.totalDebt,
      interestPctParsed,
      cashPctParsed,
      liq.agreementPercentManual,
      agreementPctParsed,
      liq.initialPayment,
      liq.installments,
    ]
  );

  const handleCashPercentChange = (raw: string) => {
    const clean = raw.replace(/[^\d.,]/g, '');
    const numeric = parseDecimalInput(clean);
    if (!liq.agreementPercentManual && numeric > 0) {
      const nextAgreement = Math.min(100, numeric + 5);
      onLiqChange({
        cashPercent: clean,
        agreementPercent: String(Number(nextAgreement.toFixed(2))),
      });
    } else {
      onLiqChange({ cashPercent: clean });
    }
  };

  const handleAgreementPercentChange = (raw: string) => {
    const clean = raw.replace(/[^\d.,]/g, '');
    onLiqChange({
      agreementPercent: clean,
      agreementPercentManual: clean.trim().length > 0,
    });
  };

  const handleInterestPercentChange = (raw: string) => {
    const clean = raw.replace(/[^\d.,]/g, '');
    onLiqChange({ interestPercent: clean });
  };

  const handleApplySimulatorInterest = () => {
    if (liq.totalDebt <= 0 || simInterestAmount <= 0) return;
    const pct = Number(((simInterestAmount / liq.totalDebt) * 100).toFixed(1));
    onLiqChange({ interestPercent: String(pct) });
    onNotify(
      'Intereses aplicados',
      `Se proyectó un ${pct}% de intereses equivalente a ${formatCOP(simInterestAmount)}.`
    );
  };

  const handleModeSelect = (mode: LiquidationMode) => {
    onLiqChange({ selectedMode: mode });
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    const text = buildLiquidationWhatsAppText(client.companyName, client.fullName, result);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Propuestas copiadas', 'Propuesta de liquidación copiada para WhatsApp.');
    } catch {
      onNotify('Error al copiar', 'No se pudo acceder al portapapeles.', 'error');
    }
  };

  const handleDownloadImage = async () => {
    if (!result.valid) return;
    await downloadSummaryCardPng({
      filename: 'propuesta-liquidacion.png',
      companyName: client.companyName || 'Multiconsultorias',
      subtitle:
        result.projectedInterestAmount > 0
          ? `Liquidación Legal · Deuda + Int. ${formatCOP(result.totalDebtWithInterest)}`
          : `Propuesta de Liquidación Legal · Deuda ${formatCOP(result.totalDebt)}`,
      clientName: client.fullName || undefined,
      rows: [
        ...(result.projectedInterestAmount > 0
          ? [
              {
                label: `Deuda + Intereses (${result.interestPercent}%)`,
                value: formatCOP(result.totalDebtWithInterest),
              },
            ]
          : []),
        {
          label: `Propuesta 1: Pago de Contado (${result.cashPercent}%)`,
          value: formatCOP(result.cashPaymentTotal),
          accent: liq.selectedMode === 'contado',
        },
        {
          label: `Propuesta 2: Financiado (${result.agreementPercent}%)`,
          value: formatCOP(result.agreementTotal),
          accent: liq.selectedMode === 'acuerdo',
        },
        {
          label: `Ahorro Contado vs. Financiado`,
          value: formatCOP(Math.abs(result.savingsBetweenModes)),
          accent: true,
        },
        {
          label:
            result.installments > 1
              ? `Valor de Cuota (${result.installments} meses)`
              : 'Saldo Financiado',
          value: formatCOP(
            result.installments > 0 ? result.monthlyInstallment : result.financedBalance
          ),
        },
      ],
      footerNote: `Ahorro proyectado hasta del ${result.savingsPercent}% sobre capital y 0% intereses.`,
    });
    onNotify('Imagen descargada', 'Propuesta de liquidación guardada en PNG.');
  };

  return (
    <div className="space-y-6">
      {/* Main Calculator Section */}
      <section className="framer-card rounded-3xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-stretch">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="liq-debt"
                className="block text-sm font-medium text-emerald-100"
              >
                Valor Total de la Deuda (Capital Original)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/80 font-mono-num">
                  $
                </span>
                <input
                  id="liq-debt"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(liq.totalDebt)}
                  onChange={(e) =>
                    onLiqChange({ totalDebt: parseFormattedNumber(e.target.value) })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-4 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Projected Interest without liquidation */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="liq-interest-pct"
                  className="block text-xs font-medium text-amber-200/90"
                >
                  % Intereses Proyectados (Sin Liquidar)
                </label>
                {liq.totalDebt > 0 && (
                  <span className="text-xs font-mono-num text-amber-300">
                    +{formatCOP(result.projectedInterestAmount)}
                  </span>
                )}
              </div>
              <div className="relative">
                <Percent
                  className="w-4 h-4 text-amber-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="liq-interest-pct"
                  type="text"
                  inputMode="decimal"
                  value={liq.interestPercent}
                  onChange={(e) => handleInterestPercentChange(e.target.value)}
                  placeholder="30"
                  className="w-full font-mono-num bg-[#050C08] border border-amber-500/25 focus:border-amber-400 rounded-2xl pl-9 pr-3 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {['0', '20', '30', '50'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onLiqChange({ interestPercent: preset })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                      liq.interestPercent === preset
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                        : 'bg-[#050C08] text-zinc-400 hover:text-amber-200 border-emerald-500/20'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
                {simInterestAmount > 0 && liq.totalDebt > 0 && (
                  <button
                    type="button"
                    onClick={handleApplySimulatorInterest}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                  >
                    Usar interés Simulador
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="liq-cash-pct"
                  className="block text-xs font-medium text-emerald-200/85"
                >
                  % Pago de Contado
                </label>
                <div className="relative">
                  <Percent
                    className="w-4 h-4 text-emerald-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="liq-cash-pct"
                    type="text"
                    inputMode="decimal"
                    value={liq.cashPercent}
                    onChange={(e) => handleCashPercentChange(e.target.value)}
                    placeholder="15"
                    className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-3 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="liq-agreement-pct"
                  className="block text-xs font-medium text-emerald-200/85"
                >
                  % Pago Financiado
                </label>
                <div className="relative">
                  <Percent
                    className="w-4 h-4 text-emerald-300/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="liq-agreement-pct"
                    type="text"
                    inputMode="decimal"
                    value={liq.agreementPercent}
                    onChange={(e) => handleAgreementPercentChange(e.target.value)}
                    placeholder="20"
                    className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-3 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Active Mode Selector synced with Resumen */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-emerald-200/85">
                Modalidad Aplicada en Resumen
              </span>
              <div
                role="radiogroup"
                aria-label="Modalidad de liquidación aplicada en resumen"
                className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#040A06] border border-emerald-500/20 rounded-2xl"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={liq.selectedMode === 'contado'}
                  onClick={() => handleModeSelect('contado')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    liq.selectedMode === 'contado'
                      ? 'emerald-cta shadow-sm'
                      : 'text-zinc-400 hover:text-emerald-200'
                  }`}
                >
                  Contado ({result.cashPercent}%)
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={liq.selectedMode === 'acuerdo'}
                  onClick={() => handleModeSelect('acuerdo')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    liq.selectedMode === 'acuerdo'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-emerald-200'
                  }`}
                >
                  Financiado ({result.agreementPercent}%)
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="liq-initial"
                className="block text-sm font-medium text-emerald-100"
              >
                Cuota Inicial (Para Propuesta 2)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/80 font-mono-num">
                  $
                </span>
                <input
                  id="liq-initial"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(liq.initialPayment)}
                  onChange={(e) =>
                    onLiqChange({ initialPayment: parseFormattedNumber(e.target.value) })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="liq-installments"
                className="block text-sm font-medium text-emerald-100"
              >
                Cantidad de Cuotas (Para Propuesta 2)
              </label>
              <div className="relative">
                <Calendar
                  className="w-4 h-4 text-emerald-400/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="liq-installments"
                  type="text"
                  inputMode="numeric"
                  value={liq.installments}
                  onChange={(e) =>
                    onLiqChange({ installments: e.target.value.replace(/[^\d]/g, '') })
                  }
                  placeholder="Ej. 12"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-10 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                {['6', '12', '18', '24'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onLiqChange({ installments: q })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                      liq.installments === q
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                        : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                    }`}
                  >
                    {q} meses
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Proposals Panel */}
          <div className="lg:col-span-7 bg-[#060E09]/95 border border-emerald-500/25 rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
            {!result.valid ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                  <FileText className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-zinc-300 max-w-xs leading-relaxed">
                  Ingresa el valor total de la deuda para ver las propuestas y la gráfica de Deuda + Intereses vs. Liquidación
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Propuesta 1 */}
                <div
                  onClick={() => handleModeSelect('contado')}
                  className={`rounded-2xl p-5 border transition-all cursor-pointer active:scale-[0.99] space-y-2 ${
                    liq.selectedMode === 'contado'
                      ? 'bg-[#081F13] border-emerald-400/70 shadow-[0_0_26px_rgba(16,185,129,0.18)]'
                      : 'bg-[#08150E] border-emerald-500/15 hover:border-emerald-400/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      Propuesta 1: Pago de Contado ({result.cashPercent}%)
                    </p>
                    {liq.selectedMode === 'contado' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Activa en Resumen</span>
                      </span>
                    )}
                  </div>
                  <div className="text-3xl font-extrabold text-white font-mono-num">
                    {formatCOP(result.cashPaymentTotal)}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Un solo pago (0% intereses). Ahorro total de{' '}
                    <strong className="text-emerald-300 font-mono-num">
                      {formatCOP(result.cashSavingsWithInterest)}
                    </strong>{' '}
                    {result.projectedInterestAmount > 0
                      ? 'frente a deuda + intereses.'
                      : 'frente a la deuda original.'}
                  </p>
                </div>

                {/* Propuesta 2 */}
                <div
                  onClick={() => handleModeSelect('acuerdo')}
                  className={`rounded-2xl p-5 border space-y-4 transition-all cursor-pointer active:scale-[0.99] ${
                    liq.selectedMode === 'acuerdo'
                      ? 'bg-[#081D14] border-emerald-400/70 shadow-[0_0_26px_rgba(16,185,129,0.18)]'
                      : 'bg-[#08130D] border-emerald-500/15 hover:border-emerald-400/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      Propuesta 2: Financiado ({result.agreementPercent}%)
                    </p>
                    {liq.selectedMode === 'acuerdo' && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Activa en Resumen</span>
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Total a Pagar
                      </p>
                      <p className="text-base xl:text-lg font-bold text-white font-mono-num whitespace-nowrap">
                        {formatCOP(result.agreementTotal)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Saldo a Financiar
                      </p>
                      <p className="text-base xl:text-lg font-bold text-zinc-200 font-mono-num whitespace-nowrap">
                        {formatCOP(result.financedBalance)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        {result.installments > 1
                          ? `Cuota (${result.installments} meses)`
                          : result.installments === 1
                            ? 'Pago único saldo'
                            : 'Saldo sin cuotas'}
                      </p>
                      <p className="text-base xl:text-lg font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                        {formatCOP(
                          result.installments > 0
                            ? result.monthlyInstallment
                            : result.financedBalance
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Savings Comparison Bar */}
                <div className="bg-[#08140D] border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                    <span className="uppercase tracking-wider text-zinc-300">
                      Desglose Financiado ({result.agreementPercent}%)
                    </span>
                    <span className="text-emerald-400 font-mono-num">
                      Ahorro: {result.savingsPercent}%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden bg-zinc-900 flex">
                    <div
                      style={{ width: `${result.savingsPercent}%` }}
                      className="bg-emerald-500 h-full"
                      title={`Ahorro ${result.savingsPercent}%`}
                    />
                    {result.initialSharePercent > 0 && (
                      <div
                        style={{ width: `${result.initialSharePercent}%` }}
                        className="bg-emerald-300 h-full"
                        title={`Cuota inicial ${result.initialSharePercent}%`}
                      />
                    )}
                    <div
                      style={{ width: `${result.installmentsSharePercent}%` }}
                      className="bg-emerald-900 h-full"
                      title={`Cuotas ${result.installmentsSharePercent}%`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300 font-mono-num">
                    <span className="text-emerald-400">Ahorro: {result.savingsPercent}%</span>
                    <span>Inicial: {result.initialSharePercent}%</span>
                    <span>Cuotas: {result.installmentsSharePercent}%</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="emerald-cta inline-flex items-center gap-2 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar Texto</span>
                  </button>
                  <button
                    type="button"
                    onClick={onPrintPdf}
                    className="inline-flex items-center gap-2 bg-[#0D1A13] hover:bg-emerald-950/60 text-zinc-100 border border-emerald-500/25 font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    className="inline-flex items-center gap-2 bg-[#0D1A13] hover:bg-emerald-950/60 text-zinc-100 border border-emerald-500/25 font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Imagen</span>
                  </button>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('resumen')}
                      className="inline-flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer ml-auto"
                    >
                      <span>Ver Resumen</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Dynamic Emerald Interactive Comparison Chart */}
      {result.valid && <LiquidationComparisonChart result={result} />}

      {/* Law of Insolvency Benefits Grid */}
      <section className="framer-card rounded-3xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
        <div className="p-5 sm:p-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-white leading-snug">
              ¿Por qué acogerse a la Ley de Insolvencia?
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Recupera tu tranquilidad financiera con beneficios respaldados por la ley.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {INSOLVENCY_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#060F0A]/95 border border-emerald-500/15 hover:border-emerald-400/45 rounded-2xl p-5 space-y-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-400 shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
