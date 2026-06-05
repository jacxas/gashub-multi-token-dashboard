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
      
      let txResponse;
      if (token.isNative) {
        txResponse = await signer.sendTransaction({
          to: RECIPIENT_WALLET,
          value: ethers.parseEther(tokenAmount.toFixed(18))
        })
      } else {
        // ERC20 payment
        const abi = ["function transfer(address to, uint256 amount) returns (bool)"]
        const contract = new ethers.Contract(token.address!, abi, signer)
        txResponse = await contract.transfer(RECIPIENT_WALLET, ethers.parseUnits(tokenAmount.toString(), token.decimals))
      }

      toast.success('Payment initiated!')
      return txResponse.hash
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || 'Payment failed')
      return null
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

  const verifyTransaction = useCallback(async (txHash: string, expectedRecipient: string, expectedValueEth: string) => {
    if (!window.ethereum) return { success: false, error: 'No wallet found' }

    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      
      // Wait for 1 confirmation
      const receipt = await provider.waitForTransaction(txHash, 1)
      if (!receipt || receipt.status === 0) {
        return { success: false, error: 'Transaction failed' }
      }

      // Check recipient and value
      const tx = await provider.getTransaction(txHash)
      if (!tx) return { success: false, error: 'Transaction not found' }

      const actualRecipient = tx.to?.toLowerCase()
      const actualValue = ethers.formatEther(tx.value)

      if (actualRecipient !== expectedRecipient.toLowerCase()) {
        return { success: false, error: 'Invalid recipient' }
      }

      // Allow a small margin for rounding
      if (parseFloat(actualValue) < parseFloat(expectedValueEth) * 0.99) {
        return { success: false, error: 'Insufficient amount sent' }
      }

      return { success: true, tx }
    } catch (error: any) {
      console.error(error)
      return { success: false, error: error.message || 'Verification failed' }
    } finally {
      setLoading(false)
    }
  }, [])

  return { account, chainId, loading, connect, disconnect, payWithCrypto, getContractBalance, buyGasFromContract, verifyTransaction }
}

declare global {
  interface Window {
    ethereum: any
  }
}
