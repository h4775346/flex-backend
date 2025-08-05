import { OnModuleInit } from '@nestjs/common';
import { AuthService } from './auth/auth.service';
import { PropertiesService } from './properties/properties.service';
import { ReviewsService } from './reviews/reviews.service';
export declare class AppModule implements OnModuleInit {
    private authService;
    private propertiesService;
    private reviewsService;
    constructor(authService: AuthService, propertiesService: PropertiesService, reviewsService: ReviewsService);
    onModuleInit(): Promise<void>;
}
