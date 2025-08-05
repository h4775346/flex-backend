import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsModule } from './reviews/reviews.module';
import { PropertiesModule } from './properties/properties.module';
import { AuthModule } from './auth/auth.module';
import { AuthService } from './auth/auth.service';
import { PropertiesService } from './properties/properties.service';
import { ReviewsService } from './reviews/reviews.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'flex-living.db',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, // Only for development
      extra: {
        // Disable foreign key constraints for development
        foreignKeys: false,
      },
    }),
    AuthModule,
    ReviewsModule,
    PropertiesModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    private authService: AuthService,
    private propertiesService: PropertiesService,
    private reviewsService: ReviewsService,
  ) {}

  async onModuleInit() {
    await this.authService.createDefaultAdmin();
    await this.propertiesService.seedSampleData();
    await this.reviewsService.seedSampleReviews();
  }
} 