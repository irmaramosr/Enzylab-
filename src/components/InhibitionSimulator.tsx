import React, { useState, useMemo } from 'react';
import { InhibitionType } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { Sliders, ShieldAlert, Pill, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';

export const InhibitionSimulator: React.FC = () => {
  const [inhType, setInhType] = useState<InhibitionType>('competitive');
  const [inhConc, setInhConc] = useState<number>(18);
  const [ki, setKi] = useState<number>(10);

  // Fixed baseline enzyme parameters for clear comparative pedagogical visualization
  const VmaxBase = 120;
  const KmBase = 30;

  // Thermodynamic factor alpha
  const alpha = 1 + (inhConc / ki);

  // Calculate apparent parameters
  const { VmaxApp, KmApp } = useMemo(() => {
    if (inhType === 'none') {
      return { VmaxApp: VmaxBase, KmApp: KmBase };
    }
    if (inhType === 'competitive') {
      // Vmax unchanged, Km increases by factor alpha
      return { VmaxApp: VmaxBase, KmApp: KmBase * alpha };
    }
    if (inhType === 'noncompetitive') {
      // Vmax decreases by factor alpha, Km unchanged
      return { VmaxApp: VmaxBase / alpha, KmApp: KmBase };
    }
    if (inhType === 'uncompetitive') {
      // Both Vmax and Km decrease proportionally by factor alpha
      return { VmaxApp: VmaxBase / alpha, KmApp: KmBase / alpha };
    }
    if (inhType === 'mixed') {
      // Vmax decreases by alpha, Km increases or shifts
      const alphaPrime = 1 + (inhConc / (ki * 1.8));
      return { VmaxApp: VmaxBase / alphaPrime, KmApp: KmBase * (alpha / alphaPrime) };
    }
    return { VmaxApp: VmaxBase, KmApp: KmBase };
  }, [inhType, inhConc, ki, alpha]);

  // Generate Michaelis-Menten comparative dataset
  const mmData = useMemo(() => {
    const data = [];
    for (let s = 0; s <= 150; s += 3) {
      const vControl = (VmaxBase * s) / (KmBase + s);
      const vInhibited = inhType === 'none' ? vControl : (VmaxApp * s) / (KmApp + s);
      data.push({
        s,
        Control: parseFloat(vControl.toFixed(2)),
        Inhibida: parseFloat(vInhibited.toFixed(2))
      });
    }
    return data;
  }, [inhType, VmaxApp, KmApp]);

  // Generate Lineweaver-Burk comparative dataset
  const lbData = useMemo(() => {
    const data = [];
    const minLimitX = Math.min(-1 / KmBase, -1 / KmApp);
    const step = (0.16 - minLimitX * 1.15) / 45;

    for (let invS = minLimitX * 1.15; invS <= 0.16; invS += step) {
      if (Math.abs(invS) < 0.0008) continue;
      const s = 1 / invS;

      const vControl = (VmaxBase * s) / (KmBase + s);
      const row: any = { invS: parseFloat(invS.toFixed(4)) };

      if (vControl > 0 && 1 / vControl <= 0.16) {
        row.Control = parseFloat((1 / vControl).toFixed(4));
      }

      if (inhType !== 'none') {
        const vInh = (VmaxApp * s) / (KmApp + s);
        if (vInh > 0 && 1 / vInh <= 0.16) {
          row.Inhibida = parseFloat((1 / vInh).toFixed(4));
        }
      }

      if (row.Control !== undefined || row.Inhibida !== undefined) {
        data.push(row);
      }
    }
    return data;
  }, [inhType, VmaxApp, KmApp]);

  const explanations: Record<InhibitionType, { title: string; desc: string; clinical: string }> = {
    none: {
      title: 'Cinética Basal (Sin Inhibición)',
      desc: 'En ausencia de efectores químicos o fármacos inhibidores, la enzima opera a su máxima capacidad nativa dictada exclusivamente por su conformación tridimensional de control.',
      clinical: 'Control experimental de referencia (100% de recambio catalítico disponible).'
    },
    competitive: {
      title: 'Inhibición Competitiva (Reversible)',
      desc: 'El inhibidor farmacológico compite molecularmente con el sustrato por ocupar el mismo Sitio Activo de la enzima libre [E]. Al elevar drásticamente [S], el sustrato desplaza por acción de masas al fármaco, logrando alcanzar idéntica Vmax.',
      clinical: 'Ejemplo clínico: Las Estatinas (atorvastatina) inhiben competitivamente la HMG-CoA reductasa en la biosíntesis del colesterol. El Metorexato inhibe a la Dihidrofolato reductasa en oncología.'
    },
    noncompetitive: {
      title: 'Inhibición No Competitiva (Alostérica Pura)',
      desc: 'El fármaco o toxina se acopla a un Sitio Alostérico diferente al centro catalítico. Tiene idéntica afinidad tanto por la enzima libre [E] como por el complejo [ES]. Disminuye la capacidad catalítica total (Vmax) sin alterar la afinidad por el sustrato (Km constante).',
      clinical: 'Ejemplo tóxico: Los metales pesados (plomo, mercurio) se unen reversiblemente o irreversiblemente a grupos sulfhidrilo lejanos al sitio activo inactivando enzimas clave de la síntesis del hemo.'
    },
    uncompetitive: {
      title: 'Inhibición Acompetitiva (Uncompetitive)',
      desc: 'El inhibidor posee afinidad exclusiva por el complejo Enzima-Sustrato [ES] una vez formado. Bloquea la liberación del producto final. Disminuye simultáneamente tanto la Vmax como la Km en el mismo factor α, produciendo rectas estrictamente paralelas en Lineweaver-Burk.',
      clinical: 'Ejemplo clínico: El Litio inhibe acompetitivamente a la inositol monofosfatasa en el tratamiento del trastorno bipolar. El Glifosato inhibe a la EPSP sintasa vegetal.'
    },
    mixed: {
      title: 'Inhibición Mixta (No Competitiva Mixta)',
      desc: 'El inhibidor se une al sitio alostérico pero posee diferente afinidad por la enzima libre [E] (constante Ki) frente al complejo [ES] (constante Ki\'). Disminuye Vmax y modifica el Km aparente.',
      clinical: 'Frecuente en moduladores alostéricos alosterismo de complejos multienzimáticos.'
    }
  };

  const currentExp = explanations[inhType];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Control Sidebar */}
        <div className="lg:col-span-4 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-5 space-y-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase font-mono flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5" /> Farmacología y Modulación
              </span>
              <h2 className="text-xl font-bold text-white mt-1 font-serif">Cinética de Inhibición</h2>
              <p className="text-xs text-slate-400 mt-1">
                Simula el efecto de fármacos e inhibidores reversibles sobre las curvas de saturación y dobles recíprocos.
              </p>
            </div>

            {/* Mechanism Selector */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Mecanismo del Fármaco / Inhibidor:
              </label>
              <select
                value={inhType}
                onChange={(e) => setInhType(e.target.value as InhibitionType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors cursor-pointer font-semibold"
              >
                <option value="none">Sin Inhibidor (Control Basal)</option>
                <option value="competitive">Inhibición Competitiva (Aumenta Km)</option>
                <option value="noncompetitive">Inhibición No Competitiva (Disminuye Vmax)</option>
                <option value="uncompetitive">Inhibición Acompetitiva (Rectas Paralelas)</option>
                <option value="mixed">Inhibición Mixta</option>
              </select>
            </div>

            {/* Inhibitor Sliders */}
            {inhType !== 'none' && (
              <div className="space-y-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800/70 animate-in fade-in duration-200">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-200">Concentración de Inhibidor [I]</span>
                    <span className="text-amber-400 font-mono text-sm font-bold">{inhConc} µM</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="80"
                    step="1"
                    value={inhConc}
                    onChange={(e) => setInhConc(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Dosis o nivel tisular del compuesto farmacológico o toxina.
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-200">Constante de Disociación Ki</span>
                    <span className="text-amber-400 font-mono text-sm font-bold">{ki} µM</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="1"
                    value={ki}
                    onChange={(e) => setKi(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Afinidad intrínseca del inhibidor por la enzima ($K_i$). Menor valor = fármaco más potente.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Diagnostic Molecular Box */}
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-4 space-y-2 mt-4">
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
              Diagnóstico Molecular: {currentExp.title}
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentExp.desc}
            </p>
            <div className="bg-amber-950/20 border border-amber-500/20 p-2.5 rounded-lg mt-2 text-[11px] text-amber-200/90">
              <strong>Aplicación Clínica:</strong> {currentExp.clinical}
            </div>
          </div>
        </div>

        {/* Right Comparative Charts & Summary Table Area */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            
            {/* Chart 1: Saturation Comparison */}
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
              <div className="mb-3">
                <h3 className="font-bold text-white text-base font-serif">Curvas de Saturación Superpuestas</h3>
                <p className="text-[11px] text-slate-400">Control nativo (verde) vs Enzima modulada por fármaco (ámbar)</p>
              </div>

              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mmData} margin={{ top: 10, right: 15, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="s" stroke="#64748b" fontSize={10} label={{ value: '[S] (µM)', position: 'bottom', offset: 5, fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis stroke="#64748b" fontSize={10} domain={[0, VmaxBase * 1.1]} label={{ value: 'v (µM/min)', angle: -90, position: 'insideLeft', offset: 15, fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="Control" stroke="#10b981" strokeWidth={3} dot={false} name="Basal (Control)" />
                    {inhType !== 'none' && (
                      <Line type="monotone" dataKey="Inhibida" stroke="#f59e0b" strokeWidth={3} strokeDasharray="6 4" dot={false} name="Inhibida" />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Double Reciprocal Lineweaver-Burk */}
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl">
              <div className="mb-3">
                <h3 className="font-bold text-white text-base font-serif">Diagnóstico Recíproco (Lineweaver-Burk)</h3>
                <p className="text-[11px] text-slate-400">
                  {inhType === 'competitive'
                    ? 'Cruce en eje Y (Vmax constante)'
                    : inhType === 'noncompetitive'
                    ? 'Cruce en eje X (Km constante)'
                    : inhType === 'uncompetitive'
                    ? 'Rectas estrictamente paralelas'
                    : 'Representación matemática lineal'}
                </p>
              </div>

              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lbData} margin={{ top: 10, right: 15, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="invS" type="number" domain={['dataMin', 'dataMax']} stroke="#64748b" fontSize={10} label={{ value: '1/[S] (µM⁻¹)', position: 'bottom', offset: 5, fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis stroke="#64748b" fontSize={10} label={{ value: '1/v (min/µM)', angle: -90, position: 'insideLeft', offset: 15, fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                    <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                    <ReferenceLine y={0} stroke="#475569" strokeWidth={1.5} />
                    <Line type="linear" dataKey="Control" stroke="#10b981" strokeWidth={3} dot={false} name="Basal (Control)" />
                    {inhType !== 'none' && (
                      <Line type="linear" dataKey="Inhibida" stroke="#f59e0b" strokeWidth={3} strokeDasharray="6 4" dot={false} name="Inhibida" />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Comparative Summary Parameters Box */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              Resumen Cuantitativo de Modulación Catalítica
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/70">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Vmax Aparente</span>
                <span className="text-lg font-bold text-amber-400 font-mono mt-0.5 block">
                  {VmaxApp.toFixed(1)} <span className="text-xs font-normal text-slate-400">µM/min</span>
                </span>
                <span className="text-[10px] text-slate-500">
                  {VmaxApp < VmaxBase ? `↓ Disminuyó un ${((1 - VmaxApp/VmaxBase)*100).toFixed(0)}%` : 'Sin variación respecto al basal'}
                </span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/70">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Km Aparente</span>
                <span className="text-lg font-bold text-amber-400 font-mono mt-0.5 block">
                  {KmApp.toFixed(1)} <span className="text-xs font-normal text-slate-400">µM</span>
                </span>
                <span className="text-[10px] text-slate-500">
                  {KmApp > KmBase ? `↑ Aumentó un ${((KmApp/KmBase - 1)*100).toFixed(0)}%` : KmApp < KmBase ? `↓ Disminuyó (${KmApp.toFixed(1)} µM)` : 'Afinidad inalterada'}
                </span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/70">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Factor Alostérico (α)</span>
                <span className="text-lg font-bold text-teal-300 font-mono mt-0.5 block">
                  {inhType === 'none' ? '1.00' : alpha.toFixed(2)}
                </span>
                <span className="text-[10px] text-slate-500">α = 1 + [I] / Ki</span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/70">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Eficacia Residual</span>
                <span className="text-lg font-bold text-purple-400 font-mono mt-0.5 block">
                  {inhType === 'none' ? '100%' : `${((VmaxApp / KmApp) / (VmaxBase / KmBase) * 100).toFixed(1)}%`}
                </span>
                <span className="text-[10px] text-slate-500">Eficiencia aparente comparada</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
