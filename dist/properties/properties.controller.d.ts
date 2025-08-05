import { PropertiesService } from './properties.service';
import { Property } from './property.entity';
import { CreatePropertyDto, UpdatePropertyDto, PropertyFiltersDto } from './dto';
export declare class PropertiesController {
    private readonly propertiesService;
    private readonly logger;
    constructor(propertiesService: PropertiesService);
    getProperties(filters: PropertyFiltersDto): Promise<{
        properties: Property[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getCountries(): Promise<string[]>;
    getCities(): Promise<string[]>;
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
    getHomepageData(): Promise<any>;
    seedData(): Promise<{
        message: string;
    }>;
    getProperty(id: number): Promise<Property>;
    createProperty(createPropertyDto: CreatePropertyDto): Promise<Property>;
    updateProperty(id: number, updatePropertyDto: UpdatePropertyDto): Promise<Property>;
    deleteProperty(id: number): Promise<{
        message: string;
    }>;
}
