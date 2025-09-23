import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { RequestTokenizationDto } from './dto/request-tokenization.dto';
import { StorageService } from '../storage/storage.service';
import { BlockchainService } from '../blockchain/blockchain.service';
import { PrismaService } from '../prisma/prisma.service';

export interface TokenizationRequest {
  id: string;
  projectId: string;
  creditQuantity: number;
  tokenizationType: 'PARTIAL' | 'FULL';
  requestStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED';
  requestedBy: string;
  approvedBy?: string;
  approvedDate?: Date;
  completedDate?: Date;
  rejectionReason?: string;
  supportingDocuments: string[];
  metadata?: any;
  createdDate: Date;
  lastUpdated: Date;
}

export interface TokenizedCredit {
  id: string;
  tokenizationRequestId: string;
  projectId: string;
  creditSerialNumber: string;
  tokenId: string;
  tokenContractAddress: string;
  tokenStandard: 'ERC-721' | 'ERC-1155';
  tokenMetadata: any;
  status: 'MINTED' | 'BURNED' | 'TRANSFERRED';
  mintedDate: Date;
  burnedDate?: Date;
  transferredDate?: Date;
  currentHolder: string;
  transactionHash?: string;
}

export interface TokenizationStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  completedRequests: number;
  totalTokensMinted: number;
  totalTokensBurned: number;
  totalTokensTransferred: number;
  totalCreditQuantity: number;
  averageTokenizationTime: number;
}

@Injectable()
export class TokenizationService {
  private readonly logger = new Logger(TokenizationService.name);

  constructor(
    private storageService: StorageService,
    private blockchainService: BlockchainService,
    private prisma: PrismaService,
  ) {}

  async requestTokenization(
    requestedBy: string,
    createDto: RequestTokenizationDto,
    supportingFiles?: Express.Multer.File[],
  ): Promise<TokenizationRequest> {
    return this.createTokenizationRequest(requestedBy, createDto, supportingFiles);
  }

