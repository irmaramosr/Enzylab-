export type TabType = 'teoria' | 'simulador' | 'regulacion' | 'laboratorio' | 'evaluacion';

export type InhibitionType = 'none' | 'competitive' | 'noncompetitive' | 'uncompetitive' | 'mixed';

export interface KineticParams {
  vmax: number;      // µM/min
  km: number;        // µM
  et: number;        // Total enzyme concentration µM
}

export interface InhibitionParams {
  type: InhibitionType;
  i: number;         // Inhibitor concentration µM
  ki: number;        // Inhibitor dissociation constant µM
  alphaPrime?: number; // For mixed inhibition
}

export interface EnzymePreset {
  id: string;
  name: string;
  ecNumber: string;
  class: string;
  substrate: string;
  tissueOrOrganism: string;
  description: string;
  clinicalSignificance: string;
  defaultVmax: number;
  defaultKm: number;
  defaultEt: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  category: string;
  difficulty: 'Fácil' | 'Intermedio' | 'Avanzado';
  options: string[];
  answer: number;
  rationale: string;
}

export interface AssayDataPoint {
  s: number;         // Substrate concentration [S]
  vTrue: number;     // Theoretical velocity
  vMeasured: number; // Measured velocity with experimental variance
}
