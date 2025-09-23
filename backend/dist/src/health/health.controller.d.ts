export declare class HealthController {
    getHealth(): {
        status: string;
        timestamp: string;
        uptime: number;
        version: string;
        services: {
            api: string;
            storage: string;
            blockchain: string;
            database: string;
        };
        message: string;
    };
}
