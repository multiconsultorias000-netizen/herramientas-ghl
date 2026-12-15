import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Percent,
} from 'lucide-react';
import type { ClientProfile, SimulatorState, TabId } from '../types/advisory';
import { buildSimulatorWhatsAppText, downloadSummaryCardPng } from '../utils/exporters';
import {
  calculateAmortization,
  formatCOP,
  formatNumberInput,
  parseDecimalInput,
  parseFormattedNumber,
} from '../utils/finance';

interface SimuladorTabProps {
  client: ClientProfile;
  sim: SimulatorState;
  onSimChange: (patch: Partial<SimulatorState>) => void;
  onNavigateTab?: (tab: TabId) => void;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const SimuladorTab: React.FC<SimuladorTabProps> = ({
  client,
  sim,
  onSimChange,
  onNavigateTab,
  onPrintPdf,
  onNotify,
}) => {
  const [showSchedule, setShowSchedule] = useState(false);

  const result = useMemo(
    () =>
      calculateAmortization({
        principal: sim.amount,
        ratePercent: parseDecimalInput(sim.interestRate),
        rateType: sim.rateType,
        termValue: parseDecimalInput(sim.term),
        termUnit: sim.termUnit,
      }),
    [sim.amount, sim.interestRate, sim.rateType, sim.term, sim.termUnit]
  );

  const commissionPct = Math.min(100, Math.max(0, parseDecimalInput(sim.commissionPercent || '15')));
  const commissionPreview = sim.amount * (commissionPct / 100);

  const handleCopy = async () => {
    if (!result.valid) return;
    const rateLabel = `${sim.interestRate || '0'}% ${sim.rateType === 'MV' ? 'M.V.' : 'E.A.'}`;
    const termLabel = `${sim.term} ${sim.termUnit}`;
    const text = buildSimulatorWhatsAppText(
      client.companyName,
      client.fullName,
      result,
      rateLabel,
      termLabel
    );
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Simulación copiada', 'Detalle del crédito copiado para WhatsApp.');
    } catch {
      onNotify('Error al copiar', 'No se pudo acceder al portapapeles.', 'error');
    }
  };

  const handleDownloadImage = async () => {
    if (!result.valid) return;
    const rateLabel = `${sim.interestRate || '0'}% ${sim.rateType === 'MV' ? 'M.V.' : 'E.A.'}`;
    const termLabel = `${result.months} meses`;
    await downloadSummaryCardPng({
      filename: 'simulacion-credito.png',
      companyName: client.companyName || 'Multiconsultorias',
      subtitle: `Simulación de Crédito · ${rateLabel} · ${termLabel}`,
      clientName: client.fullName || undefined,
      rows: [
        { label: 'Cuota Mensual Estimada', value: formatCOP(result.monthlyQuota), accent: true },
        { label: 'Total Capital', value: formatCOP(result.totalCapital) },
        { label: 'Total Intereses', value: formatCOP(result.totalInterest) },
        { label: 'Total a Pagar', value: formatCOP(result.totalPayment) },
        {
          label: `Honorarios Crédito (${commissionPct}%)`,
          value: formatCOP(commissionPreview),
        },
      ],
      footerNote: 'Proyección financiera estimada sujeta a aprobación bancaria.',
    });
    onNotify('Imagen descargada', 'Tarjeta de simulación guardada en PNG.');
  };

