import React, { useEffect, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, Delete, History, Trash2 } from 'lucide-react';
import type { CalcHistoryItem } from '../types/advisory';
import { evaluateExpression } from '../utils/calculatorEngine';

interface CalculadoraTabProps {
  history: CalcHistoryItem[];
  onAddHistory: (expression: string, result: string) => void;
  onClearHistory: () => void;
}

const BASIC_KEYS = [
  ['C', '( )', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['00', '0', ',', '='],
];

const SCIENTIFIC_KEYS = ['sin', 'cos', 'tan', 'log', 'ln', '√', '^', 'π', 'e', '!'];

export const CalculadoraTab: React.FC<CalculadoraTabProps> = ({
  history,
  onAddHistory,
  onClearHistory,
}) => {
  const [subTab, setSubTab] = useState<'teclado' | 'historial'>('teclado');
  const [scientific, setScientific] = useState(false);
  const [expression, setExpression] = useState('');
  const [displayResult, setDisplayResult] = useState('0');

  const handleKeyPress = (key: string) => {
    if (key === 'C') {
      setExpression('');
      setDisplayResult('0');
      return;
    }

    if (key === 'BACKSPACE') {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }

    if (key === '( )') {
      const openCount = (expression.match(/\(/g) || []).length;
      const closeCount = (expression.match(/\)/g) || []).length;
      const last = expression.slice(-1);
      if (openCount > closeCount && /[\d)!πe%]/.test(last)) {
        setExpression((prev) => prev + ')');
      } else {
        setExpression((prev) => prev + '(');
      }
      return;
    }

    if (key === '=') {
      if (!expression.trim()) return;
      const res = evaluateExpression(expression);
      setDisplayResult(res.formatted);
      if (res.ok) {
        onAddHistory(expression, res.formatted);
      }
      return;
    }

    if (['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(key)) {
      setExpression((prev) => prev + `${key}(`);
      return;
    }

    setExpression((prev) => prev + key);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      if (subTab !== 'teclado') return;

      if (/^[0-9]$/.test(e.key)) {
        handleKeyPress(e.key);
      } else if (e.key === '+' || e.key === '-') {
        handleKeyPress(e.key);
      } else if (e.key === '*') {
        handleKeyPress('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleKeyPress('÷');
      } else if (e.key === '.' || e.key === ',') {
        handleKeyPress(',');
      } else if (e.key === '%') {
        handleKeyPress('%');
      } else if (e.key === '(' || e.key === ')') {
        handleKeyPress(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleKeyPress('=');
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACKSPACE');
      } else if (e.key === 'Escape') {
        handleKeyPress('C');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const livePreview = expression.trim() ? evaluateExpression(expression) : null;

  return (
    <div className="max-w-md mx-auto bg-[#0A100D] border border-zinc-800/90 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Calculadora</h2>
        </div>

        <div
          role="tablist"
          aria-label="Vistas de calculadora"
          className="flex items-center gap-1 bg-[#050806] border border-zinc-800 rounded-xl p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'teclado'}
            onClick={() => setSubTab('teclado')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              subTab === 'teclado' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Teclado
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'historial'}
            onClick={() => setSubTab('historial')}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              subTab === 'historial' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-3 h-3" aria-hidden="true" />
            <span>Historial</span>
          </button>
        </div>
      </div>

      {subTab === 'teclado' ? (
        <div className="p-4 space-y-4">
          {/* Display */}
          <div className="bg-[#050806] border border-zinc-800/90 rounded-xl p-4 min-h-[112px] flex flex-col justify-end text-right">
            <div className="text-sm text-zinc-400 font-mono-num break-all min-h-[20px]">
              {expression || ' '}
            </div>
            <div
              data-testid="calc-display"
              className="text-3xl sm:text-4xl font-bold text-white font-mono-num tracking-tight mt-1 break-all"
            >
              {expression ? displayResult : '0'}
            </div>
            {livePreview && livePreview.ok && expression !== displayResult && (
              <div className="text-xs text-emerald-400/80 font-mono-num mt-1">
                = {livePreview.formatted}
              </div>
            )}
          </div>

          {/* Mode Toggle + Backspace */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setScientific((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              {scientific ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Básico</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Científica</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Borrar último carácter"
              onClick={() => handleKeyPress('BACKSPACE')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/70 transition-colors cursor-pointer"
            >
              <Delete className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scientific Pad */}
          {scientific && (
            <div className="grid grid-cols-5 gap-2">
              {SCIENTIFIC_KEYS.map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => handleKeyPress(fn)}
                  className="py-2 rounded-xl text-xs font-semibold font-mono-num bg-[#0D1611] hover:bg-emerald-950/60 text-emerald-300 border border-emerald-900/40 transition-colors cursor-pointer"
                >
                  {fn}
                </button>
              ))}
            </div>
          )}

          {/* Basic Keypad */}
          <div className="grid grid-cols-4 gap-2.5">
            {BASIC_KEYS.flat().map((key) => {
              const isClear = key === 'C';
              const isEquals = key === '=';
              const isOp = ['( )', '%', '÷', '×', '-', '+'].includes(key);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKeyPress(key)}
                  className={`py-3.5 rounded-xl text-lg font-bold font-mono-num transition-colors cursor-pointer ${
                    isEquals
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                      : isClear
                        ? 'bg-[#1D1212] hover:bg-red-950/60 text-rose-400 border border-red-900/30'
                        : isOp
                          ? 'bg-[#121B16] hover:bg-emerald-950/60 text-emerald-400 border border-zinc-800'
                          : 'bg-[#060B08] hover:bg-zinc-900 text-white border border-zinc-800/80'
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-4 space-y-3 min-h-[380px] flex flex-col justify-between">
          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-zinc-500 text-sm">
              No hay cálculos recientes en el historial.
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExpression(item.expression);
                    setDisplayResult(item.result);
                    setSubTab('teclado');
                  }}
                  className="w-full text-right bg-[#050806] hover:bg-[#0D1611] border border-zinc-800/90 rounded-xl p-3 transition-colors cursor-pointer"
                >
                  <div className="text-xs text-zinc-400 font-mono-num">{item.expression}</div>
                  <div className="text-lg font-bold text-emerald-400 font-mono-num mt-0.5">
                    = {item.result}
                  </div>
                </button>
              ))}
            </div>
          )}

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-rose-400 bg-[#140B0B] hover:bg-red-950/40 border border-red-900/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Limpiar Historial</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
