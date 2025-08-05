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
var PropertiesController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertiesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const properties_service_1 = require("./properties.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const property_entity_1 = require("./property.entity");
const dto_1 = require("./dto");
let PropertiesController = PropertiesController_1 = class PropertiesController {
    constructor(propertiesService) {
        this.propertiesService = propertiesService;
        this.logger = new common_1.Logger(PropertiesController_1.name);
    }
    async getProperties(filters) {
        this.logger.debug('Getting properties with filters:', filters);
        return this.propertiesService.findAll(filters);
    }
    async getCountries() {
        return this.propertiesService.getCountries();
    }
    async getCities() {
        return this.propertiesService.getAllCities();
    }
    async getCitiesByCountry(country) {
        return this.propertiesService.getCitiesByCountry(country);
    }
    async getPropertyStats() {
        return this.propertiesService.getPropertyStats();
    }
    async getDetailedPropertyStats() {
        return this.propertiesService.getDetailedPropertyStats();
    }
    async getHomepageData() {
        return this.propertiesService.getHomepageData();
    }
    async seedData() {
        await this.propertiesService.seedSampleData();
        return { message: 'Sample data seeded successfully' };
    }
    async getProperty(id) {
        this.logger.debug(`Getting property with ID: ${id}`);
        return this.propertiesService.findOne(id);
    }
    async createProperty(createPropertyDto) {
        this.logger.debug(`Creating property: ${createPropertyDto.name}`);
        return this.propertiesService.create(createPropertyDto);
    }
    async updateProperty(id, updatePropertyDto) {
        this.logger.debug(`Updating property with ID: ${id}`);
        return this.propertiesService.update(id, updatePropertyDto);
    }
    async deleteProperty(id) {
        this.logger.debug(`Deleting property with ID: ${id}`);
        await this.propertiesService.delete(id);
        return { message: 'Property and all related data deleted successfully' };
    }
};
exports.PropertiesController = PropertiesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all properties',
        description: 'Retrieve a paginated list of properties with optional filtering and sorting'
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Properties retrieved successfully', type: [property_entity_1.Property] }),
    (0, swagger_1.ApiQuery)({ name: 'country', required: false, description: 'Filter by country' }),
    (0, swagger_1.ApiQuery)({ name: 'city', required: false, description: 'Filter by city' }),
    (0, swagger_1.ApiQuery)({ name: 'minPrice', required: false, description: 'Minimum price per night' }),
    (0, swagger_1.ApiQuery)({ name: 'maxPrice', required: false, description: 'Maximum price per night' }),
    (0, swagger_1.ApiQuery)({ name: 'guests', required: false, description: 'Minimum number of guests' }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, enum: property_entity_1.PropertyType, description: 'Property type' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: property_entity_1.PropertyStatus, description: 'Property status' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, description: 'Search term' }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, description: 'Sort field' }),
    (0, swagger_1.ApiQuery)({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'], description: 'Sort order' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, description: 'Page number (default: 1)' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, description: 'Items per page (default: 10)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.PropertyFiltersDto]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getProperties", null);
__decorate([
    (0, common_1.Get)('countries'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getCountries", null);
__decorate([
    (0, common_1.Get)('cities'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getCities", null);
__decorate([
    (0, common_1.Get)('cities/:country'),
    __param(0, (0, common_1.Param)('country')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getCitiesByCountry", null);
__decorate([
    (0, common_1.Get)('stats/overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getPropertyStats", null);
__decorate([
    (0, common_1.Get)('stats/detailed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getDetailedPropertyStats", null);
__decorate([
    (0, common_1.Get)('homepage-data'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getHomepageData", null);
__decorate([
    (0, common_1.Get)('seed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "seedData", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get property by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Property ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Property found', type: property_entity_1.Property }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Property not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "getProperty", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new property' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Property created successfully', type: property_entity_1.Property }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input data' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreatePropertyDto]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "createProperty", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a property' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Property ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Property updated successfully', type: property_entity_1.Property }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input data' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Property not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, dto_1.UpdatePropertyDto]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "updateProperty", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a property and all related data' }),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Property ID' }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Property deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Property not found' }),
    (0, swagger_1.ApiResponse)({ status: 500, description: 'Failed to delete property' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], PropertiesController.prototype, "deleteProperty", null);
exports.PropertiesController = PropertiesController = PropertiesController_1 = __decorate([
    (0, swagger_1.ApiTags)('Properties'),
    (0, common_1.Controller)('properties'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [properties_service_1.PropertiesService])
], PropertiesController);
//# sourceMappingURL=properties.controller.js.map