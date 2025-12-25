
export enum SafetyLevel {
  I = 'I',
  II = 'II',
  III = 'III'
}

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
  label: string;
}

export interface CrackAnalysis {
  length: string;
  width: string;
  area: string;
  location: string;
  orientation: string; // 裂缝走向：水平、垂直、斜向、网状
  healthScore: number; // 结构健康评分 0-100
  safetyLevel: SafetyLevel;
  safetyLevelName: string;
  status: string;
  description: string;
  recommendation: string;
  maintenancePlan: string[]; // 具体的矫正/维修步骤
  timestamp: string;
  imageUrl?: string;
  detectedCracks: BoundingBox[];
}
