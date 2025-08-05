import { PropertyType, PropertyStatus } from '../property.entity';
export declare class CreatePropertyDto {
    name: string;
    address: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    type: PropertyType;
    pricePerNight: number;
    bedrooms?: number;
    bathrooms?: number;
    maxGuests?: number;
    description?: string;
    amenities?: string[];
    images?: string[];
    status?: PropertyStatus;
    averageRating?: number;
    totalReviews?: number;
    isActive?: boolean;
}
