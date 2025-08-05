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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const reviews_service_1 = require("./reviews.service");
const hostaway_service_1 = require("./hostaway.service");
const review_entity_1 = require("./review.entity");
let ReviewsController = class ReviewsController {
    constructor(reviewsService, hostawayService) {
        this.reviewsService = reviewsService;
        this.hostawayService = hostawayService;
    }
    async getReviews(propertyId, status, channel, rating, dateFrom, dateTo) {
        const filters = {};
        if (propertyId)
            filters.propertyId = parseInt(propertyId);
        if (status)
            filters.status = status;
        if (channel)
            filters.channel = channel;
        if (rating)
            filters.rating = parseInt(rating);
        if (dateFrom)
            filters.dateFrom = new Date(dateFrom);
        if (dateTo)
            filters.dateTo = new Date(dateTo);
        return this.reviewsService.findAll(filters);
    }
    async getApprovedReviews() {
        return this.reviewsService.findApprovedForWebsite();
    }
    async getReviewStats() {
        return this.reviewsService.getReviewStats();
    }
    async updateReviewStatus(id, status) {
        return this.reviewsService.updateReviewStatus(parseInt(id), status);
    }
    async toggleWebsiteApproval(id) {
        return this.reviewsService.toggleWebsiteApproval(parseInt(id));
    }
    async deleteReview(id) {
        await this.reviewsService.deleteReview(parseInt(id));
        return { message: 'Review deleted successfully' };
    }
    async getHostawayReviews() {
        const reviews = await this.hostawayService.fetchReviews();
        return {
            status: 'success',
            count: reviews.length,
            data: reviews,
            message: 'Hostaway reviews fetched and normalized successfully'
        };
    }
    async getHostawayStats() {
        const stats = await this.hostawayService.getReviewsStats();
        return {
            status: 'success',
            data: stats,
            message: 'Hostaway review statistics'
        };
    }
    async syncHostawayReviews() {
        const reviews = await this.hostawayService.fetchReviews();
        for (const reviewData of reviews) {
            try {
                await this.reviewsService.createReview(reviewData);
            }
            catch (error) {
                console.log(`Skipped review ${reviewData.externalId}:`, error.message);
            }
        }
        return {
            status: 'success',
            message: `Synced ${reviews.length} reviews from Hostaway`,
            count: reviews.length
        };
    }
};
exports.ReviewsController = ReviewsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('propertyId')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('channel')),
    __param(3, (0, common_1.Query)('rating')),
    __param(4, (0, common_1.Query)('dateFrom')),
    __param(5, (0, common_1.Query)('dateTo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getReviews", null);
__decorate([
    (0, common_1.Get)('approved'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getApprovedReviews", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getReviewStats", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "updateReviewStatus", null);
__decorate([
    (0, common_1.Put)(':id/website-approval'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "toggleWebsiteApproval", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "deleteReview", null);
__decorate([
    (0, common_1.Get)('hostaway'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getHostawayReviews", null);
__decorate([
    (0, common_1.Get)('hostaway/stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "getHostawayStats", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('hostaway/sync'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewsController.prototype, "syncHostawayReviews", null);
exports.ReviewsController = ReviewsController = __decorate([
    (0, common_1.Controller)('reviews'),
    __metadata("design:paramtypes", [reviews_service_1.ReviewsService,
        hostaway_service_1.HostawayService])
], ReviewsController);
//# sourceMappingURL=reviews.controller.js.map