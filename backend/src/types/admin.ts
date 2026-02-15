export interface PlatformMetrics {
  total_pets_listed: number;
  adoptions_completed: number;
  pending_verifications: number;
  total_donations: number;
  total_donation_amount: number;
  active_fosters: number;
  total_applications: number;
  pending_applications: number;
  total_organizations: number;
}

export interface AdoptionTrendData {
  period: string;
  count: number;
}

export interface DonationPatternData {
  period: string;
  total_amount: number;
  donation_count: number;
  average_amount: number;
}

export interface PlatformUsageData {
  total_users: number;
  users_by_role: Record<string, number>;
  active_listings: number;
  featured_listings: number;
  total_health_records: number;
}

export interface AdoptionTrendsReport {
  report_type: 'adoption_trends';
  start_date: Date;
  end_date: Date;
  data: AdoptionTrendData[];
  total_adoptions: number;
}

export interface DonationPatternsReport {
  report_type: 'donation_patterns';
  start_date: Date;
  end_date: Date;
  data: DonationPatternData[];
  total_amount: number;
  total_donations: number;
}

export interface PlatformUsageReport {
  report_type: 'platform_usage';
  start_date: Date;
  end_date: Date;
  data: PlatformUsageData;
}

export type Report = AdoptionTrendsReport | DonationPatternsReport | PlatformUsageReport;