  async createTokenizationRequest(
    requestedBy: string,
    createDto: RequestTokenizationDto,
    supportingFiles?: Express.Multer.File[],
  ): Promise<TokenizationRequest> {
    try {
      // Upload supporting documents
      const documentHashes: string[] = [];
      if (supportingFiles) {
        for (const file of supportingFiles) {
          const uploadResult = await this.storageService.uploadFile(file);
          documentHashes.push(uploadResult.hash);
        }
      }

      const request = await (this.prisma as any).tokenizationRequest.create({
        data: {
          projectId: createDto.registryProjectId,
          creditQuantity: createDto.quantityToTokenize,
          tokenizationType: 'FULL',
          requestStatus: 'PENDING',
          requestedById: requestedBy,
        }
      });

      this.logger.log(`Tokenization request created: ${request.id}`);

      return {
        id: request.id,
        projectId: request.projectId,
        creditQuantity: request.creditQuantity,
        tokenizationType: request.tokenizationType,
        requestStatus: request.requestStatus,
        requestedBy: request.requestedById,
        supportingDocuments: documentHashes,
        metadata: createDto.metadata,
        createdDate: request.createdAt,
        lastUpdated: request.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error creating tokenization request:', error);
      throw error;
    }
  }

  async getTokenizationRequests(
    requestedBy?: string,
    page = 1,
    limit = 10,
    status?: string,
  ) {
    try {
      const where: any = {};

      if (requestedBy) {
        where.requestedById = requestedBy;
      }

      if (status) {
        where.requestStatus = status;
      }

      const [requests, totalCount] = await Promise.all([
        (this.prisma as any).tokenizationRequest.findMany({
          where,
          include: {
            project: {
              select: {
                id: true,
                projectName: true,
                projectType: true
              }
            },
            requestedBy: {
              select: {
                id: true,
                email: true,
                role: true
              }
            },
            approvedBy: {
              select: {
                id: true,
                email: true,
                role: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        (this.prisma as any).tokenizationRequest.count({ where })
      ]);

      return {
        requests: requests.map(request => ({
          id: request.id,
          projectId: request.projectId,
          creditQuantity: request.creditQuantity,
          tokenizationType: request.tokenizationType,
          requestStatus: request.requestStatus,
          requestedBy: request.requestedById,
          approvedBy: request.approvedById,
          approvedDate: request.approvedDate,
          completedDate: request.completedDate,
          rejectionReason: request.rejectionReason,
          supportingDocuments: [],
          metadata: {},
          createdDate: request.createdAt,
          lastUpdated: request.updatedAt,
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching tokenization requests:', error);
      return {
        requests: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalItems: 0,
          itemsPerPage: limit,
        },
      };
    }
  }

  async getTokenizationRequestById(requestId: string): Promise<TokenizationRequest> {
    try {
      const request = await (this.prisma as any).tokenizationRequest.findUnique({
        where: { id: requestId },
        include: {
          project: {
            select: {
              id: true,
              projectName: true,
              projectType: true
            }
          },
          requestedBy: {
            select: {
              id: true,
              email: true,
              role: true
            }
          },
          approvedBy: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      });

      if (!request) {
        throw new NotFoundException('Tokenization request not found');
      }

      return {
        id: request.id,
        projectId: request.projectId,
        creditQuantity: request.creditQuantity,
        tokenizationType: request.tokenizationType,
        requestStatus: request.requestStatus,
        requestedBy: request.requestedById,
        approvedBy: request.approvedById,
        approvedDate: request.approvedDate,
        completedDate: request.completedDate,
        rejectionReason: request.rejectionReason,
        supportingDocuments: [],
        metadata: {},
        createdDate: request.createdAt,
        lastUpdated: request.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error fetching tokenization request:', error);
      throw error;
    }
  }

  async approveTokenization(
    requestId: string,
    approvedBy: string,
    notes?: string,
  ): Promise<TokenizationRequest> {
    return this.approveTokenizationRequest(requestId, approvedBy, notes);
  }

  async rejectTokenization(
    requestId: string,
    rejectedBy: string,
    reason: string,
  ): Promise<TokenizationRequest> {
    return this.rejectTokenizationRequest(requestId, rejectedBy, reason);
  }

  async approveTokenizationRequest(
    requestId: string,
    approvedBy: string,
    notes?: string,
  ): Promise<TokenizationRequest> {
    try {
      const request = await (this.prisma as any).tokenizationRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Tokenization request not found');
      }

      if (request.requestStatus !== 'PENDING') {
        throw new BadRequestException('Request is not in pending status');
      }

      await (this.prisma as any).tokenizationRequest.update({
        where: { id: requestId },
        data: {
          requestStatus: 'APPROVED',
          approvedById: approvedBy,
          approvedDate: new Date(),
        }
      });

      this.logger.log(`Tokenization request approved: ${requestId}`);

      return {
        id: request.id,
        projectId: request.projectId,
        creditQuantity: request.creditQuantity,
        tokenizationType: request.tokenizationType,
        requestStatus: 'APPROVED',
        requestedBy: request.requestedById,
        approvedBy,
        approvedDate: new Date(),
        supportingDocuments: [],
        metadata: {},
        createdDate: request.createdAt,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error('Error approving tokenization request:', error);
      throw error;
    }
  }

  async rejectTokenizationRequest(
    requestId: string,
    rejectedBy: string,
    reason: string,
  ): Promise<TokenizationRequest> {
    try {
      const request = await (this.prisma as any).tokenizationRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Tokenization request not found');
      }

      if (request.requestStatus !== 'PENDING') {
        throw new BadRequestException('Request is not in pending status');
      }

      await (this.prisma as any).tokenizationRequest.update({
        where: { id: requestId },
        data: {
          requestStatus: 'REJECTED',
          rejectionReason: reason,
        }
      });

      this.logger.log(`Tokenization request rejected: ${requestId}`);

      return {
        id: request.id,
        projectId: request.projectId,
        creditQuantity: request.creditQuantity,
        tokenizationType: request.tokenizationType,
        requestStatus: 'REJECTED',
        requestedBy: request.requestedById,
        rejectionReason: reason,
        supportingDocuments: [],
        metadata: {},
        createdDate: request.createdAt,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error('Error rejecting tokenization request:', error);
      throw error;
    }
  }

  async processTokenization(
    requestId: string,
    tokenContractAddress: string,
    transactionHash: string,
    quantity?: number,
  ): Promise<TokenizedCredit[]> {
    try {
      const request = await (this.prisma as any).tokenizationRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Tokenization request not found');
      }

      if (request.requestStatus !== 'APPROVED') {
        throw new BadRequestException('Request must be approved before processing');
      }

      // Create tokenized credits
      const tokenizedCredits: TokenizedCredit[] = [];
      for (let i = 0; i < request.creditQuantity; i++) {
        const tokenId = `token_${Date.now()}_${i}`;
        const creditSerialNumber = `credit_${Date.now()}_${i}`;

        const tokenizedCredit = await (this.prisma as any).tokenizedCredit.create({
          data: {
            tokenizationRequestId: requestId,
            projectId: request.projectId,
            creditSerialNumber,
            tokenId,
            tokenContractAddress,
            tokenStandard: 'ERC-721',
            tokenMetadata: JSON.stringify({
              projectId: request.projectId,
              creditSerialNumber,
              tokenizationDate: new Date(),
            }),
            status: 'MINTED',
            mintedDate: new Date(),
            currentHolder: request.requestedById,
            transactionHash,
          }
        });

        tokenizedCredits.push({
          id: tokenizedCredit.id,
          tokenizationRequestId: requestId,
          projectId: request.projectId,
          creditSerialNumber,
          tokenId,
          tokenContractAddress,
          tokenStandard: 'ERC-721',
          tokenMetadata: JSON.parse(tokenizedCredit.tokenMetadata),
          status: 'MINTED',
          mintedDate: tokenizedCredit.mintedDate,
          currentHolder: tokenizedCredit.currentHolder,
          transactionHash,
        });
      }

      // Update request status
      await (this.prisma as any).tokenizationRequest.update({
        where: { id: requestId },
        data: {
          requestStatus: 'COMPLETED',
          completedDate: new Date(),
        }
      });

      this.logger.log(`Tokenization completed: ${requestId}, ${tokenizedCredits.length} tokens minted`);

      return tokenizedCredits;
    } catch (error) {
      this.logger.error('Error processing tokenization:', error);
      throw error;
    }
  }

  async getTokenizedCredits(
    holderId?: string,
    page = 1,
    limit = 10,
    projectId?: string,
    status?: string,
  ) {
    try {
      const where: any = {};

      if (projectId) {
        where.projectId = projectId;
      }

      if (holderId) {
        where.currentHolder = holderId;
      }

      if (status) {
        where.status = status;
      }

      const [credits, totalCount] = await Promise.all([
        (this.prisma as any).tokenizedCredit.findMany({
          where,
          include: {
            project: {
              select: {
                id: true,
                projectName: true,
                projectType: true
              }
            },
            tokenizationRequest: {
              select: {
                id: true,
                creditQuantity: true,
                requestStatus: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        (this.prisma as any).tokenizedCredit.count({ where })
      ]);

      return {
        credits: credits.map(credit => ({
          id: credit.id,
          tokenizationRequestId: credit.tokenizationRequestId,
          projectId: credit.projectId,
          creditSerialNumber: credit.creditSerialNumber,
          tokenId: credit.tokenId,
          tokenContractAddress: credit.tokenContractAddress,
          tokenStandard: credit.tokenStandard,
          tokenMetadata: JSON.parse(credit.tokenMetadata),
          status: credit.status,
          mintedDate: credit.mintedDate,
          burnedDate: credit.burnedDate,
          transferredDate: credit.transferredDate,
          currentHolder: credit.currentHolder,
          transactionHash: credit.transactionHash,
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching tokenized credits:', error);
      return {
        credits: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalItems: 0,
          itemsPerPage: limit,
        },
      };
    }
  }

  async getTokenizedCreditById(creditId: string): Promise<TokenizedCredit> {
    try {
      const credit = await (this.prisma as any).tokenizedCredit.findUnique({
        where: { id: creditId },
        include: {
          project: {
            select: {
              id: true,
              projectName: true,
              projectType: true
            }
          },
          tokenizationRequest: {
            select: {
              id: true,
              creditQuantity: true,
              requestStatus: true
            }
          }
        }
      });

      if (!credit) {
        throw new NotFoundException('Tokenized credit not found');
      }

      return {
        id: credit.id,
        tokenizationRequestId: credit.tokenizationRequestId,
        projectId: credit.projectId,
        creditSerialNumber: credit.creditSerialNumber,
        tokenId: credit.tokenId,
        tokenContractAddress: credit.tokenContractAddress,
        tokenStandard: credit.tokenStandard,
        tokenMetadata: JSON.parse(credit.tokenMetadata),
        status: credit.status,
        mintedDate: credit.mintedDate,
        burnedDate: credit.burnedDate,
        transferredDate: credit.transferredDate,
        currentHolder: credit.currentHolder,
        transactionHash: credit.transactionHash,
      };
    } catch (error) {
      this.logger.error('Error fetching tokenized credit:', error);
      throw error;
    }
  }

  async transferToken(
    fromUserId: string,
    toUserId: string,
    creditId: string,
    transactionHash: string,
  ): Promise<TokenizedCredit> {
    try {
      const credit = await (this.prisma as any).tokenizedCredit.findUnique({
        where: { id: creditId }
      });

      if (!credit) {
        throw new NotFoundException('Tokenized credit not found');
      }

      if (credit.currentHolder !== fromUserId) {
        throw new BadRequestException('You are not the current holder of this token');
      }

      if (credit.status !== 'MINTED') {
        throw new BadRequestException('Token is not in minted status');
      }

      await (this.prisma as any).tokenizedCredit.update({
        where: { id: creditId },
        data: {
          currentHolder: toUserId,
          status: 'TRANSFERRED',
          transferredDate: new Date(),
          transactionHash,
        }
      });

      this.logger.log(`Token transferred: ${creditId} from ${fromUserId} to ${toUserId}`);

      return {
        id: credit.id,
        tokenizationRequestId: credit.tokenizationRequestId,
        projectId: credit.projectId,
        creditSerialNumber: credit.creditSerialNumber,
        tokenId: credit.tokenId,
        tokenContractAddress: credit.tokenContractAddress,
        tokenStandard: credit.tokenStandard,
        tokenMetadata: JSON.parse(credit.tokenMetadata),
        status: 'TRANSFERRED',
        mintedDate: credit.mintedDate,
        transferredDate: new Date(),
        currentHolder: toUserId,
        transactionHash,
      };
    } catch (error) {
      this.logger.error('Error transferring token:', error);
      throw error;
    }
  }

  async getTokenizationStats(): Promise<TokenizationStats> {
    try {
      const [
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        completedRequests,
        totalTokensMinted,
        totalTokensBurned,
        totalTokensTransferred,
        totalCreditQuantity,
      ] = await Promise.all([
        (this.prisma as any).tokenizationRequest.count(),
        (this.prisma as any).tokenizationRequest.count({ where: { requestStatus: 'PENDING' } }),
        (this.prisma as any).tokenizationRequest.count({ where: { requestStatus: 'APPROVED' } }),
        (this.prisma as any).tokenizationRequest.count({ where: { requestStatus: 'REJECTED' } }),
        (this.prisma as any).tokenizationRequest.count({ where: { requestStatus: 'COMPLETED' } }),
        (this.prisma as any).tokenizedCredit.count({ where: { status: 'MINTED' } }),
        (this.prisma as any).tokenizedCredit.count({ where: { status: 'BURNED' } }),
        (this.prisma as any).tokenizedCredit.count({ where: { status: 'TRANSFERRED' } }),
        (this.prisma as any).tokenizationRequest.aggregate({
          _sum: { creditQuantity: true }
        }).then(result => result._sum.creditQuantity || 0),
      ]);

      return {
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        completedRequests,
        totalTokensMinted,
        totalTokensBurned,
        totalTokensTransferred,
        totalCreditQuantity,
        averageTokenizationTime: 7, // Mock value in days
      };
    } catch (error) {
      this.logger.error('Error fetching tokenization stats:', error);
      return {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        completedRequests: 0,
        totalTokensMinted: 0,
        totalTokensBurned: 0,
        totalTokensTransferred: 0,
        totalCreditQuantity: 0,
        averageTokenizationTime: 0,
      };
    }
  }
}