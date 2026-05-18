import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Fuel, 
  LayoutDashboard, 
  ShoppingCart, 
  Key, 
  History, 
  Settings, 
  LogOut, 
  Plus, 
  Copy, 
  RefreshCw,
  TrendingUp,
  CreditCard,
  User,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Database,
  ShieldCheck
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { blink } from '../lib/blink'
import { useAuth } from '../hooks/useAuth'
import { useWeb3 } from '../hooks/useWeb3'
import { PLANS, SUPPORTED_TOKENS } from '../lib/constants'
import { toast } from 'sonner'

export function Dashboard() {
  const { user } = useAuth()
  const { account, connect, payWithCrypto, loading: web3Loading, getContractBalance, buyGasFromContract } = useWeb3()
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'history' | 'store' | 'contract' | 'admin'>('overview')
  const [profile, setProfile] = useState<any>(null)
  const [apiKeys, setApiKeys] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [contractBalance, setContractBalance] = useState("0")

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
    if (!user) return
    const success = await payWithCrypto(token, plan.priceUsd)
    if (success) {
      try {
        // Update profile
        const newCredits = profile.credits + plan.credits
        const updatedProfile = await blink.db.user_profiles.update(user.id, {
          credits: newCredits,
          plan: plan.id
        })
        setProfile(updatedProfile)

        // Log transaction
        const tx = await blink.db.transactions.create({
          userId: user.id,
          amountUsd: plan.priceUsd,
          credits: plan.credits,
          token: token.symbol,
          plan: plan.id,
          createdAt: new Date().toISOString()
        })
        setTransactions([tx, ...transactions])
        toast.success(`Success! ${plan.credits} credits added to your account.`)
        setActiveTab('overview')
      } catch (err) {
        toast.error('Payment succeeded but failed to update profile. Contact support.')
      }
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
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 flex flex-col glass z-50">
        <div className="p-6 flex items-center gap-2">
          <Fuel className="text-primary w-6 h-6" />
          <span className="font-bold text-xl tracking-tight">GasHub</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarItem 
            icon={<LayoutDashboard className="w-5 h-5" />} 
            label="Overview" 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
          />
          <SidebarItem 
            icon={<Key className="w-5 h-5" />} 
            label="API Keys" 
            active={activeTab === 'keys'} 
            onClick={() => setActiveTab('keys')} 
          />
          <SidebarItem 
            icon={<History className="w-5 h-5" />} 
            label="Transactions" 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
          />
          <SidebarItem 
            icon={<ShoppingCart className="w-5 h-5" />} 
            label="Buy Credits" 
            active={activeTab === 'store'} 
            onClick={() => setActiveTab('store')} 
          />
          <SidebarItem 
            icon={<Database className="w-5 h-5" />} 
            label="Gas Contract" 
            active={activeTab === 'contract'} 
            onClick={() => setActiveTab('contract')} 
          />
          {isAdmin && (
            <SidebarItem 
              icon={<ShieldCheck className="w-5 h-5 text-amber-500" />} 
              label="Admin Panel" 
              active={activeTab === 'admin'} 
              onClick={() => setActiveTab('admin')} 
            />
          )}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-4">
          <div className="bg-white/5 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">PLAN</span>
              <Badge variant="outline" className="text-[10px] uppercase bg-primary/10 text-primary border-primary/20">
                {profile?.plan || 'Free'}
              </Badge>
            </div>
            <div className="text-sm font-bold mb-1">{profile?.credits?.toLocaleString() || 0} Credits</div>
            <Progress value={Math.min(100, (profile?.credits / 10000) * 100)} className="h-1.5" />
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.displayName || user?.email}</p>
              <button onClick={handleLogout} className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 neo-blur pointer-events-none" />
        
        {/* Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-background/50 backdrop-blur-sm z-40">
          <h2 className="font-semibold text-lg capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
            {account ? (
              <Badge variant="outline" className="flex items-center gap-2 border-primary/30 py-1.5 px-3">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="font-mono text-xs">{account.substring(0, 6)}...{account.substring(account.length - 4)}</span>
              </Badge>
            ) : (
              <Button size="sm" variant="outline" onClick={connect} disabled={web3Loading} className="border-white/10">
                <Wallet className="w-4 h-4 mr-2" /> Connect Wallet
              </Button>
            )}
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-8 relative z-30">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    title="Available Credits" 
                    value={profile?.credits?.toLocaleString() || 0} 
                    icon={<Fuel className="text-primary" />} 
                    trend="+12% from last week"
                  />
                  <StatCard 
                    title="Total API Calls" 
                    value={profile?.usageTotal?.toLocaleString() || 0} 
                    icon={<Zap className="text-amber-500" />} 
                    trend="Stable"
                  />
                  <StatCard 
                    title="Active Keys" 
                    value={apiKeys.length.toString()} 
                    icon={<Key className="text-blue-500" />} 
                  />
                </div>

                {/* Main View Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <Card className="lg:col-span-2 p-6 border-white/5 bg-card/50">
                    <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" /> Usage Activity
                    </h3>
                    <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed border-white/5 rounded-xl">
                      Chart visualization will appear here
                    </div>
                  </Card>

                  <Card className="p-6 border-white/5 bg-card/50">
                    <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-primary" /> Recent Transactions
                    </h3>
                    <div className="space-y-4">
                      {transactions.slice(0, 5).map((tx, i) => (
                        <div key={tx.id || i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                          <div>
                            <p className="text-sm font-medium">+{tx.credits} Credits</p>
                            <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString()}</p>
                          </div>
                          <Badge variant="outline" className="text-primary border-primary/20">
                            {tx.token}
                          </Badge>
                        </div>
                      ))}
                      {transactions.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                          No transactions yet
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'keys' && (
              <motion.div
                key="keys"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">API Keys</h3>
                    <p className="text-muted-foreground text-sm">Manage your access tokens to fuel your applications.</p>
                  </div>
                  <Button onClick={generateKey} className="bg-primary hover:opacity-90">
                    <Plus className="w-4 h-4 mr-2" /> Generate New Key
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {apiKeys.map((key) => (
                    <Card key={key.id} className="p-6 border-white/5 bg-card/50 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary/20 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold">{key.name}</h4>
                          <Badge variant="outline" className="text-[10px] uppercase">Active</Badge>
                        </div>
                        <div className="flex items-center gap-2 bg-black/40 p-2 rounded border border-white/5 font-mono text-sm group">
                          <span className="truncate">{key.key}</span>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(key.key)
                              toast.success('Key copied to clipboard')
                            }}
                            className="text-muted-foreground hover:text-primary transition-colors ml-auto"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground whitespace-nowrap">
                        <div className="text-right">
                          <p>Created</p>
                          <p className="text-foreground">{new Date(key.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                  {apiKeys.length === 0 && (
                    <div className="text-center py-20 bg-white/2 rounded-2xl border-2 border-dashed border-white/5">
                      <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <p className="text-muted-foreground">You haven't generated any API keys yet.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Card className="border-white/5 bg-card/50 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/5">
                      <tr>
                        <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Date</th>
                        <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Package</th>
                        <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Credits</th>
                        <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Token</th>
                        <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/2 transition-colors">
                          <td className="px-6 py-4 text-sm font-medium">{new Date(tx.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-sm capitalize">{tx.plan}</td>
                          <td className="px-6 py-4 text-sm text-primary font-bold">+{tx.credits.toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm">
                            <Badge variant="outline" className="bg-white/5">{tx.token}</Badge>
                          </td>
                          <td className="px-6 py-4 text-sm text-right font-mono">${tx.amountUsd}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {transactions.length === 0 && (
                    <div className="p-20 text-center text-muted-foreground">
                      No transaction history found.
                    </div>
                  )}
                </Card>
              </motion.div>
            )}

            {activeTab === 'store' && (
              <motion.div
                key="store"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="text-center max-w-2xl mx-auto">
                  <h3 className="text-3xl font-bold mb-4">Add Credits</h3>
                  <p className="text-muted-foreground">Select a plan and pay with your preferred cryptocurrency.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {PLANS.filter(p => p.priceUsd > 0).map((plan) => (
                    <StorePlanCard 
                      key={plan.id} 
                      plan={plan} 
                      onPurchase={handlePurchase} 
                      loading={web3Loading}
                    />
                  ))}
                </div>

                <Card className="p-8 border-white/5 bg-primary/5 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">Need more power?</h4>
                      <p className="text-muted-foreground text-sm">Contact us for custom Enterprise solutions with unlimited potential.</p>
                    </div>
                  </div>
                  <Button className="bg-primary">Contact Sales</Button>
                </Card>
              </motion.div>
            )}

            {activeTab === 'contract' && (
              <motion.div
                key="contract"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Gas Smart Contract</h3>
                    <p className="text-muted-foreground text-sm">Interact directly with the on-chain gas management system.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <Card className="p-8 border-white/5 bg-card/50">
                    <h4 className="text-lg font-bold mb-6">Contract Status</h4>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                        <span className="text-sm text-muted-foreground">Your On-Chain Balance</span>
                        <span className="text-xl font-mono font-bold text-primary">{contractBalance} GAS</span>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                        <span className="text-sm text-muted-foreground">Contract Address</span>
                        <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">0x000...0000</span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-8 border-white/5 bg-card/50">
                    <h4 className="text-lg font-bold mb-6">Quick Actions</h4>
                    <div className="space-y-4">
                      <Button onClick={handleContractBuy} disabled={web3Loading} className="w-full h-12 bg-primary">
                        {web3Loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                        Purchase 0.01 ETH worth of Gas
                      </Button>
                      <Button variant="outline" className="w-full h-12 border-white/10">
                        Claim Available Credits
                      </Button>
                    </div>
                  </Card>
                </div>

                <Card className="p-8 border-white/5 bg-primary/5">
                  <h4 className="font-bold mb-4">Contract Integration Note</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    This section connects directly to your custom smart contract. Ensure you are on the correct network (Polygon/Ethereum) 
                    before performing transactions. Transactions are permanent and irreversible once confirmed on the blockchain.
                  </p>
                </Card>
              </motion.div>
            )}

            {activeTab === 'admin' && isAdmin && (
              <AdminPanelView />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
          : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  )
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend?: string }) {
  return (
    <Card className="p-6 border-white/5 bg-card/50">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      {trend && <p className="text-xs text-primary font-medium">{trend}</p>}
    </Card>
  )
}

function StorePlanCard({ plan, onPurchase, loading }: { plan: any, onPurchase: (plan: any, token: any) => void, loading: boolean }) {
  const [selectedToken, setSelectedToken] = useState(SUPPORTED_TOKENS[0])

  return (
    <Card className={`p-6 border-white/5 bg-card/50 flex flex-col h-full ${plan.recommended ? 'ring-1 ring-primary/50' : ''}`}>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xl font-bold">{plan.name}</h4>
          {plan.recommended && <Badge className="bg-primary/20 text-primary border-primary/20 text-[10px]">BEST VALUE</Badge>}
        </div>
        <div className="text-3xl font-bold">${plan.priceUsd}</div>
        <p className="text-sm text-primary font-bold mt-1">+{plan.credits.toLocaleString()} Credits</p>
      </div>

      <div className="space-y-4 flex-1">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Select Payment Token</label>
          <div className="grid grid-cols-4 gap-2">
            {SUPPORTED_TOKENS.map(token => (
              <button
                key={token.id}
                onClick={() => setSelectedToken(token)}
                className={`p-2 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                  selectedToken.id === token.id 
                    ? 'border-primary bg-primary/10' 
                    : 'border-white/5 bg-black/20 hover:border-white/20'
                }`}
                title={token.name}
              >
                <span className="text-lg">{token.icon}</span>
                <span className="text-[10px] font-bold">{token.symbol}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-white/5">
          <ul className="space-y-2 mb-6">
            {plan.features.slice(0, 3).map((f: string, i: number) => (
              <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-3 h-3 text-primary" /> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Button 
        onClick={() => onPurchase(plan, selectedToken)} 
        disabled={loading}
        className="w-full mt-6 bg-primary font-bold"
      >
        {loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Wallet className="w-4 h-4 mr-2" />}
        Pay with {selectedToken.symbol}
      </Button>
    </Card>
  )
}

function AdminPanelView() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const userList = await blink.db.user_profiles.list()
        setUsers(userList)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const handleUpdateCredits = async (userId: string, currentCredits: number) => {
    try {
      const amount = prompt('Enter new credit balance:', currentCredits.toString())
      if (amount === null) return
      
      const newCredits = parseInt(amount)
      if (isNaN(newCredits)) return

      await blink.db.user_profiles.update(userId, { credits: newCredits })
      setUsers(users.map(u => u.id === userId ? { ...u, credits: newCredits } : u))
      toast.success('Credits updated successfully')
    } catch (err) {
      toast.error('Failed to update credits')
    }
  }

  return (
    <motion.div
      key="admin"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <div>
        <h3 className="text-2xl font-bold">Admin Management</h3>
        <p className="text-muted-foreground text-sm">Overview of all users and credit balances.</p>
      </div>

      <Card className="border-white/5 bg-card/50 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/5">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">User ID</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Plan</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Credits</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-white/2 transition-colors">
                <td className="px-6 py-4 text-sm font-mono truncate max-w-[200px]">{u.userId}</td>
                <td className="px-6 py-4 text-sm capitalize">
                  <Badge variant="outline" className={u.plan === 'pro' ? 'text-primary border-primary/20' : ''}>
                    {u.plan}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm font-bold">{u.credits.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleUpdateCredits(u.id, u.credits)}>
                    Edit Credits
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && !loading && (
          <div className="p-20 text-center text-muted-foreground">
            No users found.
          </div>
        )}
      </Card>
    </motion.div>
  )
}
