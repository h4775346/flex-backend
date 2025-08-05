import { Repository } from 'typeorm';
import { Property, PropertyStatus, PropertyType } from './property.entity';
import { Review } from '../reviews/review.entity';
import { CreatePropertyDto, UpdatePropertyDto } from './dto';
export declare class PropertiesService {
    private readonly propertiesRepository;
    private readonly reviewsRepository;
    private readonly logger;
    constructor(propertiesRepository: Repository<Property>, reviewsRepository: Repository<Review>);
    findAll(filters?: {
        country?: string;
        city?: string;
        minPrice?: number;
        maxPrice?: number;
        guests?: number;
        type?: PropertyType;
        status?: PropertyStatus;
        search?: string;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
        page?: number;
        limit?: number;
    }): Promise<{
        properties: Property[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOne(id: number): Promise<Property>;
    create(createPropertyDto: CreatePropertyDto): Promise<Property>;
    update(id: number, updatePropertyDto: UpdatePropertyDto): Promise<Property>;
    delete(id: number): Promise<void>;
    getCountries(): Promise<string[]>;
    getAllCities(): Promise<string[]>;
    getCitiesByCountry(country: string): Promise<string[]>;
    getPropertyStats(): Promise<{
        totalProperties: number;
        totalReviews: number;
        averageRating: number;
        occupancyRate: number;
        availableProperties: number;
        occupiedProperties: number;
        maintenanceProperties: number;
        inactiveProperties: number;
    }>;
    getDetailedPropertyStats(): Promise<any[]>;
    seedSampleData(): Promise<void>;
    getHomepageData(): Promise<any>;
}
