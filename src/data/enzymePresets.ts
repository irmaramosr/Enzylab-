import { EnzymePreset, QuizQuestion } from '../types';

export const ENZYME_PRESETS: EnzymePreset[] = [
  {
    id: 'hexokinase',
    name: 'Hexoquinasa Cerebral (HK I)',
    ecNumber: 'EC 2.7.1.1',
    class: '2. Transferasas',
    substrate: 'D-Glucosa + ATP',
    tissueOrOrganism: 'Cerebro / Músculo humano',
    description: 'Enzima constitutiva con altísima afinidad por la glucosa (Km muy bajo ~0.05 - 0.1 mM aparente reescalado para visualización a 15 µM). Permite al cerebro captar glucosa incluso en estados de hipoglicemia severa.',
    clinicalSignificance: 'Regulada alostéricamente por su producto (Glucosa-6-fosfato). Su inhibición o deficiencia causa disfunción energética neuronal.',
    defaultVmax: 110,
    defaultKm: 15,
    defaultEt: 2.5
  },
  {
    id: 'glucokinase',
    name: 'Glucoquinasa Hepática (HK IV)',
    ecNumber: 'EC 2.7.1.2',
    class: '2. Transferasas',
    substrate: 'D-Glucosa + ATP',
    tissueOrOrganism: 'Hígado y Células Beta Pancreáticas',
    description: 'Baja afinidad por la glucosa (Km elevado ~10 mM aparente reescalado a 65 µM). Actúa como sensor de glucosa sistémica tras la ingesta de carbohidratos.',
    clinicalSignificance: 'Mutaciones en esta enzima causan diabetes tipo MODY-2 (Diabetes juvenil de inicio maduro por defecto en el sensor pancreático).',
    defaultVmax: 220,
    defaultKm: 65,
    defaultEt: 4.0
  },
  {
    id: 'chymotrypsin',
    name: 'Quimiotripsina A',
    ecNumber: 'EC 3.4.21.1',
    class: '3. Hidrolasas',
    substrate: 'Péptidos (enlaces aromáticos Phe/Trp/Tyr)',
    tissueOrOrganism: 'Páncreas / Duodeno humano',
    description: 'Serina proteasa clásica con tríada catalítica (Ser195, His57, Asp102). Utiliza catálisis covalente y catálisis ácido-base general para escindir enlaces peptídicos.',
    clinicalSignificance: 'Su activación prematura en el acino pancreático desencadena pancreatitis aguda necrotizante.',
    defaultVmax: 160,
    defaultKm: 40,
    defaultEt: 3.0
  },
  {
    id: 'ldh',
    name: 'Lactato Deshidrogenasa (LDH-1)',
    ecNumber: 'EC 1.1.1.27',
    class: '1. Oxidorreductasas',
    substrate: 'Piruvato + NADH + H⁺',
    tissueOrOrganism: 'Miocardio y Eritrocitos',
    description: 'Cataliza la reducción reversible del piruvato a lactato en la glucólisis anaerobia regenerando NAD⁺.',
    clinicalSignificance: 'Marcador clásico de daño tisular e infarto agudo de miocardio (isozimas cardíacas elevadas en suero).',
    defaultVmax: 140,
    defaultKm: 28,
    defaultEt: 3.5
  },
  {
    id: 'catalase',
    name: 'Catalasa Peroxisomal',
    ecNumber: 'EC 1.11.1.6',
    class: '1. Oxidorreductasas',
    substrate: 'Peróxido de Hidrógeno (H₂O₂)',
    tissueOrOrganism: 'Eritrocitos e Hígado',
    description: 'Una de las enzimas más eficientes conocidas en la naturaleza con un kcat cercano a 40,000,000 s⁻¹. Protege a la célula del estrés oxidativo severo.',
    clinicalSignificance: 'La acatalasemia (enfermedad de Takahara) provoca gangrena progresiva y ulceración de mucosas por acumulación de H₂O₂.',
    defaultVmax: 240,
    defaultKm: 20,
    defaultEt: 1.0
  }
];

