import { Request, Response } from 'express';
import { AdminModel } from '../models/admin.model';

export class PublicController {
    /**
     * Get public platform metrics
     * GET /api/public/metrics
     */
    static async getMetrics(_req: Request, res: Response): Promise<void> {
        try {
            const metrics = await AdminModel.getPlatformMetrics();

            // Return only a subset of metrics suitable for the public home page
            res.status(200).json({
                success: true,
                data: {
                    total_pets_listed: metrics.total_pets_listed,
                    adoptions_completed: metrics.adoptions_completed,
                    active_fosters: metrics.active_fosters,
                    total_applications: metrics.total_applications, // For "Lives Changed" branding
                    total_organizations: metrics.total_organizations, // For "Safe Shelters" branding
                },
            });
        } catch (error: any) {
            console.error('Get public metrics error:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'Failed to retrieve metrics',
                },
            });
        }
    }
}
