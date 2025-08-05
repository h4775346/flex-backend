import { PropertyType, PropertyStatus } from '../property.entity';
export declare class PropertyFiltersDto {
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
    _t?: string;
}
