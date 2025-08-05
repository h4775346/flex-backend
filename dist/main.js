"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: ['http://localhost:3000', 'http://localhost:3001'],
        credentials: true,
    });
    app.use((req, res, next) => {
        res.header('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.header('Pragma', 'no-cache');
        res.header('Expires', '0');
        next();
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.setGlobalPrefix('api');
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Flex Living Reviews Dashboard API')
        .setDescription('A comprehensive API for managing properties and reviews for Flex Living')
        .setVersion('1.0')
        .addTag('Properties', 'Property management endpoints')
        .addTag('Reviews', 'Review management endpoints')
        .addTag('Authentication', 'Authentication and authorization endpoints')
        .addBearerAuth()
        .setContact('Flex Living', 'https://flexliving.com', 'support@flexliving.com')
        .setLicense('MIT', 'https://opensource.org/licenses/MIT')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api', app, document, {
        customSiteTitle: 'Flex Living API Documentation',
        customfavIcon: '/favicon.ico',
        customCss: '.swagger-ui .topbar { display: none }',
    });
    const port = process.env.PORT || 3001;
    await app.listen(port);
    logger.log(`🚀 Backend server running on http://localhost:${port}`);
    logger.log(`📚 API Documentation available at http://localhost:${port}/api`);
}
bootstrap();
//# sourceMappingURL=main.js.map