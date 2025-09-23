import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';

// This would be the compiled contract ABI
const CARBON_CREDIT_ABI = [
  // ERC-1155 standard functions
  "function balanceOf(address account, uint256 id) view returns (uint256)",
  "function balanceOfBatch(address[] accounts, uint256[] ids) view returns (uint256[])",
  "function setApprovalForAll(address operator, bool approved)",
  "function isApprovedForAll(address account, address operator) view returns (bool)",
  "function safeTransferFrom(address from, address to, uint256 id, uint256 amount, bytes data)",
  "function safeBatchTransferFrom(address from, address to, uint256[] ids, uint256[] amounts, bytes data)",
  
  // Custom carbon credit functions
  "function mintCredits(address to, uint256 tokenId, uint256 amount, string memory registryId, string memory metadataURI) returns (bool)",
  "function burnCredits(address from, uint256 tokenId, uint256 amount, string memory reason) returns (bool)",
  "function getTokenMetadata(uint256 tokenId) view returns (string memory)",
  "function getRegistryLink(uint256 tokenId) view returns (string memory)",
  "function isRetired(uint256 tokenId) view returns (bool)",
  "function getTotalSupply(uint256 tokenId) view returns (uint256)",
  
  // Events
  "event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)",
  "event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)",
  "event CreditsMinted(address indexed to, uint256 indexed tokenId, uint256 amount, string registryId)",
  "event CreditsRetired(address indexed from, uint256 indexed tokenId, uint256 amount, string reason)",
];

@Injectable()
export class BlockchainService {
  private readonly logger = new Logger(BlockchainService.name);
  private provider: ethers.providers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;

  constructor(private configService: ConfigService) {
    this.initializeBlockchain();
  }

  private async initializeBlockchain() {
    try {
      const rpcUrl = this.configService.get<string>('blockchain.rpcUrl');
      const privateKey = this.configService.get<string>('blockchain.privateKey');
      const contractAddress = this.configService.get<string>('blockchain.carbonCreditContractAddress');

      if (!rpcUrl || !privateKey) {
        this.logger.warn('Blockchain configuration incomplete');
        return;
      }

      this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);
      this.wallet = new ethers.Wallet(privateKey, this.provider);

      if (contractAddress) {
        this.contract = new ethers.Contract(contractAddress, CARBON_CREDIT_ABI, this.wallet);
        this.logger.log('✅ Connected to blockchain and smart contract');
      } else {
        this.logger.warn('Contract address not configured');
      }

      // Test connection
      const network = await this.provider.getNetwork();
      this.logger.log(`Connected to network: ${network.name} (${network.chainId})`);
      
      const balance = await this.wallet.getBalance();
      this.logger.log(`Wallet balance: ${ethers.utils.formatEther(balance)} ETH`);
    } catch (error) {
      this.logger.error('❌ Failed to initialize blockchain connection:', error.message);
    }
  }

  async mintCredits(
    to: string,
    tokenId: string,
    amount: string,
    registryId: string,
    metadataURI: string,
  ): Promise<{ txHash: string; tokenId: string }> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const gasLimit = this.configService.get<number>('blockchain.gas.limit');
      const gasPrice = this.configService.get<number>('blockchain.gas.price');

      const tx = await this.contract.mintCredits(
        to,
        tokenId,
        ethers.utils.parseUnits(amount, 18),
        registryId,
        metadataURI,
        {
          gasLimit,
          gasPrice,
        },
      );

      this.logger.log(`Minting transaction sent: ${tx.hash}`);
      
      const receipt = await tx.wait();
      this.logger.log(`Credits minted successfully. Gas used: ${receipt.gasUsed.toString()}`);

      return {
        txHash: tx.hash,
        tokenId,
      };
    } catch (error) {
      this.logger.error('Error minting credits:', error);
      throw error;
    }
  }

  async burnCredits(
    from: string,
    tokenId: string,
    amount: string,
    reason: string,
  ): Promise<{ txHash: string }> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const gasLimit = this.configService.get<number>('blockchain.gas.limit');
      const gasPrice = this.configService.get<number>('blockchain.gas.price');

      const tx = await this.contract.burnCredits(
        from,
        tokenId,
        ethers.utils.parseUnits(amount, 18),
        reason,
        {
          gasLimit,
          gasPrice,
        },
      );

      this.logger.log(`Burning transaction sent: ${tx.hash}`);
      
      const receipt = await tx.wait();
      this.logger.log(`Credits burned successfully. Gas used: ${receipt.gasUsed.toString()}`);

      return {
        txHash: tx.hash,
      };
    } catch (error) {
      this.logger.error('Error burning credits:', error);
      throw error;
    }
  }

  async getBalance(account: string, tokenId: string): Promise<string> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const balance = await this.contract.balanceOf(account, tokenId);
      return ethers.utils.formatUnits(balance, 18);
    } catch (error) {
      this.logger.error('Error getting balance:', error);
      throw error;
    }
  }

  async transferCredits(
    from: string,
    to: string,
    tokenId: string,
    amount: string,
  ): Promise<{ txHash: string }> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const gasLimit = this.configService.get<number>('blockchain.gas.limit');
      const gasPrice = this.configService.get<number>('blockchain.gas.price');

      const tx = await this.contract.safeTransferFrom(
        from,
        to,
        tokenId,
        ethers.utils.parseUnits(amount, 18),
        '0x',
        {
          gasLimit,
          gasPrice,
        },
      );

      this.logger.log(`Transfer transaction sent: ${tx.hash}`);
      
      const receipt = await tx.wait();
      this.logger.log(`Credits transferred successfully. Gas used: ${receipt.gasUsed.toString()}`);

      return {
        txHash: tx.hash,
      };
    } catch (error) {
      this.logger.error('Error transferring credits:', error);
      throw error;
    }
  }

  async getTokenMetadata(tokenId: string): Promise<string> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const metadata = await this.contract.getTokenMetadata(tokenId);
      return metadata;
    } catch (error) {
      this.logger.error('Error getting token metadata:', error);
      throw error;
    }
  }

  async isTokenRetired(tokenId: string): Promise<boolean> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const retired = await this.contract.isRetired(tokenId);
      return retired;
    } catch (error) {
      this.logger.error('Error checking if token is retired:', error);
      throw error;
    }
  }

  async getTotalSupply(tokenId: string): Promise<string> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const supply = await this.contract.getTotalSupply(tokenId);
      return ethers.utils.formatUnits(supply, 18);
    } catch (error) {
      this.logger.error('Error getting total supply:', error);
      throw error;
    }
  }

  async getTransactionReceipt(txHash: string): Promise<any> {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }

      const receipt = await this.provider.getTransactionReceipt(txHash);
      return receipt;
    } catch (error) {
      this.logger.error('Error getting transaction receipt:', error);
      throw error;
    }
  }

  async getCurrentGasPrice(): Promise<string> {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }

      const gasPrice = await this.provider.getGasPrice();
      return ethers.utils.formatUnits(gasPrice, 'gwei');
    } catch (error) {
      this.logger.error('Error getting gas price:', error);
      throw error;
    }
  }

  async estimateGas(
    method: string,
    params: any[],
  ): Promise<string> {
    try {
      if (!this.contract) {
        throw new Error('Smart contract not initialized');
      }

      const gasEstimate = await this.contract.estimateGas[method](...params);
      return gasEstimate.toString();
    } catch (error) {
      this.logger.error('Error estimating gas:', error);
      throw error;
    }
  }
}
