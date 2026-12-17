export type DiagnosticCategory = "auto" | "appliance" | "car" | "home_systems";

export type ResultCategory = "appliance" | "car" | "home_systems";

export type SeverityLevel = "safe_diy" | "caution" | "danger";

export interface DiagnosisResult {
  id: string;
  title: string;
  detectedCodeOrSymbol?: string;
  category: ResultCategory;
  severity: SeverityLevel;
  severityLabel: string;
  confidence: number; // 0-100
  summary: string;
  possibleCauses: string[];
  safetyWarnings: string[];
  diyPossible: boolean;
  diyTimeMinutes?: string;
  toolsNeeded: string[];
  diySteps: string[];
  needsTechnicianReason?: string;
  technicianShield: {
    probablePart: string;
    estimatedCostEgp: string;
    questionsToAsk: string[];
    overchargeRedFlags: string[];
  };
  source: "gemini" | "demo";
  inputPreview?: string;
  createdAt: string;
}

export interface DemoCase {
  id: string;
  badge: string;
  category: ResultCategory;
  visualType:
    | "washer_oe"
    | "check_engine"
    | "oil_pressure"
    | "ac_noise"
    | "plumbing_leak"
    | "breaker_trip";
  shortTitle: string;
  subtitle: string;
  inputDescription: string;
  result: Omit<DiagnosisResult, "id" | "createdAt">;
}

export interface DiagnoseRequestPayload {
  category: DiagnosticCategory;
  description?: string;
  imageBase64?: string;
  imageMimeType?: string;
  audioBase64?: string;
  audioMimeType?: string;
  apiKey?: string;
  preferDemo?: boolean;
}

export interface FollowUpMessage {
  role: "user" | "assistant";
  text: string;
}

export interface FollowUpRequestPayload {
  diagnosis: DiagnosisResult;
  messages: FollowUpMessage[];
  question: string;
  apiKey?: string;
}
