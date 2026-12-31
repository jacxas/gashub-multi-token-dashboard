import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { blink } from '../lib/blink'
import { useAuth } from '../hooks/useAuth'
import { useWeb3 } from '../hooks/useWeb3'
import { PLANS, SUPPORTED_TOKENS } from '../lib/constants'
import { toast } from 'sonner'

// New Component Imports
import { Sidebar } from '../components/dashboard/Sidebar'
import { DashboardHeader } from '../components/dashboard/DashboardHeader'
import { OverviewTab } from '../components/dashboard/OverviewTab'
import { ApiKeysTab } from '../components/dashboard/ApiKeysTab'
import { TransactionsTab } from '../components/dashboard/TransactionsTab'
import { StoreTab } from '../components/dashboard/StoreTab'
import { ContractTab } from '../components/dashboard/ContractTab'
import { AdminPanelTab } from '../components/dashboard/AdminPanelTab'
import { VerificationStatus } from '../components/dashboard/VerificationStatus'
import { RECIPIENT_WALLET } from '../lib/constants'

export function Dashboard() {
  const { user } = useAuth()
  const { account, chainId, connect, payWithCrypto, loading: web3Loading, getContractBalance, buyGasFromContract, verifyTransaction } = useWeb3()
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'history' | 'store' | 'contract' | 'admin'>('overview')
  const [profile, setProfile] = useState<any>(null)
  const [apiKeys, setApiKeys] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [contractBalance, setContractBalance] = useState("0")

  // Verification state
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'verifying' | 'success' | 'error'>('pending')
  const [currentTxHash, setCurrentTxHash] = useState<string | undefined>()
  const [currentExplorerUrl, setCurrentExplorerUrl] = useState<string | undefined>()
  const [verificationError, setVerificationError] = useState<string | undefined>()

  const isAdmin = user?.email === 'jacxas@gmail.com'

  // Fetch data
  useEffect(() => {
    if (!user) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        // Get or create profile
        let userProfile = await blink.db.user_profiles.get(user.id)
        if (!userProfile) {
          userProfile = await blink.db.user_profiles.create({
            id: user.id,
            credits: 100,
            plan: 'free',
            usageTotal: 0,
            usageMonthly: 0,
            userId: user.id
          })
        }
        setProfile(userProfile)

        // Get keys
        const keys = await blink.db.api_keys.list({ where: { userId: user.id } })
        setApiKeys(keys)

        // Get transactions
        const txs = await blink.db.transactions.list({ 
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' }
        })
        setTransactions(txs)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user])

  useEffect(() => {
    if (account) {
      getContractBalance(account).then(setContractBalance)
    }
  }, [account, getContractBalance])

  const handleLogout = () => blink.auth.logout()

  const generateKey = async () => {
    if (!user) return
    try {
      const newKey = `gh_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`
      const keyRecord = await blink.db.api_keys.create({
        userId: user.id,
        key: newKey,
        name: `Key ${apiKeys.length + 1}`,
        createdAt: new Date().toISOString()
      })
      setApiKeys([keyRecord, ...apiKeys])
      toast.success('API key generated successfully')
    } catch (err) {
      toast.error('Failed to generate key')
    }
  }

  const handlePurchase = async (plan: typeof PLANS[0], token: typeof SUPPORTED_TOKENS[0]) => {
    if (!user || !account) {
      toast.error('Please connect your wallet first')
      return
    }

    setVerificationStatus('pending')
    setVerificationError(undefined)
    setCurrentExplorerUrl(token.explorer)

    try {
      // 1. Send transaction via MetaMask
      const txHash = await payWithCrypto(token, plan.priceUsd)
      if (typeof txHash !== 'string') return // User cancelled or error handled in hook

      setCurrentTxHash(txHash)
      setVerificationStatus('verifying')

      // 2. Verify on-chain (frontend simulation of backend check)
      const mockPrice = token.symbol === 'ETH' ? 3000 : 1
      const tokenAmount = (plan.priceUsd / mockPrice).toString()
      
      const verification = await verifyTransaction(txHash, RECIPIENT_WALLET, tokenAmount)

      if (verification.success) {
        // 3. Update Database (Credit Activation)
        const newCredits = (profile?.credits || 0) + plan.credits
        const updatedProfile = await blink.db.user_profiles.update(user.id, {
          credits: newCredits,
          plan: plan.id
        })
        setProfile(updatedProfile)

        // 4. Log transaction
        const txRecord = await blink.db.transactions.create({
          userId: user.id,
          amountUsd: plan.priceUsd,
          credits: plan.credits,
          token: token.symbol,
          plan: plan.id,
          createdAt: new Date().toISOString()
        })
        setTransactions([txRecord, ...transactions])
        
        setVerificationStatus('success')
        toast.success(`Credits activated: ${plan.credits} added!`)
      } else {
        setVerificationStatus('error')
        setVerificationError(verification.error)
      }
    } catch (err: any) {
      console.error(err)
      setVerificationStatus('error')
      setVerificationError(err.message || 'Payment processing failed')
    }
  }

  const handleContractBuy = async () => {
    const success = await buyGasFromContract("0.01")
    if (success && account) {
      const newBal = await getContractBalance(account)
      setContractBalance(newBal)
    }
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isAdmin={isAdmin} 
        profile={profile} 
        user={user} 
        onLogout={handleLogout} 
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 neo-blur pointer-events-none" />
        
        <DashboardHeader 
          activeTab={activeTab} 
          account={account} 
          chainId={chainId}
          connect={connect} 
          web3Loading={web3Loading} 
        />

        {/* Verification Overlay */}
        {verificationStatus !== 'pending' && (
          <VerificationStatus 
            status={verificationStatus}
            txHash={currentTxHash}
            explorerUrl={currentExplorerUrl}
            error={verificationError}
            onClose={() => setVerificationStatus('pending')}
          />
        )}

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-8 relative z-30">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <OverviewTab 
                profile={profile} 
                apiKeys={apiKeys} 
                transactions={transactions} 
              />
            )}

            {activeTab === 'keys' && (
              <ApiKeysTab 
                apiKeys={apiKeys} 
                onGenerateKey={generateKey} 
              />
            )}

            {activeTab === 'history' && (
              <TransactionsTab 
                transactions={transactions} 
              />
            )}

            {activeTab === 'store' && (
              <StoreTab 
                onPurchase={handlePurchase} 
                web3Loading={web3Loading} 
              />
            )}

            {activeTab === 'contract' && (
              <ContractTab 
                contractBalance={contractBalance} 
                onContractBuy={handleContractBuy} 
                web3Loading={web3Loading} 
                account={account} 
              />
            )}

            {activeTab === 'admin' && isAdmin && (
              <AdminPanelTab userId={user.id} userEmail={user.email ?? ''} />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}