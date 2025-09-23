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
var BlockchainService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlockchainService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ethers_1 = require("ethers");
const CARBON_CREDIT_ABI = [
    "function balanceOf(address account, uint256 id) view returns (uint256)",
    "function balanceOfBatch(address[] accounts, uint256[] ids) view returns (uint256[])",
    "function setApprovalForAll(address operator, bool approved)",
    "function isApprovedForAll(address account, address operator) view returns (bool)",
    "function safeTransferFrom(address from, address to, uint256 id, uint256 amount, bytes data)",
    "function safeBatchTransferFrom(address from, address to, uint256[] ids, uint256[] amounts, bytes data)",
    "function mintCredits(address to, uint256 tokenId, uint256 amount, string memory registryId, string memory metadataURI) returns (bool)",
    "function burnCredits(address from, uint256 tokenId, uint256 amount, string memory reason) returns (bool)",
    "function getTokenMetadata(uint256 tokenId) view returns (string memory)",
    "function getRegistryLink(uint256 tokenId) view returns (string memory)",
    "function isRetired(uint256 tokenId) view returns (bool)",
    "function getTotalSupply(uint256 tokenId) view returns (uint256)",
    "event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)",
    "event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)",
    "event CreditsMinted(address indexed to, uint256 indexed tokenId, uint256 amount, string registryId)",
    "event CreditsRetired(address indexed from, uint256 indexed tokenId, uint256 amount, string reason)",
];
let BlockchainService = BlockchainService_1 = class BlockchainService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(BlockchainService_1.name);
        this.initializeBlockchain();
    }
    async initializeBlockchain() {
        try {
            const rpcUrl = this.configService.get('blockchain.rpcUrl');
            const privateKey = this.configService.get('blockchain.privateKey');
            const contractAddress = this.configService.get('blockchain.carbonCreditContractAddress');
            if (!rpcUrl || !privateKey) {
                this.logger.warn('Blockchain configuration incomplete');
                return;
            }
            this.provider = new ethers_1.ethers.providers.JsonRpcProvider(rpcUrl);
            this.wallet = new ethers_1.ethers.Wallet(privateKey, this.provider);
            if (contractAddress) {
                this.contract = new ethers_1.ethers.Contract(contractAddress, CARBON_CREDIT_ABI, this.wallet);
                this.logger.log('✅ Connected to blockchain and smart contract');
            }
            else {
                this.logger.warn('Contract address not configured');
            }
            const network = await this.provider.getNetwork();
            this.logger.log(`Connected to network: ${network.name} (${network.chainId})`);
            const balance = await this.wallet.getBalance();
            this.logger.log(`Wallet balance: ${ethers_1.ethers.utils.formatEther(balance)} ETH`);
        }
        catch (error) {
            this.logger.error('❌ Failed to initialize blockchain connection:', error.message);
        }
    }
    async mintCredits(to, tokenId, amount, registryId, metadataURI) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const gasLimit = this.configService.get('blockchain.gas.limit');
            const gasPrice = this.configService.get('blockchain.gas.price');
            const tx = await this.contract.mintCredits(to, tokenId, ethers_1.ethers.utils.parseUnits(amount, 18), registryId, metadataURI, {
                gasLimit,
                gasPrice,
            });
            this.logger.log(`Minting transaction sent: ${tx.hash}`);
            const receipt = await tx.wait();
            this.logger.log(`Credits minted successfully. Gas used: ${receipt.gasUsed.toString()}`);
            return {
                txHash: tx.hash,
                tokenId,
            };
        }
        catch (error) {
            this.logger.error('Error minting credits:', error);
            throw error;
        }
    }
    async burnCredits(from, tokenId, amount, reason) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const gasLimit = this.configService.get('blockchain.gas.limit');
            const gasPrice = this.configService.get('blockchain.gas.price');
            const tx = await this.contract.burnCredits(from, tokenId, ethers_1.ethers.utils.parseUnits(amount, 18), reason, {
                gasLimit,
                gasPrice,
            });
            this.logger.log(`Burning transaction sent: ${tx.hash}`);
            const receipt = await tx.wait();
            this.logger.log(`Credits burned successfully. Gas used: ${receipt.gasUsed.toString()}`);
            return {
                txHash: tx.hash,
            };
        }
        catch (error) {
            this.logger.error('Error burning credits:', error);
            throw error;
        }
    }
    async getBalance(account, tokenId) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const balance = await this.contract.balanceOf(account, tokenId);
            return ethers_1.ethers.utils.formatUnits(balance, 18);
        }
        catch (error) {
            this.logger.error('Error getting balance:', error);
            throw error;
        }
    }
    async transferCredits(from, to, tokenId, amount) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const gasLimit = this.configService.get('blockchain.gas.limit');
            const gasPrice = this.configService.get('blockchain.gas.price');
            const tx = await this.contract.safeTransferFrom(from, to, tokenId, ethers_1.ethers.utils.parseUnits(amount, 18), '0x', {
                gasLimit,
                gasPrice,
            });
            this.logger.log(`Transfer transaction sent: ${tx.hash}`);
            const receipt = await tx.wait();
            this.logger.log(`Credits transferred successfully. Gas used: ${receipt.gasUsed.toString()}`);
            return {
                txHash: tx.hash,
            };
        }
        catch (error) {
            this.logger.error('Error transferring credits:', error);
            throw error;
        }
    }
    async getTokenMetadata(tokenId) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const metadata = await this.contract.getTokenMetadata(tokenId);
            return metadata;
        }
        catch (error) {
            this.logger.error('Error getting token metadata:', error);
            throw error;
        }
    }
    async isTokenRetired(tokenId) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const retired = await this.contract.isRetired(tokenId);
            return retired;
        }
        catch (error) {
            this.logger.error('Error checking if token is retired:', error);
            throw error;
        }
    }
    async getTotalSupply(tokenId) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const supply = await this.contract.getTotalSupply(tokenId);
            return ethers_1.ethers.utils.formatUnits(supply, 18);
        }
        catch (error) {
            this.logger.error('Error getting total supply:', error);
            throw error;
        }
    }
    async getTransactionReceipt(txHash) {
        try {
            if (!this.provider) {
                throw new Error('Provider not initialized');
            }
            const receipt = await this.provider.getTransactionReceipt(txHash);
            return receipt;
        }
        catch (error) {
            this.logger.error('Error getting transaction receipt:', error);
            throw error;
        }
    }
    async getCurrentGasPrice() {
        try {
            if (!this.provider) {
                throw new Error('Provider not initialized');
            }
            const gasPrice = await this.provider.getGasPrice();
            return ethers_1.ethers.utils.formatUnits(gasPrice, 'gwei');
        }
        catch (error) {
            this.logger.error('Error getting gas price:', error);
            throw error;
        }
    }
    async estimateGas(method, params) {
        try {
            if (!this.contract) {
                throw new Error('Smart contract not initialized');
            }
            const gasEstimate = await this.contract.estimateGas[method](...params);
            return gasEstimate.toString();
        }
        catch (error) {
            this.logger.error('Error estimating gas:', error);
            throw error;
        }
    }
};
exports.BlockchainService = BlockchainService;
exports.BlockchainService = BlockchainService = BlockchainService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], BlockchainService);
//# sourceMappingURL=blockchain.service.js.map