import React, { useMemo } from 'react';
import { Activity, Wallet } from 'lucide-react';
import { calculateGoals, formatCOP } from '../utils/finance';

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
  const goals = useMemo(
    () => calculateGoals(monthlySalesTarget, businessDays),
    [monthlySalesTarget, businessDays]
  );

  return (
    <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
      <div className="p-5 sm:p-8 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Metas y Objetivos</h2>
          <p className="text-sm text-zinc-400">
            Proyección de volumen de ventas mensuales y diarias.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* Configuración */}
          <div className="bg-[#060B08] border border-zinc-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white pb-3 border-b border-zinc-800">
                Configuración
              </h3>

              <div>
                <label
                  htmlFor="metas-monthly-sales"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Meta de Ventas al Mes
                </label>
                <input
                  id="metas-monthly-sales"
                  type="number"
                  min={0}
                  value={monthlySalesTarget}
                  onChange={(e) => onMonthlySalesChange(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full font-mono-num bg-[#0A100D] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="metas-business-days"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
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
                  className="w-full font-mono-num bg-[#0A100D] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-300">
                Ventas Diarias Requeridas:
              </span>
              <span
                data-testid="daily-sales-required"
                className="text-xl font-extrabold text-emerald-400 font-mono-num"
              >
                {goals.dailySalesRequired}
              </span>
            </div>
          </div>

          {/* Proyección Crédito */}
          <div className="bg-[#06120B] border border-emerald-900/50 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">Proyección Crédito</h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono-num whitespace-nowrap">
              Promedio por cliente: {formatCOP(goals.creditAvgPerClient)}
            </p>

            <div className="space-y-3 pt-1">
              <div className="bg-[#040906] border border-zinc-800/80 rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Volumen Mensual
                </p>
                <p className="text-xl xl:text-2xl font-extrabold text-white font-mono-num whitespace-nowrap">
                  {formatCOP(goals.creditMonthlyVolume)}
                </p>
              </div>
              <div className="bg-[#040906] border border-zinc-800/80 rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Meta Diaria
                </p>
                <p className="text-xl font-extrabold text-emerald-400 font-mono-num whitespace-nowrap">
                  {formatCOP(goals.creditDailyTarget)}
                </p>
              </div>
            </div>
          </div>

          {/* Proyección Liquidación */}
          <div className="bg-[#06120B] border border-emerald-900/50 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <h3 className="text-base font-bold text-white">Proyección Liquidación</h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono-num whitespace-nowrap">
              Promedio por cliente: {formatCOP(goals.liquidationAvgPerClient)}
            </p>

            <div className="space-y-3 pt-1">
              <div className="bg-[#040906] border border-zinc-800/80 rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Volumen Mensual
                </p>
                <p className="text-xl xl:text-2xl font-extrabold text-white font-mono-num whitespace-nowrap">
                  {formatCOP(goals.liquidationMonthlyVolume)}
                </p>
              </div>
              <div className="bg-[#040906] border border-zinc-800/80 rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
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
