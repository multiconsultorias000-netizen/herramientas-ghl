import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Check,
  CreditCard,
  FileText,
  Gavel,
  Minus,
  Percent,
  Plus,
  Search,
  TrendingUp,
} from 'lucide-react';
import type { RepairSelection } from '../types/advisory';
import {
  calculateRepairQuote,
  formatCOP,
  formatNumberInput,
  parseFormattedNumber,
} from '../utils/finance';

interface ReparacionTabProps {
  repair: RepairSelection;
  debtBase: number;
  onDebtBaseChange?: (val: number) => void;
  onRepairChange: (patch: Partial<RepairSelection>) => void;
  onResetRepair: () => void;
  onOpenQuoteModal: () => void;
}

type BooleanRepairKey =
  | 'aumentoPuntaje'
  | 'experienciasCrediticias'
  | 'consultaDatacredito'
  | 'negociacionCarteras'
  | 'prescripcionDeudas'
  | 'levantamientoEmbargo';

export const ReparacionTab: React.FC<ReparacionTabProps> = ({
  repair,
  debtBase,
  onDebtBaseChange,
  onRepairChange,
  onResetRepair,
  onOpenQuoteModal,
}) => {
  const quote = useMemo(() => calculateRepairQuote(repair, debtBase), [repair, debtBase]);
  const needsDebtInput =
    (repair.negociacionCarteras || repair.prescripcionDeudas) && onDebtBaseChange;

  const toggleService = (key: BooleanRepairKey) => {
    onRepairChange({ [key]: !repair[key] });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Service Selection */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-lg font-bold text-white">Selecciona los servicios</h2>
          {debtBase > 0 && (
            <span className="text-xs font-mono-num text-emerald-400">
              Deuda vinculada: {formatCOP(debtBase)}
            </span>
          )}
        </div>

        {needsDebtInput && (
          <div className="bg-[#06120B] border border-emerald-400/35 rounded-2xl p-4 space-y-2">
            <label
              htmlFor="repair-debt-base"
              className="block text-xs font-semibold text-emerald-300"
            >
              Valor de la Deuda Base (para Negociación / Prescripción · sincronizado con Liquidación)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/80 font-mono-num text-sm">
                $
              </span>
              <input
                id="repair-debt-base"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(debtBase)}
                onChange={(e) => onDebtBaseChange(parseFormattedNumber(e.target.value))}
                placeholder="Ej. 50.000.000"
                className="w-full font-mono-num bg-[#050C08] border border-emerald-500/25 focus:border-emerald-400 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {/* 1. Eliminación de castigos y reportes (Unit Counter) */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border transition-all ${
            repair.eliminacionCastigosQty > 0
              ? 'bg-[#081D13] border-emerald-400/70 shadow-[0_0_22px_rgba(16,185,129,0.12)]'
              : 'bg-[#060E09]/95 border-emerald-500/20'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-400 shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                Eliminación de castigos y reportes
              </h3>
              <p className="text-xs text-zinc-300 font-mono-num leading-relaxed">
                Valor por unidad: $ 900.000
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#040A06] border border-emerald-500/20 rounded-xl px-2.5 py-1.5 self-end sm:self-center shrink-0">
            <button
              type="button"
              aria-label="Disminuir cantidad de eliminación de castigos"
              onClick={() =>
                onRepairChange({
                  eliminacionCastigosQty: Math.max(0, repair.eliminacionCastigosQty - 1),
                })
              }
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-emerald-950/60 transition-colors cursor-pointer"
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
          className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 p-5 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
            repair.aumentoPuntaje
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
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
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0 pl-8 sm:pl-0">
            $ 1.500.000
          </span>
        </button>

        {/* 3. Colocación de experiencias crediticias */}
        <button
          type="button"
          aria-pressed={repair.experienciasCrediticias}
          onClick={() => toggleService('experienciasCrediticias')}
          className={`w-full text-left flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4 p-5 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
            repair.experienciasCrediticias
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.experienciasCrediticias
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-emerald-500/40'
              }`}
            >
              {repair.experienciasCrediticias && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <CreditCard className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-bold text-white leading-snug">
                Colocación de experiencias crediticias
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Monto de experiencia crediticia: de 50 a 100 millones de pesos.
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0 pl-8 sm:pl-0">
            $ 1.500.000
          </span>
        </button>

        {/* 4. Consulta de Datacrédito */}
        <button
          type="button"
          aria-pressed={repair.consultaDatacredito}
          onClick={() => toggleService('consultaDatacredito')}
          className={`w-full text-left flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4 p-5 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
            repair.consultaDatacredito
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.consultaDatacredito
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-emerald-500/40'
              }`}
            >
              {repair.consultaDatacredito && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <Search className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-bold text-white leading-snug">
                Consulta de Datacrédito
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Consulta de Datacrédito Experian o CIFIN TransUnion.
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0 pl-8 sm:pl-0">
            $ 90.000
          </span>
        </button>

        {/* 5. Negociación de carteras (with editable %) */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            repair.negociacionCarteras
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              aria-pressed={repair.negociacionCarteras}
              onClick={() => toggleService('negociacionCarteras')}
              className="flex-1 text-left flex items-start gap-3.5 cursor-pointer"
            >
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
                  Honorarios configurables (15% al 20% sugerido del valor de la deuda).
                </p>
              </div>
            </button>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <label htmlFor="repair-neg-pct" className="sr-only">
                Porcentaje negociación de carteras
              </label>
              <div className="relative w-20">
                <Percent
                  className="w-3 h-3 text-emerald-400/70 absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="repair-neg-pct"
                  type="text"
                  inputMode="decimal"
                  value={repair.negociacionPercent}
                  onChange={(e) =>
                    onRepairChange({
                      negociacionPercent: e.target.value.replace(/[^\d.,]/g, ''),
                    })
                  }
                  placeholder="15"
                  className="w-full font-mono-num bg-[#050806] border border-white/[0.1] focus:border-emerald-500/70 rounded-xl pl-7 pr-2 py-1.5 text-xs text-white outline-none"
                />
              </div>
              <span className="text-xs font-semibold text-emerald-400 font-mono-num whitespace-nowrap">
                {debtBase > 0
                  ? formatCOP(
                      debtBase * (Number.parseFloat(repair.negociacionPercent.replace(',', '.') || '15') / 100 || 0)
                    )
                  : 'Según deuda'}
              </span>
            </div>
          </div>
        </div>

        {/* 6. Prescripción de deudas (with editable %) */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            repair.prescripcionDeudas
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <button
              type="button"
              aria-pressed={repair.prescripcionDeudas}
              onClick={() => toggleService('prescripcionDeudas')}
              className="flex-1 text-left flex items-start gap-3.5 cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  repair.prescripcionDeudas
                    ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                    : 'border-emerald-500/40'
                }`}
              >
                {repair.prescripcionDeudas && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
              </span>
              <FileText className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-bold text-white leading-snug">
                  Prescripción de deudas
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Honorarios configurables (20% al 30% sugerido · +8 años de mora).
                </p>
              </div>
            </button>

            <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
              <label htmlFor="repair-presc-pct" className="sr-only">
                Porcentaje prescripción de deudas
              </label>
              <div className="relative w-20">
                <Percent
                  className="w-3 h-3 text-emerald-400/80 absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="repair-presc-pct"
                  type="text"
                  inputMode="decimal"
                  value={repair.prescripcionPercent}
                  onChange={(e) =>
                    onRepairChange({
                      prescripcionPercent: e.target.value.replace(/[^\d.,]/g, ''),
                    })
                  }
                  placeholder="20"
                  className="w-full font-mono-num bg-[#040A06] border border-emerald-500/25 focus:border-emerald-400 rounded-xl pl-7 pr-2 py-2 text-xs text-white outline-none"
                />
              </div>
              <span className="text-xs font-semibold text-emerald-400 font-mono-num whitespace-nowrap">
                {debtBase > 0
                  ? formatCOP(
                      debtBase * (Number.parseFloat(repair.prescripcionPercent.replace(',', '.') || '20') / 100 || 0)
                    )
                  : 'Según deuda'}
              </span>
            </div>
          </div>
        </div>

        {/* 7. Levantamiento de embargo */}
        <button
          type="button"
          aria-pressed={repair.levantamientoEmbargo}
          onClick={() => toggleService('levantamientoEmbargo')}
          className={`w-full text-left flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4 p-5 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
            repair.levantamientoEmbargo
              ? 'bg-[#081D13] border-emerald-400/70'
              : 'bg-[#060E09]/95 border-emerald-500/20 hover:border-emerald-400/45'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                repair.levantamientoEmbargo
                  ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                  : 'border-emerald-500/40'
              }`}
            >
              {repair.levantamientoEmbargo && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <Gavel className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-bold text-white leading-snug">
                Levantamiento de embargo
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Gestión legal para levantar embargos sobre cuentas o bienes.
              </p>
              <p className="text-xs font-semibold text-emerald-400 pt-0.5">
                {quote.embargoIsFree
                  ? '¡Gratis por contratar otros servicios!'
                  : 'Gratis al combinar con cualquier otro servicio'}
              </p>
            </div>
          </div>
          <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0 pl-8 sm:pl-0">
            {quote.embargoIsFree ? 'GRATIS' : '$ 900.000'}
          </span>
        </button>
      </div>

      {/* Right Summary Panel */}
      <aside className="lg:col-span-5 framer-card rounded-3xl overflow-hidden lg:sticky lg:top-6">
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-600/70" />
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-emerald-500/15">
            <FileText className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Resumen de Cotización
            </h3>
          </div>

          {quote.lines.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-300 leading-relaxed">
              Selecciona servicios para ver el resumen
            </div>
          ) : (
            <div className="divide-y divide-emerald-500/10">
              {quote.lines.map((line) => (
                <div
                  key={line.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3"
                >
                  <div className="text-sm text-zinc-200 space-y-1">
                    <div className="flex items-center gap-2 font-medium leading-snug">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{line.label}</span>
                    </div>
                    {line.note && (
                      <p className="text-xs text-zinc-400 pl-5 leading-relaxed">{line.note}</p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-emerald-400 font-mono-num whitespace-nowrap shrink-0 pl-5 sm:pl-0">
                    {line.isFree ? 'GRATIS' : line.isVariable ? 'Según deuda' : formatCOP(line.price)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#071E12] border border-emerald-400/35 rounded-2xl p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Total
            </p>
            <div className="text-3xl font-extrabold text-white font-mono-num">
              {formatCOP(quote.total)} <span className="text-sm font-semibold text-zinc-400">COP</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={quote.lines.length === 0}
              onClick={onOpenQuoteModal}
              className="emerald-cta w-full py-3 px-4 rounded-xl text-sm font-bold disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
            >
              Generar cotización
            </button>
            <button
              type="button"
              onClick={onResetRepair}
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold bg-[#050C08] hover:bg-emerald-950/60 text-zinc-200 border border-emerald-500/20 transition-colors cursor-pointer"
            >
              Limpiar formulario
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
