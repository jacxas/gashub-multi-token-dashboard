import { useState, useCallback, useEffect } from 'react'
import { ethers } from 'ethers'
import { SUPPORTED_TOKENS, RECIPIENT_WALLET } from '../lib/constants'
import { GAS_CONTRACT_ADDRESS, GAS_CONTRACT_ABI } from '../lib/gas-contract'
import { toast } from 'sonner'

export function useWeb3() {
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      toast.error('MetaMask not found. Please install it to continue.')
      return
    }

    try {
      setLoading(true)
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const chain = await window.ethereum.request({ method: 'eth_chainId' })
      setAccount(accounts[0])
      setChainId(chain)
      toast.success('Wallet connected!')
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || 'Failed to connect wallet')
    } finally {
      setLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAccount(null)
    setChainId(null)
    toast.info('Wallet disconnected')
  }, [])

  const getContractBalance = useCallback(async (userAddress: string) => {
    if (!window.ethereum || GAS_CONTRACT_ADDRESS === ethers.ZeroAddress) return "0"
    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const contract = new ethers.Contract(GAS_CONTRACT_ADDRESS, GAS_CONTRACT_ABI, provider)
      const balance = await contract.getGasBalance(userAddress)
      return ethers.formatEther(balance)
    } catch (error) {
      console.error(error)
      return "0"
    }
  }, [])

  const buyGasFromContract = useCallback(async (amountEth: string) => {
    if (!account || !window.ethereum) {
      toast.error('Please connect your wallet first')
      return false
    }
    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(GAS_CONTRACT_ADDRESS, GAS_CONTRACT_ABI, signer)
      const tx = await contract.buyGas({ value: ethers.parseEther(amountEth) })
      await tx.wait()
      toast.success('Gas purchased from contract!')
      return true
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || 'Transaction failed')
      return false
    } finally {
      setLoading(false)
    }
  }, [account])

  const payWithCrypto = useCallback(async (token: typeof SUPPORTED_TOKENS[0], amountUsd: number) => {
    if (!account || !window.ethereum) {
      toast.error('Please connect your wallet first')
      return false
    }

    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()

      // In a real app, we'd fetch the current price from an oracle (e.g. Chainlink or CoinGecko)
      // For this demo, we'll use a hardcoded conversion or simulate it
      const mockPrice = token.symbol === 'ETH' ? 3000 : 1 // Simulation
      const tokenAmount = amountUsd / mockPrice
      
      if (token.isNative) {
        const tx = await signer.sendTransaction({
          to: RECIPIENT_WALLET,
          value: ethers.parseEther(tokenAmount.toFixed(18))
        })
        await tx.wait()
      } else {
        // ERC20 payment
        const abi = ["function transfer(address to, uint256 amount) returns (bool)"]
        const contract = new ethers.Contract(token.address!, abi, signer)
        const tx = await contract.transfer(RECIPIENT_WALLET, ethers.parseUnits(tokenAmount.toString(), token.decimals))
        await tx.wait()
      }

      toast.success('Payment successful!')
      return true
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || 'Payment failed')
      return false
    } finally {
      setLoading(false)
    }
  }, [account])

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        setAccount(accounts[0] || null)
      })
      window.ethereum.on('chainChanged', (chain: string) => {
        setChainId(chain)
      })
    }
  }, [])

  return { account, chainId, loading, connect, disconnect, payWithCrypto, getContractBalance, buyGasFromContract }
}

declare global {
  interface Window {
    ethereum: any
  }
}
