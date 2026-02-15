import { Request, Response } from 'express';
import { RegionModel } from '../models/region.model';

export class RegionController {
    /**
     * List all counties
     * GET /api/regions/counties
     */
    static async getCounties(_req: Request, res: Response): Promise<void> {
        try {
            const counties = await RegionModel.getAllCounties();
            res.status(200).json({ counties });
        } catch (error: any) {
            res.status(500).json({
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'Failed to retrieve counties',
                },
            });
        }
    }

    /**
     * List sub-counties for a county
     * GET /api/regions/counties/:countyId/sub-counties
     */
    static async getSubCounties(req: Request, res: Response): Promise<void> {
        try {
            const { countyId } = req.params;
            const subCounties = await RegionModel.getSubCountiesByCounty(parseInt(countyId, 10));
            res.status(200).json({ sub_counties: subCounties });
        } catch (error: any) {
            res.status(500).json({
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'Failed to retrieve sub-counties',
                },
            });
        }
    }
}
