import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { FileValidationUtils } from '../utils/fileValidation';
import Logger from '../utils/logger';
import { Request, Response, NextFunction } from 'express';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads/documents');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage with secure filenames
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    // Generate secure random filename
    const secureFilename = FileValidationUtils.generateSecureFilename(file.originalname);
    cb(null, secureFilename);
  },
});

// File filter to accept only specific file types (first line of defense)
const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept images and PDFs
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, PDF, DOC, and DOCX files are allowed.'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
    files: 10, // Max 10 files
  },
});

// Middleware for handling multiple file uploads with validation
export const uploadDocuments = [
  upload.array('documents', 10),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return next();
      }

      // Validate each uploaded file
      for (const file of files) {
        const validation = await FileValidationUtils.validateFile(file.path, 'document');
        
        if (!validation.valid) {
          // Delete invalid file
          await FileValidationUtils.deleteFile(file.path);
          
          Logger.warn('Invalid file upload attempt', {
            filename: file.originalname,
            error: validation.error,
            ip: req.ip,
          });
          
          return res.status(400).json({
            error: {
              code: 'INVALID_FILE',
              message: validation.error || 'File validation failed',
              details: {
                filename: file.originalname,
              },
            },
          });
        }
      }

      next();
    } catch (error: any) {
      Logger.error('File upload validation error', {
        error: error.message,
        ip: req.ip,
      });
      
      return res.status(500).json({
        error: {
          code: 'UPLOAD_ERROR',
          message: 'File upload failed',
        },
      });
    }
  },
];

// Create photos directory if it doesn't exist
const photosDir = path.join(__dirname, '../../uploads/photos');
if (!fs.existsSync(photosDir)) {
  fs.mkdirSync(photosDir, { recursive: true });
}

// Configure storage for photos with secure filenames
const photoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, photosDir);
  },
  filename: (_req, file, cb) => {
    // Generate secure random filename
    const secureFilename = FileValidationUtils.generateSecureFilename(file.originalname);
    cb(null, secureFilename);
  },
});

// File filter for photos (images only)
const photoFileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept only images
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WEBP images are allowed.'));
  }
};

// Configure multer for photos
export const photoUpload = multer({
  storage: photoStorage,
  fileFilter: photoFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size for photos
    files: 10, // Max 10 photos
  },
});

// Middleware for handling multiple photo uploads with validation
export const uploadPhotos = [
  photoUpload.array('photos', 10),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return next();
      }

      // Validate each uploaded photo
      for (const file of files) {
        const validation = await FileValidationUtils.validateFile(file.path, 'image');
        
        if (!validation.valid) {
          // Delete invalid file
          await FileValidationUtils.deleteFile(file.path);
          
          Logger.warn('Invalid photo upload attempt', {
            filename: file.originalname,
            error: validation.error,
            ip: req.ip,
          });
          
          return res.status(400).json({
            error: {
              code: 'INVALID_FILE',
              message: validation.error || 'Photo validation failed',
              details: {
                filename: file.originalname,
              },
            },
          });
        }
      }

      next();
    } catch (error: any) {
      Logger.error('Photo upload validation error', {
        error: error.message,
        ip: req.ip,
      });
      
      return res.status(500).json({
        error: {
          code: 'UPLOAD_ERROR',
          message: 'Photo upload failed',
        },
      });
    }
  },
];
