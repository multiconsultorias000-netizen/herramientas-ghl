import type { RateType, RepairSelection, TermUnit } from '../types/advisory';

export function formatCOP(amount: number): string {
  if (!Number.isFinite(amount)) return '$\u00A00';
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-$\u00A0${absFormatted}` : `$\u00A0${absFormatted}`;
}

export function formatNumberInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseFormattedNumber(raw: string): number {
  if (!raw) return 0;
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseDecimalInput(raw: string): number {
  if (!raw) return 0;
  const normalized = raw.replace(',', '.').replace(/[^\d.]/g, '');
  const parts = normalized.split('.');
  const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : normalized;
  const parsed = Number.parseFloat(clean);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function eaToMvPercent(eaPercent: number): number {
  if (!Number.isFinite(eaPercent) || eaPercent <= 0) return 0;
  const eaDecimal = eaPercent / 100;
  return (Math.pow(1 + eaDecimal, 1 / 12) - 1) * 100;
}

export interface AmortizationRow {
  month: number;
  quota: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export interface AmortizationResult {
  valid: boolean;
  monthlyQuota: number;
  totalCapital: number;
  totalInterest: number;
  totalPayment: number;
  months: number;
  monthlyRatePercent: number;
  schedule: AmortizationRow[];
}

export function calculateAmortization(params: {
  principal: number;
  ratePercent: number;
  rateType: RateType;
  termValue: number;
  termUnit: TermUnit;
}): AmortizationResult {
  const { principal, ratePercent, rateType, termValue, termUnit } = params;
  const months = termUnit === 'Años' ? Math.round(termValue * 12) : Math.round(termValue);

  if (principal <= 0 || months <= 0 || !Number.isFinite(principal) || !Number.isFinite(months)) {
    return {
      valid: false,
      monthlyQuota: 0,
      totalCapital: 0,
      totalInterest: 0,
      totalPayment: 0,
      months: 0,
      monthlyRatePercent: 0,
      schedule: [],
    };
  }

  const safeRate = Math.max(0, Number.isFinite(ratePercent) ? ratePercent : 0);
  const monthlyRatePercent = rateType === 'EA' ? eaToMvPercent(safeRate) : safeRate;
  const r = monthlyRatePercent / 100;

  let monthlyQuota = 0;
  if (r === 0) {
    monthlyQuota = principal / months;
  } else {
    const factor = Math.pow(1 + r, months);
    monthlyQuota = (principal * (r * factor)) / (factor - 1);
  }

  const schedule: AmortizationRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPayment = 0;

  for (let m = 1; m <= months; m++) {
    const interestPaid = balance * r;
    let principalPaid = monthlyQuota - interestPaid;
    let quota = monthlyQuota;

    if (m === months || principalPaid > balance) {
      principalPaid = balance;
      quota = principalPaid + interestPaid;
      balance = 0;
    } else {
      balance = Math.max(0, balance - principalPaid);
    }

    totalInterest += interestPaid;
    totalPayment += quota;

    schedule.push({
      month: m,
      quota,
      principalPaid,
      interestPaid,
      balance,
    });
  }

  return {
    valid: true,
    monthlyQuota,
    totalCapital: principal,
    totalInterest,
    totalPayment,
    months,
    monthlyRatePercent,
    schedule,
  };
}

export interface LiquidationResult {
  valid: boolean;
  totalDebt: number;
  cashPercent: number;
  cashPaymentTotal: number;
  agreementPercent: number;
  agreementTotal: number;
  initialPayment: number;
  financedBalance: number;
  installments: number;
  monthlyInstallment: number;
  savingsPercent: number;
  initialSharePercent: number;
  installmentsSharePercent: number;
}

export function calculateLiquidation(params: {
  totalDebt: number;
  cashPercent: number;
  initialPayment: number;
  installments: number;
}): LiquidationResult {
  const { totalDebt, cashPercent, initialPayment, installments } = params;
  const safeCashPct = Math.min(100, Math.max(1, Number.isFinite(cashPercent) && cashPercent > 0 ? cashPercent : 15));
  const agreementPercent = Math.min(100, safeCashPct + 5);

  if (totalDebt <= 0 || !Number.isFinite(totalDebt)) {
    return {
      valid: false,
      totalDebt: 0,
      cashPercent: safeCashPct,
      cashPaymentTotal: 0,
      agreementPercent,
      agreementTotal: 0,
      initialPayment: 0,
      financedBalance: 0,
      installments: Math.max(0, Math.round(installments)),
      monthlyInstallment: 0,
      savingsPercent: 0,
      initialSharePercent: 0,
      installmentsSharePercent: 0,
    };
  }

  const cashPaymentTotal = totalDebt * (safeCashPct / 100);
  const agreementTotal = totalDebt * (agreementPercent / 100);
  const safeInitial = Math.min(agreementTotal, Math.max(0, Number.isFinite(initialPayment) ? initialPayment : 0));
  const financedBalance = Math.max(0, agreementTotal - safeInitial);
  const safeInstallments = Math.max(1, Math.round(Number.isFinite(installments) && installments > 0 ? installments : 1));
  const monthlyInstallment = installments > 0 ? financedBalance / safeInstallments : 0;

  const savingsPercent = Math.max(0, Math.round(100 - agreementPercent));
  const initialSharePercent = Math.round((safeInitial / totalDebt) * 100);
  const installmentsSharePercent = Math.max(0, 100 - savingsPercent - initialSharePercent);

  return {
    valid: true,
    totalDebt,
    cashPercent: safeCashPct,
    cashPaymentTotal,
    agreementPercent,
    agreementTotal,
    initialPayment: safeInitial,
    financedBalance,
    installments: installments > 0 ? safeInstallments : 0,
    monthlyInstallment,
    savingsPercent,
    initialSharePercent,
    installmentsSharePercent,
  };
}

export interface SummaryResult {
  creditAmount: number;
  debtAmount: number;
  creditCommission: number;
  liquidationFee: number;
  totalCommissions: number;
  netAvailableForClient: number;
}

export function calculateSummary(params: {
  creditAmount: number;
  debtAmount: number;
  creditCommissionPct?: number;
  liquidationPct?: number;
}): SummaryResult {
  const creditAmount = Math.max(0, params.creditAmount || 0);
  const debtAmount = Math.max(0, params.debtAmount || 0);
  const creditPct = params.creditCommissionPct ?? 15;
  const liqPct = params.liquidationPct ?? 15;

  const creditCommission = creditAmount * (creditPct / 100);
  const liquidationFee = debtAmount * (liqPct / 100);
  const totalCommissions = creditCommission + liquidationFee;
  const netAvailableForClient = creditAmount - liquidationFee - creditCommission;

  return {
    creditAmount,
    debtAmount,
    creditCommission,
    liquidationFee,
    totalCommissions,
    netAvailableForClient,
  };
}

export interface RepairQuoteLine {
  id: string;
  label: string;
  quantity?: number;
  price: number;
  note?: string;
  isFree?: boolean;
  isVariable?: boolean;
}

export interface RepairQuoteResult {
  lines: RepairQuoteLine[];
  total: number;
  hasOtherServices: boolean;
  embargoIsFree: boolean;
}

export const REPAIR_PRICES = {
  eliminacionCastigosUnit: 900_000,
  aumentoPuntaje: 1_500_000,
  experienciasCrediticias: 1_500_000,
  consultaDatacredito: 90_000,
  levantamientoEmbargo: 900_000,
} as const;

export function calculateRepairQuote(sel: RepairSelection): RepairQuoteResult {
  const hasOtherServices =
    sel.eliminacionCastigosQty > 0 ||
    sel.aumentoPuntaje ||
    sel.experienciasCrediticias ||
    sel.consultaDatacredito ||
    sel.negociacionCarteras ||
    sel.prescripcionDeudas;

  const lines: RepairQuoteLine[] = [];

  if (sel.eliminacionCastigosQty > 0) {
    lines.push({
      id: 'eliminacion',
      label: `Eliminación de castigos y reportes (x${sel.eliminacionCastigosQty})`,
      quantity: sel.eliminacionCastigosQty,
      price: sel.eliminacionCastigosQty * REPAIR_PRICES.eliminacionCastigosUnit,
    });
  }
  if (sel.aumentoPuntaje) {
    lines.push({
      id: 'puntaje',
      label: 'Aumento de puntaje',
      price: REPAIR_PRICES.aumentoPuntaje,
    });
  }
  if (sel.experienciasCrediticias) {
    lines.push({
      id: 'experiencias',
      label: 'Colocación de experiencias crediticias',
      price: REPAIR_PRICES.experienciasCrediticias,
      note: 'Monto de experiencia crediticia: de 50 a 100 millones de pesos.',
    });
  }
  if (sel.consultaDatacredito) {
    lines.push({
      id: 'datacredito',
      label: 'Consulta de Datacrédito',
      price: REPAIR_PRICES.consultaDatacredito,
      note: 'Consulta de Datacrédito Experian o CIFIN TransUnion.',
    });
  }
  if (sel.negociacionCarteras) {
    lines.push({
      id: 'negociacion',
      label: 'Negociación de carteras',
      price: 0,
      isVariable: true,
      note: 'Honorarios: 15% al 20% del valor total de la deuda.',
    });
  }
  if (sel.prescripcionDeudas) {
    lines.push({
      id: 'prescripcion',
      label: 'Prescripción de deudas',
      price: 0,
      isVariable: true,
      note: 'Honorarios: 20% al 30% del valor total de la deuda (+8 años mora).',
    });
  }
  if (sel.levantamientoEmbargo) {
    lines.push({
      id: 'embargo',
      label: 'Levantamiento de embargo',
      price: hasOtherServices ? 0 : REPAIR_PRICES.levantamientoEmbargo,
      isFree: hasOtherServices,
      note: hasOtherServices
        ? '¡Gratis por contratar otros servicios!'
        : 'Gestión legal para levantar embargos sobre cuentas o bienes.',
    });
  }

  const total = lines.reduce((sum, item) => sum + item.price, 0);

  return {
    lines,
    total,
    hasOtherServices,
    embargoIsFree: hasOtherServices,
  };
}

export function calculateCommissions(baseAmount: number): {
  honorarios30: number;
  comision10: number;
  comision15: number;
} {
  const safeBase = Math.max(0, Number.isFinite(baseAmount) ? baseAmount : 0);
  const honorarios30 = safeBase * 0.3;
  return {
    honorarios30,
    comision10: honorarios30 * 0.1,
    comision15: honorarios30 * 0.15,
  };
}

export interface GoalsResult {
  monthlySalesTarget: number;
  businessDays: number;
  dailySalesRequired: number;
  creditAvgPerClient: number;
  creditMonthlyVolume: number;
  creditDailyTarget: number;
  liquidationAvgPerClient: number;
  liquidationMonthlyVolume: number;
  liquidationDailyTarget: number;
}

export function calculateGoals(monthlySalesTarget: number, businessDays: number): GoalsResult {
  const safeSales = Math.max(0, Number.isFinite(monthlySalesTarget) ? monthlySalesTarget : 0);
  const safeDays = Math.max(1, Number.isFinite(businessDays) && businessDays > 0 ? businessDays : 1);

  const creditAvg = 100_000_000;
  const liqAvg = 150_000_000;

  const creditMonthlyVolume = safeSales * creditAvg;
  const liquidationMonthlyVolume = safeSales * liqAvg;

  return {
    monthlySalesTarget: safeSales,
    businessDays: safeDays,
    dailySalesRequired: Number((safeSales / safeDays).toFixed(2)),
    creditAvgPerClient: creditAvg,
    creditMonthlyVolume,
    creditDailyTarget: creditMonthlyVolume / safeDays,
    liquidationAvgPerClient: liqAvg,
    liquidationMonthlyVolume,
    liquidationDailyTarget: liquidationMonthlyVolume / safeDays,
  };
}
