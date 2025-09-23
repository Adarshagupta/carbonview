"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    const passwordHash = await bcrypt.hash('SecurePass123!', 12);
    const users = await Promise.all([
        prisma.user.upsert({
            where: { email: 'developer@example.com' },
            update: {},
            create: {
                email: 'developer@example.com',
                passwordHash,
                role: 'PROJECT_DEVELOPER',
                verificationStatus: 'VERIFIED',
                verificationLevel: 'ENHANCED',
                walletAddress: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1',
            },
        }),
        prisma.user.upsert({
            where: { email: 'buyer@example.com' },
            update: {},
            create: {
                email: 'buyer@example.com',
                passwordHash,
                role: 'CREDIT_BUYER',
                verificationStatus: 'VERIFIED',
                verificationLevel: 'ENHANCED',
                walletAddress: '0x1234567890123456789012345678901234567890',
            },
        }),
        prisma.user.upsert({
            where: { email: 'admin@example.com' },
            update: {},
            create: {
                email: 'admin@example.com',
                passwordHash,
                role: 'ADMIN',
                verificationStatus: 'VERIFIED',
                verificationLevel: 'ENHANCED',
                walletAddress: '0x9876543210987654321098765432109876543210',
            },
        }),
        prisma.user.upsert({
            where: { email: 'auditor@example.com' },
            update: {},
            create: {
                email: 'auditor@example.com',
                passwordHash,
                role: 'AUDITOR',
                verificationStatus: 'VERIFIED',
                verificationLevel: 'ENHANCED',
                walletAddress: '0x5555555555555555555555555555555555555555',
            },
        }),
    ]);
    console.log('✅ Users created:', users.length);
    const projects = await Promise.all([
        prisma.registryProject.create({
            data: {
                projectId: 'VCS-001-2024',
                projectName: 'Solar Farm Project - California',
                projectType: 'RENEWABLE_ENERGY',
                description: 'Large-scale solar photovoltaic project in California generating clean electricity',
                location: 'California, USA',
                standard: 'VCS',
                methodology: 'VM0018',
                totalCredits: 100000,
                issuedCredits: 50000,
                retiredCredits: 5000,
                availableCredits: 45000,
                status: 'ACTIVE',
                verificationBody: 'Verra',
                verificationDate: new Date('2024-01-15'),
                expiryDate: new Date('2034-01-15'),
                projectDeveloperId: users[0].id,
            },
        }),
        prisma.registryProject.create({
            data: {
                projectId: 'CDM-002-2024',
                projectName: 'Wind Energy Project - Texas',
                projectType: 'RENEWABLE_ENERGY',
                description: 'Wind farm project in Texas contributing to renewable energy generation',
                location: 'Texas, USA',
                standard: 'CDM',
                methodology: 'ACM0002',
                totalCredits: 75000,
                issuedCredits: 30000,
                retiredCredits: 2000,
                availableCredits: 28000,
                status: 'ACTIVE',
                verificationBody: 'UNFCCC',
                verificationDate: new Date('2024-02-20'),
                expiryDate: new Date('2034-02-20'),
                projectDeveloperId: users[0].id,
            },
        }),
        prisma.registryProject.create({
            data: {
                projectId: 'GS-003-2024',
                projectName: 'Forest Conservation Project - Amazon',
                projectType: 'FOREST_CONSERVATION',
                description: 'REDD+ project protecting Amazon rainforest from deforestation',
                location: 'Amazon, Brazil',
                standard: 'GOLD_STANDARD',
                methodology: 'VM0007',
                totalCredits: 200000,
                issuedCredits: 100000,
                retiredCredits: 10000,
                availableCredits: 90000,
                status: 'ACTIVE',
                verificationBody: 'Gold Standard Foundation',
                verificationDate: new Date('2024-03-10'),
                expiryDate: new Date('2034-03-10'),
                projectDeveloperId: users[0].id,
            },
        }),
    ]);
    console.log('✅ Registry projects created:', projects.length);
    const tokenizationRequests = await Promise.all([
        prisma.tokenizationRequest.create({
            data: {
                registryProjectId: projects[0].id,
                quantityToTokenize: 10000,
                registryCreditSerialNumbers: JSON.stringify(['VCS-001-2024-001', 'VCS-001-2024-002', 'VCS-001-2024-003']),
                recipientAddress: users[0].walletAddress,
                status: 'APPROVED',
                approvedBy: users[2].id,
                tokenId: 'tkn_solar_001',
                mintTransactionHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
                metadataIpfsHash: 'QmTestHash123456789',
                approvalNotes: 'All documentation verified and approved',
                requesterId: users[0].id,
            },
        }),
        prisma.tokenizationRequest.create({
            data: {
                registryProjectId: projects[1].id,
                quantityToTokenize: 5000,
                registryCreditSerialNumbers: JSON.stringify(['CDM-002-2024-001', 'CDM-002-2024-002']),
                recipientAddress: users[1].walletAddress,
                status: 'PENDING',
                requesterId: users[1].id,
            },
        }),
    ]);
    console.log('✅ Tokenization requests created:', tokenizationRequests.length);
    const tokenizedCredits = await Promise.all([
        prisma.tokenizedCredit.create({
            data: {
                tokenId: 'tkn_solar_001',
                tokenContractAddress: '0xContractAddress123456789',
                registryProjectId: projects[0].id,
                registryCreditSerialNumbers: JSON.stringify(['VCS-001-2024-001', 'VCS-001-2024-002', 'VCS-001-2024-003']),
                tokenQuantity: 10000,
                currentOwnerId: users[0].id,
                status: 'MINTED',
                mintTransactionHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
                metadataIpfsHash: 'QmTestHash123456789',
            },
        }),
        prisma.tokenizedCredit.create({
            data: {
                tokenId: 'tkn_wind_001',
                tokenContractAddress: '0xContractAddress123456789',
                registryProjectId: projects[1].id,
                registryCreditSerialNumbers: JSON.stringify(['CDM-002-2024-001', 'CDM-002-2024-002']),
                tokenQuantity: 5000,
                currentOwnerId: users[1].id,
                status: 'MINTED',
                mintTransactionHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
                metadataIpfsHash: 'QmWindHash123456789',
            },
        }),
        prisma.tokenizedCredit.create({
            data: {
                tokenId: 'tkn_forest_001',
                tokenContractAddress: '0xContractAddress123456789',
                registryProjectId: projects[2].id,
                registryCreditSerialNumbers: JSON.stringify(['GS-003-2024-001', 'GS-003-2024-002', 'GS-003-2024-003', 'GS-003-2024-004']),
                tokenQuantity: 20000,
                currentOwnerId: users[0].id,
                status: 'MINTED',
                mintTransactionHash: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
                metadataIpfsHash: 'QmForestHash123456789',
            },
        }),
    ]);
    console.log('✅ Tokenized credits created:', tokenizedCredits.length);
    const marketplaceListings = await Promise.all([
        prisma.marketplaceListing.create({
            data: {
                tokenizedCreditId: tokenizedCredits[0].id,
                listingType: 'FIXED_PRICE',
                pricePerCredit: 15.50,
                totalPrice: 155000.00,
                quantity: 10000,
                status: 'ACTIVE',
                sellerId: users[0].id,
            },
        }),
        prisma.marketplaceListing.create({
            data: {
                tokenizedCreditId: tokenizedCredits[1].id,
                listingType: 'AUCTION',
                minimumBid: 12.00,
                reservePrice: 15000.00,
                quantity: 5000,
                auctionEndTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                status: 'ACTIVE',
                sellerId: users[1].id,
            },
        }),
        prisma.marketplaceListing.create({
            data: {
                tokenizedCreditId: tokenizedCredits[2].id,
                listingType: 'FIXED_PRICE',
                pricePerCredit: 25.00,
                totalPrice: 500000.00,
                quantity: 20000,
                status: 'SOLD',
                sellerId: users[0].id,
                buyerId: users[1].id,
                purchaseTransactionHash: '0xPurchaseHash123456789',
            },
        }),
    ]);
    console.log('✅ Marketplace listings created:', marketplaceListings.length);
    const bids = await Promise.all([
        prisma.bid.create({
            data: {
                listingId: marketplaceListings[1].id,
                bidderId: users[2].id,
                bidAmount: 12.50,
                status: 'PENDING',
            },
        }),
        prisma.bid.create({
            data: {
                listingId: marketplaceListings[1].id,
                bidderId: users[0].id,
                bidAmount: 13.00,
                status: 'PENDING',
            },
        }),
    ]);
    console.log('✅ Bids created:', bids.length);
    const emissionsReports = await Promise.all([
        prisma.emissionsReport.create({
            data: {
                projectId: projects[0].id,
                reportingPeriod: '2024-Q1',
                totalEmissions: 5000,
                baselineEmissions: 15000,
                projectEmissions: 10000,
                emissionReductions: 5000,
                verificationStatus: 'VERIFIED',
                verifiedBy: users[3].id,
                verificationDate: new Date('2024-04-01'),
                reportData: JSON.stringify({
                    methodology: 'VM0018',
                    calculationMethod: 'Grid emission factor',
                    baselineScenario: 'Business as usual',
                }),
                reporterId: users[0].id,
            },
        }),
        prisma.emissionsReport.create({
            data: {
                projectId: projects[1].id,
                reportingPeriod: '2024-Q1',
                totalEmissions: 3000,
                baselineEmissions: 12000,
                projectEmissions: 9000,
                emissionReductions: 3000,
                verificationStatus: 'PENDING',
                reportData: JSON.stringify({
                    methodology: 'ACM0002',
                    calculationMethod: 'Displacement method',
                    baselineScenario: 'Fossil fuel generation',
                }),
                reporterId: users[0].id,
            },
        }),
    ]);
    console.log('✅ Emissions reports created:', emissionsReports.length);
    const auditRequests = await Promise.all([
        prisma.auditRequest.create({
            data: {
                entityId: projects[0].id,
                entityType: 'REGISTRY_PROJECT',
                auditType: 'VERIFICATION',
                description: 'Annual verification audit for solar farm project',
                status: 'ASSIGNED',
                assignedAuditorId: users[3].id,
                requestedById: users[0].id,
                auditDate: new Date('2024-05-15'),
            },
        }),
        prisma.auditRequest.create({
            data: {
                entityId: tokenizedCredits[0].id,
                entityType: 'TOKENIZED_CREDIT',
                auditType: 'COMPLIANCE',
                description: 'Compliance audit for tokenized solar credits',
                status: 'PENDING',
                requestedById: users[2].id,
            },
        }),
    ]);
    console.log('✅ Audit requests created:', auditRequests.length);
    const certificates = await Promise.all([
        prisma.certificate.create({
            data: {
                certificateNumber: 'CERT-001-2024',
                projectId: projects[0].id,
                creditQuantity: 10000,
                creditSerialNumbers: JSON.stringify(['VCS-001-2024-001', 'VCS-001-2024-002', 'VCS-001-2024-003']),
                issueDate: new Date('2024-01-15'),
                expiryDate: new Date('2034-01-15'),
                status: 'ACTIVE',
                verificationHash: '0xCertHash123456789',
                issuerId: users[2].id,
                holderId: users[0].id,
            },
        }),
        prisma.certificate.create({
            data: {
                certificateNumber: 'CERT-002-2024',
                projectId: projects[1].id,
                creditQuantity: 5000,
                creditSerialNumbers: JSON.stringify(['CDM-002-2024-001', 'CDM-002-2024-002']),
                issueDate: new Date('2024-02-20'),
                expiryDate: new Date('2034-02-20'),
                status: 'ACTIVE',
                verificationHash: '0xCertHash987654321',
                issuerId: users[2].id,
                holderId: users[1].id,
            },
        }),
    ]);
    console.log('✅ Certificates created:', certificates.length);
    const retirementRequests = await Promise.all([
        prisma.retirementRequest.create({
            data: {
                certificateId: certificates[0].id,
                retirementQuantity: 1000,
                retirementReason: 'Corporate carbon neutrality commitment',
                status: 'PENDING',
                assignedAuditorId: users[3].id,
                requestedById: users[0].id,
            },
        }),
        prisma.retirementRequest.create({
            data: {
                certificateId: certificates[1].id,
                retirementQuantity: 2000,
                retirementReason: 'Voluntary carbon offset program',
                status: 'APPROVED',
                assignedAuditorId: users[3].id,
                requestedById: users[1].id,
                auditorNotes: 'Retirement approved for voluntary offset program',
                retirementDate: new Date('2024-04-15'),
            },
        }),
    ]);
    console.log('✅ Retirement requests created:', retirementRequests.length);
    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Registry Projects: ${projects.length}`);
    console.log(`   - Tokenization Requests: ${tokenizationRequests.length}`);
    console.log(`   - Tokenized Credits: ${tokenizedCredits.length}`);
    console.log(`   - Marketplace Listings: ${marketplaceListings.length}`);
    console.log(`   - Bids: ${bids.length}`);
    console.log(`   - Emissions Reports: ${emissionsReports.length}`);
    console.log(`   - Audit Requests: ${auditRequests.length}`);
    console.log(`   - Certificates: ${certificates.length}`);
    console.log(`   - Retirement Requests: ${retirementRequests.length}`);
}
main()
    .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map