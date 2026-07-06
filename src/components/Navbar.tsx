import React from 'react';
import { TabType } from '../types';
import { Dna, BookOpen, LineChart, Sliders, FlaskConical, GraduationCap } from 'lucide-react';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    {
      id: 'teoria' as TabType,
      label: 'Estructura y Clasificación',
      icon: BookOpen,
      badge: '3D Real'
    },
    {
      id: 'simulador' as TabType,
      label: 'Simulador Cinético',
      icon: LineChart,
      badge: 'M-M & L-B'
    },
    {
      id: 'regulacion' as TabType,
      label: 'Regulación e Inhibición',
      icon: Sliders,
      badge: 'Farmacología'
    },
    {
      id: 'laboratorio' as TabType,
      label: 'Ensayo Espectrofotométrico',
      icon: FlaskConical,
      badge: 'Lab Virtual'
    },
    {
      id: 'evaluacion' as TabType,
      label: 'Autoevaluación',
      icon: GraduationCap,
      badge: 'Quiz'
    }
  ];

  return (
    <header className="bg-slate-950/90 border-b border-slate-800/80 sticky top-0 z-50 backdrop-blur-md shadow-lg shadow-slate-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col xl:flex-row justify-between items-center gap-4">
        
        {/* Brand Header */}
        <div className="flex items-center justify-between w-full xl:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20 ring-1 ring-emerald-400/30">
              <Dna className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-white tracking-tight font-serif">EnzyLab</h1>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono font-semibold">
                  v2.5 Pro
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide">
                Simulador de Cinética y Regulación Enzimática
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap items-center justify-center gap-1.5 w-full xl:w-auto bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/70">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20 font-bold scale-[1.01]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                    isActive
                      ? 'bg-slate-950/20 text-slate-900 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </nav>

      </div>
    </header>
  );
};
