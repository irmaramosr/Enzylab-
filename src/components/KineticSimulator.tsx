import React, { useState, useMemo } from 'react';
import { KineticParams, EnzymePreset } from '../types';
import { ENZYME_PRESETS } from '../data/enzymePresets';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ReferenceDot
} from 'recharts';
import { Activity, Sliders, Calculator, Sparkles, RefreshCw, Layers } from 'lucide-react';

export const KineticSimulator: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('hexokinase');
  const [params, setParams] = useState<KineticParams>({
    vmax: 110,
    km: 15,
    et: 2.5
  });

  // Handle preset change
  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId !== 'custom') {
      const p = ENZYME_PRESETS.find((e) => e.id === presetId);
      if (p) {
        setParams({
          vmax: p.defaultVmax,
          km: p.defaultKm,
          et: p.defaultEt
        });
      }
    }
  };

  const currentPreset: EnzymePreset | undefined = ENZYME_PRESETS.find((e) => e.id === selectedPresetId);

  // Generate Michaelis-Menten curve data
  const mmData = useMemo(() => {
    const data = [];
    const maxS = 160;
    for (let s = 0; s <= maxS; s += 2) {
      const v = (params.vmax * s) / (params.km + s);
      data.push({
        s,
        v: parseFloat(v.toFixed(2)),
        halfVmax: parseFloat((params.vmax / 2).toFixed(2))
      });
    }
    return data;
  }, [params]);

  // Generate Lineweaver-Burk linearized data (1/v vs 1/[S])
  const lbData = useMemo(() => {
    const data = [];
    const minInvS = -1 / params.km;
    const maxInvS = 0.16;
    const step = (maxInvS - minInvS * 1.15) / 45;

    for (let invS = minInvS * 1.15; invS <= maxInvS; invS += step) {
      if (Math.abs(invS) < 0.0005) continue; // prevent zero division
      const s = 1 / invS;
      const v = (params.vmax * s) / (params.km + s);
      if (v > 0 && 1 / v <= 0.15) {
        data.push({
          invS: parseFloat(invS.toFixed(4)),
          invV: parseFloat((1 / v).toFixed(4))
        });
      }
    }
    return data;
  }, [params]);

  // Calculated Kinetic Indicators
  const kcat = params.vmax / params.et; // Turnover number (min^-1 or proportional s^-1)
  const efficiency = kcat / params.km;
  const slope = params.km / params.vmax;
  const interceptY = 1 / params.vmax;
  const interceptX = -1 / params.km;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Control Sidebar */}
        <div className="lg:col-span-4 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 space-y-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase font-mono flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> Parámetros Cinéticos Primarios
              </span>
              <h2 className="text-xl font-bold text-white mt-1 font-serif">Variables del Experimento</h2>
              <p className="text-xs text-slate-400 mt-1">
                Ajusta las constantes experimentales o selecciona una enzima real del banco de datos.
              </p>
            </div>

            {/* Preset Dropdown */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" /> Perfil Enzimático Real:
              </label>
              <select
                value={selectedPresetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
              >
                {ENZYME_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.ecNumber})
                  </option>
                ))}
                <option value="custom">-- Configuración Manual Personalizada --</option>
              </select>

              {currentPreset && (
                <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 mt-2 space-y-1">
                  <p className="font-semibold text-emerald-300">{currentPreset.substrate} | {currentPreset.tissueOrOrganism}</p>
                  <p className="text-slate-400 leading-relaxed">{currentPreset.description}</p>
                </div>
              )}
            </div>

            {/* Sliders */}
            <div className="space-y-5 bg-slate-900/40 p-4 rounded-xl border border-slate-800/70">
              {/* Vmax */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-200">Velocidad Máxima (Vmax)</span>
                  <span className="text-emerald-400 font-mono text-sm font-bold">{params.vmax} µM/min</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="250"
                  step="5"
                  value={params.vmax}
                  onChange={(e) => {
                    setSelectedPresetId('custom');
                    setParams({ ...params, vmax: parseFloat(e.target.value) });
                  }}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Refleja el recambio máximo y saturación total de centros activos (Vmax = k_cat · [Et]).
                </span>
              </div>

              {/* Km */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-200">Constante de Michaelis (Km)</span>
                  <span className="text-emerald-400 font-mono text-sm font-bold">{params.km} µM</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="1"
                  value={params.km}
                  onChange={(e) => {
                    setSelectedPresetId('custom');
                    setParams({ ...params, km: parseFloat(e.target.value) });
                  }}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Concentración de sustrato [S] para alcanzar Vmax / 2. Menor Km = Mayor afinidad.
                </span>
              </div>

              {/* [Et] Enzyme concentration */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-200">Concentración Enzimática [Et]</span>
                  <span className="text-emerald-400 font-mono text-sm font-bold">{params.et} µM</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={params.et}
                  onChange={(e) => {
                    setSelectedPresetId('custom');
                    setParams({ ...params, et: parseFloat(e.target.value) });
                  }}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Permite determinar la constante de recambio catalítico intrínseca (k_cat).
                </span>
              </div>
            </div>
          </div>

          {/* Equation Display Box */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 text-center mt-4">
            <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-1">
              Ecuación del Modelo Cinético
            </span>
            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-sm text-emerald-300 tracking-wide my-1.5">
              v = ( {params.vmax} · [S] ) / ( {params.km} + [S] )
            </div>
            <p className="text-[11px] text-slate-400">
              A bajas [S] (&lt;&lt; Km), cinética de orden 1. A altas [S] (&gt;&gt; Km), orden 0.
            </p>
          </div>
        </div>

        {/* Right Dual Charts Area */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            
            {/* Chart 1: Michaelis-Menten */}
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
              <div className="mb-3 flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-white text-base font-serif flex items-center gap-2">
                    Curva de Michaelis-Menten
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Velocidad inicial $v$ vs Concentración de sustrato $[S]$
                  </p>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  Hiperbólica
                </span>
              </div>

              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mmData} margin={{ top: 10, right: 15, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="s"
                      stroke="#64748b"
                      fontSize={10}
                      label={{ value: '[S] (µM)', position: 'bottom', offset: 5, fill: '#94a3b8', fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={10}
                      domain={[0, params.vmax * 1.1]}
                      label={{ value: 'v (µM/min)', angle: -90, position: 'insideLeft', offset: 15, fill: '#94a3b8', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                      labelFormatter={(s) => `[S]: ${s} µM`}
                      formatter={(v: any) => [`${v} µM/min`, 'Velocidad (v)']}
                    />
                    {/* Vmax Reference */}
                    <ReferenceLine y={params.vmax} stroke="#10b981" strokeDasharray="3 3" label={{ value: `Vmax=${params.vmax}`, fill: '#10b981', fontSize: 10, position: 'top' }} />
                    {/* Km & Vmax/2 Reference Dot */}
                    <ReferenceDot x={params.km} y={params.vmax / 2} r={5} fill="#f59e0b" stroke="#ffffff" />
                    <ReferenceLine x={params.km} stroke="#f59e0b" strokeDasharray="2 2" />
                    <ReferenceLine y={params.vmax / 2} stroke="#f59e0b" strokeDasharray="2 2" />
                    <Line type="monotone" dataKey="v" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-4 border-t border-slate-900 pt-2">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Curva de Saturación</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Punto Medio: Km={params.km} µM, V={params.vmax/2}</span>
              </div>
            </div>

            {/* Chart 2: Lineweaver-Burk */}
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
              <div className="mb-3 flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-white text-base font-serif flex items-center gap-2">
                    Doble Recíproco (Lineweaver-Burk)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Linealización diagnóstica $1/v$ vs $1/[S]$
                  </p>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded">
                  Lineal
                </span>
              </div>

              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lbData} margin={{ top: 10, right: 15, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="invS"
                      type="number"
                      domain={['dataMin', 'dataMax']}
                      stroke="#64748b"
                      fontSize={10}
                      label={{ value: '1/[S] (µM⁻¹)', position: 'bottom', offset: 5, fill: '#94a3b8', fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={10}
                      label={{ value: '1/v (min/µM)', angle: -90, position: 'insideLeft', offset: 15, fill: '#94a3b8', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                      labelFormatter={(x) => `1/[S]: ${x} µM⁻¹`}
                      formatter={(y: any) => [`${y} min/µM`, '1/v']}
                    />
                    {/* Zero Axes */}
                    <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                    <ReferenceLine y={0} stroke="#475569" strokeWidth={1.5} />
                    {/* Intercept dots */}
                    <ReferenceDot x={parseFloat(interceptX.toFixed(4))} y={0} r={5} fill="#38bdf8" stroke="#fff" />
                    <ReferenceDot x={0} y={parseFloat(interceptY.toFixed(4))} r={5} fill="#10b981" stroke="#fff" />
                    <Line type="linear" dataKey="invV" stroke="#38bdf8" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="text-[11px] text-slate-400 mt-2 flex flex-wrap items-center gap-4 border-t border-slate-900 pt-2">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Corte en X: -1/Km = {interceptX.toFixed(4)}</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Corte en Y: 1/Vmax = {interceptY.toFixed(4)}</span>
              </div>
            </div>

          </div>

          {/* Live Kinetic Indicators Grid */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 text-center shadow-xl">
            <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Corte Eje Y (1/Vmax)</span>
              <span className="text-lg font-bold text-emerald-400 font-mono mt-1 block">{interceptY.toFixed(4)}</span>
              <span className="text-[9px] text-slate-500">min/µM</span>
            </div>
            <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Corte Eje X (-1/Km)</span>
              <span className="text-lg font-bold text-sky-400 font-mono mt-1 block">{interceptX.toFixed(4)}</span>
              <span className="text-[9px] text-slate-500">µM⁻¹</span>
            </div>
            <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Pendiente (Km/Vmax)</span>
              <span className="text-lg font-bold text-amber-400 font-mono mt-1 block">{slope.toFixed(4)}</span>
              <span className="text-[9px] text-slate-500">min</span>
            </div>
            <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Turnover (kcat)</span>
              <span className="text-lg font-bold text-purple-400 font-mono mt-1 block">{kcat.toFixed(1)}</span>
              <span className="text-[9px] text-slate-500">min⁻¹ por centro</span>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-slate-900/50 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Eficiencia Catalítica</span>
              <span className="text-lg font-bold text-teal-300 font-mono mt-1 block">{(efficiency).toFixed(2)}</span>
              <span className="text-[9px] text-slate-500">kcat / Km (µM⁻¹min⁻¹)</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
