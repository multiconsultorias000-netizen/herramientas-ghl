import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  FileText,
  Home,
  Maximize2,
  MessageSquare,
  Phone,
  Save,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import type { ClientProfile, DiagnosticData, EmploymentType, YesNo } from '../types/advisory';
import {
  FINANZAS_3D_PATH,
  LOGO_PATH,
  buildWhatsAppDiagnosticText,
  downloadPresentationPng,
} from '../utils/exporters';
import { formatCOP, formatNumberInput, parseFormattedNumber } from '../utils/finance';
import { parseLeadText } from '../utils/leadParser';

interface DiagnosticoTabProps {
  client: ClientProfile;
  onClientChange: (patch: Partial<ClientProfile>) => void;
  diag: DiagnosticData;
  onDiagChange: (patch: Partial<DiagnosticData>) => void;
  onOpenSummaryModal: () => void;
  onSaveCase: () => void;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

const PURPOSE_PRESETS = ['Casa', 'Carro', 'Negocio', 'Libre inversión'];
const REPORT_PRESETS = [
  'Al día (Sin reportes)',
  'Mora menor a 90 días',
  'Castigo (+2 años)',
  'Prescripción (+8 años)',
  'Embargo activo',
];
const EMPLOYMENT_OPTIONS: EmploymentType[] = ['Empleado', 'Independiente', 'Pensionado'];

export const DiagnosticoTab: React.FC<DiagnosticoTabProps> = ({
  client,
  onClientChange,
  diag,
  onDiagChange,
  onOpenSummaryModal,
  onSaveCase,
  onPrintPdf,
  onNotify,
}) => {
  const [rawLeadText, setRawLeadText] = useState('');

  const handleProcessLead = () => {
    if (!rawLeadText.trim()) {
      onNotify('Texto vacío', 'Pega el mensaje del cliente antes de procesar.', 'info');
      return;
    }
    const parsed = parseLeadText(rawLeadText);
    const clientPatch: Partial<ClientProfile> = {};
    const diagPatch: Partial<DiagnosticData> = {};

    if (parsed.fullName) clientPatch.fullName = parsed.fullName;
    if (parsed.cedula) clientPatch.cedula = parsed.cedula;
    if (parsed.whatsapp) diagPatch.whatsapp = parsed.whatsapp;
    if (parsed.entryDate) diagPatch.entryDate = parsed.entryDate;
    if (parsed.requestedAmount) diagPatch.requestedAmount = parsed.requestedAmount;
    if (parsed.source) diagPatch.source = parsed.source;
    if (parsed.purpose) diagPatch.purpose = parsed.purpose;

    if (Object.keys(clientPatch).length > 0) onClientChange(clientPatch);
    if (Object.keys(diagPatch).length > 0) onDiagChange(diagPatch);

    const detectedCount = Object.keys(clientPatch).length + Object.keys(diagPatch).length;
    if (detectedCount > 0) {
      onNotify(
        'Lead organizado',
        `Se completaron ${detectedCount} campos automáticamente.`
      );
    } else {
      onNotify(
        'Sin coincidencias claras',
        'No se detectaron campos estructurados; puedes completarlos manualmente.',
        'info'
      );
    }
  };

  const handleCopyWhatsApp = async () => {
    const text = buildWhatsAppDiagnosticText(client, diag);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Texto copiado', 'Diagnóstico completo copiado para WhatsApp.');
    } catch {
      onNotify('No se pudo copiar', 'Verifica los permisos del portapapeles.', 'error');
    }
  };

  const handleDownloadImage = async () => {
    await downloadPresentationPng(client, diag);
    onNotify('Imagen descargada', 'Tarjeta gráfica de venta exportada en PNG.');
  };

  const appendPurpose = (value: string) => {
    onDiagChange({ purpose: value });
  };

  const appendReportStatus = (value: string) => {
    const current = diag.creditReportStatus.trim();
    if (!current) {
      onDiagChange({ creditReportStatus: value });
    } else if (!current.includes(value)) {
      onDiagChange({ creditReportStatus: `${current} · ${value}` });
    }
  };

  const advisorDisplay = diag.advisor.trim() || 'Diego';
  const companyDisplay = client.companyName.trim() || 'Multiconsultorias';
  const amountDisplay =
    diag.requestedAmount > 0 ? `${formatCOP(diag.requestedAmount)} COP` : '$0 COP';
  const purposeDisplay = diag.purpose.trim() || 'Por definir';

