import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Property } from '../properties/property.entity';

export enum ReviewType {
  GUEST_TO_HOST = 'guest-to-host',
  HOST_TO_GUEST = 'host-to-guest',
}

export enum ReviewStatus {
  PENDING = 'pending',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
}

export enum ReviewChannel {
  HOSTAWAY = 'hostaway',
  GOOGLE = 'google',
  AIRBNB = 'airbnb',
  BOOKING = 'booking',
}

@Entity()
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  externalId: string;

  @Column()
  type: ReviewType;

  @Column({ default: ReviewStatus.PENDING })
  status: ReviewStatus;

  @Column()
  channel: ReviewChannel;

  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  rating: number;

  @Column({ type: 'text', nullable: true })
  publicReview: string;

  @Column({ type: 'text', nullable: true })
  privateReview: string;

  @Column('simple-json', { nullable: true })
  reviewCategories: Array<{
    category: string;
    rating: number;
  }>;

  @Column()
  guestName: string;

  @Column({ nullable: true })
  guestEmail: string;

  @Column({ nullable: true })
  listingName: string;

  @Column()
  propertyId: number;

  @ManyToOne(() => Property, property => property.reviews)
  property: Property;

  @Column()
  submittedAt: Date;

  @Column({ nullable: true })
  publishedAt: Date;

  @Column({ default: false })
  isApprovedForWebsite: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
} 