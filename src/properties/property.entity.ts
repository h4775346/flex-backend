import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Review } from '../reviews/review.entity';

export enum PropertyType {
  STUDIO = 'studio',
  ONE_BEDROOM = '1_bedroom',
  TWO_BEDROOM = '2_bedroom',
  THREE_BEDROOM = '3_bedroom',
  PENTHOUSE = 'penthouse',
}

export enum PropertyStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
  INACTIVE = 'inactive',
}

@Entity()
export class Property {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  country: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ nullable: true })
  type: PropertyType;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  pricePerNight: number;

  @Column({ nullable: true })
  bedrooms: number;

  @Column({ nullable: true })
  bathrooms: number;

  @Column({ nullable: true })
  maxGuests: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column('simple-json', { nullable: true })
  amenities: string[];

  @Column('simple-json', { nullable: true })
  images: string[];

  @Column({ default: PropertyStatus.AVAILABLE })
  status: PropertyStatus;

  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  averageRating: number;

  @Column({ default: 0 })
  totalReviews: number;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Review, review => review.property, { cascade: true, onDelete: 'CASCADE' })
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
} 