  return (
    <div className="space-y-6">
      {/* Lead Auto-Organizer Card */}
      <section className="bg-[#08120C] border border-emerald-900/60 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
              <ClipboardPaste className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex flex-wrap items-center gap-2">
                <span>Pegar Texto Completo del Lead</span>
                <span className="text-xs font-semibold text-emerald-400 tracking-wide">
                  · Auto-organizador
                </span>
              </h3>
              <p className="text-sm text-zinc-400 mt-0.5">
                Pega el mensaje del cliente y se autollenarán nombre, teléfono, fecha, monto y origen.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProcessLead}
            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Procesar y Organizar</span>
          </button>
        </div>

        <label htmlFor="lead-raw-input" className="sr-only">
          Texto completo del lead
        </label>
        <textarea
          id="lead-raw-input"
          rows={3}
          value={rawLeadText}
          onChange={(e) => setRawLeadText(e.target.value)}
          placeholder="Pega aquí el párrafo con nombre, teléfono, fecha, monto, origen..."
          className="w-full bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors resize-y"
        />
      </section>

      {/* Main 8-Step Advisory Workflow Container */}
      <section className="bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500" />
        <div className="p-5 sm:p-8 space-y-8">
          {/* Step 1: Presentación */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="text-lg font-bold text-white">Presentación</h3>
            </div>
            <div className="bg-[#060E09] border border-emerald-900/50 rounded-xl p-4 sm:p-5 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-950/70 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1.5">
                  Guion de apertura (léelo al cliente)
                </p>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  &ldquo;¡Hola! Soy {advisorDisplay}, asesor de {companyDisplay}. Te gestionamos
                  crédito desde $50 a $800 millones, o te ayudamos a liquidar tus deudas de manera
                  legal. Cuéntame, ¿cuánto necesitas y para qué: casa, carro, negocio o qué
                  proyecto?&rdquo;
                </p>
              </div>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 2: Datos del Cliente */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="text-lg font-bold text-white">Datos del Cliente</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="diag-name"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5"
                >
                  <User className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Nombre Completo</span>
                </label>
                <input
                  id="diag-name"
                  type="text"
                  value={client.fullName}
                  onChange={(e) => onClientChange({ fullName: e.target.value })}
                  placeholder="Juan Pérez"
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="diag-whatsapp"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Teléfono WhatsApp</span>
                </label>
                <input
                  id="diag-whatsapp"
                  type="tel"
                  value={diag.whatsapp}
                  onChange={(e) => onDiagChange({ whatsapp: e.target.value })}
                  placeholder="3101234567"
                  className="w-full font-mono-num bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="diag-date"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Fecha de Ingreso</span>
                </label>
                <input
                  id="diag-date"
                  type="date"
                  value={diag.entryDate}
                  onChange={(e) => onDiagChange({ entryDate: e.target.value })}
                  className="w-full font-mono-num bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="diag-advisor"
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 mb-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Asesor</span>
                </label>
                <input
                  id="diag-advisor"
                  type="text"
                  value={diag.advisor}
                  onChange={(e) => onDiagChange({ advisor: e.target.value })}
                  placeholder="Diego"
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="diag-source"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Referido por / De dónde proviene
                </label>
                <input
                  id="diag-source"
                  type="text"
                  value={diag.source}
                  onChange={(e) => onDiagChange({ source: e.target.value })}
                  placeholder="Facebook, referido, campaña..."
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 3: Necesidad del Crédito */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="text-lg font-bold text-white">Necesidad del Crédito</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="diag-amount"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  ¿Cuánto necesitas? (Sincronizado con Simulador)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-sm font-mono-num">
                    $
                  </span>
                  <input
                    id="diag-amount"
                    type="text"
                    inputMode="numeric"
                    value={formatNumberInput(diag.requestedAmount)}
                    onChange={(e) =>
                      onDiagChange({ requestedAmount: parseFormattedNumber(e.target.value) })
                    }
                    placeholder="100.000.000"
                    className="w-full font-mono-num bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-8 pr-14 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                    COP
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="diag-purpose"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  ¿Para qué lo necesitas?
                </label>
                <input
                  id="diag-purpose"
                  type="text"
                  value={diag.purpose}
                  onChange={(e) => onDiagChange({ purpose: e.target.value })}
                  placeholder="Casa, carro, negocio..."
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {PURPOSE_PRESETS.map((item) => {
                    const active = diag.purpose.toLowerCase() === item.toLowerCase();
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => appendPurpose(item)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
                            : 'bg-[#060A08] text-zinc-400 hover:text-zinc-200 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        + {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 4: Reporte y Castigo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                4
              </span>
              <h3 className="text-lg font-bold text-white">Reporte y Castigo</h3>
            </div>

            <div>
              <label
                htmlFor="diag-report"
                className="block text-xs font-medium text-zinc-400 mb-1.5"
              >
                ¿Qué reporte, mora o castigo tienes?
              </label>
              <textarea
                id="diag-report"
                rows={2}
                value={diag.creditReportStatus}
                onChange={(e) => onDiagChange({ creditReportStatus: e.target.value })}
                placeholder="Ej. Tarjeta castigada hace 1 año por 12 millones, o al día sin moras..."
                className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
              />
              <div className="flex flex-wrap gap-2 mt-2.5">
                {REPORT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => appendReportStatus(preset)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#060A08] text-zinc-400 hover:text-emerald-300 border border-zinc-800 hover:border-emerald-700/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 5: Trabajo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                5
              </span>
              <h3 className="text-lg font-bold text-white">Trabajo</h3>
            </div>

            <p className="text-sm text-zinc-400">¿Eres empleado o independiente?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EMPLOYMENT_OPTIONS.map((option) => {
                const selected = diag.employmentType === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onDiagChange({ employmentType: option })}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/70'
                        : 'bg-[#060A08] text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <Briefcase className="w-4 h-4" aria-hidden="true" />
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {diag.employmentType && (
              <div>
                <label
                  htmlFor="diag-employment-details"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Detalle de ingresos / Antigüedad ({diag.employmentType})
                </label>
                <input
                  id="diag-employment-details"
                  type="text"
                  value={diag.employmentDetails}
                  onChange={(e) => onDiagChange({ employmentDetails: e.target.value })}
                  placeholder="Ej. Contrato indefinido hace 3 años, ingresos $6.5M mensuales..."
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            )}
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 6: Créditos Activos */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                6
              </span>
              <h3 className="text-lg font-bold text-white">Créditos Activos</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="diag-prev-credits"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  ¿Qué créditos has tenido anteriormente?
                </label>
                <textarea
                  id="diag-prev-credits"
                  rows={3}
                  value={diag.previousCredits}
                  onChange={(e) => onDiagChange({ previousCredits: e.target.value })}
                  placeholder="Ej. Tuve tarjeta Bancolombia ya cancelada, libranza pagada..."
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="diag-active-credits"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  ¿Qué créditos tienes activos? ¿Con qué banco y cuánto debes a cada uno?
                </label>
                <textarea
                  id="diag-active-credits"
                  rows={3}
                  value={diag.activeCredits}
                  onChange={(e) => onDiagChange({ activeCredits: e.target.value })}
                  placeholder={'Ej.\n• Tarjeta Bancolombia: debe 12M\n• Libre Inversión Davivienda: debe 35M'}
                  className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 7: Propiedades */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                7
              </span>
              <h3 className="text-lg font-bold text-white">Propiedades</h3>
            </div>

            <p className="text-sm text-zinc-400">¿Tienes casa o carro a tu nombre?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* House */}
              <div className="flex items-center justify-between gap-4 bg-[#060A08] border border-zinc-800/90 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-950/60 border border-emerald-900/50 flex items-center justify-center text-emerald-400 shrink-0">
                    <Home className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-zinc-200">¿Tienes casa?</span>
                </div>
                <div className="flex items-center gap-2">
                  {(['Sí', 'No'] as YesNo[]).map((ans) => (
                    <button
                      key={`house-${ans}`}
                      type="button"
                      aria-label={`¿Tienes casa? ${ans}`}
                      aria-pressed={diag.hasHouse === ans}
                      onClick={() => onDiagChange({ hasHouse: ans })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        diag.hasHouse === ans
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                          : 'bg-[#0A100D] text-zinc-400 hover:text-white border-zinc-800'
                      }`}
                    >
                      {ans}
                    </button>
                  ))}
                </div>
              </div>

              {/* Car */}
              <div className="flex items-center justify-between gap-4 bg-[#060A08] border border-zinc-800/90 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-950/60 border border-emerald-900/50 flex items-center justify-center text-emerald-400 shrink-0">
                    <Car className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-zinc-200">¿Tienes carro?</span>
                </div>
                <div className="flex items-center gap-2">
                  {(['Sí', 'No'] as YesNo[]).map((ans) => (
                    <button
                      key={`car-${ans}`}
                      type="button"
                      aria-label={`¿Tienes carro? ${ans}`}
                      aria-pressed={diag.hasCar === ans}
                      onClick={() => onDiagChange({ hasCar: ans })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        diag.hasCar === ans
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                          : 'bg-[#0A100D] text-zinc-400 hover:text-white border-zinc-800'
                      }`}
                    >
                      {ans}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold">&ldquo;Listo, ya veo tu caso completo.&rdquo;</h3>
            </div>
          </div>

          <hr className="border-zinc-800/70" />

          {/* Step 8: Presentación Gráfica de Venta */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                8
              </span>
              <h3 className="text-lg font-bold text-white">Presentación Gráfica de Venta</h3>
            </div>

            {/* Graphic Presentation Card */}
            <div className="bg-[#060C09] border border-emerald-900/60 rounded-2xl p-5 sm:p-8 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-emerald-500/30 bg-[#08150E] shrink-0">
                  <img
                    src={LOGO_PATH}
                    alt={`Logo ${companyDisplay}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{companyDisplay}</h2>
                  <p className="text-xs sm:text-sm text-emerald-400 font-medium">
                    Seguro, Fácil y Rápido · Soluciones Financieras &amp; Jurídicas
                  </p>
                </div>
              </div>

              {/* Hero Projected Amount */}
              <div className="bg-gradient-to-br from-[#072316] to-[#04110B] border border-emerald-800/60 rounded-2xl p-6 sm:p-8 text-center">
                <p className="text-xs font-semibold tracking-widest uppercase text-emerald-400 mb-2">
                  Monto Proyectado del Cliente
                </p>
                <div className="text-3xl sm:text-5xl font-extrabold text-emerald-400 font-mono-num tracking-tight">
                  {amountDisplay}
                </div>
                <p className="text-sm text-zinc-300 mt-2">Destino: {purposeDisplay}</p>
              </div>

              {/* 3D Finance Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-zinc-800/90 h-52 sm:h-64 bg-[#07120D]">
                <img
                  src={FINANZAS_3D_PATH}
                  alt="Finanzas 3D"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-5 sm:p-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    Solución Integral Personalizada
                  </span>
                  <h3 className="text-lg sm:text-2xl font-bold text-white">
                    Conseguimos tu capital y liquidamos tus deudas
                  </h3>
                </div>
              </div>

              {/* 2-Column Value Props */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
                    <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h4>1. Consecución de Crédito</h4>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Nosotros lo que hacemos es ampliar la capacidad de endeudamiento, aumentar los
                    ingresos y, junto con los gerentes, analistas y asesores de los bancos, te
                    ayudamos a conseguir la mayor cantidad posible. No se cobra nada por adelantado,
                    pero sí se cobra una comisión sobre éxito del 15% del total que es lo que te
                    desembolsen.
                  </p>
                </div>

                <div className="bg-[#0A1410] border border-zinc-800/90 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h4>2. Liquidación Financiera</h4>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Y te ofrecemos también la opción: si tú no vas a poder pagar esos créditos o
                    que no quieres pagarlos, te ofrecemos también una liquidación financiera con
                    nuestro grupo jurídico, es decir, tenemos abogados y centro de conciliación
                    privados para ayudarte también a liquidar esas deudas de manera legal, o sea el
                    15% del valor total de todas las deudas que quieras liquidar.
                  </p>
                </div>
              </div>

              {/* Summary Callout */}
              <div className="bg-[#071D12] border border-emerald-800/50 rounded-xl p-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  En pocas palabras
                </p>
                <p className="text-sm sm:text-base text-zinc-100 leading-relaxed">
                  Tú vas a quedar con <strong className="text-emerald-300">dinero en el bolsillo y sin deudas</strong>. Ya lo puedes invertir para comprar tu casa, montar tu negocio o para lo que tú necesitas. Vas a poder obtener en{' '}
                  <strong className="text-emerald-300">15 días</strong> lo que le tardaría cualquier persona de 10 a 15 años ahorrando o trabajando.
                </p>
                <p className="text-xs font-medium text-emerald-300/90 pt-1">
                  ¿Tienes alguna pregunta, duda o inquietud?
                </p>
              </div>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar Texto Completo para WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSummaryModal}
                  className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Ampliar Texto Resumido</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onPrintPdf}
                  className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-sm px-3.5 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>PDF Profesional</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="inline-flex items-center gap-2 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-medium text-sm px-3.5 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Descargar Imagen</span>
                </button>
                <button
                  type="button"
                  onClick={onSaveCase}
                  className="inline-flex items-center gap-2 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-700/60 font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Guardar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
