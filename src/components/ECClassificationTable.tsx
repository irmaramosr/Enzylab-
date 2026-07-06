import React, { useState } from 'react';
import { EC_CLASSES } from '../data/enzymePresets';
import { Table, ChevronRight, Info, Sparkles, CheckCircle2 } from 'lucide-react';

export const ECClassificationTable: React.FC = () => {
  const [selectedEC, setSelectedEC] = useState<string | null>('ec1');

  return (
    <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between h-full space-y-5 shadow-xl">
      {/* Header */}
      <div>
        <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase font-mono flex items-center gap-1.5">
          <Table className="w-3.5 h-3.5" /> Comisión de Enzimas (EC System)
        </span>
        <h3 className="text-xl font-bold text-white mt-1 font-serif">
          Clasificación Internacional Sistemática
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          La IUBMB clasifica cada enzima con un código numérico de 4 dígitos (<span className="text-emerald-400 font-mono">EC a.b.c.d</span>). Haz clic en cada clase para explorar su mecanismo y plantilla de reacción.
        </p>
      </div>

      {/* EC Classes Interactive List & Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow">
        
        {/* List of 7 Classes */}
        <div className="md:col-span-6 space-y-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
          {EC_CLASSES.map((ec) => {
            const isSelected = selectedEC === ec.id;
            return (
              <button
                key={ec.id}
                onClick={() => setSelectedEC(ec.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-200 flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900/90 border-emerald-500/60 ring-1 ring-emerald-500/30 shadow-md'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {ec.code}
                  </span>
                  <span className={`text-xs sm:text-sm font-semibold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {ec.name}
                  </span>
                </div>
                <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-emerald-400 rotate-90' : 'text-slate-500'}`} />
              </button>
            );
          })}
        </div>

        {/* Detailed Drilldown Box */}
        <div className="md:col-span-6 bg-gradient-to-br from-slate-900/90 to-slate-950 p-4.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          {selectedEC ? (
            (() => {
              const item = EC_CLASSES.find(e => e.id === selectedEC)!;
              return (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                        {item.code} — Clase Principal
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-white mt-1">{item.name}</h4>
                  </div>

                  {/* Reaction Template Pill */}
                  <div className="bg-slate-950/80 border border-slate-800/90 p-3 rounded-lg">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mb-1">
                      Esquema General de Reacción
                    </span>
                    <code className="text-xs sm:text-sm font-mono font-semibold text-emerald-300 tracking-wide block">
                      {item.rxnTemplate}
                    </code>
                  </div>

                  {/* Mechanism */}
                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-emerald-400" /> Mecanismo Catalítico:
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60">
                      {item.mechanism}
                    </p>
                  </div>

                  {/* Examples */}
                  <div>
                    <span className="text-xs font-semibold text-slate-300 block mb-1">
                      Ejemplos Biológicos Típicos:
                    </span>
                    <p className="text-xs text-slate-400 italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                      {item.examples}
                    </p>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-xs">
              Selecciona una clase enzimática para ver sus detalles.
            </div>
          )}
        </div>

      </div>

      {/* Energetics & Transition state footnote */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3.5 text-xs text-emerald-200/90 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-emerald-300">
            Regla de Oro de la Bioquímica Catalítica:
          </p>
          <p className="text-[11px] leading-relaxed text-emerald-100/80">
            Ninguna clase enzimática puede cambiar la espontaneidad termodinámica (<span className="font-mono">ΔG°</span>) ni la posición del equilibrio químico. Su rol exclusivo es proporcionar un camino de reacción alternativo con una menor energía de activación (<span className="font-mono">ΔG‡</span>).
          </p>
        </div>
      </div>
    </div>
  );
};
