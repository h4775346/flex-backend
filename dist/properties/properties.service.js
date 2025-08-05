"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PropertiesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertiesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const property_entity_1 = require("./property.entity");
const review_entity_1 = require("../reviews/review.entity");
const exceptions_1 = require("../common/exceptions");
let PropertiesService = PropertiesService_1 = class PropertiesService {
    constructor(propertiesRepository, reviewsRepository) {
        this.propertiesRepository = propertiesRepository;
        this.reviewsRepository = reviewsRepository;
        this.logger = new common_1.Logger(PropertiesService_1.name);
    }
    async findAll(filters) {
        const queryBuilder = this.propertiesRepository
            .createQueryBuilder('property');
        if (filters?.search) {
            queryBuilder.andWhere('(property.name LIKE :search OR property.address LIKE :search OR property.city LIKE :search OR property.country LIKE :search OR property.description LIKE :search)', { search: `%${filters.search}%` });
        }
        if (filters?.country) {
            queryBuilder.andWhere('property.country = :country', { country: filters.country });
        }
        if (filters?.city) {
            queryBuilder.andWhere('property.city = :city', { city: filters.city });
        }
        if (filters?.minPrice) {
            queryBuilder.andWhere('property.pricePerNight >= :minPrice', { minPrice: filters.minPrice });
        }
        if (filters?.maxPrice) {
            queryBuilder.andWhere('property.pricePerNight <= :maxPrice', { maxPrice: filters.maxPrice });
        }
        if (filters?.guests) {
            queryBuilder.andWhere('property.maxGuests >= :guests', { guests: filters.guests });
        }
        if (filters?.type) {
            queryBuilder.andWhere('property.type = :type', { type: filters.type });
        }
        if (filters?.status) {
            queryBuilder.andWhere('property.status = :status', { status: filters.status });
        }
        const sortBy = filters?.sortBy || 'name';
        const sortOrder = filters?.sortOrder || 'ASC';
        const validSortFields = ['name', 'city', 'country', 'type', 'pricePerNight', 'averageRating', 'totalReviews', 'createdAt', 'status'];
        const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
        queryBuilder.orderBy(`property.${sortField}`, sortOrder);
        const page = filters?.page || 1;
        const limit = filters?.limit || 10;
        const offset = (page - 1) * limit;
        queryBuilder.skip(offset).take(limit);
        const [properties, total] = await queryBuilder.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            properties,
            total,
            page,
            totalPages,
        };
    }
    async findOne(id) {
        this.logger.debug(`Finding property with ID: ${id}`);
        const property = await this.propertiesRepository.findOne({
            where: { id },
            relations: ['reviews'],
        });
        if (!property) {
            this.logger.warn(`Property with ID ${id} not found`);
            throw new exceptions_1.PropertyNotFoundException(id);
        }
        this.logger.debug(`Found property: ${property.name}`);
        return property;
    }
    async create(createPropertyDto) {
        this.logger.debug(`Creating new property: ${createPropertyDto.name}`);
        try {
            const property = this.propertiesRepository.create({
                ...createPropertyDto,
                status: createPropertyDto.status || property_entity_1.PropertyStatus.AVAILABLE,
                isActive: createPropertyDto.isActive ?? true,
                averageRating: 0,
                totalReviews: 0,
            });
            const savedProperty = await this.propertiesRepository.save(property);
            this.logger.log(`Successfully created property with ID: ${savedProperty.id}`);
            return savedProperty;
        }
        catch (error) {
            this.logger.error(`Failed to create property: ${error.message}`, error.stack);
            throw new Error(`Failed to create property: ${error.message}`);
        }
    }
    async update(id, updatePropertyDto) {
        this.logger.debug(`Updating property with ID: ${id}`);
        await this.findOne(id);
        try {
            await this.propertiesRepository.update(id, updatePropertyDto);
            const updatedProperty = await this.findOne(id);
            this.logger.log(`Successfully updated property with ID: ${id}`);
            return updatedProperty;
        }
        catch (error) {
            this.logger.error(`Failed to update property ${id}: ${error.message}`, error.stack);
            throw new Error(`Failed to update property: ${error.message}`);
        }
    }
    async delete(id) {
        this.logger.debug(`Starting deletion process for property ${id}`);
        try {
            await this.propertiesRepository.manager.transaction(async (transactionalEntityManager) => {
                const property = await transactionalEntityManager.findOne(property_entity_1.Property, {
                    where: { id }
                });
                if (!property) {
                    throw new exceptions_1.PropertyNotFoundException(id);
                }
                this.logger.debug(`Found property to delete: ${property.name}`);
                this.logger.debug(`Deleting reviews for property ${id}`);
                const deleteReviewsResult = await transactionalEntityManager.delete(review_entity_1.Review, { propertyId: id });
                this.logger.debug(`Deleted ${deleteReviewsResult.affected} reviews`);
                this.logger.debug(`Deleting property ${id}`);
                const deletePropertyResult = await transactionalEntityManager.delete(property_entity_1.Property, id);
                if (deletePropertyResult.affected === 0) {
                    throw new exceptions_1.PropertyDeletionException(id, 'No rows affected during deletion');
                }
                this.logger.log(`Successfully deleted property ${id} and ${deleteReviewsResult.affected} related reviews`);
            });
        }
        catch (error) {
            if (error instanceof exceptions_1.PropertyNotFoundException || error instanceof exceptions_1.PropertyDeletionException) {
                throw error;
            }
            this.logger.error(`Failed to delete property ${id}: ${error.message}`, error.stack);
            throw new exceptions_1.PropertyDeletionException(id, error.message);
        }
    }
    async getCountries() {
        const result = await this.propertiesRepository
            .createQueryBuilder('property')
            .select('DISTINCT property.country', 'country')
            .getRawMany();
        return result.map(r => r.country);
    }
    async getAllCities() {
        const result = await this.propertiesRepository
            .createQueryBuilder('property')
            .select('DISTINCT property.city', 'city')
            .where('property.city IS NOT NULL')
            .orderBy('property.city', 'ASC')
            .getRawMany();
        return result.map(row => row.city);
    }
    async getCitiesByCountry(country) {
        const result = await this.propertiesRepository
            .createQueryBuilder('property')
            .select('DISTINCT property.city', 'city')
            .where('property.country = :country', { country })
            .getRawMany();
        return result.map(r => r.city);
    }
    async getPropertyStats() {
        const totalProperties = await this.propertiesRepository.count();
        const statusCounts = await this.propertiesRepository
            .createQueryBuilder('property')
            .select('property.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('property.status')
            .getRawMany();
        const reviewStats = await this.propertiesRepository
            .createQueryBuilder('property')
            .select('SUM(property.totalReviews)', 'totalReviews')
            .addSelect('AVG(property.averageRating)', 'averageRating')
            .getRawOne();
        const statusMap = statusCounts.reduce((acc, item) => {
            acc[item.status || 'inactive'] = parseInt(item.count);
            return acc;
        }, {});
        const availableProperties = statusMap['available'] || 0;
        const occupiedProperties = statusMap['occupied'] || 0;
        const maintenanceProperties = statusMap['maintenance'] || 0;
        const inactiveProperties = statusMap['inactive'] || 0;
        const occupancyRate = totalProperties > 0
            ? Math.round((occupiedProperties / totalProperties) * 100)
            : 0;
        return {
            totalProperties,
            totalReviews: parseInt(reviewStats?.totalReviews) || 0,
            averageRating: parseFloat(reviewStats?.averageRating) || 0,
            occupancyRate,
            availableProperties,
            occupiedProperties,
            maintenanceProperties,
            inactiveProperties,
        };
    }
    async getDetailedPropertyStats() {
        return this.propertiesRepository
            .createQueryBuilder('property')
            .leftJoin('property.reviews', 'review')
            .select([
            'property.id',
            'property.name',
            'property.city',
            'property.country',
            'property.type',
            'property.status',
            'property.pricePerNight',
            'property.averageRating',
            'property.totalReviews',
            'COUNT(review.id) as reviewCount',
            'AVG(review.rating) as avgRating',
        ])
            .groupBy('property.id')
            .getRawMany();
    }
    async seedSampleData() {
        const count = await this.propertiesRepository.count();
        if (count === 0) {
            const sampleProperties = [
                {
                    name: 'Cosy 2 Bed Apartment in Ealing',
                    address: '123 Ealing Broadway',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5074,
                    longitude: -0.1278,
                    type: property_entity_1.PropertyType.TWO_BEDROOM,
                    pricePerNight: 220,
                    bedrooms: 2,
                    bathrooms: 1,
                    maxGuests: 5,
                    description: 'Beautiful apartment in West London with excellent transport links',
                    amenities: ['WiFi', 'Kitchen', 'Heating', 'TV', 'Washer'],
                    images: ['/images/property1.jpg'],
                    status: property_entity_1.PropertyStatus.AVAILABLE,
                    averageRating: 4.5,
                    totalReviews: 23,
                },
                {
                    name: 'Fabulous 1 Bed Apartment with Balcony in Bow',
                    address: '456 Bow Road',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5272,
                    longitude: -0.0173,
                    type: property_entity_1.PropertyType.ONE_BEDROOM,
                    pricePerNight: 174,
                    bedrooms: 1,
                    bathrooms: 1,
                    maxGuests: 4,
                    description: 'Modern apartment with balcony in East London',
                    amenities: ['WiFi', 'Balcony', 'Kitchen', 'Heating', 'Dishwasher'],
                    images: ['/images/property2.jpg'],
                    status: property_entity_1.PropertyStatus.OCCUPIED,
                    averageRating: 4.2,
                    totalReviews: 18,
                },
                {
                    name: 'Luxury Studio in Canary Wharf',
                    address: '789 Canary Wharf',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5045,
                    longitude: -0.0195,
                    type: property_entity_1.PropertyType.STUDIO,
                    pricePerNight: 190,
                    bedrooms: 0,
                    bathrooms: 1,
                    maxGuests: 2,
                    description: 'Premium studio in financial district with river views',
                    amenities: ['WiFi', 'Gym', 'Concierge', 'River View', 'Air Conditioning'],
                    images: ['/images/property3.jpg'],
                    status: property_entity_1.PropertyStatus.AVAILABLE,
                    averageRating: 4.8,
                    totalReviews: 31,
                },
                {
                    name: 'Spacious 3 Bed House in Camden',
                    address: '321 Camden High Street',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5392,
                    longitude: -0.1426,
                    type: property_entity_1.PropertyType.THREE_BEDROOM,
                    pricePerNight: 350,
                    bedrooms: 3,
                    bathrooms: 2,
                    maxGuests: 8,
                    description: 'Large family house in vibrant Camden area',
                    amenities: ['WiFi', 'Garden', 'Kitchen', 'Heating', 'Parking', 'BBQ'],
                    images: ['/images/property4.jpg'],
                    status: property_entity_1.PropertyStatus.AVAILABLE,
                    averageRating: 4.6,
                    totalReviews: 15,
                },
                {
                    name: 'Modern Penthouse in Shoreditch',
                    address: '555 Shoreditch High Street',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5255,
                    longitude: -0.0754,
                    type: property_entity_1.PropertyType.PENTHOUSE,
                    pricePerNight: 450,
                    bedrooms: 2,
                    bathrooms: 2,
                    maxGuests: 6,
                    description: 'Stunning penthouse with panoramic city views',
                    amenities: ['WiFi', 'Terrace', 'Kitchen', 'Heating', 'City View', 'Jacuzzi'],
                    images: ['/images/property5.jpg'],
                    status: property_entity_1.PropertyStatus.MAINTENANCE,
                    averageRating: 4.9,
                    totalReviews: 27,
                },
                {
                    name: 'Charming Studio in Notting Hill',
                    address: '777 Portobello Road',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5158,
                    longitude: -0.2058,
                    type: property_entity_1.PropertyType.STUDIO,
                    pricePerNight: 165,
                    bedrooms: 0,
                    bathrooms: 1,
                    maxGuests: 2,
                    description: 'Cozy studio near famous Portobello Market',
                    amenities: ['WiFi', 'Kitchen', 'Heating', 'TV'],
                    images: ['/images/property6.jpg'],
                    status: property_entity_1.PropertyStatus.OCCUPIED,
                    averageRating: 4.3,
                    totalReviews: 12,
                },
                {
                    name: 'Elegant 1 Bed in Kensington',
                    address: '888 Kensington High Street',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.4991,
                    longitude: -0.1919,
                    type: property_entity_1.PropertyType.ONE_BEDROOM,
                    pricePerNight: 280,
                    bedrooms: 1,
                    bathrooms: 1,
                    maxGuests: 3,
                    description: 'Sophisticated apartment in prestigious Kensington',
                    amenities: ['WiFi', 'Kitchen', 'Heating', 'TV', 'Concierge'],
                    images: ['/images/property7.jpg'],
                    status: property_entity_1.PropertyStatus.AVAILABLE,
                    averageRating: 4.7,
                    totalReviews: 34,
                },
                {
                    name: 'Budget Studio in King\'s Cross',
                    address: '999 King\'s Cross Road',
                    city: 'London',
                    country: 'United Kingdom',
                    latitude: 51.5308,
                    longitude: -0.1238,
                    type: property_entity_1.PropertyType.STUDIO,
                    pricePerNight: 120,
                    bedrooms: 0,
                    bathrooms: 1,
                    maxGuests: 2,
                    description: 'Affordable studio near transport hub',
                    amenities: ['WiFi', 'Kitchen', 'Heating'],
                    images: ['/images/property8.jpg'],
                    status: property_entity_1.PropertyStatus.INACTIVE,
                    averageRating: 3.8,
                    totalReviews: 8,
                },
                {
                    name: 'Luxury Apartment in Barcelona',
                    address: 'Las Ramblas 123',
                    city: 'Barcelona',
                    country: 'Spain',
                    latitude: 41.3851,
                    longitude: 2.1734,
                    type: property_entity_1.PropertyType.TWO_BEDROOM,
                    pricePerNight: 185,
                    bedrooms: 2,
                    bathrooms: 1,
                    maxGuests: 6,
                    description: 'Beautiful apartment in the heart of Barcelona',
                    amenities: ['WiFi', 'Kitchen', 'Air Conditioning', 'Balcony'],
                    images: ['/images/property9.jpg'],
                    status: property_entity_1.PropertyStatus.AVAILABLE,
                    averageRating: 4.4,
                    totalReviews: 19,
                },
                {
                    name: 'Cozy Flat in Paris',
                    address: 'Rue de Rivoli 456',
                    city: 'Paris',
                    country: 'France',
                    latitude: 48.8566,
                    longitude: 2.3522,
                    type: property_entity_1.PropertyType.ONE_BEDROOM,
                    pricePerNight: 210,
                    bedrooms: 1,
                    bathrooms: 1,
                    maxGuests: 4,
                    description: 'Charming Parisian apartment near the Louvre',
                    amenities: ['WiFi', 'Kitchen', 'Heating', 'City View'],
                    images: ['/images/property10.jpg'],
                    status: property_entity_1.PropertyStatus.OCCUPIED,
                    averageRating: 4.6,
                    totalReviews: 22,
                },
            ];
            for (const propertyData of sampleProperties) {
                await this.create(propertyData);
            }
            console.log('Sample properties created');
        }
    }
    async getHomepageData() {
        const properties = await this.propertiesRepository.find({
            where: { status: property_entity_1.PropertyStatus.AVAILABLE },
            order: { createdAt: 'DESC' }
        });
        const cities = [...new Set(properties.map(p => p.city).filter(Boolean))].sort();
        const countryStats = properties.reduce((acc, property) => {
            if (!property.country)
                return acc;
            if (!acc[property.country]) {
                acc[property.country] = {
                    country: property.country,
                    properties: [],
                    cities: new Set(),
                };
            }
            acc[property.country].properties.push(property);
            if (property.city) {
                acc[property.country].cities.add(property.city);
            }
            return acc;
        }, {});
        const countries = Object.values(countryStats).map((countryInfo) => {
            const { properties, cities, country } = countryInfo;
            const ratings = properties.map((p) => p.averageRating).filter(Boolean);
            const prices = properties.map((p) => p.pricePerNight).filter(Boolean);
            return {
                country,
                propertyCount: properties.length,
                averageRating: ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
                minPrice: prices.length > 0 ? Math.min(...prices) : 0,
                maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
                cities: Array.from(cities).slice(0, 3),
            };
        }).filter(c => c.propertyCount > 0);
        return {
            countries,
            cities,
            totalProperties: properties.length,
            availableProperties: properties.filter(p => p.status === property_entity_1.PropertyStatus.AVAILABLE).length,
        };
    }
};
exports.PropertiesService = PropertiesService;
exports.PropertiesService = PropertiesService = PropertiesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(property_entity_1.Property)),
    __param(1, (0, typeorm_1.InjectRepository)(review_entity_1.Review)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], PropertiesService);
//# sourceMappingURL=properties.service.js.map