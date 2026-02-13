
export interface EmployeeDistribution {
  managers: number;
  staff: number;
  workers: number;
}

export interface Showroom {
  id: string;
  name: string;
  region: string;
  employeeDistribution: EmployeeDistribution;
  metrics: KPIMetric[];
}

export interface KPIMetric {
  id: string;
  name: string;
  maxValue: number;
}

export interface EvaluationScore {
  metricId: string;
  value: number;
}

export interface Evaluation {
  id: string;
  showroomId: string;
  day: number; // 1-31
  month: number; // 0-11
  year: number;
  scores: EvaluationScore[];
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  timestamp: number;
}

export type ViewType = 'dashboard' | 'showrooms' | 'evaluation' | 'history' | 'settings';
