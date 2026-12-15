import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Check,
  CreditCard,
  FileText,
  Gavel,
  Minus,
  Plus,
  Search,
  TrendingUp,
} from 'lucide-react';
import type { RepairSelection } from '../types/advisory';
import { calculateRepairQuote, formatCOP } from '../utils/finance';

interface ReparacionTabProps {
  repair: RepairSelection;
  onRepairChange: (patch: Partial<RepairSelection>) => void;
  onResetRepair: () => void;
  onOpenQuoteModal: () => void;
}

export const ReparacionTab: React.FC<ReparacionTabProps> = ({
  repair,
  onRepairChange,
  onResetRepair,
  onOpenQuoteModal,
}) => {
  const quote = useMemo(() => calculateRepairQuote(repair), [repair]);

  const toggleService = (key: keyof Omit<RepairSelection, 'eliminacionCastigosQty'>) => {
    onRepairChange({ [key]: !repair[key] });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Service Selection */}
      <div className="lg:col-span-7 space-y-3.5">
        <h2 className="text-lg font-bold text-white mb-2">Selecciona los servicios</h2>

        {/* 1. Eliminación de castigos y reportes (Unit Counter) */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border transition-colors ${
            repair.eliminacionCastigosQty > 0
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Eliminación de castigos y reportes
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-mono-num">
                Valor por unidad: $ 900.000
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#050806] border border-zinc-800 rounded-xl px-2.5 py-1.5 self-end sm:self-center shrink-0">
            <button
              type="button"
              aria-label="Disminuir cantidad de eliminación de castigos"
              onClick={() =>
                onRepairChange({
                  eliminacionCastigosQty: Math.max(0, repair.eliminacionCastigosQty - 1),
                })
              }
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              data-testid="eliminacion-qty"
              className="w-8 text-center font-bold text-white font-mono-num"
            >
              {repair.eliminacionCastigosQty}
            </span>
            <button
              type="button"
              aria-label="Aumentar cantidad de eliminación de castigos"
              onClick={() =>
                onRepairChange({
                  eliminacionCastigosQty: repair.eliminacionCastigosQty + 1,
                })
              }
              className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/60 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 2. Aumento de puntaje */}
        <button
          type="button"
          aria-pressed={repair.aumentoPuntaje}
          onClick={() => toggleService('aumentoPuntaje')}
          className={`w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.aumentoPuntaje
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                repair.aumentoPuntaje
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.aumentoPuntaje && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="text-sm sm:text-base font-bold text-white">Aumento de puntaje</span>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0">
            $ 1.500.000
          </span>
        </button>

        {/* 3. Colocación de experiencias crediticias */}
        <button
          type="button"
          aria-pressed={repair.experienciasCrediticias}
          onClick={() => toggleService('experienciasCrediticias')}
          className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.experienciasCrediticias
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.experienciasCrediticias
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.experienciasCrediticias && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <CreditCard className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">
                Colocación de experiencias crediticias
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Monto de experiencia crediticia: de 50 a 100 millones de pesos.
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0">
            $ 1.500.000
          </span>
        </button>

        {/* 4. Consulta de Datacrédito */}
        <button
          type="button"
          aria-pressed={repair.consultaDatacredito}
          onClick={() => toggleService('consultaDatacredito')}
          className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.consultaDatacredito
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.consultaDatacredito
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.consultaDatacredito && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <Search className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">
                Consulta de Datacrédito
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Consulta de Datacrédito Experian o CIFIN TransUnion.
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0">
            $ 90.000
          </span>
        </button>

        {/* 5. Negociación de carteras */}
        <button
          type="button"
          aria-pressed={repair.negociacionCarteras}
          onClick={() => toggleService('negociacionCarteras')}
          className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.negociacionCarteras
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.negociacionCarteras
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.negociacionCarteras && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <Briefcase className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">
                Negociación de carteras
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Honorarios: 15% al 20% del valor total de la deuda.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap shrink-0 mt-1">
            Según deuda
          </span>
        </button>

        {/* 6. Prescripción de deudas */}
        <button
          type="button"
          aria-pressed={repair.prescripcionDeudas}
          onClick={() => toggleService('prescripcionDeudas')}
          className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.prescripcionDeudas
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.prescripcionDeudas
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.prescripcionDeudas && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <FileText className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">
                Prescripción de deudas
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Honorarios: 20% al 30% del valor total de la deuda. Aplica para obligaciones con más
                de 8 años de mora.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap shrink-0 mt-1">
            Según deuda
          </span>
        </button>

        {/* 7. Levantamiento de embargo */}
        <button
          type="button"
          aria-pressed={repair.levantamientoEmbargo}
          onClick={() => toggleService('levantamientoEmbargo')}
          className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors cursor-pointer ${
            repair.levantamientoEmbargo
              ? 'bg-[#081A11] border-emerald-500/60'
              : 'bg-[#0A100D] border-zinc-800/90 hover:border-zinc-700'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.levantamientoEmbargo
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-zinc-600'
              }`}
            >
              {repair.levantamientoEmbargo && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <Gavel className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm sm:text-base font-bold text-white">
                Levantamiento de embargo
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Gestión legal para levantar embargos sobre cuentas o bienes.
              </p>
              {quote.embargoIsFree && (
                <p className="text-xs font-semibold text-emerald-400 mt-1">
                  ¡Gratis por contratar otros servicios!
                </p>
              )}
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0">
            {quote.embargoIsFree ? 'GRATIS' : '$ 900.000'}
          </span>
        </button>
      </div>

      {/* Right Summary Panel */}
      <aside className="lg:col-span-5 bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden lg:sticky lg:top-6">
        <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-800">
            <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Resumen de Cotización
            </h3>
          </div>

          {quote.lines.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-400">
              Selecciona servicios para ver el resumen
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/60">
              {quote.lines.map((line) => (
                <div key={line.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="text-sm text-zinc-200">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{line.label}</span>
                    </div>
                    {line.note && <p className="text-xs text-zinc-400 pl-5 mt-0.5">{line.note}</p>}
                  </div>
                  <span className="text-sm font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0">
                    {line.isFree ? 'GRATIS' : line.isVariable ? 'Según deuda' : formatCOP(line.price)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#071D12] border border-emerald-800/50 rounded-xl p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              Total
            </p>
            <div className="text-3xl font-extrabold text-white font-mono-num">
              {formatCOP(quote.total)} <span className="text-sm font-semibold text-zinc-400">COP</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={quote.lines.length === 0}
              onClick={onOpenQuoteModal}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Generar cotización
            </button>
            <button
              type="button"
              onClick={onResetRepair}
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold bg-[#050806] hover:bg-zinc-900 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer"
            >
              Limpiar formulario
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
