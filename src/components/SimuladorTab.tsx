import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Percent,
} from 'lucide-react';
import type { ClientProfile, SimulatorState } from '../types/advisory';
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
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const SimuladorTab: React.FC<SimuladorTabProps> = ({
  client,
  sim,
  onSimChange,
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
    [sim]
  );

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
      ],
      footerNote: 'Proyección financiera estimada sujeta a aprobación bancaria.',
    });
    onNotify('Imagen descargada', 'Tarjeta de simulación guardada en PNG.');
  };

  return (
    <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
      <div className="p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label
                htmlFor="sim-amount"
                className="block text-sm font-medium text-zinc-200 mb-2"
              >
                Valor a financiar
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono-num">
                  $
                </span>
                <input
                  id="sim-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(sim.amount)}
                  onChange={(e) => onSimChange({ amount: parseFormattedNumber(e.target.value) })}
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-8 pr-14 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                  COP
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="sim-rate"
                className="block text-sm font-medium text-zinc-200 mb-2"
              >
                Tasa de interés
              </label>
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Percent
                    className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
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
                    className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-10 pr-3.5 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label="Modalidad de tasa"
                  className="flex items-center gap-1 p-1 bg-[#050806] border border-zinc-800 rounded-xl shrink-0"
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
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          checked
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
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
            </div>

            <div>
              <label
                htmlFor="sim-term"
                className="block text-sm font-medium text-zinc-200 mb-2"
              >
                Plazo
              </label>
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Calendar
                    className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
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
                    className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-10 pr-3.5 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label="Unidad de tiempo"
                  className="flex items-center gap-1 p-1 bg-[#050806] border border-zinc-800 rounded-xl shrink-0"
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
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          checked
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Projection Panel */}
          <div className="lg:col-span-7 bg-[#060E09] border border-emerald-900/50 rounded-2xl p-6 flex flex-col justify-between">
            {!result.valid ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-center text-zinc-500">
                  <Calculator className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-zinc-400">
                  Ingresa el valor a financiar y el plazo para ver tu proyección
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-[#081C12] border border-emerald-800/50 rounded-xl p-5 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    Cuota Mensual
                  </p>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num">
                    {formatCOP(result.monthlyQuota)}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1.5 font-mono-num">
                    {result.months} cuotas · {result.monthlyRatePercent.toFixed(2)}% M.V.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-3.5">
                    <p className="text-xs font-medium text-zinc-400 mb-1">Total Capital</p>
                    <p className="text-sm xl:text-[15px] font-bold text-white font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalCapital)}
                    </p>
                  </div>
                  <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-3.5">
                    <p className="text-xs font-medium text-zinc-400 mb-1">Total Intereses</p>
                    <p className="text-sm xl:text-[15px] font-bold text-amber-400 font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalInterest)}
                    </p>
                  </div>
                  <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-3.5">
                    <p className="text-xs font-medium text-zinc-400 mb-1">Total a Pagar</p>
                    <p className="text-sm xl:text-[15px] font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                      {formatCOP(result.totalPayment)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/70">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copiar Texto</span>
                    </button>
                    <button
                      type="button"
                      onClick={onPrintPdf}
                      className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Imagen</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-expanded={showSchedule}
                    onClick={() => setShowSchedule((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-400 hover:text-emerald-300 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-800/50 transition-colors whitespace-nowrap cursor-pointer"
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
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expandable Amortization Table */}
        {result.valid && showSchedule && (
          <div className="border border-zinc-800/90 rounded-2xl overflow-hidden bg-[#060A08]">
            <div className="px-5 py-3.5 bg-[#0B140F] border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Tabla de Amortización ({result.months} meses)
              </h3>
              <span className="text-xs text-zinc-400 font-mono-num">
                Sistema Francés (Cuota Fija)
              </span>
            </div>
            <div className="overflow-x-auto max-h-[460px]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#09100C] sticky top-0 border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Mes</th>
                    <th className="py-3 px-4 font-semibold text-right">Cuota</th>
                    <th className="py-3 px-4 font-semibold text-right">Capital</th>
                    <th className="py-3 px-4 font-semibold text-right">Interés</th>
                    <th className="py-3 px-4 font-semibold text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm font-mono-num">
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
                <tfoot className="bg-[#0B140F] border-t border-zinc-700 text-sm font-bold font-mono-num">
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
