import React from 'react';
import { FolderOpen, RotateCcw, UserCheck } from 'lucide-react';
import type { ClientProfile, TabId } from '../types/advisory';
import { LOGO_PATH } from '../utils/exporters';

interface TabDef {
  id: TabId;
  label: string;
}

export const TABS: TabDef[] = [
  { id: 'diagnostico', label: 'Diagnóstico' },
  { id: 'simulador', label: 'Simulador' },
  { id: 'liquidacion', label: 'Liquidación' },
  { id: 'resumen', label: 'Resumen' },
  { id: 'reparacion', label: 'Reparación' },
  { id: 'calculadora', label: 'Calculadora' },
  { id: 'comisiones', label: 'Comisiones' },
  { id: 'metas', label: 'Metas' },
];

interface AppHeaderProps {
  client: ClientProfile;
  onClientChange: (patch: Partial<ClientProfile>) => void;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onClearData: () => void;
  savedCount: number;
  onOpenSavedCases: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  client,
  onClientChange,
  activeTab,
  onTabChange,
  onClearData,
  savedCount,
  onOpenSavedCases,
}) => {
  return (
    <header className="no-print w-full max-w-5xl mx-auto pt-8 pb-4 px-4 sm:px-6 flex flex-col items-center gap-6">
      {/* Brand Logo & Editable Company Title */}
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="w-16 h-16 rounded-2xl overflow-hidden border border-emerald-500/30 bg-[#08150E] shadow-lg shadow-emerald-950/40 shrink-0">
          <img
            src={LOGO_PATH}
            alt="Logo de la empresa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="w-full max-w-md flex flex-col items-center">
          <label htmlFor="company-name-input" className="sr-only">
            Nombre de tu Empresa
          </label>
          <input
            id="company-name-input"
            type="text"
            aria-label="Nombre de tu Empresa"
            value={client.companyName}
            onChange={(e) => onClientChange({ companyName: e.target.value })}
            placeholder="Nombre de tu Empresa"
            className="w-full text-center text-2xl sm:text-3xl font-bold tracking-tight text-white bg-transparent border border-transparent hover:border-zinc-800 focus:border-emerald-500/60 focus:bg-[#0B140F] rounded-xl px-4 py-1.5 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Global Client Data Card */}
      <section
        aria-label="Datos globales del cliente"
        className="w-full max-w-xl bg-[#0A100D] border border-zinc-800/90 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 shrink-0">
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-zinc-100 whitespace-nowrap">
              Datos del Cliente
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSavedCases}
            className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/70 border border-emerald-800/50 rounded-lg px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Casos Guardados ({savedCount})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="global-client-name"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              Nombre Completo
            </label>
            <input
              id="global-client-name"
              type="text"
              value={client.fullName}
              onChange={(e) => onClientChange({ fullName: e.target.value })}
              placeholder="Ej. Juan Pérez"
              className="w-full bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="global-client-cedula"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              Número de Cédula
            </label>
            <input
              id="global-client-cedula"
              type="text"
              value={client.cedula}
              onChange={(e) => onClientChange({ cedula: e.target.value })}
              placeholder="Ej. 1.020.304.050"
              className="w-full font-mono-num bg-[#060A08] border border-zinc-800 focus:border-emerald-500/70 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Navigation Tabs + Clear Data Action */}
      <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-2.5">
        <nav
          aria-label="Herramientas financieras"
          className="w-full lg:w-auto bg-[#131715] border border-zinc-800/80 rounded-2xl p-1.5"
        >
          <div
            role="tablist"
            className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-center gap-1"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => onTabChange(tab.id)}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer ${
                    selected
                      ? 'bg-[#050806] text-white border border-emerald-500/40 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        <button
          type="button"
          onClick={onClearData}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-red-400 hover:text-red-300 bg-[#120B0B] hover:bg-red-950/30 border border-red-900/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Limpiar Datos</span>
        </button>
      </div>
    </header>
  );
};
