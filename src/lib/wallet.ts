import { createWalletClient, createPublicClient, http, parseUnits, formatUnits } from 'viem';
import { base, baseSepolia } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import crypto from 'crypto';

// USDC Contract addresses
const USDC_ADDRESSES = {
  mainnet: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  testnet: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
};

const ENCRYPTION_KEY = process.env.WALLET_ENCRYPTION_KEY || 'change-this-to-secure-32-char-key!!';

// Get the appropriate chain and USDC address
export const getChain = () => {
  return process.env.USE_TESTNET === 'true' ? baseSepolia : base;
};

export const getUSDCAddress = () => {
  return process.env.USE_TESTNET === 'true' 
    ? USDC_ADDRESSES.testnet 
    : USDC_ADDRESSES.mainnet;
};

// Encrypt private key for storage
export function encryptPrivateKey(privateKey: string): string {
  const iv = crypto.randomBytes(16);
  const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  
  let encrypted = cipher.update(privateKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
}

// Decrypt private key from storage
export function decryptPrivateKey(encryptedKey: string): string {
  const [ivHex, encrypted] = encryptedKey.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Generate a new wallet
export function generateWallet() {
  const privateKey = `0x${crypto.randomBytes(32).toString('hex')}` as `0x${string}`;
  const account = privateKeyToAccount(privateKey);
  
  return {
    address: account.address,
    privateKey,
  };
}

// Get USDC balance
export async function getUSDCBalance(walletAddress: string): Promise<number> {
  const publicClient = createPublicClient({
    chain: getChain(),
    transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
  });

  try {
    const balance = await publicClient.readContract({
      address: getUSDCAddress() as `0x${string}`,
      abi: [
        {
          name: 'balanceOf',
          type: 'function',
          stateMutability: 'view',
          inputs: [{ name: 'account', type: 'address' }],
          outputs: [{ name: '', type: 'uint256' }],
        },
      ],
      functionName: 'balanceOf',
      args: [walletAddress as `0x${string}`],
    });

    return parseFloat(formatUnits(balance as bigint, 6)); // USDC has 6 decimals
  } catch (error) {
    console.error('Error fetching USDC balance:', error);
    return 0;
  }
}

// Get ETH balance
export async function getETHBalance(walletAddress: string): Promise<number> {
  const publicClient = createPublicClient({
    chain: getChain(),
    transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
  });

  try {
    const balance = await publicClient.getBalance({
      address: walletAddress as `0x${string}`,
    });

    return parseFloat(formatUnits(balance, 18)); // ETH has 18 decimals
  } catch (error) {
    console.error('Error fetching ETH balance:', error);
    return 0;
  }
}

// Transfer USDC
export async function transferUSDC(
  fromPrivateKey: string,
  toAddress: string,
  amount: number
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const account = privateKeyToAccount(fromPrivateKey as `0x${string}`);
    
    const walletClient = createWalletClient({
      account,
      chain: getChain(),
      transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
    });

    const amountInWei = parseUnits(amount.toString(), 6); // USDC has 6 decimals

    const hash = await walletClient.writeContract({
      address: getUSDCAddress() as `0x${string}`,
      abi: [
        {
          name: 'transfer',
          type: 'function',
          stateMutability: 'nonpayable',
          inputs: [
            { name: 'to', type: 'address' },
            { name: 'amount', type: 'uint256' },
          ],
          outputs: [{ name: '', type: 'bool' }],
        },
      ],
      functionName: 'transfer',
      args: [toAddress as `0x${string}`, amountInWei],
    });

    return {
      success: true,
      txHash: hash,
    };
  } catch (error: any) {
    console.error('Error transferring USDC:', error);
    return {
      success: false,
      error: error.message || 'Transfer failed',
    };
  }
}

// Estimate gas cost for USDC transfer
export async function estimateTransferGas(
  fromAddress: string,
  toAddress: string,
  amount: number
): Promise<number> {
  const publicClient = createPublicClient({
    chain: getChain(),
    transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
  });

  try {
    const amountInWei = parseUnits(amount.toString(), 6);
    
    const gasEstimate = await publicClient.estimateContractGas({
      address: getUSDCAddress() as `0x${string}`,
      abi: [
        {
          name: 'transfer',
          type: 'function',
          stateMutability: 'nonpayable',
          inputs: [
            { name: 'to', type: 'address' },
            { name: 'amount', type: 'uint256' },
          ],
          outputs: [{ name: '', type: 'bool' }],
        },
      ],
      functionName: 'transfer',
      args: [toAddress as `0x${string}`, amountInWei],
      account: fromAddress as `0x${string}`,
    });

    const gasPrice = await publicClient.getGasPrice();
    const gasCost = gasEstimate * gasPrice;
    
    return parseFloat(formatUnits(gasCost, 18)); // Return in ETH
  } catch (error) {
    console.error('Error estimating gas:', error);
    return 0.0001; // Default estimate
  }
}

