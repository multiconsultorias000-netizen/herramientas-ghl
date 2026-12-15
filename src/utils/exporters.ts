import type { ClientProfile, DiagnosticData } from '../types/advisory';
import {
  formatCOP,
  type AmortizationResult,
  type LiquidationResult,
  type RepairQuoteResult,
} from './finance';

export const LOGO_PATH = '/assets/aistudio/5118449523675040692_aa9e8f1a.jpg';
export const FINANZAS_3D_PATH = '/src/assets/images/finanzas_3d_banner_1797356106045.jpg';

export function buildWhatsAppDiagnosticText(
  client: ClientProfile,
  diag: DiagnosticData,
  rates?: { creditCommissionPct?: number; liquidationPct?: number }
): string {
  const company = client.companyName.trim() || 'Multiconsultorias';
  const name = client.fullName.trim() || 'Por definir';
  const cedula = client.cedula.trim() || 'Por definir';
  const amount = diag.requestedAmount > 0 ? `${formatCOP(diag.requestedAmount)} COP` : '$0 COP';
  const purpose = diag.purpose.trim() || 'Por definir';
  const creditPct = rates?.creditCommissionPct ?? 15;
  const liqPct = rates?.liquidationPct ?? 15;

  return [
    `*DIAGNÓSTICO FINANCIERO Y JURÍDICO — ${company.toUpperCase()}*`,
    '',
    `*Cliente:* ${name}`,
    `*Cédula:* ${cedula}`,
    `*WhatsApp:* ${diag.whatsapp || 'Por definir'}`,
    `*Fecha de Ingreso:* ${diag.entryDate || 'Por definir'}`,
    `*Asesor:* ${diag.advisor || 'Diego'}`,
    `*Origen:* ${diag.source || 'Directo'}`,
    '',
    `*Monto Proyectado:* ${amount}`,
    `*Destino:* ${purpose}`,
    `*Situación Crediticia / Mora:* ${diag.creditReportStatus || 'Sin especificar'}`,
    `*Actividad Laboral:* ${diag.employmentType || 'Sin especificar'}${diag.employmentDetails ? ` (${diag.employmentDetails})` : ''}`,
    `*Créditos Anteriores:* ${diag.previousCredits || 'Ninguno registrado'}`,
    `*Créditos Activos:* ${diag.activeCredits || 'Ninguno registrado'}`,
    `*Propiedades:* Casa (${diag.hasHouse || 'Por definir'}) · Carro (${diag.hasCar || 'Por definir'})`,
    '',
    '*SOLUCIÓN INTEGRAL PERSONALIZADA:*',
    `1. *Consecución de Crédito:* Ampliamos capacidad de endeudamiento e ingresos para gestionar el mayor capital posible (honorarios únicos sobre éxito del ${creditPct}%, entre 15% y 20% sobre lo desembolsado; sin cobros por adelantado ni segundos honorarios).`,
    `2. *Liquidación Financiera:* Liquidación legal de deudas con nuestro grupo jurídico y centros de conciliación privados (${liqPct}% del valor total de las deudas a liquidar).`,
    '',
    'Obtén en *15 días* lo que tardaría de 10 a 15 años ahorrando. ¿Tienes alguna duda o inquietud?',
  ].join('\n');
}

export function buildShortDiagnosticSummary(client: ClientProfile, diag: DiagnosticData): string {
  const name = client.fullName.trim() || 'Cliente';
  const amount = diag.requestedAmount > 0 ? `${formatCOP(diag.requestedAmount)} COP` : '$0 COP';
  const purpose = diag.purpose.trim() || 'Por definir';

  return [
    `RESUMEN EJECUTIVO — ${name.toUpperCase()}`,
    `Cédula: ${client.cedula || 'N/A'} | Tel: ${diag.whatsapp || 'N/A'}`,
    `Asesor: ${diag.advisor || 'Diego'} | Origen: ${diag.source || 'Directo'}`,
    `----------------------------------------`,
    `Monto Solicitado: ${amount}`,
    `Destino: ${purpose}`,
    `Perfil Laboral: ${diag.employmentType || 'No indicado'}`,
    `Reporte / Mora: ${diag.creditReportStatus || 'No indicado'}`,
    `Créditos Activos: ${diag.activeCredits || 'Sin registrar'}`,
    `Patrimonio: Casa (${diag.hasHouse || '-'}) / Carro (${diag.hasCar || '-'})`,
  ].join('\n');
}

