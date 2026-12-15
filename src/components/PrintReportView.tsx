import React from 'react';
import type {
  ClientProfile,
  DiagnosticData,
  LiquidationState,
  RepairSelection,
  SimulatorState,
} from '../types/advisory';
import { LOGO_PATH } from '../utils/exporters';
import {
  calculateAmortization,
  calculateLiquidation,
  calculateRepairQuote,
  calculateSummary,
  formatCOP,
  parseDecimalInput,
  parseFormattedNumber,
} from '../utils/finance';

interface PrintReportViewProps {
  client: ClientProfile;
  diag: DiagnosticData;
  sim: SimulatorState;
  liq: LiquidationState;
  repair: RepairSelection;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  client,
  diag,
  sim,
  liq,
  repair,
}) => {
  const company = client.companyName.trim() || 'Multiconsultorias';
  const simResult = calculateAmortization({
    principal: sim.amount,
    ratePercent: parseDecimalInput(sim.interestRate),
    rateType: sim.rateType,
    termValue: parseDecimalInput(sim.term),
    termUnit: sim.termUnit,
  });
  const cashPct = Math.min(100, Math.max(1, parseDecimalInput(liq.cashPercent) || 15));
  const agreementPct = Math.min(
    100,
    Math.max(
      1,
      liq.agreementPercentManual && parseDecimalInput(liq.agreementPercent) > 0
        ? parseDecimalInput(liq.agreementPercent)
        : cashPct + 5
    )
  );
  const interestPct =
    liq.interestPercent?.trim() === '' ? 0 : parseDecimalInput(liq.interestPercent ?? '30');
  const liqResult = calculateLiquidation({
    totalDebt: liq.totalDebt,
    interestPercent: interestPct,
    cashPercent: cashPct,
    agreementPercent: agreementPct,
    initialPayment: liq.initialPayment,
    installments: parseFormattedNumber(liq.installments),
  });
  const repairQuote = calculateRepairQuote(repair, liq.totalDebt);
  const creditCommissionPct = Math.min(
    100,
    Math.max(0, sim.commissionPercent.trim() === '' ? 15 : parseDecimalInput(sim.commissionPercent))
  );
  const activeMode = liq.selectedMode || 'contado';
  const activeLiqPct = activeMode === 'acuerdo' ? agreementPct : cashPct;
  const summary = calculateSummary({
    creditAmount: sim.amount,
    debtAmount: liq.totalDebt,
    creditCommissionPct,
    liquidationPct: activeLiqPct,
    liquidationMode: activeMode,
  });

  return (
    <div className="print-only bg-white text-slate-900 p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-4">
        <div className="flex items-center gap-3">
          <img
            src={LOGO_PATH}
            alt={company}
            className="w-20 h-14 rounded-lg object-contain bg-black p-1"
          />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{company}</h1>
            <p className="text-xs text-emerald-700 font-semibold">
              Seguro, Fácil y Rápido · Soluciones Financieras &amp; Jurídicas
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p className="font-semibold text-slate-900">Informe Ejecutivo del Cliente</p>
          <p>Fecha: {diag.entryDate || new Date().toLocaleDateString('es-CO')}</p>
          <p>Asesor: {diag.advisor || 'Diego'}</p>
        </div>
      </div>

      {/* Client Overview */}
      <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
        <div>
          <p className="text-xs text-slate-500">Cliente</p>
          <p className="font-bold">{client.fullName || 'Por definir'}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Cédula / WhatsApp</p>
          <p className="font-mono-num font-semibold">
            {client.cedula || 'N/A'} · {diag.whatsapp || 'N/A'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Monto Proyectado</p>
          <p className="font-bold text-emerald-700 font-mono-num">
            {formatCOP(diag.requestedAmount || sim.amount)} COP
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Destino / Perfil</p>
          <p className="font-semibold">
            {diag.purpose || 'Por definir'} · {diag.employmentType || 'Sin especificar'}
          </p>
        </div>
      </div>

      {/* Diagnostic Details */}
      <div className="space-y-2 text-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 border-b border-slate-200 pb-1">
          Diagnóstico Crediticio
        </h2>
        <p>
          <strong>Reporte / Mora:</strong> {diag.creditReportStatus || 'Sin especificar'}
        </p>
        <p>
          <strong>Créditos Anteriores:</strong> {diag.previousCredits || 'Ninguno registrado'}
        </p>
        <p>
          <strong>Créditos Activos:</strong> {diag.activeCredits || 'Ninguno registrado'}
        </p>
        <p>
          <strong>Propiedades:</strong> Casa ({diag.hasHouse || 'No definido'}) · Carro (
          {diag.hasCar || 'No definido'})
        </p>
      </div>

      {/* Simulator Section if valid */}
      {simResult.valid && (
        <div className="space-y-2 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 border-b border-slate-200 pb-1">
            Simulación de Crédito
          </h2>
          <div className="grid grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono-num">
            <div>
              <p className="text-slate-500">Cuota Mensual</p>
              <p className="font-bold text-emerald-700">{formatCOP(simResult.monthlyQuota)}</p>
            </div>
            <div>
              <p className="text-slate-500">Total Capital</p>
              <p className="font-bold">{formatCOP(simResult.totalCapital)}</p>
            </div>
            <div>
              <p className="text-slate-500">Total Intereses</p>
              <p className="font-bold">{formatCOP(simResult.totalInterest)}</p>
            </div>
            <div>
              <p className="text-slate-500">Total a Pagar</p>
              <p className="font-bold">{formatCOP(simResult.totalPayment)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Liquidation Section if valid */}
      {liqResult.valid && (
        <div className="space-y-2 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 border-b border-slate-200 pb-1">
            Propuestas de Liquidación Legal (Deuda {formatCOP(liqResult.totalDebt)}
            {liqResult.projectedInterestAmount > 0
              ? ` + ${liqResult.interestPercent}% Int. = ${formatCOP(liqResult.totalDebtWithInterest)}`
              : ''}
            )
          </h2>
          <div className="grid grid-cols-2 gap-3 font-mono-num">
            <div className="border border-slate-200 rounded-lg p-3">
              <p className="font-bold text-emerald-800">
                Propuesta 1: Contado ({liqResult.cashPercent}%)
              </p>
              <p className="text-base font-bold mt-1">{formatCOP(liqResult.cashPaymentTotal)}</p>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <p className="font-bold text-slate-800">
                Propuesta 2: Financiado ({liqResult.agreementPercent}%)
              </p>
              <p>Total: {formatCOP(liqResult.agreementTotal)}</p>
              <p>
                Cuota ({liqResult.installments || 1} meses):{' '}
                {formatCOP(
                  liqResult.installments > 0
                    ? liqResult.monthlyInstallment
                    : liqResult.financedBalance
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary if either credit or debt exists */}
      {(sim.amount > 0 || liq.totalDebt > 0) && (
        <div className="space-y-2 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 border-b border-slate-200 pb-1">
            Proyección Final y Desembolso
          </h2>
          <div className="grid grid-cols-2 gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-3 font-mono-num">
            <div>
              <p>Crédito Desembolsado: +{formatCOP(summary.creditAmount)}</p>
              <p>
                Liquidación {activeMode === 'acuerdo' ? 'Financiado' : 'Contado'} ({summary.liquidationPct}%): -{formatCOP(summary.liquidationFee)}
              </p>
              <p>
                Honorarios Crédito ({summary.creditCommissionPct}%): -{formatCOP(summary.creditCommission)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-slate-600">TOTAL DISPONIBLE PARA EL CLIENTE</p>
              <p className="text-lg font-bold text-emerald-800">
                {formatCOP(summary.netAvailableForClient)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Repair Quote if items selected */}
      {repairQuote.lines.length > 0 && (
        <div className="space-y-2 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-800 border-b border-slate-200 pb-1">
            Cotización Reparación Crediticia
          </h2>
          <div className="border border-slate-200 rounded-lg p-3 space-y-1">
            {repairQuote.lines.map((l) => (
              <div key={l.id} className="flex justify-between">
                <span>{l.label}</span>
                <span className="font-mono-num font-bold">
                  {l.isFree ? 'GRATIS' : l.isVariable ? 'Según deuda' : formatCOP(l.price)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-slate-200 font-bold">
              <span>TOTAL REPARACIÓN</span>
              <span className="font-mono-num">{formatCOP(repairQuote.total)} COP</span>
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 pt-4 border-t border-slate-200">
        Documento generado por {company}. Los valores proyectados están sujetos a estudio jurídico y
        políticas de aprobación de las entidades financieras.
      </p>
    </div>
  );
};
