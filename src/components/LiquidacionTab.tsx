import React, { useMemo } from 'react';
import {
  BadgeCheck,
  Ban,
  Calendar,
  Copy,
  Download,
  FileText,
  Handshake,
  Percent,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import type { ClientProfile, LiquidationState } from '../types/advisory';
import { buildLiquidationWhatsAppText, downloadSummaryCardPng } from '../utils/exporters';
import {
  calculateLiquidation,
  formatCOP,
  formatNumberInput,
  parseDecimalInput,
  parseFormattedNumber,
} from '../utils/finance';

interface LiquidacionTabProps {
  client: ClientProfile;
  liq: LiquidationState;
  onLiqChange: (patch: Partial<LiquidationState>) => void;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

const INSOLVENCY_BENEFITS = [
  {
    icon: Ban,
    title: 'Cero Intereses',
    desc: 'Se suspende la causación de intereses de mora y corrientes desde la aceptación.',
  },
  {
    icon: ShieldCheck,
    title: 'Protección de Bienes',
    desc: 'Se suspenden los embargos y remates de tus propiedades y salario.',
  },
  {
    icon: BadgeCheck,
    title: 'Respaldo Legal',
    desc: 'Proceso totalmente legal, avalado por centros de conciliación privados y autorizados.',
  },
  {
    icon: Handshake,
    title: 'Acuerdos Flexibles',
    desc: 'Paga tus deudas según tu capacidad real. Podrías llegar a ser eximido hasta del 100% de la deuda (costo cero de capital e intereses).',
  },
  {
    icon: RefreshCw,
    title: 'Reinicio Financiero',
    desc: 'Reinicia tu vida financiera sin deudas ni reportes negativos para volver a adquirir créditos en el futuro.',
  },
  {
    icon: Wallet,
    title: 'Ingresos Intactos',
    desc: 'Recibe toda tu nómina e ingresos completos sin descuentos por libranzas ni embargos.',
  },
];

export const LiquidacionTab: React.FC<LiquidacionTabProps> = ({
  client,
  liq,
  onLiqChange,
  onPrintPdf,
  onNotify,
}) => {
  const result = useMemo(
    () =>
      calculateLiquidation({
        totalDebt: liq.totalDebt,
        cashPercent: parseDecimalInput(liq.cashPercent),
        initialPayment: liq.initialPayment,
        installments: parseFormattedNumber(liq.installments),
      }),
    [liq]
  );

  const handleCopy = async () => {
    if (!result.valid) return;
    const text = buildLiquidationWhatsAppText(client.companyName, client.fullName, result);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Propuestas copiadas', 'Propuesta de liquidación copiada para WhatsApp.');
    } catch {
      onNotify('Error al copiar', 'No se pudo acceder al portapapeles.', 'error');
    }
  };

  const handleDownloadImage = async () => {
    if (!result.valid) return;
    await downloadSummaryCardPng({
      filename: 'propuesta-liquidacion.png',
      companyName: client.companyName || 'Multiconsultorias',
      subtitle: `Propuesta de Liquidación Legal · Deuda ${formatCOP(result.totalDebt)}`,
      clientName: client.fullName || undefined,
      rows: [
        {
          label: `Propuesta 1: Pago de Contado (${result.cashPercent}%)`,
          value: formatCOP(result.cashPaymentTotal),
          accent: true,
        },
        {
          label: `Propuesta 2: Acuerdo de Pago (${result.agreementPercent}%)`,
          value: formatCOP(result.agreementTotal),
        },
        {
          label: 'Saldo a Financiar',
          value: formatCOP(result.financedBalance),
        },
        {
          label: `Valor de Cuota (${result.installments || 1} meses)`,
          value: formatCOP(result.monthlyInstallment),
          accent: true,
        },
      ],
      footerNote: `Ahorro proyectado hasta del ${result.savingsPercent}% bajo Ley de Insolvencia.`,
    });
    onNotify('Imagen descargada', 'Propuesta de liquidación guardada en PNG.');
  };

  return (
    <div className="space-y-6">
      {/* Main Calculator Section */}
      <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Inputs */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label
                htmlFor="liq-debt"
                className="block text-sm font-medium text-zinc-200 mb-1.5"
              >
                Valor Total de la Deuda
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono-num">
                  $
                </span>
                <input
                  id="liq-debt"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(liq.totalDebt)}
                  onChange={(e) =>
                    onLiqChange({ totalDebt: parseFormattedNumber(e.target.value) })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-8 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="liq-cash-pct"
                className="block text-sm font-medium text-zinc-200 mb-1.5"
              >
                Porcentaje Pago de Contado (%)
              </label>
              <div className="relative">
                <Percent
                  className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="liq-cash-pct"
                  type="text"
                  inputMode="decimal"
                  value={liq.cashPercent}
                  onChange={(e) =>
                    onLiqChange({ cashPercent: e.target.value.replace(/[^\d.,]/g, '') })
                  }
                  placeholder="15"
                  className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-10 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="liq-initial"
                className="block text-sm font-medium text-zinc-200 mb-1.5"
              >
                Cuota Inicial (Para Propuesta 2)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono-num">
                  $
                </span>
                <input
                  id="liq-initial"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberInput(liq.initialPayment)}
                  onChange={(e) =>
                    onLiqChange({ initialPayment: parseFormattedNumber(e.target.value) })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-8 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="liq-installments"
                className="block text-sm font-medium text-zinc-200 mb-1.5"
              >
                Cantidad de Cuotas (Para Propuesta 2)
              </label>
              <div className="relative">
                <Calendar
                  className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="liq-installments"
                  type="text"
                  inputMode="numeric"
                  value={liq.installments}
                  onChange={(e) =>
                    onLiqChange({ installments: e.target.value.replace(/[^\d]/g, '') })
                  }
                  placeholder="0"
                  className="w-full font-mono-num bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-10 pr-4 py-3 text-base text-white placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Right Proposals Panel */}
          <div className="lg:col-span-7 bg-[#060E09] border border-emerald-900/50 rounded-2xl p-6 flex flex-col justify-between">
            {!result.valid ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-center text-zinc-500">
                  <FileText className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm text-zinc-400">
                  Ingresa el valor total de la deuda para ver las propuestas
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Propuesta 1 */}
                <div className="bg-[#081C12] border border-emerald-800/60 rounded-xl p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    Propuesta 1: Pago de Contado ({result.cashPercent}%)
                  </p>
                  <div className="text-3xl font-extrabold text-white font-mono-num">
                    {formatCOP(result.cashPaymentTotal)}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Pago único para liquidar la deuda de manera legal.
                  </p>
                </div>

                {/* Propuesta 2 */}
                <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-5 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Propuesta 2: Acuerdo de Pago ({result.agreementPercent}%)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Total a Pagar
                      </p>
                      <p className="text-lg font-bold text-white font-mono-num mt-0.5">
                        {formatCOP(result.agreementTotal)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Saldo a Financiar
                      </p>
                      <p className="text-lg font-bold text-zinc-200 font-mono-num mt-0.5">
                        {formatCOP(result.financedBalance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Valor de Cuota ({result.installments || 1} meses)
                      </p>
                      <p className="text-lg font-bold text-emerald-400 font-mono-num mt-0.5">
                        {formatCOP(
                          result.installments > 0
                            ? result.monthlyInstallment
                            : result.financedBalance
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Savings Comparison Bar */}
                <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="uppercase tracking-wider text-zinc-400">
                      Comparativa de Ahorro (Acuerdo {result.agreementPercent}%)
                    </span>
                    <span className="text-emerald-400 font-mono-num">
                      Ahorro: {result.savingsPercent}%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden bg-zinc-900 flex">
                    <div
                      style={{ width: `${result.savingsPercent}%` }}
                      className="bg-emerald-500 h-full"
                      title={`Ahorro ${result.savingsPercent}%`}
                    />
                    {result.initialSharePercent > 0 && (
                      <div
                        style={{ width: `${result.initialSharePercent}%` }}
                        className="bg-teal-400 h-full"
                        title={`Cuota inicial ${result.initialSharePercent}%`}
                      />
                    )}
                    <div
                      style={{ width: `${result.installmentsSharePercent}%` }}
                      className="bg-zinc-600 h-full"
                      title={`Cuotas ${result.installmentsSharePercent}%`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 font-mono-num">
                    <span className="text-emerald-400">Ahorro: {result.savingsPercent}%</span>
                    <span>Inicial: {result.initialSharePercent}%</span>
                    <span>Cuotas: {result.installmentsSharePercent}%</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-zinc-800/70">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar Texto</span>
                  </button>
                  <button
                    type="button"
                    onClick={onPrintPdf}
                    className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Imagen</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Law of Insolvency Benefits Grid */}
      <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500/70 to-teal-500/70" />
        <div className="p-5 sm:p-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-white">
              ¿Por qué acogerse a la Ley de Insolvencia?
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Recupera tu tranquilidad financiera con beneficios respaldados por la ley.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {INSOLVENCY_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#060C09] border border-zinc-800/80 rounded-xl p-5 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
