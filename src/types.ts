export enum Role {
  ADMIN = "admin",
  OFFICER = "officer"
}

export enum RiskLevel {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  CRITICAL = "Critical"
}

export enum CaseStatus {
  PENDING = "Pending",
  UNDER_REVIEW = "Under Review",
  INSPECTION_SCHEDULED = "Inspection Scheduled",
  RESOLVED = "Resolved"
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface MonitoredLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  status: CaseStatus;
  lastAnalyzed: string;
  vegetationLoss: number; // percentage
  disturbedArea: number; // in hectares
  violationsDetected: string[]; // e.g., ["Vegetation Loss", "Illegal Excavation", "New Access Road"]
  findings: string;
  confidenceScore: number; // 0 to 100
  historicalScoreTrend: { timestamp: string; score: number }[];
}

export interface Alert {
  id: string;
  locationId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  title: string;
  description: string;
  riskLevel: RiskLevel;
  status: CaseStatus;
  timestamp: string;
  escalated: boolean;
}

export interface InspectionReport {
  id: string;
  locationId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  riskScore: number;
  riskLevel: RiskLevel;
  detectedViolations: string[];
  findings: string;
  vegetationLoss: number;
  disturbedArea: number;
  recommendedActions: string[];
  officerName: string;
  timestamp: string;
  satelliteSnapshot: string; // Dynamic Canvas or Static Graphic representational
}
