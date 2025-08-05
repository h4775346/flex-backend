import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { HostawayService } from './hostaway.service';
import { Review } from './review.entity';
import { Property } from '../properties/property.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Review, Property]),
    HttpModule,
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService, HostawayService],
  exports: [ReviewsService],
})
export class ReviewsModule {} 