import React, { useMemo } from 'react';
import { ArrowRightLeft, Percent } from 'lucide-react';
import type { CommissionRatesState } from '../types/advisory';
import {
  calculateCommissions,
  formatCOP,
  formatNumberInput,
  parseDecimalInput,
  parseFormattedNumber,
} from '../utils/finance';

interface ComisionesTabProps {
  commissions: CommissionRatesState;
  onCommissionsChange: (patch: Partial<CommissionRatesState>) => void;
  syncedCreditAmount: number;
  syncedCreditPercent?: string;
  onApplyToSimulator?: (pct: string) => void;
}

const CREDIT_TIERS = ['15', '16', '17', '18', '19', '20'];

export const ComisionesTab: React.FC<ComisionesTabProps> = ({
  commissions,
  onCommissionsChange,
  syncedCreditAmount,
  syncedCreditPercent,
  onApplyToSimulator,
}) => {
  const result = useMemo(
    () =>
      calculateCommissions(commissions.baseAmount, {
        honorariosPct:
          commissions.honorariosPercent.trim() === ''
            ? 15
            : parseDecimalInput(commissions.honorariosPercent),
      }),
    [commissions]
  );

  const outsideRange = result.honorariosPct < 15 || result.honorariosPct > 20;
  const activePctStr = String(result.honorariosPct);
  const canSyncPercent =
    Boolean(onApplyToSimulator) &&
    syncedCreditPercent !== undefined &&
    syncedCreditPercent !== activePctStr;

  const comparisonTiers = [
    { pct: 15, label: 'Mínimo (15%)' },
    { pct: 18, label: 'Intermedio (18%)' },
    { pct: 20, label: 'Máximo (20%)' },
  ];

  return (
    <section className="framer-card rounded-3xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
      <div className="p-5 sm:p-8 space-y-7">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
            Comisiones y Porcentajes del Crédito
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Calcula los honorarios únicos sobre el crédito del{' '}
            <strong className="text-emerald-300">15% al 20%</strong> · Sin segundos honorarios ni
            comisiones adicionales.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
          {/* Left Panel: Credit Amount & Editable Percentage */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="comisiones-base"
                className="block text-sm font-medium text-emerald-100"
              >
                Monto del Crédito Desembolsado
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400/80 font-mono-num">
                  $
                </span>
                <input
                  id="comisiones-base"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(commissions.baseAmount)}
                  onChange={(e) =>
                    onCommissionsChange({ baseAmount: parseFormattedNumber(e.target.value) })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl pl-9 pr-4 py-3.5 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>

              {syncedCreditAmount > 0 && syncedCreditAmount !== commissions.baseAmount && (
                <button
                  type="button"
                  onClick={() => onCommissionsChange({ baseAmount: syncedCreditAmount })}
                  className="mt-2.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer"
                >
                  Usar monto del cliente ({formatCOP(syncedCreditAmount)})
                </button>
              )}
            </div>

            <div className="bg-[#06100A]/95 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="comm-hon-pct"
                  className="text-xs font-semibold uppercase tracking-wider text-emerald-400"
                >
                  Porcentaje sobre el Crédito (%)
                </label>
                <span className="text-[11px] font-medium text-zinc-400">Escala: 15% – 20%</span>
              </div>

              <div className="relative">
                <Percent
                  className="w-4 h-4 text-emerald-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="comm-hon-pct"
                  type="text"
                  inputMode="decimal"
                  value={commissions.honorariosPercent}
                  onChange={(e) =>
                    onCommissionsChange({
                      honorariosPercent: e.target.value.replace(/[^\d.,]/g, ''),
                    })
                  }
                  placeholder="15"
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-xl pl-10 pr-24 py-3 text-base text-white outline-none transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-emerald-300/80">
                  Cobro único
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {CREDIT_TIERS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onCommissionsChange({ honorariosPercent: preset })}
                    className={`py-2 rounded-xl text-xs font-mono-num font-semibold border transition-colors cursor-pointer ${
                      commissions.honorariosPercent === preset
                        ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/70'
                        : 'bg-[#050C08] text-zinc-400 hover:text-emerald-200 border-emerald-500/20'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>

              {outsideRange && (
                <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2">
                  Nota: El rango estándar de honorarios para créditos es del 15% al 20%.
                </p>
              )}

              {canSyncPercent && onApplyToSimulator && (
                <button
                  type="button"
                  onClick={() => onApplyToSimulator(activePctStr)}
                  className="w-full inline-flex items-center justify-center gap-2 text-xs font-semibold px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 transition-colors cursor-pointer"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Aplicar {activePctStr}% al Simulador y Resumen</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Panel: Credit Commission Results & 15%-20% Comparison */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#071A11] border border-emerald-400/35 rounded-3xl p-6 text-center space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Honorarios / Comisión del Crédito ({result.honorariosPct}%)
              </h3>
              <div
                data-testid="comm-honorarios"
                className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num"
              >
                {formatCOP(result.honorarios)}
              </div>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-300">
                <span>
                  Desembolso libre para el cliente:{' '}
                  <strong data-testid="comm-neto-cliente" className="text-emerald-300 font-mono-num">
                    {formatCOP(result.netoCliente)}
                  </strong>
                </span>
                <span className="text-emerald-200/75">
                  ({Number((100 - result.honorariosPct).toFixed(2))}% del crédito)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/90 px-1">
                Comparativa Rápida (15% al 20% sobre el Crédito)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {comparisonTiers.map((tier) => {
                  const tierResult = calculateCommissions(commissions.baseAmount, {
                    honorariosPct: tier.pct,
                  });
                  const isActive = Math.abs(result.honorariosPct - tier.pct) < 0.01;
                  return (
                    <button
                      key={tier.pct}
                      type="button"
                      onClick={() => onCommissionsChange({ honorariosPercent: String(tier.pct) })}
                      className={`text-left rounded-2xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                        isActive
                          ? 'bg-emerald-950/65 border-emerald-400/70 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                          : 'bg-[#06140D] border-emerald-500/20 hover:border-emerald-400/50'
                      }`}
                    >
                      <span className="block text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {tier.label}
                      </span>
                      <p className="text-lg font-extrabold text-white font-mono-num whitespace-nowrap">
                        {formatCOP(tierResult.honorarios)}
                      </p>
                      <p className="text-[11px] text-zinc-400 font-mono-num">
                        Cliente recibe {formatCOP(tierResult.netoCliente)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#050E09] border border-emerald-500/20 rounded-2xl px-4 py-3.5 text-xs text-zinc-300 leading-relaxed">
              <strong className="text-emerald-300">Condición única del crédito:</strong> Se calcula
              únicamente del <strong className="text-white">15% al 20%</strong> sobre el monto del
              crédito desembolsado. No existen segundos honorarios ni segundas comisiones.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
