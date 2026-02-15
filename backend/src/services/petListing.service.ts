import { PetListingModel } from '../models/petListing.model';
import { OrganizationModel } from '../models/organization.model';
import {
    CreatePetListingDTO,
    UpdatePetListingDTO,
    PetListing,
    ListingStatus,
    SearchFilters,
    PetListingWithOrganization,
    Photo
} from '../types/petListing';
import { ValidationError, ForbiddenError, NotFoundError } from '../utils/errors';
import { SubscriptionTier } from '../types';

const FEATURED_LIMITS = {
    [SubscriptionTier.FREE]: 0,
    [SubscriptionTier.BASIC]: 2,
    [SubscriptionTier.PREMIUM]: 5,
};

export class PetListingService {
    /**
     * Create a new pet listing
     * Handles organization verification and business rules
     */
    static async createListing(listingData: CreatePetListingDTO, userId: string): Promise<{ listing: PetListing, photos: Photo[] }> {
        // 1. Get user's organization profile
        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization) {
            throw new ForbiddenError('You must have an organization profile to create listings');
        }

        // 2. Verify organization is verified (Requirement 2.5)
        if (organization.verification_status !== 'verified') {
            throw new ForbiddenError('Only verified organizations can create pet listings');
        }

        // 3. Delegate to model for database insertion
        const listing = await PetListingModel.create(listingData, userId);
        const photos = await PetListingModel.getPhotos(listing.id);

        return { listing, photos };
    }

    /**
     * Update an existing listing with ownership check
     */
    static async updateListing(id: string, updates: UpdatePetListingDTO, userId: string): Promise<{ listing: PetListing, photos: Photo[] }> {
        const listing = await PetListingModel.findById(id);
        if (!listing) {
            throw new NotFoundError('Pet listing');
        }

        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization || organization.id !== listing.organization_id) {
            throw new ForbiddenError('Not authorized to update this listing');
        }

        const updatedListing = await PetListingModel.update(id, updates, userId);
        const photos = await PetListingModel.getPhotos(id);

        return { listing: updatedListing, photos };
    }

    /**
     * Feature a listing with tier limit enforcement (Requirement 9.2)
     */
    static async featureListing(listingId: string, durationDays: number, userId: string): Promise<PetListing> {
        const listing = await PetListingModel.findById(listingId);
        if (!listing) {
            throw new NotFoundError('Pet listing');
        }

        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization || organization.id !== listing.organization_id) {
            throw new ForbiddenError('Not authorized to feature this listing');
        }

        // Check tier limits
        const currentFeaturedCount = await PetListingModel.getFeaturedCount(organization.id);
        const limit = FEATURED_LIMITS[organization.subscription_tier as SubscriptionTier] || 0;

        if (currentFeaturedCount >= limit) {
            throw new ValidationError(`Featured listing limit reached for your ${organization.subscription_tier} tier (${limit})`);
        }

        return await PetListingModel.featureListing(listingId, durationDays, userId);
    }

    static async searchListings(filters: SearchFilters): Promise<{ listings: PetListingWithOrganization[], count: number }> {
        const { listings, totalCount } = await PetListingModel.search(filters);
        return { listings, count: totalCount };
    }

    static async getListingById(id: string) {
        const detail = await PetListingModel.getListingDetail(id);
        if (!detail) throw new NotFoundError('Pet listing');

        const photos = await PetListingModel.getPhotos(id);
        return { listing: detail, photos };
    }

    static async getListingsByOrganization(organizationId: string) {
        return await PetListingModel.getByOrganization(organizationId);
    }

    static async getMyListings(userId: string) {
        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization) throw new NotFoundError('Organization profile');

        const listings = await PetListingModel.getByOrganization(organization.id);
        return { listings, count: listings.length };
    }

    static async changeListingStatus(id: string, status: ListingStatus, userId: string): Promise<PetListing> {
        const listing = await PetListingModel.findById(id);
        if (!listing) throw new NotFoundError('Pet listing');

        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization || organization.id !== listing.organization_id) {
            throw new ForbiddenError();
        }

        return await PetListingModel.changeStatus(id, status, userId);
    }

    static async getListingHistory(id: string) {
        const listing = await PetListingModel.findById(id);
        if (!listing) throw new NotFoundError('Pet listing');

        const history = await PetListingModel.getHistory(id);
        return { history, count: history.length };
    }

    static async unfeatureListing(listingId: string, userId: string): Promise<PetListing> {
        const listing = await PetListingModel.findById(listingId);
        if (!listing) throw new NotFoundError('Pet listing');

        const organization = await OrganizationModel.findByUserId(userId);
        if (!organization || organization.id !== listing.organization_id) {
            throw new ForbiddenError('Not authorized to unfeature this listing');
        }

        return await PetListingModel.unfeatureListing(listingId, userId);
    }

    static async expireFeaturedListings(): Promise<{ count: number, ids: string[] }> {
        const expiredIds = await PetListingModel.expireFeaturedListings();
        return { count: expiredIds.length, ids: expiredIds };
    }
}
