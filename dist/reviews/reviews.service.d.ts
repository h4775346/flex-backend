import { Repository } from 'typeorm';
import { Review, ReviewStatus, ReviewChannel } from './review.entity';
import { Property } from '../properties/property.entity';
export declare class ReviewsService {
    private reviewsRepository;
    private propertiesRepository;
    private readonly logger;
    constructor(reviewsRepository: Repository<Review>, propertiesRepository: Repository<Property>);
    fetchHostawayReviews(): Promise<any[]>;
    private getMockReviews;
    syncHostawayReviews(): Promise<void>;
    private processHostawayReview;
    findAll(filters?: {
        propertyId?: number;
        status?: ReviewStatus;
        channel?: ReviewChannel;
        rating?: number;
        dateFrom?: Date;
        dateTo?: Date;
    }): Promise<Review[]>;
    findApprovedForWebsite(): Promise<Review[]>;
    updateReviewStatus(id: number, status: ReviewStatus): Promise<Review>;
    toggleWebsiteApproval(id: number): Promise<Review>;
    getReviewStats(): Promise<any>;
    seedSampleReviews(): Promise<void>;
    deleteReview(id: number): Promise<void>;
    createReview(reviewData: any): Promise<Review>;
}
