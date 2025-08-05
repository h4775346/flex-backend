import { Property } from '../properties/property.entity';
export declare enum ReviewType {
    GUEST_TO_HOST = "guest-to-host",
    HOST_TO_GUEST = "host-to-guest"
}
export declare enum ReviewStatus {
    PENDING = "pending",
    PUBLISHED = "published",
    REJECTED = "rejected"
}
export declare enum ReviewChannel {
    HOSTAWAY = "hostaway",
    GOOGLE = "google",
    AIRBNB = "airbnb",
    BOOKING = "booking"
}
export declare class Review {
    id: number;
    externalId: string;
    type: ReviewType;
    status: ReviewStatus;
    channel: ReviewChannel;
    rating: number;
    publicReview: string;
    privateReview: string;
    reviewCategories: Array<{
        category: string;
        rating: number;
    }>;
    guestName: string;
    guestEmail: string;
    listingName: string;
    propertyId: number;
    property: Property;
    submittedAt: Date;
    publishedAt: Date;
    isApprovedForWebsite: boolean;
    createdAt: Date;
    updatedAt: Date;
}
