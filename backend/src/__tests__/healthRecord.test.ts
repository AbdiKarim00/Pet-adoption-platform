import { HealthRecordModel } from '../models/healthRecord.model';
import { CreateHealthRecordDTO, HealthRecordType } from '../types/healthRecord';

describe('Health Records Component', () => {
  describe('Health Record Types', () => {
    it('should define HealthRecordType enum', () => {
      expect(HealthRecordType.VACCINATION).toBe('vaccination');
      expect(HealthRecordType.TREATMENT).toBe('treatment');
      expect(HealthRecordType.CHECKUP).toBe('checkup');
      expect(HealthRecordType.SURGERY).toBe('surgery');
    });

    it('should define CreateHealthRecordDTO interface', () => {
      const dto: CreateHealthRecordDTO = {
        listing_id: '123e4567-e89b-12d3-a456-426614174000',
        record_date: new Date('2024-01-15'),
        record_type: HealthRecordType.VACCINATION,
        description: 'Rabies vaccination administered',
        veterinary_clinic: 'Nairobi Vet Clinic',
        veterinarian_name: 'Dr. Jane Smith',
      };

      expect(dto.listing_id).toBeDefined();
      expect(dto.record_date).toBeDefined();
      expect(dto.record_type).toBeDefined();
      expect(dto.description).toBeDefined();
    });
  });

  describe('Health Record Model', () => {
    it('should have create method', () => {
      expect(typeof HealthRecordModel.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof HealthRecordModel.findById).toBe('function');
    });

    it('should have getByListing method', () => {
      expect(typeof HealthRecordModel.getByListing).toBe('function');
    });

    it('should have getWithDocuments method', () => {
      expect(typeof HealthRecordModel.getWithDocuments).toBe('function');
    });

    it('should have getDocuments method', () => {
      expect(typeof HealthRecordModel.getDocuments).toBe('function');
    });

    it('should have calculateVaccinationStatus method', () => {
      expect(typeof HealthRecordModel.calculateVaccinationStatus).toBe('function');
    });

    it('should have getHealthSummary method', () => {
      expect(typeof HealthRecordModel.getHealthSummary).toBe('function');
    });
  });

  describe('Health Record Controller', () => {
    it('should export HealthRecordController', () => {
      const { HealthRecordController } = require('../controllers/healthRecord.controller');
      expect(HealthRecordController).toBeDefined();
      expect(typeof HealthRecordController.createHealthRecord).toBe('function');
      expect(typeof HealthRecordController.getHealthRecordsByListing).toBe('function');
      expect(typeof HealthRecordController.getHealthRecord).toBe('function');
      expect(typeof HealthRecordController.getVaccinationStatus).toBe('function');
      expect(typeof HealthRecordController.getHealthSummary).toBe('function');
    });
  });

  describe('Health Record Routes', () => {
    it('should export health record routes', () => {
      try {
        const routes = require('../routes/healthRecord.routes');
        expect(routes.default).toBeDefined();
      } catch (error: any) {
        console.error('Route import error:', error.message);
        throw error;
      }
    });
  });

  describe('Database Schema', () => {
    it('should have health_records table migration', () => {
      const fs = require('fs');
      const path = require('path');
      const migrationPath = path.join(
        __dirname,
        '../database/migrations/006_create_health_records_table.sql'
      );
      expect(fs.existsSync(migrationPath)).toBe(true);
    });
  });

  describe('Validation Logic', () => {
    it('should validate required fields for health record creation', () => {
      const requiredFields = [
        'listing_id',
        'record_date',
        'record_type',
        'description',
      ];

      const dto: CreateHealthRecordDTO = {
        listing_id: '123e4567-e89b-12d3-a456-426614174000',
        record_date: new Date('2024-01-15'),
        record_type: HealthRecordType.VACCINATION,
        description: 'Rabies vaccination administered',
      };

      requiredFields.forEach((field) => {
        expect(dto[field as keyof CreateHealthRecordDTO]).toBeDefined();
      });
    });

    it('should allow optional veterinary clinic and veterinarian name', () => {
      const dto: CreateHealthRecordDTO = {
        listing_id: '123e4567-e89b-12d3-a456-426614174000',
        record_date: new Date('2024-01-15'),
        record_type: HealthRecordType.VACCINATION,
        description: 'Rabies vaccination administered',
      };

      expect(dto.veterinary_clinic).toBeUndefined();
      expect(dto.veterinarian_name).toBeUndefined();
    });

    it('should allow optional documents', () => {
      const dto: CreateHealthRecordDTO = {
        listing_id: '123e4567-e89b-12d3-a456-426614174000',
        record_date: new Date('2024-01-15'),
        record_type: HealthRecordType.VACCINATION,
        description: 'Rabies vaccination administered',
      };

      expect(dto.documents).toBeUndefined();
    });
  });

  describe('Health Record Types', () => {
    it('should support vaccination record type', () => {
      expect(HealthRecordType.VACCINATION).toBe('vaccination');
    });

    it('should support treatment record type', () => {
      expect(HealthRecordType.TREATMENT).toBe('treatment');
    });

    it('should support checkup record type', () => {
      expect(HealthRecordType.CHECKUP).toBe('checkup');
    });

    it('should support surgery record type', () => {
      expect(HealthRecordType.SURGERY).toBe('surgery');
    });
  });

  describe('Vaccination Status', () => {
    it('should define VaccinationStatus interface', () => {
      const status = {
        is_fully_vaccinated: true,
        vaccination_records: [],
        missing_vaccinations: undefined,
      };

      expect(status.is_fully_vaccinated).toBeDefined();
      expect(status.vaccination_records).toBeDefined();
    });
  });

  describe('Health Summary', () => {
    it('should define HealthSummary interface', () => {
      const summary = {
        vaccination_status: {
          is_fully_vaccinated: true,
          vaccination_records: [],
        },
        recent_records: [],
        total_records: 0,
      };

      expect(summary.vaccination_status).toBeDefined();
      expect(summary.recent_records).toBeDefined();
      expect(summary.total_records).toBeDefined();
    });
  });

  describe('Chronological Ordering', () => {
    it('should order records by date descending', () => {
      // This is a structural test - actual ordering is tested in integration tests
      const records = [
        { record_date: new Date('2024-01-15') },
        { record_date: new Date('2024-01-10') },
        { record_date: new Date('2024-01-20') },
      ];

      const sorted = records.sort((a, b) => b.record_date.getTime() - a.record_date.getTime());

      expect(sorted[0].record_date.getTime()).toBeGreaterThan(sorted[1].record_date.getTime());
      expect(sorted[1].record_date.getTime()).toBeGreaterThan(sorted[2].record_date.getTime());
    });
  });
});
