/**
 * AI Career Recommendations Types
 * PlacementPilot AI
 */

export const VALID_CAREER_DOMAINS = [
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Software Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Mobile App Developer",
  "AI Engineer",
  "Machine Learning Engineer",
  "Data Analyst",
  "Data Engineer",
  "QA Engineer",
  "Product Engineer",
  "Cyber Security Analyst",
  "Site Reliability Engineer",
] as const;

export type ValidCareerDomain = (typeof VALID_CAREER_DOMAINS)[number];

export interface CareerRecommendationAiOutput {
  careerName: string;
  matchScore: number;
  confidence: number;
  industryDemand: number;
  salaryRange: string;
  strengths: string[];
  missingSkills: string[];
  growthPotential: string;
  reason: string;
  nextSteps: string[];
  learningPriority: string;
}

export interface CareerRecommendationItem {
  id: string;
  userId: string;
  resumeId?: string | null;
  careerName: string;
  matchScore: number;
  confidenceScore: number;
  industryDemand: number;
  growthPotential: string;
  salaryRange: string;
  reason: string;
  strengths: string[];
  missingSkills: string[];
  nextSteps: string[];
  learningPriority?: string | null;
  createdAt: string | Date;

  // Legacy compatibility fields
  domain?: string | null;
  readinessScore?: number | null;
  suggestions?: string[] | null;
}

export interface CareerOverviewStats {
  topCareer: string;
  topMatchScore: number;
  topDemand: number;
  averageMatchScore: number;
  totalEvaluated: number;
  salaryRange: string;
}

export interface SkillsGapAnalysisItem {
  careerName: string;
  matchScore: number;
  strengths: string[];
  missingSkills: string[];
}
