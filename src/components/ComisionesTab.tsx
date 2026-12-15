import React, { useMemo } from 'react';
import { Percent } from 'lucide-react';
import type { CommissionRatesState } from '../types/advisory';
import {
  calculateCommissions,
  formatCOP,
  formatNumberInput,
  parseFormattedNumber,
} from '../utils/finance';

interface ComisionesTabProps {
  commissions: CommissionRatesState;
  onCommissionsChange: (patch: Partial<CommissionRatesState>) => void;
  syncedCreditAmount: number;
}

export const ComisionesTab: React.FC<ComisionesTabProps> = ({
  commissions,
  onCommissionsChange,
  syncedCreditAmount,
}) => {
  const result = useMemo(
    () => calculateCommissions(commissions.baseAmount, { honorariosPct: 15 }),
    [commissions.baseAmount]
  );

  return (
    <section className="framer-card rounded-3xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
      <div className="p-5 sm:p-8 space-y-7">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
            Honorarios y Comisión del Crédito (15%)
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            La comisión por gestión de crédito es del <strong className="text-emerald-300">15% exacto</strong> · Cobro único, sin segundos honorarios ni comisiones adicionales.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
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

            <div className="bg-[#06100A]/95 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Porcentaje de Comisión Fijo
              </p>
              <div className="relative">
                <Percent
                  className="w-4 h-4 text-emerald-400/80 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  readOnly
                  value="15"
                  className="w-full font-mono-num bg-[#050C08]/80 border border-emerald-500/25 rounded-xl pl-10 pr-4 py-2.5 text-sm text-emerald-300 font-bold outline-none cursor-not-allowed"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-emerald-300/80 font-bold">
                  15% Fijo
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Tarifa oficial de la compañía. No se cobra más del 15%.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#071A11] border border-emerald-400/35 rounded-3xl p-6 text-center space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Honorarios / Comisión del Crédito (15%)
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
                <span className="text-emerald-200/75">(85% del crédito)</span>
              </div>
            </div>

            <div className="bg-[#050E09] border border-emerald-500/20 rounded-2xl px-4 py-3.5 text-xs text-zinc-300 leading-relaxed">
              <strong className="text-emerald-300">Política transparente:</strong> La comisión por gestión de crédito es del <strong className="text-white">15%</strong> como pago único sobre el desembolso. No existen segundos honorarios ni comisiones adicionales.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ComisionesTab;