export const EC_CLASSES = [
  {
    id: 'ec1',
    code: 'EC 1',
    name: 'Oxidorreductasas',
    color: 'from-blue-500 to-indigo-600',
    borderColor: 'border-blue-500/30',
    mechanism: 'Reacciones de transferencia de electrones, equivalentes de reducción (H⁺ y e⁻) o átomos de oxígeno entre una molécula donadora y una aceptora.',
    examples: 'Deshidrogenasas (LDH), Oxidasas (Citocromo c oxidasa), Peroxidasas y Catalasas.',
    rxnTemplate: 'A⁻ + B ⇌ A + B⁻  |  AH₂ + B ⇌ A + BH₂'
  },
  {
    id: 'ec2',
    code: 'EC 2',
    name: 'Transferasas',
    color: 'from-emerald-500 to-teal-600',
    borderColor: 'border-emerald-500/30',
    mechanism: 'Transferencia de grupos funcionales específicos (metilo, glicosilo, fosfato, amino) desde una molécula donadora hacia una aceptora.',
    examples: 'Quinasas (Hexoquinasa), Transaminasas (ALT, AST), Polimerasas.',
    rxnTemplate: 'A-X + B ⇌ A + B-X'
  },
  {
    id: 'ec3',
    code: 'EC 3',
    name: 'Hidrolasas',
    color: 'from-cyan-500 to-sky-600',
    borderColor: 'border-cyan-500/30',
    mechanism: 'Escisión o ruptura hidrolítica de enlaces químicos (C-O, C-N, C-C, fosfodiéster) mediante la adición nucleofílica de una molécula de agua.',
    examples: 'Proteasas (Quimiotripsina, Tripsina), Amilasas, Lipasas, Fosfatasas.',
    rxnTemplate: 'A-B + H₂O ⇌ A-OH + B-H'
  },
  {
    id: 'ec4',
    code: 'EC 4',
    name: 'Liasas',
    color: 'from-amber-500 to-orange-600',
    borderColor: 'border-amber-500/30',
    mechanism: 'Ruptura no hidrolítica ni oxidativa de enlaces C-C, C-O, C-N o C-S dejando dobles enlaces, o bien adición de grupos a dobles enlaces.',
    examples: 'Descarboxilasas (Piruvato descarboxilasa), Aldolasas, Anhidrasa carbónica.',
    rxnTemplate: 'A-B ⇌ A=B + X  ó  A=B + X-Y ⇌ A(X)-B(Y)'
  },
  {
    id: 'ec5',
    code: 'EC 5',
    name: 'Isomerasas',
    color: 'from-purple-500 to-fuchsia-600',
    borderColor: 'border-purple-500/30',
    mechanism: 'Reordenamiento espacial, geométrico u óptico intramolecular de átomos o grupos funcionales dentro de una misma molécula sin cambiar su fórmula molecular.',
    examples: 'Triosa fosfato isomerasa (TPI), Fosfoglucosa isomerasa, Mutasas.',
    rxnTemplate: 'A ⇌ Isómero de A'
  },
  {
    id: 'ec6',
    code: 'EC 6',
    name: 'Ligasas (Sintasas)',
    color: 'from-rose-500 to-red-600',
    borderColor: 'border-rose-500/30',
    mechanism: 'Formación o síntesis de enlaces covalentes (C-C, C-S, C-O, C-N) entre dos moléculas acoplada a la hidrólisis altamente exergónica de ATP o NTPs afines.',
    examples: 'ADN Ligasa, Piruvato carboxilasa, Aminoacil-ARNt sintetasas.',
    rxnTemplate: 'A + B + ATP ⇌ A-B + ADP + Pi'
  },
  {
    id: 'ec7',
    code: 'EC 7',
    name: 'Translocasas',
    color: 'from-violet-500 to-indigo-700',
    borderColor: 'border-violet-500/30',
    mechanism: 'Movimiento vectorial catalizado de iones o moléculas a través de membranas biológicas o su separación en compartimentos celulares.',
    examples: 'ATPasa Na⁺/K⁺ (Bomba de sodio-potasio), ATP sintasa mitocondrial.',
    rxnTemplate: 'Soluto[lado 1] + ATP ⇌ Soluto[lado 2] + ADP + Pi'
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Cinética Básica',
    difficulty: 'Fácil',
    question: '¿Cuál de las siguientes afirmaciones define con rigurosidad matemática el concepto de la Constante de Michaelis (Km)?',
    options: [
      'Es la velocidad máxima teórica en condiciones extremas de saturación de enzima por sustrato.',
      'Es la concentración molar de sustrato [S] a la cual la velocidad inicial de la reacción alcanza exactamente la mitad de la velocidad máxima (Vmax / 2).',
      'Es la constante termodinámica de afinidad directa entre el cofactor alostérico de la enzima y su ligando primario.',
      'Representa el número absoluto de moléculas de sustrato transformadas en producto por cada sitio activo por segundo.'
    ],
    answer: 1,
    rationale: 'Por definición en la ecuación v = (Vmax * [S]) / (Km + [S]), si sustituimos [S] = Km, obtenemos v = (Vmax * Km) / (2Km) = Vmax / 2. Km refleja inversamente la afinidad aparente del sustrato por el sitio activo.'
  },
  {
    id: 2,
    category: 'Linealizaciones',
    difficulty: 'Intermedio',
    question: 'En la gráfica de dobles recíprocos de Lineweaver-Burk (1/v vs 1/[S]), ¿qué representa físicamente la intersección de la recta con el eje horizontal de abscisas (Eje X)?',
    options: [
      'El recíproco positivo de la velocidad máxima teórica (1/Vmax).',
      'El recíproco negativo del valor de la constante de Michaelis (-1/Km).',
      'La pendiente catalítica del sistema dada por Km / Vmax.',
      'La concentración de sustrato necesaria para saturar el 100% de la enzima.'
    ],
    answer: 1,
    rationale: 'Al despejar 1/v = 0 en la ecuación lineal de Lineweaver-Burk (1/v = (Km/Vmax)*(1/[S]) + 1/Vmax), obtenemos que 0 = (Km/Vmax)*(1/[S]) + 1/Vmax -> 1/[S] = -1/Km. Por tanto, el corte en el eje X es -1/Km.'
  },
  {
    id: 3,
    category: 'Inhibición Farmacológica',
    difficulty: 'Intermedio',
    question: 'Al tratar a un paciente dislipidémico con una estatina (inhibidor competitivo de la HMG-CoA reductasa), ¿cómo cambian las constantes aparentes del perfil enzimático?',
    options: [
      'El Km aparente se incrementa significativamente, mientras que la Vmax aparente permanece inalterada en altas concentraciones de sustrato.',
      'El Km aparente disminuye, al tiempo que la Vmax aparente disminuye en la misma proporción geométrica.',
      'Ambos parámetros cinéticos (Km aparente y Vmax aparente) permanecen rigurosamente constantes.',
      'El Km aparente no sufre variación alguna, mientras que la Vmax aparente decrece proporcionalmente a la concentración del inhibidor.'
    ],
    answer: 0,
    rationale: 'Un inhibidor competitivo compite por el mismo sitio activo que el sustrato. Al elevar suficiente la concentración de sustrato [S], se desplaza por completo al inhibidor, por lo que Vmax aparente no cambia. Sin embargo, se requiere más sustrato para alcanzar Vmax/2, aumentando el Km aparente (Km * (1 + [I]/Ki)).'
  },
  {
    id: 4,
    category: 'Mecanismos e Inhibición',
    difficulty: 'Avanzado',
    question: 'En un ensayo de laboratorio sobre inhibición acompetitiva (uncompetitive inhibition), molecularmente el inhibidor posee especificidad y afinidad exclusiva por:',
    options: [
      'El sitio activo libre de la enzima [E], impidiendo la entrada inicial del sustrato.',
      'El sitio alostérico de la enzima libre [E] sin requerir acoplamiento previo de sustrato.',
      'Única y exclusivamente el complejo binario Enzima-Sustrato [ES] ya formado.',
      'Cualquier ion metálico disociado presente en el amortiguador acuoso de la reacción.'
    ],
    answer: 2,
    rationale: 'En la inhibición acompetitiva (uncompetitive), el sitio de unión al inhibidor sólo se genera o expone tras el cambio conformacional inducido por la unión previa del sustrato a la enzima para formar el complejo [ES]. Esto reduce tanto Vmax como Km en el mismo factor α.'
  },
  {
    id: 5,
    category: 'Clasificación EC',
    difficulty: 'Fácil',
    question: 'La enzima Quimiotripsina pancreática (EC 3.4.21.1), cuya función biológica es escindir enlaces peptídicos utilizando una molécula de agua, se clasifica sistemáticamente en la clase:',
    options: [
      'EC 1: Oxidorreductasas',
      'EC 2: Transferasas',
      'EC 3: Hidrolasas',
      'EC 4: Liasas'
    ],
    answer: 2,
    rationale: 'Todas las enzimas que rompen enlaces covalentes mediante la adición hidrolítica de agua pertenecen a la clase EC 3 (Hidrolasas). La Quimiotripsina es una peptidasa (hidrolasa de péptidos).'
  },
  {
    id: 6,
    category: 'Termodinámica Catalítica',
    difficulty: 'Avanzado',
    question: '¿Qué efecto termodinámico real ejerce una enzima sobre la variación de energía libre de Gibbs total (ΔG°) de la reacción catalizada?',
    options: [
      'Disminuye drásticamente el ΔG° convirtiendo reacciones endotérmicas en altamente exergónicas.',
      'No altera en absoluto el ΔG° ni el equilibrio final de la reacción; únicamente disminuye la energía de activación (ΔG‡) del estado de transición.',
      'Aumenta la energía del estado fundamental del producto para acelerar la constante de equilibrio.',
      'Invierte la dirección termodinámica espontánea de la reacción independiente del cociente de reacción.'
    ],
    answer: 1,
    rationale: 'Un catalizador jamás altera la termodinámica neta ni la constante de equilibrio Keq de una reacción. Su función única es estabilizar el estado de transición disminuyendo la energía de activación (ΔG‡), acelerando tanto la reacción directa como la inversa por igual.'
  }
];
