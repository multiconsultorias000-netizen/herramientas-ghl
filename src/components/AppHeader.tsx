import React from 'react';
import { FolderOpen, RotateCcw, Save, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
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
  onSaveCase?: () => void;
  savedCount: number;
  onOpenSavedCases: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  client,
  onClientChange,
  activeTab,
  onTabChange,
  onClearData,
  onSaveCase,
  savedCount,
  onOpenSavedCases,
}) => {
  return (
    <header className="no-print w-full max-w-5xl mx-auto pt-7 pb-5 px-4 sm:px-6 flex flex-col items-center gap-6 sm:gap-7">
      {/* Brand Logo & Editable Company Title */}
      <div className="flex flex-col items-center gap-3.5 w-full">
        <div className="relative group">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl bg-emerald-500/25 blur-2xl opacity-85 pointer-events-none"
          />
          <div className="relative w-44 sm:w-52 h-28 sm:h-32 rounded-3xl overflow-hidden border border-emerald-400/40 bg-black p-1 shadow-xl shadow-emerald-950/60 shrink-0">
            <img
              src={LOGO_PATH}
              alt="Logo de Multiconsultorias"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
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
            className="w-full text-center text-2xl sm:text-3xl font-bold tracking-tight text-white bg-transparent border border-transparent hover:border-emerald-500/25 focus:border-emerald-400/70 focus:bg-[#081710] rounded-2xl px-4 py-2 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Global Client Data Card */}
      <section
        aria-label="Datos globales del cliente"
        className="w-full max-w-xl framer-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="text-sm sm:text-base font-semibold text-zinc-100 whitespace-nowrap">
              Datos del Cliente
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onSaveCase && (
              <button
                type="button"
                onClick={onSaveCase}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl px-3 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guardar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSavedCases}
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 hover:text-emerald-200 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 rounded-xl px-3.5 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
            >
              <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Casos Guardados ({savedCount})</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-2">
            <label
              htmlFor="global-client-name"
              className="block text-xs font-medium text-emerald-200/80"
            >
              Nombre Completo
            </label>
            <input
              id="global-client-name"
              type="text"
              value={client.fullName}
              onChange={(e) => onClientChange({ fullName: e.target.value })}
              placeholder="Ej. Juan Pérez"
              className="w-full bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="global-client-cedula"
              className="block text-xs font-medium text-emerald-200/80"
            >
              Número de Cédula
            </label>
            <input
              id="global-client-cedula"
              type="text"
              value={client.cedula}
              onChange={(e) => onClientChange({ cedula: e.target.value })}
              placeholder="Ej. 1.020.304.050"
              className="w-full font-mono-num bg-[#050C08] border border-emerald-500/20 focus:border-emerald-400 rounded-2xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Framer AI Emerald Frosted Glass Navigation Tabs + Clear Data Action */}
      <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-3">
        <nav
          aria-label="Herramientas financieras"
          className="w-full lg:w-auto framer-glass-nav rounded-2xl p-2"
        >
          <div
            role="tablist"
            className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-center gap-2 lg:gap-1"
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
                  className={`relative px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer ${
                    selected ? 'text-zinc-950' : 'text-zinc-300 hover:text-emerald-200'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="activeTabIndicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-[0_0_22px_rgba(16,185,129,0.45)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <button
          type="button"
          onClick={onClearData}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium text-red-300 hover:text-red-200 bg-[#180B0B]/90 hover:bg-red-950/45 border border-red-900/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Limpiar Datos</span>
        </button>
      </div>
    </header>
  );
};
