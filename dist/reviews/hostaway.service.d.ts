import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export declare class HostawayService {
    private readonly httpService;
    private readonly configService;
    private readonly logger;
    private readonly baseUrl;
    private readonly accountId;
    private readonly apiKey;
    constructor(httpService: HttpService, configService: ConfigService);
    fetchReviews(): Promise<any[]>;
    private normalizeHostawayReviews;
    private mapReviewType;
    private mapReviewStatus;
    private mapListingToProperty;
    private getMockReviews;
    getReviewsStats(): Promise<any>;
}
