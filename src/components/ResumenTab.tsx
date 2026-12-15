import React, { useMemo } from 'react';
import { Copy, DollarSign, FileText, Wallet } from 'lucide-react';
import type { ClientProfile, LiquidationState, SimulatorState } from '../types/advisory';
import { calculateSummary, formatCOP, parseDecimalInput } from '../utils/finance';

interface ResumenTabProps {
  client: ClientProfile;
  sim: SimulatorState;
  liq: LiquidationState;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const ResumenTab: React.FC<ResumenTabProps> = ({
  client,
  sim,
  liq,
  onPrintPdf,
  onNotify,
}) => {
  const cashPct = Math.min(100, Math.max(1, parseDecimalInput(liq.cashPercent) || 15));

  const summary = useMemo(
    () =>
      calculateSummary({
        creditAmount: sim.amount,
        debtAmount: liq.totalDebt,
        creditCommissionPct: 15,
        liquidationPct: cashPct,
      }),
    [sim.amount, liq.totalDebt, cashPct]
  );

  const handleCopySummary = async () => {
    const text = [
      `*PROYECCIÓN FINAL Y DESEMBOLSO — ${(client.companyName || 'Multiconsultorias').toUpperCase()}*`,
      client.fullName ? `*Cliente:* ${client.fullName}` : '',
      '',
      '*Detalle de Comisiones:*',
      `• Comisión Trámite Crédito (15%): ${formatCOP(summary.creditCommission)}`,
      `• Comisión Liquidación (${cashPct}%): ${formatCOP(summary.liquidationFee)}`,
      `• *TOTAL COMISIONES:* ${formatCOP(summary.totalCommissions)}`,
      '',
      '*Dinero Disponible:*',
      `• Crédito Desembolsado: +${formatCOP(summary.creditAmount)}`,
      `• Pago Liquidación Deuda (${cashPct}%): -${formatCOP(summary.liquidationFee)}`,
      `• Comisión Trámite Crédito (15%): -${formatCOP(summary.creditCommission)}`,
      `• *TOTAL DISPONIBLE PARA EL CLIENTE:* ${formatCOP(summary.netAvailableForClient)}`,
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
    <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
      <div className="p-5 sm:p-8 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Proyección Final y Desembolso
          </h2>
          <p className="text-sm text-zinc-400">
            Resumen de comisiones y dinero disponible para el cliente.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Detalle de Comisiones */}
          <div className="bg-[#060B08] border border-zinc-800/90 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 pb-4 border-b border-zinc-800">
                <DollarSign className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                <h3 className="text-base font-bold text-white">Detalle de Comisiones</h3>
              </div>

              <div className="divide-y divide-zinc-800/60 mt-2">
                <div className="flex items-center justify-between py-3.5 text-sm">
                  <span className="text-zinc-400">Comisión Trámite Crédito (15%)</span>
                  <span className="font-bold text-white font-mono-num">
                    {formatCOP(summary.creditCommission)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3.5 text-sm">
                  <span className="text-zinc-400">Comisión Liquidación ({cashPct}%)</span>
                  <span className="font-bold text-white font-mono-num">
                    {formatCOP(summary.liquidationFee)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                TOTAL COMISIONES
              </span>
              <span className="text-xl font-extrabold text-rose-400 font-mono-num">
                {formatCOP(summary.totalCommissions)}
              </span>
            </div>
          </div>

          {/* Dinero Disponible */}
          <div className="bg-[#06120B] border border-emerald-900/60 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 pb-4 border-b border-emerald-900/50">
                <Wallet className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                <h3 className="text-base font-bold text-white">Dinero Disponible</h3>
              </div>

              <div className="divide-y divide-emerald-900/30 mt-2">
                <div className="flex items-center justify-between py-3 text-sm">
                  <span className="text-zinc-400">Crédito Desembolsado</span>
                  <span className="font-bold text-emerald-400 font-mono-num">
                    +{formatCOP(summary.creditAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-sm">
                  <span className="text-zinc-400">Pago Liquidación Deuda ({cashPct}%)</span>
                  <span className="font-bold text-rose-400 font-mono-num">
                    -{formatCOP(summary.liquidationFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-sm">
                  <span className="text-zinc-400">Comisión Trámite Crédito (15%)</span>
                  <span className="font-bold text-rose-400 font-mono-num">
                    -{formatCOP(summary.creditCommission)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-emerald-900/50 text-center space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                TOTAL DISPONIBLE PARA EL CLIENTE
              </p>
              <div
                className={`text-3xl sm:text-4xl font-extrabold font-mono-num ${
                  summary.netAvailableForClient >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatCOP(summary.netAvailableForClient)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copiar Resumen</span>
          </button>
          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>PDF Profesional</span>
          </button>
        </div>
      </div>
    </section>
  );
};
