import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review, ReviewType, ReviewStatus, ReviewChannel } from './review.entity';
import { Property } from '../properties/property.entity';
import axios from 'axios';

@Injectable()
export class ReviewsService {
  private readonly logger = new Logger(ReviewsService.name);

  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    @InjectRepository(Property)
    private propertiesRepository: Repository<Property>,
  ) {}

  async fetchHostawayReviews(): Promise<any[]> {
    try {
      const accountId = '61148';
      const apiKey = 'f94377ebbbb479490bb3ec364649168dc443dda2e4830facaf5de2e74ccc9152';
      
      const response = await axios.get(
        `https://api.hostaway.com/v1/reviews?accountId=${accountId}`,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.result || [];
    } catch (error) {
      this.logger.error('Error fetching Hostaway reviews:', error.message);
      // Return mock data for development
      return this.getMockReviews();
    }
  }

  private getMockReviews(): any[] {
    return [
      {
        id: 7453,
        type: 'host-to-guest',
        status: 'published',
        rating: null,
        publicReview: 'Shane and family are wonderful! Would definitely host again :)',
        reviewCategory: [
          { category: 'cleanliness', rating: 10 },
          { category: 'communication', rating: 10 },
          { category: 'respect_house_rules', rating: 10 },
        ],
        submittedAt: '2020-08-21 22:45:14',
        guestName: 'Shane Finkelstein',
        listingName: '2B N1 A - 29 Shoreditch Heights',
      },
      {
        id: 7454,
        type: 'guest-to-host',
        status: 'published',
        rating: 5,
        publicReview: 'Amazing stay! The apartment was spotless and the location was perfect.',
        reviewCategory: [
          { category: 'cleanliness', rating: 5 },
          { category: 'communication', rating: 5 },
          { category: 'check_in', rating: 5 },
          { category: 'accuracy', rating: 5 },
          { category: 'location', rating: 5 },
          { category: 'value', rating: 5 },
        ],
        submittedAt: '2023-12-15 14:30:00',
        guestName: 'Emma Johnson',
        listingName: 'Luxury 2BR in Canary Wharf',
      },
      {
        id: 7455,
        type: 'guest-to-host',
        status: 'published',
        rating: 4,
        publicReview: 'Great location and comfortable stay. Minor issue with heating but overall good.',
        reviewCategory: [
          { category: 'cleanliness', rating: 4 },
          { category: 'communication', rating: 5 },
          { category: 'check_in', rating: 4 },
          { category: 'accuracy', rating: 4 },
          { category: 'location', rating: 5 },
          { category: 'value', rating: 4 },
        ],
        submittedAt: '2023-12-10 09:15:00',
        guestName: 'Michael Chen',
        listingName: 'Modern Studio in Soho',
      },
      {
        id: 7456,
        type: 'guest-to-host',
        status: 'published',
        rating: 5,
        publicReview: 'Absolutely perfect! The host was incredibly responsive and the place exceeded expectations.',
        reviewCategory: [
          { category: 'cleanliness', rating: 5 },
          { category: 'communication', rating: 5 },
          { category: 'check_in', rating: 5 },
          { category: 'accuracy', rating: 5 },
          { category: 'location', rating: 5 },
          { category: 'value', rating: 5 },
        ],
        submittedAt: '2023-12-08 16:45:00',
        guestName: 'Sarah Williams',
        listingName: 'Cozy 1BR in Notting Hill',
      },
      {
        id: 7457,
        type: 'guest-to-host',
        status: 'published',
        rating: 3,
        publicReview: 'The place was okay but could use some improvements. Location was convenient though.',
        reviewCategory: [
          { category: 'cleanliness', rating: 3 },
          { category: 'communication', rating: 4 },
          { category: 'check_in', rating: 4 },
          { category: 'accuracy', rating: 3 },
          { category: 'location', rating: 4 },
          { category: 'value', rating: 3 },
        ],
        submittedAt: '2023-12-05 11:20:00',
        guestName: 'David Rodriguez',
        listingName: 'Budget Studio in Camden',
      },
    ];
  }

  async syncHostawayReviews(): Promise<void> {
    const hostawayReviews = await this.fetchHostawayReviews();
    
    for (const reviewData of hostawayReviews) {
      await this.processHostawayReview(reviewData);
    }
  }

  private async processHostawayReview(reviewData: any): Promise<void> {
    // Find or create property
    let property = await this.propertiesRepository.findOne({
      where: { name: reviewData.listingName }
    });

    if (!property) {
      property = this.propertiesRepository.create({
        name: reviewData.listingName,
        address: reviewData.listingName, // In real implementation, this would come from property data
        city: 'London',
        country: 'UK',
      });
      await this.propertiesRepository.save(property);
    }

    // Check if review already exists
    const existingReview = await this.reviewsRepository.findOne({
      where: { externalId: reviewData.id.toString() }
    });

    if (existingReview) {
      return; // Skip if already processed
    }

    // Create new review
    const review = this.reviewsRepository.create({
      externalId: reviewData.id.toString(),
      type: reviewData.type === 'host-to-guest' ? ReviewType.HOST_TO_GUEST : ReviewType.GUEST_TO_HOST,
      status: reviewData.status === 'published' ? ReviewStatus.PUBLISHED : ReviewStatus.PENDING,
      channel: ReviewChannel.HOSTAWAY,
      rating: reviewData.rating,
      publicReview: reviewData.publicReview,
      reviewCategories: reviewData.reviewCategory || [],
      guestName: reviewData.guestName,
      listingName: reviewData.listingName,
      propertyId: property.id,
      submittedAt: new Date(reviewData.submittedAt),
      isApprovedForWebsite: false,
    });

    await this.reviewsRepository.save(review);
  }

  async findAll(filters?: {
    propertyId?: number;
    status?: ReviewStatus;
    channel?: ReviewChannel;
    rating?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<Review[]> {
    const queryBuilder = this.reviewsRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.property', 'property')
      .orderBy('review.submittedAt', 'DESC');

    if (filters?.propertyId) {
      queryBuilder.andWhere('review.propertyId = :propertyId', { propertyId: filters.propertyId });
    }

    if (filters?.status) {
      queryBuilder.andWhere('review.status = :status', { status: filters.status });
    }

    if (filters?.channel) {
      queryBuilder.andWhere('review.channel = :channel', { channel: filters.channel });
    }

    if (filters?.rating) {
      queryBuilder.andWhere('review.rating = :rating', { rating: filters.rating });
    }

    if (filters?.dateFrom) {
      queryBuilder.andWhere('review.submittedAt >= :dateFrom', { dateFrom: filters.dateFrom });
    }

    if (filters?.dateTo) {
      queryBuilder.andWhere('review.submittedAt <= :dateTo', { dateTo: filters.dateTo });
    }

    return queryBuilder.getMany();
  }

  async findApprovedForWebsite(): Promise<Review[]> {
    return this.reviewsRepository.find({
      where: { isApprovedForWebsite: true },
      relations: ['property'],
      order: { submittedAt: 'DESC' },
    });
  }

  async updateReviewStatus(id: number, status: ReviewStatus): Promise<Review> {
    const review = await this.reviewsRepository.findOne({ where: { id } });
    if (!review) {
      throw new Error('Review not found');
    }

    review.status = status;
    if (status === ReviewStatus.PUBLISHED) {
      review.publishedAt = new Date();
    }

    return this.reviewsRepository.save(review);
  }

  async toggleWebsiteApproval(id: number): Promise<Review> {
    const review = await this.reviewsRepository.findOne({ where: { id } });
    if (!review) {
      throw new Error('Review not found');
    }

    review.isApprovedForWebsite = !review.isApprovedForWebsite;
    return this.reviewsRepository.save(review);
  }

  async getReviewStats(): Promise<any> {
    const totalReviews = await this.reviewsRepository.count();
    const publishedReviews = await this.reviewsRepository.count({ where: { status: ReviewStatus.PUBLISHED } });
    const pendingReviews = await this.reviewsRepository.count({ where: { status: ReviewStatus.PENDING } });
    const approvedForWebsite = await this.reviewsRepository.count({ where: { isApprovedForWebsite: true } });

    const avgRating = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'average')
      .where('review.rating IS NOT NULL')
      .getRawOne();

    return {
      totalReviews,
      publishedReviews,
      pendingReviews,
      approvedForWebsite,
      averageRating: avgRating?.average || 0,
    };
  }

  async seedSampleReviews() {
    const count = await this.reviewsRepository.count();
    if (count === 0) {
      const sampleReviews = [
        {
          externalId: 'hostaway_001',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 1,
          guestName: 'Sarah Johnson',
          guestEmail: 'sarah@example.com',
          listingName: 'Cosy 2 Bed Apartment in Ealing',
          rating: 5,
          publicReview: 'The apartment was spotless and exactly as described. Great location with easy access to transport. Would definitely stay again!',
          status: ReviewStatus.PUBLISHED,
          channel: ReviewChannel.HOSTAWAY,
          submittedAt: new Date('2024-01-15'),
          publishedAt: new Date('2024-01-16'),
          isApprovedForWebsite: true,
        },
        {
          externalId: 'hostaway_002',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 1,
          guestName: 'Mike Chen',
          guestEmail: 'mike@example.com',
          listingName: 'Cosy 2 Bed Apartment in Ealing',
          rating: 4,
          publicReview: 'Nice apartment, clean and comfortable. The kitchen was well-equipped. Only minor issue was the WiFi was a bit slow.',
          status: ReviewStatus.PUBLISHED,
          channel: ReviewChannel.HOSTAWAY,
          submittedAt: new Date('2024-01-20'),
          publishedAt: new Date('2024-01-21'),
          isApprovedForWebsite: true,
        },
        {
          externalId: 'google_001',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 2,
          guestName: 'Emma Wilson',
          guestEmail: 'emma@example.com',
          listingName: 'Fabulous 1 Bed Apartment with Balcony in Bow',
          rating: 4,
          publicReview: 'The balcony was perfect for morning coffee. Great location in Bow, close to everything we needed.',
          status: ReviewStatus.PUBLISHED,
          channel: ReviewChannel.GOOGLE,
          submittedAt: new Date('2024-01-25'),
          publishedAt: new Date('2024-01-26'),
          isApprovedForWebsite: true,
        },
        {
          externalId: 'airbnb_001',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 3,
          guestName: 'David Rodriguez',
          guestEmail: 'david@example.com',
          listingName: 'Luxury Studio in Canary Wharf',
          rating: 5,
          publicReview: 'Absolutely stunning studio with incredible views. The building amenities were top-notch. Perfect for a business trip.',
          status: ReviewStatus.PUBLISHED,
          channel: ReviewChannel.AIRBNB,
          submittedAt: new Date('2024-02-01'),
          publishedAt: new Date('2024-02-02'),
          isApprovedForWebsite: true,
        },
        {
          externalId: 'booking_001',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 4,
          guestName: 'Lisa Thompson',
          guestEmail: 'lisa@example.com',
          listingName: 'Spacious 3 Bed House in Camden',
          rating: 5,
          publicReview: 'Spacious house with everything we needed for our family vacation. The garden was great for the kids to play.',
          status: ReviewStatus.PENDING,
          channel: ReviewChannel.BOOKING,
          submittedAt: new Date('2024-02-05'),
          isApprovedForWebsite: false,
        },
        {
          externalId: 'hostaway_003',
          type: ReviewType.GUEST_TO_HOST,
          propertyId: 5,
          guestName: 'James Park',
          guestEmail: 'james@example.com',
          listingName: 'Modern Penthouse in Shoreditch',
          rating: 5,
          publicReview: 'The views from this penthouse are breathtaking. Every detail was perfect. Highly recommend!',
          status: ReviewStatus.PUBLISHED,
          channel: ReviewChannel.HOSTAWAY,
          submittedAt: new Date('2024-02-10'),
          publishedAt: new Date('2024-02-11'),
          isApprovedForWebsite: true,
        },
      ];

      for (const reviewData of sampleReviews) {
        const review = this.reviewsRepository.create(reviewData);
        await this.reviewsRepository.save(review);
      }
      
      console.log('Sample reviews created');
    }
  }

  async deleteReview(id: number): Promise<void> {
    await this.reviewsRepository.delete(id);
  }

  async createReview(reviewData: any): Promise<Review> {
    // Check if review with this external ID already exists
    const existingReview = await this.reviewsRepository.findOne({
      where: { externalId: reviewData.externalId }
    });

    if (existingReview) {
      throw new Error('Review already exists');
    }

    const review = this.reviewsRepository.create(reviewData);
    return await this.reviewsRepository.save(review) as unknown as Review;
  }
} 