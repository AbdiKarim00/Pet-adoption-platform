/**
 * Health Record Type Enum
 */
export enum HealthRecordType {
  VACCINATION = 'vaccination',
  TREATMENT = 'treatment',
  CHECKUP = 'checkup',
  SURGERY = 'surgery',
}

export interface HealthRecord {
  id: string;
  listing_id: string;
  record_date: Date;
  record_type: HealthRecordType;
  description: string;
  veterinary_clinic?: string;
  veterinarian_name?: string;
  created_at: Date;
  updated_at: Date;
}

export interface HealthDocument {
  id: string;
  health_record_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: Date;
}

export interface CreateHealthRecordDTO {
  listing_id: string;
  record_date: Date | string;
  record_type: HealthRecordType;
  description: string;
  veterinary_clinic?: string;
  veterinarian_name?: string;
  documents?: Express.Multer.File[];
}

export interface HealthRecordWithDocuments extends HealthRecord {
  documents: HealthDocument[];
}

export interface VaccinationStatus {
  is_fully_vaccinated: boolean;
  vaccination_records: HealthRecord[];
  missing_vaccinations?: string[];
}

export interface HealthSummary {
  vaccination_status: VaccinationStatus;
  recent_records: HealthRecord[];
  total_records: number;
}
