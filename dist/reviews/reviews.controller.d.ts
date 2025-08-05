import { ReviewsService } from './reviews.service';
import { HostawayService } from './hostaway.service';
import { ReviewStatus, ReviewChannel } from './review.entity';
export declare class ReviewsController {
    private readonly reviewsService;
    private readonly hostawayService;
    constructor(reviewsService: ReviewsService, hostawayService: HostawayService);
    getReviews(propertyId?: string, status?: ReviewStatus, channel?: ReviewChannel, rating?: string, dateFrom?: string, dateTo?: string): Promise<import("./review.entity").Review[]>;
    getApprovedReviews(): Promise<import("./review.entity").Review[]>;
    getReviewStats(): Promise<any>;
    updateReviewStatus(id: string, status: ReviewStatus): Promise<import("./review.entity").Review>;
    toggleWebsiteApproval(id: string): Promise<import("./review.entity").Review>;
    deleteReview(id: string): Promise<{
        message: string;
    }>;
    getHostawayReviews(): Promise<{
        status: string;
        count: number;
        data: any[];
        message: string;
    }>;
    getHostawayStats(): Promise<{
        status: string;
        data: any;
        message: string;
    }>;
    syncHostawayReviews(): Promise<{
        status: string;
        message: string;
        count: number;
    }>;
}
