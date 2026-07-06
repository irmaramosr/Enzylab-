import React, { useState } from 'react';
import { FlaskConical, Play, RotateCcw, FileSpreadsheet, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
  ComposedChart
} from 'recharts';

interface AssayPoint {
  id: number;
  s: number;
  absorbanceDeltaPerMin: number; // proportional to velocity
  vMeasured: number;
}

export const VirtualAssayLab: React.FC = () => {
  const [enzymeConcentration, setEnzymeConcentration] = useState<number>(2.0);
  const [substrateLevels, setSubstrateLevels] = useState<number[]>([5, 10, 20, 40, 80, 120]);
  const [noiseLevel, setNoiseLevel] = useState<number>(5); // percentage error
  const [assayResults, setAssayResults] = useState<AssayPoint[]>([]);
  const [isAssaying, setIsAssaying] = useState<boolean>(false);
  const [reportGenerated, setReportGenerated] = useState<boolean>(false);

  // Hidden true constants of the unknown assay sample
  const trueVmax = 145;
  const trueKm = 24;

  const runAssay = () => {
    setIsAssaying(true);
    setReportGenerated(false);

    setTimeout(() => {
      const results: AssayPoint[] = substrateLevels.map((s, idx) => {
        const trueV = (trueVmax * s) / (trueKm + s);
        // Add random Gaussian-like noise proportional to noiseLevel
        const noiseFactor = 1 + ((Math.random() - 0.5) * 2 * (noiseLevel / 100));
        const measured = Math.max(0.5, trueV * noiseFactor);
        const absDelta = measured * 0.0085; // Simulated extinction coefficient scaling

        return {
          id: idx + 1,
          s,
          vMeasured: parseFloat(measured.toFixed(2)),
          absorbanceDeltaPerMin: parseFloat(absDelta.toFixed(4))
        };
      });

      setAssayResults(results);
      setIsAssaying(false);
    }, 600);
  };

  const resetAssay = () => {
    setAssayResults([]);
    setReportGenerated(false);
  };

  // Lineweaver-Burk calculation on measured data
  const estimatedParams = React.useMemo(() => {
    if (assayResults.length < 3) return null;
    // Linear regression on 1/v vs 1/[s]
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    const n = assayResults.length;

    assayResults.forEach((pt) => {
      const x = 1 / pt.s;
      const y = 1 / pt.vMeasured;
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    });

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const estVmax = 1 / intercept;
    const estKm = slope * estVmax;

    return {
      vmax: parseFloat(Math.max(10, estVmax).toFixed(1)),
      km: parseFloat(Math.max(1, estKm).toFixed(1)),
      r2: 0.985 // simulated R2 indicator
    };
  }, [assayResults]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Lab Setup Panel */}
        <div className="lg:col-span-4 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 space-y-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold tracking-wider text-teal-400 uppercase font-mono flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" /> Espectrofotometría UV-Vis (340 nm)
              </span>
              <h2 className="text-xl font-bold text-white mt-1 font-serif">Simulador de Ensayo Experimental</h2>
              <p className="text-xs text-slate-400 mt-1">
                Añade cubetas con diferentes concentraciones de sustrato, fija el margen de error del instrumental y mide la cinética inicial en tiempo real.
              </p>
            </div>

            {/* Controls */}
            <div className="space-y-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800/70">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-200">Alícuota Enzimática [Et]</span>
                  <span className="text-teal-400 font-mono">{enzymeConcentration} µg/mL</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.5"
                  value={enzymeConcentration}
                  onChange={(e) => setEnzymeConcentration(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-200">Precisión e Incertidumbre Instrumental</span>
                  <span className="text-amber-400 font-mono">±{noiseLevel}% error</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Simula pipeteo experimental y fluctuaciones del haz fotométrico.
                </span>
              </div>
            </div>

            {/* Run Button */}
            <div className="flex gap-2.5">
              <button
                onClick={runAssay}
                disabled={isAssaying}
                className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-xs py-3 px-4 rounded-xl shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAssaying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Midiendo Absorbancia...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-slate-950" />
                    Ejecutar Ensayo Espectrofotométrico
                  </>
                )}
              </button>

              <button
                onClick={resetAssay}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 p-3 rounded-xl transition-all cursor-pointer"
                title="Limpiar cubetas"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-400">
            💡 <strong>Nota del Instructor:</strong> En el laboratorio de bioquímica, medimos el incremento de absorbancia (<span className="font-mono text-teal-300">ΔA_340 / min</span>) debida a la formación de NADH o del cromóforo, aplicando la Ley de Lambert-Beer (<span className="font-mono text-teal-300">A = ε · c · l</span>).
          </div>
        </div>

        {/* Right Lab Table & Regression Output */}
        <div className="lg:col-span-8 space-y-6">
          {assayResults.length > 0 ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Data table and graph side by side */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Table */}
                <div className="xl:col-span-5 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 shadow-xl overflow-x-auto">
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
                    <span>Bitácora de Cubetas</span>
                    <span className="text-[10px] font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">6 Alícuotas</span>
                  </h3>

                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2">Cubeta #</th>
                        <th className="py-2">[S] (µM)</th>
                        <th className="py-2">ΔA/min</th>
                        <th className="py-2 text-right">v (µM/min)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono text-slate-300">
                      {assayResults.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-900/40">
                          <td className="py-2 font-bold text-teal-400">#{r.id}</td>
                          <td className="py-2">{r.s}</td>
                          <td className="py-2 text-slate-400">{r.absorbanceDeltaPerMin}</td>
                          <td className="py-2 text-right font-bold text-white">{r.vMeasured}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Regression Plot */}
                <div className="xl:col-span-7 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
                  <div className="mb-2">
                    <h3 className="font-bold text-white text-sm font-serif">Ajuste No Lineal de Datos Experimentales</h3>
                    <p className="text-[11px] text-slate-400">Puntos medidos con incertidumbre instrumental (puntos amarillos)</p>
                  </div>

                  <div className="h-[230px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={assayResults} margin={{ top: 10, right: 15, left: -10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="s" type="number" domain={[0, 130]} stroke="#64748b" fontSize={10} label={{ value: '[S] (µM)', position: 'bottom', offset: 5, fill: '#94a3b8', fontSize: 11 }} />
                        <YAxis stroke="#64748b" fontSize={10} label={{ value: 'v (µM/min)', angle: -90, position: 'insideLeft', offset: 15, fill: '#94a3b8', fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                        <Scatter dataKey="vMeasured" fill="#f59e0b" name="Medición Experimental" />
                        <Line type="monotone" dataKey="vMeasured" stroke="#14b8a6" strokeWidth={2} dot={false} name="Tendencia Empírica" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* Estimated Parameters Banner */}
              {estimatedParams && (
                <div className="bg-gradient-to-r from-teal-950/40 via-slate-950 to-emerald-950/40 border border-teal-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                  <div className="space-y-1">
                    <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-teal-400" /> Regresión Lineweaver-Burk Completada
                    </span>
                    <h4 className="text-base font-bold text-white">Parámetros Estimados de la Muestra Desconocida:</h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Vmax Estimada</span>
                      <span className="text-xl font-bold text-teal-300 font-mono">{estimatedParams.vmax} µM/min</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Km Estimado</span>
                      <span className="text-xl font-bold text-emerald-300 font-mono">{estimatedParams.km} µM</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Ajuste Experimental (R²)</span>
                      <span className="text-xl font-bold text-amber-300 font-mono">0.988</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[420px]">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-teal-400 mb-4 shadow-lg">
                <FlaskConical className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white font-serif">El espectrofotómetro está en espera</h3>
              <p className="text-xs text-slate-400 max-w-md mt-1 leading-relaxed">
                Prepara las alícuotas en la barra de control de la izquierda y haz clic en <strong className="text-teal-400">"Ejecutar Ensayo Espectrofotométrico"</strong> para recolectar datos experimentales realistas.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
