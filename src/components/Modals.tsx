import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Info,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type { ClientProfile, DiagnosticData, RepairSelection, SavedCase, ToastItem } from '../types/advisory';
import {
  buildRepairQuoteText,
  buildShortDiagnosticSummary,
  downloadSummaryCardPng,
} from '../utils/exporters';
import { calculateRepairQuote, formatCOP } from '../utils/finance';

export const ToastStack: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const Icon =
          t.variant === 'error' ? XCircle : t.variant === 'info' ? Info : CheckCircle2;
        const borderClass =
          t.variant === 'error'
            ? 'border-red-800/80 bg-[#180B0B]'
            : t.variant === 'info'
              ? 'border-zinc-700 bg-[#0D1410]'
              : 'border-emerald-700/80 bg-[#081A11]';
        const iconClass =
          t.variant === 'error'
            ? 'text-red-400'
            : t.variant === 'info'
              ? 'text-zinc-300'
              : 'text-emerald-400';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto border ${borderClass} rounded-xl p-3.5 shadow-xl flex items-start gap-3`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconClass}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{t.title}</p>
              {t.description && <p className="text-xs text-zinc-400 mt-0.5">{t.description}</p>}
            </div>
            <button
              type="button"
              aria-label="Cerrar notificación"
              onClick={() => onDismiss(t.id)}
              className="text-zinc-500 hover:text-white p-0.5 rounded cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface SummaryModalProps {
  open: boolean;
  onClose: () => void;
  client: ClientProfile;
  diag: DiagnosticData;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const TextoResumidoModal: React.FC<SummaryModalProps> = ({
  open,
  onClose,
  client,
  diag,
  onNotify,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const summaryText = buildShortDiagnosticSummary(client, diag);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      onNotify('Copiado', 'Texto resumido copiado al portapapeles.');
    } catch {
      onNotify('Error al copiar', 'No se pudo copiar al portapapeles.', 'error');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-modal-title"
        aria-describedby="summary-modal-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#0A100D] border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="summary-modal-title" className="text-lg font-bold text-white">
              Texto Resumido del Cliente
            </h2>
            <p id="summary-modal-desc" className="text-xs text-zinc-400 mt-0.5">
              Vista rápida lista para copiar y enviar por WhatsApp o CRM.
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <pre className="bg-[#050806] border border-zinc-800 rounded-xl p-4 text-xs sm:text-sm text-zinc-200 font-mono-num whitespace-pre-wrap leading-relaxed max-h-[55vh] overflow-y-auto">
          {summaryText}
        </pre>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 cursor-pointer"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copiar al Portapapeles</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  client: ClientProfile;
  repair: RepairSelection;
  debtBase: number;
  onPrintPdf: () => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'error') => void;
}

export const CotizacionServiciosModal: React.FC<QuoteModalProps> = ({
  open,
  onClose,
  client,
  repair,
  debtBase,
  onPrintPdf,
  onNotify,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const quote = calculateRepairQuote(repair, debtBase);
  const company = client.companyName.trim() || 'Multiconsultorias';
  const clientLabel = client.fullName.trim() || 'Cliente';

  const handleCopy = async () => {
    const text = buildRepairQuoteText(company, clientLabel, quote);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Cotización copiada', 'Detalle de servicios copiado para WhatsApp.');
    } catch {
      onNotify('Error al copiar', 'No se pudo acceder al portapapeles.', 'error');
    }
  };

  const handleDownloadImage = async () => {
    await downloadSummaryCardPng({
      filename: 'cotizacion-reparacion.png',
      companyName: company,
      subtitle: 'Cotización de Servicios — Reparación Crediticia',
      clientName: clientLabel,
      rows: [
        ...quote.lines.map((l) => ({
          label: l.label,
          value: l.isFree ? 'GRATIS' : l.isVariable ? 'Según deuda' : formatCOP(l.price),
        })),
        { label: 'TOTAL COTIZACIÓN', value: `${formatCOP(quote.total)} COP`, accent: true },
      ],
      footerNote: 'Cotización sujeta a verificación jurídica del historial crediticio.',
    });
    onNotify('Imagen descargada', 'Cotización guardada en PNG.');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-modal-title"
        aria-describedby="quote-modal-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#0A100D] border border-emerald-900/60 rounded-2xl p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="quote-modal-title" className="text-lg font-bold text-white">
              Cotización de Servicios
            </h2>
            <p id="quote-modal-desc" className="text-xs text-emerald-400 mt-0.5">
              {company} · Cotización para: {clientLabel}
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-[#050806] border border-zinc-800 rounded-xl p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Servicios Seleccionados
          </p>
          <div className="divide-y divide-zinc-800/70">
            {quote.lines.map((line) => (
              <div key={line.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <span className="text-zinc-200">{line.label}</span>
                <span className="font-bold text-emerald-400 font-mono-num whitespace-nowrap">
                  {line.isFree ? 'GRATIS' : line.isVariable ? 'Según deuda' : formatCOP(line.price)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              TOTAL COTIZACIÓN
            </span>
            <span className="text-xl font-extrabold text-white font-mono-num">
              {formatCOP(quote.total)} COP
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copiar Texto</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onPrintPdf();
              }}
              className="inline-flex items-center gap-1.5 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadImage}
              className="inline-flex items-center gap-1.5 bg-[#111915] hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-medium text-xs sm:text-sm px-3.5 py-2 rounded-xl cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Imagen</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

interface SavedCasesModalProps {
  open: boolean;
  onClose: () => void;
  cases: SavedCase[];
  onLoadCase: (item: SavedCase) => void;
  onDeleteCase: (id: string) => void;
}

export const SavedCasesModal: React.FC<SavedCasesModalProps> = ({
  open,
  onClose,
  cases,
  onLoadCase,
  onDeleteCase,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = cases.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.client.fullName.toLowerCase().includes(q) ||
      c.client.cedula.toLowerCase().includes(q) ||
      c.diagnostic.whatsapp.toLowerCase().includes(q) ||
      c.diagnostic.purpose.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cases-modal-title"
        aria-describedby="cases-modal-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#0A100D] border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="cases-modal-title" className="text-lg font-bold text-white">
                Casos Guardados ({cases.length})
              </h2>
              <p id="cases-modal-desc" className="text-xs text-zinc-400">
                Recupera cualquier diagnóstico, simulación o liquidación guardada en el servidor.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Buscar caso guardado"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, cédula, teléfono o destino..."
            className="w-full bg-[#050806] border border-zinc-800 focus:border-emerald-500/70 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none"
          />
        </div>

        <div className="max-h-[55vh] overflow-y-auto space-y-2.5 pr-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              {cases.length === 0
                ? 'Aún no hay casos guardados. Usa el botón "Guardar" en Diagnóstico.'
                : 'No se encontraron casos con ese criterio.'}
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="bg-[#050806] border border-zinc-800/90 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-white truncate">
                      {item.client.fullName || 'Cliente sin nombre'}
                    </span>
                    {item.client.cedula && (
                      <span className="text-xs text-zinc-400 font-mono-num">
                        · CC {item.client.cedula}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono-num">
                    <span className="text-emerald-400 font-semibold">
                      {formatCOP(item.diagnostic.requestedAmount || item.simulator.amount || 0)}
                    </span>
                    {item.diagnostic.purpose && <span>· {item.diagnostic.purpose}</span>}
                    <span>· {new Date(item.savedAt).toLocaleDateString('es-CO')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadCase(item);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors cursor-pointer"
                  >
                    Cargar Caso
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar caso de ${item.client.fullName || 'cliente'}`}
                    onClick={() => onDeleteCase(item.id)}
                    className="p-2 rounded-lg text-rose-400 hover:bg-red-950/50 border border-transparent hover:border-red-900/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
