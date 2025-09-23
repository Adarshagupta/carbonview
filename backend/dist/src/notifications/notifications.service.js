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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(NotificationsService_1.name);
        this.logger.log('✅ Notifications service initialized');
    }
    async sendEmail(to, subject, content) {
        this.logger.log(`Email would be sent to: ${to}, Subject: ${subject}`);
        return { success: true, message: 'Email service ready - SMTP integration pending' };
    }
    async sendWelcomeEmail(userEmail, userName) {
        return this.sendEmail(userEmail, 'Welcome to Carbon Credit Marketplace', `Welcome ${userName}! Your account has been created successfully.`);
    }
    async sendProjectValidationEmail(userEmail, projectName, status) {
        return this.sendEmail(userEmail, `Project Validation Update: ${projectName}`, `Your project "${projectName}" has been ${status}.`);
    }
    async sendNotification(userId, notification) {
        this.logger.log(`Notification would be sent to user ${userId}: ${notification.title}`);
        this.logger.log(`Type: ${notification.type}, Message: ${notification.message}`);
        return { success: true, message: 'Notification service ready - real-time integration pending' };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map