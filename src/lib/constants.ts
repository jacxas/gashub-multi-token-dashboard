export const RECIPIENT_WALLET = "0xC64d605FcB3F43E83C11a5e99c475E6A460810F4"

export interface Token {
  id: string
  symbol: string
  name: string
  icon: string
  decimals: number
  address?: string // For ERC20 tokens
  isNative?: boolean
  color: string
}

export const SUPPORTED_TOKENS: Token[] = [
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', icon: '💎', decimals: 18, isNative: true, color: '#627EEA' },
  { id: 'matic-network', symbol: 'MATIC', name: 'Polygon', icon: '🟣', decimals: 18, isNative: true, color: '#8247E5' },
  { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin', icon: '💵', decimals: 6, address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', color: '#2775CA' },
  { id: 'tether', symbol: 'USDT', name: 'Tether', icon: '💰', decimals: 6, address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', color: '#26A17B' },
  { id: 'dai', symbol: 'DAI', name: 'Dai', icon: '🟡', decimals: 18, address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', color: '#F5AC37' },
  { id: 'arbitrum', symbol: 'ARB', name: 'Arbitrum', icon: '🔵', decimals: 18, isNative: true, color: '#28A0F0' },
  { id: 'optimism', symbol: 'OP', name: 'Optimism', icon: '🔴', decimals: 18, isNative: true, color: '#FF0420' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB', icon: '🟡', decimals: 18, isNative: true, color: '#F3BA2F' },
]

export interface Plan {
  id: string
  name: string
  priceUsd: number
  credits: number
  features: string[]
  recommended?: boolean
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    priceUsd: 0,
    credits: 100,
    features: ['100 API Credits', 'Basic Analytics', 'Standard Support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    priceUsd: 49,
    credits: 5000,
    features: ['5,000 API Credits', 'Advanced Analytics', 'Priority Support', 'Custom Webhooks'],
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceUsd: 150,
    credits: 20000,
    features: ['20,000 API Credits', 'Custom Solutions', '24/7 Dedicated Support', 'SLA Guarantees'],
  },
]
