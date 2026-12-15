import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCOP,
  parseFormattedNumber,
  calculateAmortization,
  calculateLiquidation,
  calculateSummary,
  calculateRepairQuote,
  calculateCommissions,
  calculateGoals,
  eaToMvPercent,
} from './finance';
import { parseLeadText } from './leadParser';
import { evaluateExpression } from './calculatorEngine';

test('formatCOP formats positive and negative Colombian pesos accurately', () => {
  assert.equal(formatCOP(100_000_000), '$\u00A0100.000.000');
  assert.equal(formatCOP(-15_000_000), '-$\u00A015.000.000');
  assert.equal(formatCOP(0), '$\u00A00');
});

test('parseFormattedNumber parses formatted COP strings without leading-zero concatenation', () => {
  assert.equal(parseFormattedNumber('100.000.000'), 100_000_000);
  assert.equal(parseFormattedNumber('0100000000'), 100_000_000);
  assert.equal(parseFormattedNumber(''), 0);
});

test('calculateAmortization matches reference simulator math (100M, 1.5% M.V., 60 months)', () => {
  const res = calculateAmortization({
    principal: 100_000_000,
    ratePercent: 1.5,
    rateType: 'MV',
    termValue: 60,
    termUnit: 'Meses',
  });
  assert.equal(res.valid, true);
  assert.equal(Math.round(res.monthlyQuota), 2_539_343);
  assert.equal(Math.round(res.totalCapital), 100_000_000);
  assert.equal(Math.round(res.totalInterest), 52_360_565);
  assert.equal(Math.round(res.totalPayment), 152_360_565);
  assert.equal(res.schedule.length, 60);
  assert.equal(Math.round(res.schedule[59].balance), 0);
});

test('eaToMvPercent converts Efectiva Anual to Mes Vencido accurately', () => {
  const mv = eaToMvPercent(19.5618);
  assert.ok(Math.abs(mv - 1.5) < 0.01);
});

test('calculateLiquidation computes Propuesta 1 & Propuesta 2 and savings breakdown', () => {
  const res = calculateLiquidation({
    totalDebt: 100_000_000,
    cashPercent: 15,
    initialPayment: 5_000_000,
    installments: 12,
  });
  assert.equal(res.valid, true);
  assert.equal(res.cashPaymentTotal, 15_000_000);
  assert.equal(res.agreementTotal, 20_000_000);
  assert.equal(res.financedBalance, 15_000_000);
  assert.equal(res.monthlyInstallment, 1_250_000);
  assert.equal(res.savingsPercent, 80);
});

test('calculateSummary computes commissions and net available cash', () => {
  const res = calculateSummary({
    creditAmount: 100_000_000,
    debtAmount: 100_000_000,
  });
  assert.equal(res.creditCommission, 15_000_000);
  assert.equal(res.liquidationFee, 15_000_000);
  assert.equal(res.totalCommissions, 30_000_000);
  assert.equal(res.netAvailableForClient, 70_000_000);
});

test('calculateRepairQuote makes Levantamiento de embargo gratis when other services selected', () => {
  const standalone = calculateRepairQuote({
    eliminacionCastigosQty: 0,
    aumentoPuntaje: false,
    experienciasCrediticias: false,
    consultaDatacredito: false,
    negociacionCarteras: false,
    prescripcionDeudas: false,
    levantamientoEmbargo: true,
  });
  assert.equal(standalone.total, 900_000);
  assert.equal(standalone.embargoIsFree, false);

  const bundled = calculateRepairQuote({
    eliminacionCastigosQty: 2,
    aumentoPuntaje: true,
    experienciasCrediticias: false,
    consultaDatacredito: false,
    negociacionCarteras: false,
    prescripcionDeudas: false,
    levantamientoEmbargo: true,
  });
  assert.equal(bundled.total, 2 * 900_000 + 1_500_000);
  assert.equal(bundled.embargoIsFree, true);
});

test('calculateCommissions and calculateGoals compute expected advisory metrics', () => {
  const comm = calculateCommissions(100_000_000);
  assert.equal(comm.honorarios30, 30_000_000);
  assert.equal(comm.comision10, 3_000_000);
  assert.equal(comm.comision15, 4_500_000);

  const goals = calculateGoals(10, 20);
  assert.equal(goals.dailySalesRequired, 0.5);
  assert.equal(goals.creditMonthlyVolume, 1_000_000_000);
  assert.equal(goals.creditDailyTarget, 50_000_000);
  assert.equal(goals.liquidationMonthlyVolume, 1_500_000_000);
  assert.equal(goals.liquidationDailyTarget, 75_000_000);
});

test('parseLeadText extracts Colombian lead info reliably', () => {
  const parsed = parseLeadText(
    'Nombre: Carlos Mendoza, WhatsApp: 3104567890, Fecha: 15/12/2026, Monto: 120 millones para comprar casa, Origen: Facebook Ads'
  );
  assert.equal(parsed.fullName, 'Carlos Mendoza');
  assert.equal(parsed.whatsapp, '3104567890');
  assert.equal(parsed.entryDate, '2026-12-15');
  assert.equal(parsed.requestedAmount, 120_000_000);
  assert.equal(parsed.purpose, 'Casa');
  assert.equal(parsed.source, 'Facebook Ads');
});

test('evaluateExpression handles arithmetic, percentages, and scientific functions', () => {
  assert.equal(evaluateExpression('150000000 × 15%').value, 22_500_000);
  assert.equal(evaluateExpression('(10 + 5) × 2').value, 30);
  assert.equal(evaluateExpression('√(144)').value, 12);
  assert.equal(evaluateExpression('5!').value, 120);
  assert.equal(evaluateExpression('10 ÷ 0').ok, false);
});
