import React, { useMemo } from 'react';
import { calculateCommissions, formatCOP, formatNumberInput, parseFormattedNumber } from '../utils/finance';

interface ComisionesTabProps {
  baseAmount: number;
  onBaseAmountChange: (amount: number) => void;
  syncedCreditAmount: number;
}

export const ComisionesTab: React.FC<ComisionesTabProps> = ({
  baseAmount,
  onBaseAmountChange,
  syncedCreditAmount,
}) => {
  const result = useMemo(() => calculateCommissions(baseAmount), [baseAmount]);

  return (
    <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
      <div className="p-5 sm:p-8 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Cálculo de Comisiones</h2>
          <p className="text-sm text-zinc-400">Proyecta tus ingresos como asesor.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="comisiones-base"
              className="block text-sm font-medium text-zinc-200"
            >
              Monto Base de Venta o Desembolso
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono-num">
                $
              </span>
              <input
                id="comisiones-base"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(baseAmount)}
                onChange={(e) => onBaseAmountChange(parseFormattedNumber(e.target.value))}
                placeholder="0"
                className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-8 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
              />
            </div>

            {syncedCreditAmount > 0 && syncedCreditAmount !== baseAmount && (
              <button
                type="button"
                onClick={() => onBaseAmountChange(syncedCreditAmount)}
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer"
              >
                Usar monto del cliente ({formatCOP(syncedCreditAmount)})
              </button>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#06140D] border border-emerald-900/60 rounded-2xl p-6 text-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                Honorarios (30%)
              </h3>
              <div
                data-testid="comm-honorarios"
                className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num"
              >
                {formatCOP(result.honorarios30)}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#06140D] border border-emerald-900/50 rounded-2xl p-5 text-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
                  Comisión (10%)
                </h3>
                <div
                  data-testid="comm-10"
                  className="text-2xl font-extrabold text-white font-mono-num"
                >
                  {formatCOP(result.comision10)}
                </div>
              </div>

              <div className="bg-[#06140D] border border-emerald-900/50 rounded-2xl p-5 text-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
                  Comisión (15%)
                </h3>
                <div
                  data-testid="comm-15"
                  className="text-2xl font-extrabold text-white font-mono-num"
                >
                  {formatCOP(result.comision15)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