export function buildSimulatorWhatsAppText(
  companyName: string,
  clientName: string,
  sim: AmortizationResult,
  rateLabel: string,
  termLabel: string
): string {
  return [
    `*SIMULACIÓN DE CRÉDITO — ${(companyName || 'Multiconsultorias').toUpperCase()}*`,
    clientName ? `*Cliente:* ${clientName}` : '',
    `*Valor a financiar:* ${formatCOP(sim.totalCapital)}`,
    `*Tasa:* ${rateLabel}`,
    `*Plazo:* ${termLabel}`,
    `--------------------------------`,
    `*Cuota Mensual Estimada:* ${formatCOP(sim.monthlyQuota)}`,
    `*Total Capital:* ${formatCOP(sim.totalCapital)}`,
    `*Total Intereses:* ${formatCOP(sim.totalInterest)}`,
    `*Total a Pagar:* ${formatCOP(sim.totalPayment)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildLiquidationWhatsAppText(
  companyName: string,
  clientName: string,
  liq: LiquidationResult
): string {
  const hasInterest = liq.projectedInterestAmount > 0;
  return [
    `*PROPUESTA DE LIQUIDACIÓN LEGAL — ${(companyName || 'Multiconsultorias').toUpperCase()}*`,
    clientName ? `*Cliente:* ${clientName}` : '',
    `*Deuda Original:* ${formatCOP(liq.totalDebt)}`,
    hasInterest
      ? `*+ Intereses Proyectados (${liq.interestPercent}%):* ${formatCOP(liq.projectedInterestAmount)}`
      : '',
    hasInterest
      ? `*Total sin Liquidar (Deuda + Intereses):* ${formatCOP(liq.totalDebtWithInterest)}`
      : '',
    '',
    `*Propuesta 1: Pago de Contado (${liq.cashPercent}%)*`,
    `• Pago único: ${formatCOP(liq.cashPaymentTotal)}`,
    `• Ahorro total${hasInterest ? ' (evitando intereses)' : ''}: ${formatCOP(liq.cashSavingsWithInterest)}`,
    '',
    `*Propuesta 2: Financiado (${liq.agreementPercent}%)*`,
    `• Total a pagar: ${formatCOP(liq.agreementTotal)}`,
    `• Cuota inicial: ${formatCOP(liq.initialPayment)}`,
    `• Saldo a financiar: ${formatCOP(liq.financedBalance)}`,
    `• Valor cuota (${liq.installments || 1} ${(liq.installments || 1) === 1 ? 'mes' : 'meses'}): ${formatCOP(liq.installments > 0 ? liq.monthlyInstallment : liq.financedBalance)}`,
    `• Ahorro proyectado sobre capital: ${liq.savingsPercent}%`,
    '',
    `*Ahorro adicional Contado (${liq.cashPercent}%) vs. Financiado (${liq.agreementPercent}%):* ${formatCOP(Math.abs(liq.savingsBetweenModes))}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildRepairQuoteText(
  companyName: string,
  clientName: string,
  quote: RepairQuoteResult
): string {
  const linesText = quote.lines.map((l) => {
    if (l.isFree) return `• ${l.label}: GRATIS`;
    if (l.isVariable) return `• ${l.label}: ${l.note}`;
    return `• ${l.label}: ${formatCOP(l.price)}`;
  });

  return [
    `*COTIZACIÓN REPARACIÓN DE CRÉDITO — ${(companyName || 'Multiconsultorias').toUpperCase()}*`,
    `*Cliente:* ${clientName || 'Cliente'}`,
    '',
    '*Servicios Seleccionados:*',
    ...linesText,
    '',
    `*TOTAL COTIZACIÓN:* ${formatCOP(quote.total)} COP`,
  ].join('\n');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
    currY += lineHeight;
  }
  return currY;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadPresentationPng(
  client: ClientProfile,
  diag: DiagnosticData,
  rates?: { creditCommissionPct?: number; liquidationPct?: number }
) {
  const creditPct = rates?.creditCommissionPct ?? 15;
  const liqPct = rates?.liquidationPct ?? 15;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const company = client.companyName.trim() || 'Multiconsultorias';
  const amountText = `${formatCOP(diag.requestedAmount || 0)} COP`;
  const purposeText = `Destino: ${diag.purpose.trim() || 'Por definir'}`;

  // Background
  ctx.fillStyle = '#050806';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer frame
  roundRectPath(ctx, 48, 48, 984, 1224, 24);
  ctx.fillStyle = '#09110D';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#143827';
  ctx.stroke();

  // Header logo + title
  const logo = await loadImg(LOGO_PATH);
  if (logo) {
    ctx.save();
    roundRectPath(ctx, 96, 88, 138, 92, 16);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logo, 98, 90, 134, 88);
    ctx.restore();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(company, 256, 132);

  ctx.fillStyle = '#10B981';
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillText('Seguro, Fácil y Rápido • Soluciones Financieras & Jurídicas', 256, 166);

  if (client.fullName.trim()) {
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText(
      `Cliente: ${client.fullName.trim()}${client.cedula ? ` · CC ${client.cedula}` : ''}`,
      96,
      224
    );
  }

  // Hero Amount Box
  const heroGrad = ctx.createLinearGradient(96, 250, 984, 430);
  heroGrad.addColorStop(0, '#072216');
  heroGrad.addColorStop(1, '#04120C');
  roundRectPath(ctx, 96, 250, 888, 190, 20);
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.strokeStyle = '#195238';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 18px "DM Sans", sans-serif';
  ctx.fillText('MONTO PROYECTADO DEL CLIENTE', 540, 298);

  ctx.fillStyle = '#10B981';
  ctx.font = 'bold 64px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(amountText, 540, 372);

  ctx.fillStyle = '#D4D4D8';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText(purposeText, 540, 414);
  ctx.textAlign = 'left';

  // Finanzas 3D banner
  const banner = await loadImg(FINANZAS_3D_PATH);
  if (banner) {
    ctx.save();
    roundRectPath(ctx, 96, 472, 888, 220, 20);
    ctx.clip();
    ctx.drawImage(banner, 96, 440, 888, 300);
    const scrim = ctx.createLinearGradient(96, 472, 96, 692);
    scrim.addColorStop(0, 'rgba(5, 8, 6, 0.25)');
    scrim.addColorStop(1, 'rgba(5, 8, 6, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(96, 472, 888, 220);
    ctx.restore();
  }

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 16px "DM Sans", sans-serif';
  ctx.fillText('SOLUCIÓN INTEGRAL PERSONALIZADA', 128, 620);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Conseguimos tu capital y liquidamos tus deudas', 128, 662);

  // Two columns: Consecución & Liquidación
  roundRectPath(ctx, 96, 724, 428, 300, 18);
  ctx.fillStyle = '#0D1712';
  ctx.fill();
  ctx.strokeStyle = '#1B3428';
  ctx.stroke();

  roundRectPath(ctx, 556, 724, 428, 300, 18);
  ctx.fillStyle = '#0D1712';
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('1. Consecución de Crédito', 124, 768);
  ctx.fillText('2. Liquidación Financiera', 584, 768);

  ctx.fillStyle = '#D4D4D8';
  ctx.font = '400 18px "DM Sans", sans-serif';
  wrapCanvasText(
    ctx,
    `Ampliamos tu capacidad de endeudamiento junto con gerentes y analistas bancarios. Sin cobros por adelantado; honorarios únicos sobre éxito del ${creditPct}% (15% al 20%), sin segundos honorarios.`,
    124,
    808,
    372,
    28
  );
  wrapCanvasText(
    ctx,
    `Liquidación financiera legal con nuestro grupo jurídico y centros de conciliación privados por el ${liqPct}% del valor total de las deudas a liquidar.`,
    584,
    808,
    372,
    28
  );

  // Bottom callout
  roundRectPath(ctx, 96, 1054, 888, 176, 18);
  ctx.fillStyle = '#071F14';
  ctx.fill();
  ctx.strokeStyle = '#184D35';
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 18px "DM Sans", sans-serif';
  ctx.fillText('EN POCAS PALABRAS', 128, 1094);

  ctx.fillStyle = '#F4F4F5';
  ctx.font = '400 20px "DM Sans", sans-serif';
  wrapCanvasText(
    ctx,
    'Quedas con dinero en el bolsillo y sin deudas. Obtienes en 15 días lo que tomaría de 10 a 15 años ahorrando.',
    128,
    1132,
    824,
    30
  );

  ctx.fillStyle = '#6EE7B7';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('¿Tienes alguna pregunta, duda o inquietud?', 128, 1204);

  const safeSlug = (client.fullName.trim() || 'cliente').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerCanvasDownload(canvas, `presentacion-${safeSlug}.png`);
}

export async function downloadSummaryCardPng(params: {
  filename: string;
  companyName: string;
  subtitle: string;
  clientName?: string;
  rows: Array<{ label: string; value: string; accent?: boolean }>;
  footerNote?: string;
}) {
  const { filename, companyName, subtitle, clientName, rows, footerNote } = params;
  const height = 380 + rows.length * 88 + (footerNote ? 80 : 0);
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#050806';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  roundRectPath(ctx, 40, 40, 880, height - 80, 22);
  ctx.fillStyle = '#09110D';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#153A29';
  ctx.stroke();

  const logo = await loadImg(LOGO_PATH);
  if (logo) {
    ctx.save();
    roundRectPath(ctx, 84, 80, 114, 76, 14);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logo, 86, 82, 110, 72);
    ctx.restore();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(companyName || 'Multiconsultorias', 216, 114);

  ctx.fillStyle = '#34D399';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText(subtitle, 216, 144);

  if (clientName) {
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.fillText(`Cliente: ${clientName}`, 84, 198);
  }

  let y = 230;
  for (const row of rows) {
    roundRectPath(ctx, 84, y, 792, 72, 14);
    ctx.fillStyle = row.accent ? '#082417' : '#0E1713';
    ctx.fill();
    ctx.strokeStyle = row.accent ? '#1A593C' : '#192921';
    ctx.stroke();

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText(row.label, 112, y + 43);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.accent ? '#34D399' : '#FFFFFF';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText(row.value, 848, y + 44);
    ctx.textAlign = 'left';

    y += 88;
  }

  if (footerNote) {
    ctx.fillStyle = '#71717A';
    ctx.font = '500 16px "DM Sans", sans-serif';
    ctx.fillText(footerNote, 84, y + 32);
  }

  triggerCanvasDownload(canvas, filename);
}
