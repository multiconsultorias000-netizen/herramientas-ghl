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

test('calculateLiquidation computes 15% vs 20% totals and exact savings between modes', () => {
  const res = calculateLiquidation({
    totalDebt: 100_000_000,
    cashPercent: 15,
    agreementPercent: 20,
    initialPayment: 5_000_000,
    installments: 12,
  });
  assert.equal(res.valid, true);
  assert.equal(res.cashPaymentTotal, 15_000_000);
  assert.equal(res.cashSavingsTotal, 85_000_000);
  assert.equal(res.agreementTotal, 20_000_000);
  assert.equal(res.agreementSavingsTotal, 80_000_000);
  assert.equal(res.savingsBetweenModes, 5_000_000);
  assert.equal(res.savingsBetweenModesPercent, 5);
  assert.equal(res.financedBalance, 15_000_000);
  assert.equal(res.monthlyInstallment, 1_250_000);
  assert.equal(res.savingsPercent, 80);
});

test('calculateSummary respects custom credit and liquidation percentages', () => {
  const resDefault = calculateSummary({
    creditAmount: 100_000_000,
    debtAmount: 100_000_000,
  });
  assert.equal(resDefault.creditCommission, 15_000_000);
  assert.equal(resDefault.liquidationFee, 15_000_000);
  assert.equal(resDefault.totalCommissions, 30_000_000);
  assert.equal(resDefault.netAvailableForClient, 70_000_000);

  const resCustom = calculateSummary({
    creditAmount: 100_000_000,
    debtAmount: 100_000_000,
    creditCommissionPct: 12,
    liquidationPct: 20,
    liquidationMode: 'acuerdo',
  });
  assert.equal(resCustom.creditCommission, 12_000_000);
  assert.equal(resCustom.liquidationFee, 20_000_000);
  assert.equal(resCustom.totalCommissions, 32_000_000);
  assert.equal(resCustom.netAvailableForClient, 68_000_000);
  assert.equal(resCustom.debtSavings, 80_000_000);
});

test('calculateRepairQuote supports editable percentages and free embargo rule', () => {
  const standalone = calculateRepairQuote({
    eliminacionCastigosQty: 0,
    aumentoPuntaje: false,
    experienciasCrediticias: false,
    consultaDatacredito: false,
    negociacionCarteras: false,
    prescripcionDeudas: false,
    levantamientoEmbargo: true,
    negociacionPercent: '15',
    prescripcionPercent: '20',
  });
  assert.equal(standalone.total, 900_000);
  assert.equal(standalone.embargoIsFree, false);

  const bundledWithCustomNeg = calculateRepairQuote(
    {
      eliminacionCastigosQty: 1,
      aumentoPuntaje: false,
      experienciasCrediticias: false,
      consultaDatacredito: false,
      negociacionCarteras: true,
      prescripcionDeudas: false,
      levantamientoEmbargo: true,
      negociacionPercent: '18',
      prescripcionPercent: '25',
    },
    100_000_000
  );
  assert.equal(bundledWithCustomNeg.total, 900_000 + 18_000_000);
  assert.equal(bundledWithCustomNeg.embargoIsFree, true);
});

test('calculateCommissions and calculateGoals compute custom and default metrics', () => {
  const defaultComm = calculateCommissions(100_000_000);
  assert.equal(defaultComm.honorariosPct, 15);
  assert.equal(defaultComm.honorarios, 15_000_000);
  assert.equal(defaultComm.netoCliente, 85_000_000);

  const comm = calculateCommissions(100_000_000, {
    honorariosPct: 20,
  });
  assert.equal(comm.honorarios, 20_000_000);
  assert.equal(comm.netoCliente, 80_000_000);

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

test('calculateLiquidation projects deuda original + intereses and total savings correctly', () => {
  const res = calculateLiquidation({
    totalDebt: 100_000_000,
    interestPercent: 30,
    cashPercent: 15,
    agreementPercent: 20,
    initialPayment: 0,
    installments: 12,
  });
  assert.equal(res.projectedInterestAmount, 30_000_000);
  assert.equal(res.totalDebtWithInterest, 130_000_000);
  assert.equal(res.cashPaymentTotal, 15_000_000);
  assert.equal(res.cashSavingsWithInterest, 115_000_000);
  assert.equal(res.agreementSavingsWithInterest, 110_000_000);
  assert.equal(res.savingsBetweenModes, 5_000_000);

  const customGoals = calculateGoals(10, 20, { creditAvg: 80_000_000, liquidationAvg: 120_000_000 });
  assert.equal(customGoals.creditMonthlyVolume, 800_000_000);
  assert.equal(customGoals.liquidationMonthlyVolume, 1_200_000_000);
});
