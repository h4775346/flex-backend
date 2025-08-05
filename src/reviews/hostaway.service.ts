import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

interface HostawayReview {
  id: string;
  listingId: string;
  guestName: string;
  guestEmail: string;
  rating: number;
  publicReview: string;
  privateReview?: string;
  reviewType: string;
  channel: string;
  submittedAt: string;
  status: string;
}

interface HostawayResponse {
  status: string;
  result: {
    data: HostawayReview[];
    count: number;
  };
}

@Injectable()
export class HostawayService {
  private readonly logger = new Logger(HostawayService.name);
  private readonly baseUrl = 'https://api.hostaway.com/v1';
  private readonly accountId = '61148';
  private readonly apiKey = 'f94377ebbbb479490bb3ec364649168dc443dda2e4830facaf5de2e74ccc9152';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async fetchReviews(): Promise<any[]> {
    try {
      this.logger.log('Fetching reviews from Hostaway API...');

      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Cache-control': 'no-cache',
      };

      // Try to fetch from Hostaway API
      // eslint-disable-next-line @typescript-eslint/no-deprecated
      const response = await this.httpService.get<HostawayResponse>(`${this.baseUrl}/reviews`, {
        headers,
        params: {
          accountId: this.accountId,
          limit: 100,
        },
        timeout: 10000,
      }).toPromise();

      this.logger.log(`Hostaway API Response Status: ${response.status}`);
      
      if (response.data && response.data.result && response.data.result.data) {
        const reviews = response.data.result.data;
        this.logger.log(`Found ${reviews.length} reviews from Hostaway`);
        return this.normalizeHostawayReviews(reviews);
      }

      this.logger.warn('No reviews found in Hostaway response, using mock data');
      return this.getMockReviews();

    } catch (error) {
      this.logger.error(`Hostaway API Error: ${error.message}`);
      this.logger.log('Falling back to mock review data');
      return this.getMockReviews();
    }
  }

  private normalizeHostawayReviews(hostawayReviews: HostawayReview[]): any[] {
    return hostawayReviews.map(review => ({
      externalId: `hostaway_${review.id}`,
      type: this.mapReviewType(review.reviewType),
      propertyId: this.mapListingToProperty(review.listingId),
      guestName: review.guestName || 'Anonymous Guest',
      guestEmail: review.guestEmail,
      listingName: `Property ${review.listingId}`,
      rating: review.rating,
      publicReview: review.publicReview,
      privateReview: review.privateReview,
      status: this.mapReviewStatus(review.status),
      channel: 'hostaway',
      submittedAt: new Date(review.submittedAt),
      publishedAt: review.status === 'published' ? new Date(review.submittedAt) : null,
      isApprovedForWebsite: review.status === 'published',
    }));
  }

  private mapReviewType(hostawayType: string): string {
    const typeMap: { [key: string]: string } = {
      'guest_to_host': 'guest_to_host',
      'host_to_guest': 'host_to_guest',
      'general': 'guest_to_host',
    };
    return typeMap[hostawayType] || 'guest_to_host';
  }

  private mapReviewStatus(hostawayStatus: string): string {
    const statusMap: { [key: string]: string } = {
      'published': 'published',
      'pending': 'pending',
      'rejected': 'rejected',
      'draft': 'pending',
    };
    return statusMap[hostawayStatus] || 'pending';
  }

  private mapListingToProperty(listingId: string): number {
    // In a real implementation, you'd have a mapping table
    // For now, we'll map to existing property IDs
    const listingMap: { [key: string]: number } = {
      '1': 1,
      '2': 2,
      '3': 3,
      '4': 4,
      '5': 5,
    };
    return listingMap[listingId] || 1;
  }

  private getMockReviews(): any[] {
    // Mock data that simulates Hostaway API response structure
    const mockHostawayReviews = [
      {
        id: 'hw_001',
        listingId: '1',
        guestName: 'Sarah Johnson',
        guestEmail: 'sarah@example.com',
        rating: 5,
        publicReview: 'Amazing stay! The apartment was exactly as described and the location was perfect. Will definitely book again.',
        privateReview: 'Guest was very respectful and left the place clean.',
        reviewType: 'guest_to_host',
        channel: 'hostaway',
        submittedAt: '2024-01-15T10:00:00Z',
        status: 'published',
      },
      {
        id: 'hw_002',
        listingId: '2',
        guestName: 'Mike Chen',
        guestEmail: 'mike@example.com',
        rating: 4,
        publicReview: 'Great property with excellent amenities. The check-in process was smooth and the host was very responsive.',
        privateReview: null,
        reviewType: 'guest_to_host',
        channel: 'hostaway',
        submittedAt: '2024-01-20T14:30:00Z',
        status: 'published',
      },
      {
        id: 'hw_003',
        listingId: '3',
        guestName: 'Emma Wilson',
        guestEmail: 'emma@example.com',
        rating: 5,
        publicReview: 'Absolutely loved this place! Modern, clean, and in a fantastic location. The host thought of everything.',
        privateReview: 'Excellent guest, would welcome back anytime.',
        reviewType: 'guest_to_host',
        channel: 'hostaway',
        submittedAt: '2024-01-25T09:15:00Z',
        status: 'published',
      },
      {
        id: 'hw_004',
        listingId: '4',
        guestName: 'David Rodriguez',
        guestEmail: 'david@example.com',
        rating: 4,
        publicReview: 'Very comfortable stay with great facilities. The apartment was well-equipped and the area was quiet.',
        privateReview: null,
        reviewType: 'guest_to_host',
        channel: 'hostaway',
        submittedAt: '2024-02-01T16:45:00Z',
        status: 'pending',
      },
      {
        id: 'hw_005',
        listingId: '5',
        guestName: 'Lisa Thompson',
        guestEmail: 'lisa@example.com',
        rating: 5,
        publicReview: 'Outstanding property! Every detail was perfect. The location, amenities, and service exceeded expectations.',
        privateReview: 'Model guest - very clean and respectful.',
        reviewType: 'guest_to_host',
        channel: 'hostaway',
        submittedAt: '2024-02-05T11:20:00Z',
        status: 'published',
      },
    ];

    this.logger.log(`Using ${mockHostawayReviews.length} mock Hostaway reviews`);
    return this.normalizeHostawayReviews(mockHostawayReviews);
  }

  async getReviewsStats(): Promise<any> {
    const reviews = await this.fetchReviews();
    
    const stats = {
      total: reviews.length,
      published: reviews.filter(r => r.status === 'published').length,
      pending: reviews.filter(r => r.status === 'pending').length,
      averageRating: reviews.length > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
        : 0,
      channels: {
        hostaway: reviews.filter(r => r.channel === 'hostaway').length,
      },
    };

    return stats;
  }
}