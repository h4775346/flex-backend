import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Param, 
  Body, 
  Query, 
  UseGuards,
  HttpStatus,
  HttpCode,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
  Logger
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { PropertiesService } from './properties.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Property, PropertyStatus, PropertyType } from './property.entity';
import { CreatePropertyDto, UpdatePropertyDto, PropertyFiltersDto } from './dto';

@ApiTags('Properties')
@Controller('properties')
@UsePipes(new ValidationPipe({ transform: true }))
export class PropertiesController {
  private readonly logger = new Logger(PropertiesController.name);

  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get all properties',
    description: 'Retrieve a paginated list of properties with optional filtering and sorting'
  })
  @ApiResponse({ status: 200, description: 'Properties retrieved successfully', type: [Property] })
  @ApiQuery({ name: 'country', required: false, description: 'Filter by country' })
  @ApiQuery({ name: 'city', required: false, description: 'Filter by city' })
  @ApiQuery({ name: 'minPrice', required: false, description: 'Minimum price per night' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'Maximum price per night' })
  @ApiQuery({ name: 'guests', required: false, description: 'Minimum number of guests' })
  @ApiQuery({ name: 'type', required: false, enum: PropertyType, description: 'Property type' })
  @ApiQuery({ name: 'status', required: false, enum: PropertyStatus, description: 'Property status' })
  @ApiQuery({ name: 'search', required: false, description: 'Search term' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort field' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['ASC', 'DESC'], description: 'Sort order' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10)' })
  async getProperties(@Query() filters: PropertyFiltersDto) {
    this.logger.debug('Getting properties with filters:', filters);
    return this.propertiesService.findAll(filters);
  }

  @Get('countries')
  async getCountries() {
    return this.propertiesService.getCountries();
  }

  @Get('cities')
  async getCities() {
    return this.propertiesService.getAllCities();
  }

  @Get('cities/:country')
  async getCitiesByCountry(@Param('country') country: string) {
    return this.propertiesService.getCitiesByCountry(country);
  }

  @Get('stats/overview')
  async getPropertyStats() {
    return this.propertiesService.getPropertyStats();
  }

  @Get('stats/detailed')
  async getDetailedPropertyStats() {
    return this.propertiesService.getDetailedPropertyStats();
  }

  @Get('homepage-data')
  async getHomepageData() {
    return this.propertiesService.getHomepageData();
  }

  @Get('seed')
  async seedData() {
    await this.propertiesService.seedSampleData();
    return { message: 'Sample data seeded successfully' };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get property by ID' })
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiResponse({ status: 200, description: 'Property found', type: Property })
  @ApiResponse({ status: 404, description: 'Property not found' })
  async getProperty(@Param('id', ParseIntPipe) id: number) {
    this.logger.debug(`Getting property with ID: ${id}`);
    return this.propertiesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new property' })
  @ApiBearerAuth()
  @ApiResponse({ status: 201, description: 'Property created successfully', type: Property })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createProperty(@Body() createPropertyDto: CreatePropertyDto) {
    this.logger.debug(`Creating property: ${createPropertyDto.name}`);
    return this.propertiesService.create(createPropertyDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  @ApiOperation({ summary: 'Update a property' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiResponse({ status: 200, description: 'Property updated successfully', type: Property })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Property not found' })
  async updateProperty(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updatePropertyDto: UpdatePropertyDto
  ) {
    this.logger.debug(`Updating property with ID: ${id}`);
    return this.propertiesService.update(id, updatePropertyDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a property and all related data' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Property ID' })
  @ApiResponse({ status: 204, description: 'Property deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Property not found' })
  @ApiResponse({ status: 500, description: 'Failed to delete property' })
  async deleteProperty(@Param('id', ParseIntPipe) id: number) {
    this.logger.debug(`Deleting property with ID: ${id}`);
    await this.propertiesService.delete(id);
    return { message: 'Property and all related data deleted successfully' };
  }
} 