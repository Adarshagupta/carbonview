import { ConfigService } from '@nestjs/config';
export declare class NotificationsService {
    private configService;
    private readonly logger;
    constructor(configService: ConfigService);
    sendEmail(to: string, subject: string, content: string): Promise<{
        success: boolean;
        message: string;
    }>;
    sendWelcomeEmail(userEmail: string, userName: string): Promise<{
        success: boolean;
        message: string;
    }>;
    sendProjectValidationEmail(userEmail: string, projectName: string, status: string): Promise<{
        success: boolean;
        message: string;
    }>;
    sendNotification(userId: string, notification: {
        type: string;
        title: string;
        message: string;
        data?: any;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
}
