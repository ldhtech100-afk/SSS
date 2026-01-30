export interface VLE {
  id: string; // Using mobile number as ID
  name: string;
  mobile: string;
  smoId: string;
}

export interface SMO {
  id: string;
  name: string;
  sdmId: string;
  sheetUrl: string;
  vles: VLE[];
}

export interface SDM {
  id: string;
  name: string;
  smos: SMO[];
}

export interface CardIssueRecord {
  timestamp: string;
  vleNumber: string; // Matches VLE mobile/id
  count: number;
}

export interface DashboardStats {
  totalIssues: number;
  vlesNotFilledToday: number;
  top3IssueDate: { date: string; count: number }[];
  top3IssueWeek: { week: string; count: number }[];
  top3IssueTotal: { vleName: string; count: number }[];
  least3IssueWeek: { week: string; count: number }[];
  least3IssueTotal: { vleName: string; count: number }[];
}
