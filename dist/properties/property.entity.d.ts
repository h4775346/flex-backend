import { Review } from '../reviews/review.entity';
export declare enum PropertyType {
    STUDIO = "studio",
    ONE_BEDROOM = "1_bedroom",
    TWO_BEDROOM = "2_bedroom",
    THREE_BEDROOM = "3_bedroom",
    PENTHOUSE = "penthouse"
}
export declare enum PropertyStatus {
    AVAILABLE = "available",
    OCCUPIED = "occupied",
    MAINTENANCE = "maintenance",
    INACTIVE = "inactive"
}
export declare class Property {
    id: number;
    name: string;
    address: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    type: PropertyType;
    pricePerNight: number;
    bedrooms: number;
    bathrooms: number;
    maxGuests: number;
    description: string;
    amenities: string[];
    images: string[];
    status: PropertyStatus;
    averageRating: number;
    totalReviews: number;
    isActive: boolean;
    reviews: Review[];
    createdAt: Date;
    updatedAt: Date;
}
