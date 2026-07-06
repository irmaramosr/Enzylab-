import React, { useState } from 'react';
import { TabType } from './types';
import { Navbar } from './components/Navbar';
import { EnzymeViewer3D } from './components/EnzymeViewer3D';
import { ECClassificationTable } from './components/ECClassificationTable';
import { KineticSimulator } from './components/KineticSimulator';
import { InhibitionSimulator } from './components/InhibitionSimulator';
import { VirtualAssayLab } from './components/VirtualAssayLab';
import { QuizSection } from './components/QuizSection';
import { BookOpen, ExternalLink, Dna, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('teoria');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col selection:bg-emerald-500 selection:text-slate-950 font-sans">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Tab 1: Estructura y Clasificación */}
        {activeTab === 'teoria' && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Top Introductory Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1 max-w-3xl">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Bioquímica Molecular Interactiva
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-serif">
                  Estructura Terciaria y Clasificación IUBMB
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Las enzimas son biocatalizadores macromoleculares que reducen la barrera de activación (<span className="font-mono text-emerald-300">ΔG‡</span>) mediante la complementariedad dinámica entre el <strong className="text-emerald-400 font-semibold">Sitio Activo</strong> y el estado de transición del sustrato.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full md:w-auto">
                <button
                  onClick={() => setActiveTab('simulador')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Abrir Simulador Cinético &rarr;
                </button>
              </div>
            </div>

            {/* Grid: 3D Viewer on left, EC Classification on right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6">
                <EnzymeViewer3D />
              </div>
              <div className="lg:col-span-6">
                <ECClassificationTable />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Simulador Cinético */}
        {activeTab === 'simulador' && (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <KineticSimulator />
          </div>
        )}

        {/* Tab 3: Regulación e Inhibición */}
        {activeTab === 'regulacion' && (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <InhibitionSimulator />
          </div>
        )}

        {/* Tab 4: Ensayo Espectrofotométrico */}
        {activeTab === 'laboratorio' && (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <VirtualAssayLab />
          </div>
        )}

        {/* Tab 5: Autoevaluación */}
        {activeTab === 'evaluacion' && (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <QuizSection />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950/90 border-t border-slate-800/80 py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <Dna className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-400">EnzyLab v2.5 Pro</span>
            <span>| Entorno de Cinética y Regulación Enzimática Universitario</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-400">
            <button
              onClick={() => setActiveTab('teoria')}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Termodinámica Catalítica
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('laboratorio')}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Manual Práctico de Lab
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('evaluacion')}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Examen de Certificación
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
