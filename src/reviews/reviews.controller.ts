import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReviewsService } from './reviews.service';
import { HostawayService } from './hostaway.service';
import { ReviewStatus, ReviewChannel } from './review.entity';

@Controller('reviews')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly hostawayService: HostawayService,
  ) {}

  @Get()
  async getReviews(
    @Query('propertyId') propertyId?: string,
    @Query('status') status?: ReviewStatus,
    @Query('channel') channel?: ReviewChannel,
    @Query('rating') rating?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    const filters: any = {};
    
    if (propertyId) filters.propertyId = parseInt(propertyId);
    if (status) filters.status = status;
    if (channel) filters.channel = channel;
    if (rating) filters.rating = parseInt(rating);
    if (dateFrom) filters.dateFrom = new Date(dateFrom);
    if (dateTo) filters.dateTo = new Date(dateTo);

    return this.reviewsService.findAll(filters);
  }

  @Get('approved')
  async getApprovedReviews() {
    return this.reviewsService.findApprovedForWebsite();
  }

  @Get('stats')
  async getReviewStats() {
    return this.reviewsService.getReviewStats();
  }

  @Put(':id/status')
  async updateReviewStatus(
    @Param('id') id: string,
    @Body('status') status: ReviewStatus,
  ) {
    return this.reviewsService.updateReviewStatus(parseInt(id), status);
  }

  @Put(':id/website-approval')
  async toggleWebsiteApproval(@Param('id') id: string) {
    return this.reviewsService.toggleWebsiteApproval(parseInt(id));
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteReview(@Param('id') id: string) {
    await this.reviewsService.deleteReview(parseInt(id));
    return { message: 'Review deleted successfully' };
  }

  @Get('hostaway')
  async getHostawayReviews() {
    const reviews = await this.hostawayService.fetchReviews();
    return {
      status: 'success',
      count: reviews.length,
      data: reviews,
      message: 'Hostaway reviews fetched and normalized successfully'
    };
  }

  @Get('hostaway/stats')
  async getHostawayStats() {
    const stats = await this.hostawayService.getReviewsStats();
    return {
      status: 'success',
      data: stats,
      message: 'Hostaway review statistics'
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('hostaway/sync')
  async syncHostawayReviews() {
    const reviews = await this.hostawayService.fetchReviews();
    
    // Save normalized reviews to database
    for (const reviewData of reviews) {
      try {
        await this.reviewsService.createReview(reviewData);
      } catch (error) {
        // Skip duplicates or invalid reviews
        console.log(`Skipped review ${reviewData.externalId}:`, error.message);
      }
    }
    
    return {
      status: 'success',
      message: `Synced ${reviews.length} reviews from Hostaway`,
      count: reviews.length
    };
  }
} 