  return (
    <section className="framer-card rounded-3xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
      <div className="p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-stretch">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="sim-amount"
                className="block text-sm font-medium text-emerald-100"
              >
                Valor a financiar
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/80 font-mono-num">
                  $
                </span>
                <input
                  id="sim-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(sim.amount)}
                  onChange={(e) => onSimChange({ amount: parseFormattedNumber(e.target.value) })}
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-14 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-emerald-300/70">
                  COP
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="sim-rate"
                className="block text-sm font-medium text-emerald-100"
              >
                Tasa de interés
              </label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Percent
                    className="w-4 h-4 text-emerald-400/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="sim-rate"
                    type="text"
                    inputMode="decimal"
                    value={sim.interestRate}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d.,]/g, '');
                      onSimChange({ interestRate: val });
                    }}
                    placeholder="0.0"
                    className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-10 pr-3.5 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label="Modalidad de tasa"
                  className="flex items-center gap-1 p-1.5 bg-[#040A06] border border-emerald-500/20 rounded-2xl shrink-0"
                >
                  {(['MV', 'EA'] as const).map((type) => {
                    const checked = sim.rateType === type;
                    const label = type === 'MV' ? 'M.V.' : 'E.A.';
                    return (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => onSimChange({ rateType: type })}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          checked
                            ? 'emerald-cta'
                            : 'text-zinc-400 hover:text-emerald-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              {sim.rateType === 'EA' && parseDecimalInput(sim.interestRate) > 0 && (
                <p className="text-xs text-emerald-400/90 mt-1.5 font-mono-num">
                  Equivalente mensual: {result.monthlyRatePercent.toFixed(3)}% M.V.
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-0.5">
                {(sim.rateType === 'MV' ? ['1.2', '1.5', '1.8', '2.1'] : ['16', '19.56', '24', '28']).map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSimChange({ interestRate: preset })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                        sim.interestRate === preset
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                          : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                      }`}
                    >
                      {preset}%
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="sim-term"
                className="block text-sm font-medium text-emerald-100"
              >
                Plazo
              </label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Calendar
                    className="w-4 h-4 text-emerald-400/70 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="sim-term"
                    type="text"
                    inputMode="numeric"
                    value={sim.term}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d]/g, '');
                      onSimChange({ term: val });
                    }}
                    placeholder="0"
                    className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-10 pr-3.5 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label="Unidad de tiempo"
                  className="flex items-center gap-1 p-1.5 bg-[#040A06] border border-emerald-500/20 rounded-2xl shrink-0"
                >
                  {(['Meses', 'Años'] as const).map((unit) => {
                    const checked = sim.termUnit === unit;
                    return (
                      <button
                        key={unit}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => onSimChange({ termUnit: unit })}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          checked
                            ? 'emerald-cta'
                            : 'text-zinc-400 hover:text-emerald-200'
                        }`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-0.5">
                {(sim.termUnit === 'Meses' ? ['36', '48', '60', '72'] : ['3', '4', '5', '6']).map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSimChange({ term: preset })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                        sim.term === preset
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                          : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                      }`}
                    >
                      {preset} {sim.termUnit.toLowerCase()}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Editable Credit Honorarios % (15% - 20%) synced globally */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="sim-commission-pct"
                  className="block text-sm font-medium text-emerald-100"
                >
                  Honorarios del Crédito (15% - 20%)
                </label>
                <span className="text-xs font-mono-num text-emerald-400">
                  {formatCOP(commissionPreview)}
                </span>
              </div>
              <div className="relative">
                <Percent
                  className="w-4 h-4 text-emerald-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="sim-commission-pct"
                  type="text"
                  inputMode="decimal"
                  value={sim.commissionPercent}
                  onChange={(e) =>
                    onSimChange({ commissionPercent: e.target.value.replace(/[^\d.,]/g, '') })
                  }
                  placeholder="15"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-10 pr-24 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-emerald-300/75">
                  Cobro único
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap gap-2">
                  {['15', '18', '20'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSimChange({ commissionPercent: preset })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border transition-colors cursor-pointer ${
                        sim.commissionPercent === preset
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                          : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                      }`}
                    >
                      {preset}%
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-zinc-400">
                  Sin segundos honorarios ni comisiones
                </span>
              </div>
            </div>
          </div>

          {/* Right Projection Panel */}
          <div className="lg:col-span-7 bg-[#060E09]/95 border border-emerald-500/25 rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
            {!result.valid ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                  <Calculator className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed max-w-xs">
                  Ingresa el valor a financiar y el plazo para ver tu proyección
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-[#081F13] border border-emerald-400/35 rounded-2xl p-5 text-center space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Cuota Mensual
                  </p>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num">
                    {formatCOP(result.monthlyQuota)}
                  </div>
                  <p className="text-xs text-emerald-200/80 font-mono-num">
                    {result.months} cuotas · {result.monthlyRatePercent.toFixed(2)}% M.V.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-[#07140D] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                    <p className="text-xs font-medium text-zinc-400">Total Capital</p>
                    <p className="text-sm xl:text-[15px] font-bold text-white font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalCapital)}
                    </p>
                  </div>
                  <div className="bg-[#07140D] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                    <p className="text-xs font-medium text-zinc-400">Total Intereses</p>
                    <p className="text-sm xl:text-[15px] font-bold text-amber-400 font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalInterest)}
                    </p>
                  </div>
                  <div className="bg-[#07140D] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                    <p className="text-xs font-medium text-zinc-400">Total a Pagar</p>
                    <p className="text-sm xl:text-[15px] font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalPayment)}
                    </p>
                  </div>
                </div>

                {/* Capital vs Intereses ratio bar */}
                {result.totalPayment > 0 && (
                  <div className="bg-[#07140D] border border-emerald-500/20 rounded-2xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-300 font-medium">
                        Composición del Pago Total
                      </span>
                      <span className="font-mono-num text-emerald-300">
                        Capital {Math.round((result.totalCapital / result.totalPayment) * 100)}% ·
                        Interés {Math.round((result.totalInterest / result.totalPayment) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full overflow-hidden bg-zinc-900 flex">
                      <div
                        style={{ width: `${(result.totalCapital / result.totalPayment) * 100}%` }}
                        className="bg-emerald-500 h-full"
                      />
                      <div
                        style={{ width: `${(result.totalInterest / result.totalPayment) * 100}%` }}
                        className="bg-amber-400 h-full"
                      />
                    </div>
                    {parseDecimalInput(sim.interestRate) === 0 && (
                      <p className="text-[11px] text-amber-300/90 leading-relaxed">
                        Tasa en 0%: selecciona o escribe una tasa de interés para proyectar cuotas reales.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-500/15">
                  <div className="flex flex-wrap items-center gap-2.5">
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      aria-expanded={showSchedule}
                      onClick={() => setShowSchedule((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-300 hover:text-emerald-200 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>
                        {showSchedule ? 'Ocultar Tabla de Amortización' : 'Ver Tabla de Amortización'}
                      </span>
                      {showSchedule ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    {onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('liquidacion')}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-200 hover:text-white px-3.5 py-2.5 rounded-xl bg-[#0D1A13] border border-emerald-500/25 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Ir a Liquidación</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expandable Amortization Table */}
        {result.valid && showSchedule && (
          <div className="border border-emerald-500/25 rounded-2xl overflow-hidden bg-[#050C08]">
            <div className="px-5 py-3.5 bg-[#08150E] border-b border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                Tabla de Amortización ({result.months} meses)
              </h3>
              <span className="text-xs text-emerald-300/80 font-mono-num">
                Sistema Francés (Cuota Fija)
              </span>
            </div>
            <div className="overflow-x-auto max-h-[460px]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#09100C] sticky top-0 border-b border-white/[0.08] text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Mes</th>
                    <th className="py-3 px-4 font-semibold text-right">Cuota</th>
                    <th className="py-3 px-4 font-semibold text-right">Capital</th>
                    <th className="py-3 px-4 font-semibold text-right">Interés</th>
                    <th className="py-3 px-4 font-semibold text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-sm font-mono-num">
                  {result.schedule.map((row) => (
                    <tr key={row.month} className="hover:bg-emerald-950/20 transition-colors">
                      <td className="py-2.5 px-4 text-zinc-300">{row.month}</td>
                      <td className="py-2.5 px-4 text-right text-white">
                        {formatCOP(row.quota)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-emerald-400">
                        {formatCOP(row.principalPaid)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-amber-400/90">
                        {formatCOP(row.interestPaid)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-zinc-300">
                        {formatCOP(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#0B140F] border-t border-white/[0.1] text-sm font-bold font-mono-num">
                  <tr>
                    <td className="py-3 px-4 text-white">TOTAL</td>
                    <td className="py-3 px-4 text-right text-white">
                      {formatCOP(result.totalPayment)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400">
                      {formatCOP(result.totalCapital)}
                    </td>
                    <td className="py-3 px-4 text-right text-amber-400">
                      {formatCOP(result.totalInterest)}
                    </td>
                    <td className="py-3 px-4 text-right text-zinc-500">-</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
