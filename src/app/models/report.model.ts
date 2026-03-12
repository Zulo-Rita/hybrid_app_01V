export interface FieldReport {
  id: string;
  title: string;
  description: string;
  photoDataUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  category: ReportCategory;
  severity: ReportSeverity;
  timestamp: string; // ISO string
  tags: string[];
  weather?: string;
  synced: boolean;
}

export type ReportCategory =
  | 'infrastructure'
  | 'environmental'
  | 'safety'
  | 'general'
  | 'wildlife'
  | 'other';

export type ReportSeverity = 'low' | 'medium' | 'high' | 'critical';

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  infrastructure: 'Infrastructure',
  environmental: 'Environmental',
  safety: 'Safety',
  general: 'General',
  wildlife: 'Wildlife',
  other: 'Other',
};

export const SEVERITY_COLORS: Record<ReportSeverity, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};
