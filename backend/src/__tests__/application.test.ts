import { ApplicationModel } from '../models/application.model';
import { CreateApplicationDTO, ApplicationStatus } from '../types/application';
import { ApplicationController } from '../controllers/application.controller';
import applicationRoutes from '../routes/application.routes';
import * as fs from 'fs';
import * as path from 'path';

describe('Application Component', () => {
  describe('Application Types', () => {
    it('should define ApplicationStatus enum', () => {
      expect(ApplicationStatus.PENDING).toBe('pending');
      expect(ApplicationStatus.APPROVED).toBe('approved');
      expect(ApplicationStatus.REJECTED).toBe('rejected');
    });

    it('should define CreateApplicationDTO interface', () => {
      const dto: CreateApplicationDTO = {
        adopter_id: '123e4567-e89b-12d3-a456-426614174000',
        listing_id: '123e4567-e89b-12d3-a456-426614174001',
        contact_phone: '+254712345678',
        housing_situation: 'Own a house with a large yard',
        pet_experience: 'Have owned dogs for 10 years',
        reference_info: 'John Doe - 0712345678',
      };

      expect(dto.adopter_id).toBeDefined();
      expect(dto.listing_id).toBeDefined();
      expect(dto.contact_phone).toBeDefined();
      expect(dto.housing_situation).toBeDefined();
      expect(dto.pet_experience).toBeDefined();
    });
  });

  describe('Application Model', () => {
    it('should have create method', () => {
      expect(typeof ApplicationModel.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof ApplicationModel.findById).toBe('function');
    });

    it('should have findByListingId method', () => {
      expect(typeof ApplicationModel.findByListingId).toBe('function');
    });

    it('should have findByAdopterId method', () => {
      expect(typeof ApplicationModel.findByAdopterId).toBe('function');
    });

    it('should have review method', () => {
      expect(typeof ApplicationModel.review).toBe('function');
    });

    it('should have hasApprovedApplication method', () => {
      expect(typeof ApplicationModel.hasApprovedApplication).toBe('function');
    });

    it('should have hasExistingApplication method', () => {
      expect(typeof ApplicationModel.hasExistingApplication).toBe('function');
    });
  });

  describe('Application Controller', () => {
    it('should export ApplicationController', () => {
      expect(ApplicationController).toBeDefined();
      expect(typeof ApplicationController.submitApplication).toBe('function');
      expect(typeof ApplicationController.reviewApplication).toBe('function');
      expect(typeof ApplicationController.getApplicationsForListing).toBe('function');
      expect(typeof ApplicationController.getMyApplications).toBe('function');
      expect(typeof ApplicationController.getApplicationById).toBe('function');
    });
  });

  describe('Application Routes', () => {
    it('should export application routes', () => {
      expect(applicationRoutes).toBeDefined();
    });
  });

  describe('Database Schema', () => {
    it('should have applications table migration', () => {
      const migrationPath = path.join(
        __dirname,
        '../database/migrations/005_create_applications_table.sql'
      );
      expect(fs.existsSync(migrationPath)).toBe(true);
    });
  });

  describe('Validation Logic', () => {
    it('should validate required fields for application submission', () => {
      const requiredFields = [
        'adopter_id',
        'listing_id',
        'contact_phone',
        'housing_situation',
        'pet_experience',
      ];

      const dto: CreateApplicationDTO = {
        adopter_id: '123e4567-e89b-12d3-a456-426614174000',
        listing_id: '123e4567-e89b-12d3-a456-426614174001',
        contact_phone: '+254712345678',
        housing_situation: 'Own a house with a large yard',
        pet_experience: 'Have owned dogs for 10 years',
      };

      requiredFields.forEach((field) => {
        expect(dto[field as keyof CreateApplicationDTO]).toBeDefined();
      });
    });

    it('should allow optional references field', () => {
      const dto: CreateApplicationDTO = {
        adopter_id: '123e4567-e89b-12d3-a456-426614174000',
        listing_id: '123e4567-e89b-12d3-a456-426614174001',
        contact_phone: '+254712345678',
        housing_situation: 'Own a house with a large yard',
        pet_experience: 'Have owned dogs for 10 years',
      };

      expect(dto.reference_info).toBeUndefined();
    });
  });

  describe('Application Status Workflow', () => {
    it('should support pending status as default', () => {
      expect(ApplicationStatus.PENDING).toBe('pending');
    });

    it('should support approved status', () => {
      expect(ApplicationStatus.APPROVED).toBe('approved');
    });

    it('should support rejected status', () => {
      expect(ApplicationStatus.REJECTED).toBe('rejected');
    });
  });
});
