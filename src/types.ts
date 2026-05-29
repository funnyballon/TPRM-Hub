/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RiskTier = 'Critical' | 'High' | 'Medium' | 'Low';
export type BusinessImpact = 'Critical' | 'High' | 'Medium' | 'Low';
export type AssessmentStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Pending Review';
export type ActionPlanStatus = 'Open' | 'In Progress' | 'Completed' | 'Overdue';
export type VendorStatus = 'Active' | 'Inactive';

export interface Vendor {
  id: string;
  name: string;
  tier: RiskTier;
  businessImpact: BusinessImpact;
  securityRating: number; // 0 to 100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  lastAssessmentDate: string;
  questionnaireStatus: AssessmentStatus;
  actionPlanStatus: ActionPlanStatus;
  riskOwner: string;
  contractEndDate: string;
  status: VendorStatus;
  description?: string;
  likelihoodScore: number; // 1 to 5
  impactScore: number; // 1 to 5
  evidenceFiles?: Array<{ name: string; size: number; uploadedAt: string }>;
}

export interface Question {
  id: string;
  text: string;
  category: string;
  points: number; // weight of the question
}

export interface QuestionnaireTemplate {
  id: string;
  name: string;
  framework: string;
  questions: Question[];
}

export interface AssessmentResult {
  id: string;
  vendorId: string;
  templateId: string;
  completionDate: string;
  score: number; //Calculated score (0 to 100)
  answers: Record<string, 'Yes' | 'No' | 'N/A'>;
  status: 'Draft' | 'Submitted' | 'Reviewed';
}

export interface Incident {
  id: string;
  vendorId: string;
  date: string;
  severity: 'P1' | 'P2' | 'P3' | 'P4';
  description: string;
  status: 'Open' | 'Closed';
}

export interface ActionPlan {
  id: string;
  vendorId: string;
  riskFinding: string;
  actionItem: string;
  assignedTo: string;
  dueDate: string;
  status: ActionPlanStatus;
}

export interface AuditLog {
  id: string;
  userEmail: string;
  actionType: string;
  details: string;
  timestamp: string;
  vendorId?: string;
}

export interface HistoricalTrendPoint {
  quarter: string;
  avgSecurityRating: number;
  criticalVendorsCount: number;
  totalIncidents: number;
}
