import React, { useMemo, useState } from 'react';
import { Activity, Wallet } from 'lucide-react';
import {
  calculateGoals,
  formatCOP,
  formatNumberInput,
  parseFormattedNumber,
} from '../utils/finance';

interface MetasTabProps {
  monthlySalesTarget: number;
  businessDays: number;
  onMonthlySalesChange: (val: number) => void;
  onBusinessDaysChange: (val: number) => void;
}

export const MetasTab: React.FC<MetasTabProps> = ({
  monthlySalesTarget,
  businessDays,
  onMonthlySalesChange,
  onBusinessDaysChange,
}) => {
  const [creditAvg, setCreditAvg] = useState<number>(100_000_000);
  const [liquidationAvg, setLiquidationAvg] = useState<number>(150_000_000);

  const goals = useMemo(
    () =>
      calculateGoals(monthlySalesTarget, businessDays, {
        creditAvg,
        liquidationAvg,
      }),
    [monthlySalesTarget, businessDays, creditAvg, liquidationAvg]
  );

  return (
    <section className="framer-card rounded-3xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
      <div className="p-5 sm:p-8 space-y-7">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
            Metas y Objetivos
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Calcula cuántas ventas diarias necesitas y el volumen esperado según tu ticket promedio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {/* Configuración */}
          <div className="bg-[#060E09]/95 border border-emerald-500/20 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white pb-3 border-b border-emerald-500/15">
                Configuración
              </h3>

              <div className="space-y-2">
                <label
                  htmlFor="metas-monthly-sales"
                  className="block text-xs font-medium text-emerald-200/85"
                >
                  Meta de Ventas al Mes (Clientes)
                </label>
                <input
                  id="metas-monthly-sales"
                  type="number"
                  min={0}
                  value={monthlySalesTarget}
                  onChange={(e) => onMonthlySalesChange(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="metas-business-days"
                  className="block text-xs font-medium text-emerald-200/85"
                >
                  Días Hábiles (Lunes a Viernes)
                </label>
                <input
                  id="metas-business-days"
                  type="number"
                  min={1}
                  max={31}
                  value={businessDays}
                  onChange={(e) => onBusinessDaysChange(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-emerald-500/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-200">
                  Ventas Diarias Requeridas:
                </span>
                <span
                  data-testid="daily-sales-required"
                  className="text-xl font-extrabold text-emerald-400 font-mono-num"
                >
                  {goals.dailySalesRequired}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono-num">
                {goals.monthlySalesTarget} ventas ÷ {goals.businessDays} días hábiles
              </p>
            </div>
          </div>

          {/* Proyección Crédito */}
          <div className="bg-[#06140D]/95 border border-emerald-500/25 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Wallet className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">Proyección Crédito</h3>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="metas-credit-avg"
                className="block text-xs text-zinc-300 font-medium"
              >
                Ticket promedio por cliente (editable)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-emerald-400 font-mono-num">
                  $
                </span>
                <input
                  id="metas-credit-avg"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(creditAvg)}
                  onChange={(e) => setCreditAvg(parseFormattedNumber(e.target.value) || 0)}
                  className="w-full font-mono-num bg-[#040A06] border border-emerald-500/20 focus:border-emerald-400 rounded-xl pl-7 pr-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="bg-[#040A06] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Volumen Mensual
                </p>
                <p className="text-xl xl:text-2xl font-extrabold text-white font-mono-num whitespace-nowrap">
                  {formatCOP(goals.creditMonthlyVolume)}
                </p>
              </div>
              <div className="bg-[#040A06] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Meta Diaria
                </p>
                <p className="text-xl font-extrabold text-emerald-400 font-mono-num whitespace-nowrap">
                  {formatCOP(goals.creditDailyTarget)}
                </p>
              </div>
            </div>
          </div>

          {/* Proyección Liquidación */}
          <div className="bg-[#06140D]/95 border border-emerald-500/25 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Activity className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">Proyección Liquidación</h3>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="metas-liq-avg"
                className="block text-xs text-zinc-300 font-medium"
              >
                Ticket promedio por cliente (editable)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-emerald-400 font-mono-num">
                  $
                </span>
                <input
                  id="metas-liq-avg"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(liquidationAvg)}
                  onChange={(e) => setLiquidationAvg(parseFormattedNumber(e.target.value) || 0)}
                  className="w-full font-mono-num bg-[#040A06] border border-emerald-500/20 focus:border-emerald-400 rounded-xl pl-7 pr-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="bg-[#040A06] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Volumen Mensual
                </p>
                <p className="text-xl xl:text-2xl font-extrabold text-white font-mono-num whitespace-nowrap">
                  {formatCOP(goals.liquidationMonthlyVolume)}
                </p>
              </div>
              <div className="bg-[#040A06] border border-emerald-500/20 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Meta Diaria
                </p>
                <p className="text-xl font-extrabold text-emerald-400 font-mono-num whitespace-nowrap">
                  {formatCOP(goals.liquidationDailyTarget)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
