import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { blink } from '../../lib/blink'
import { toast } from 'sonner'
import { ChevronDown, ChevronUp, Activity, Database, RefreshCw, Settings } from 'lucide-react'

export function AdminPanelTab() {
  const [users, setUsers] = useState<any[]>([])
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [profiles, userAuths, apiKeys, allTransactions] = await Promise.all([
          blink.db.user_profiles.list(),
          blink.db.users.list(),
          blink.db.api_keys.list(),
          blink.db.transactions.list()
        ])
        
        // Map emails and API keys to profiles
        const mappedUsers = profiles.map((profile: any) => {
          const auth = userAuths.find((u: any) => u.id === profile.userId)
          const keys = apiKeys.filter((k: any) => k.userId === profile.userId)
          const userTxs = allTransactions.filter((tx: any) => tx.userId === profile.userId)
          const totalSpent = userTxs.reduce((acc: number, tx: any) => acc + (tx.amountUsd || 0), 0)
          return {
            ...profile,
            email: auth?.email || 'N/A',
            apiKeys: keys,
            totalSpent
          }
        })
        
        setUsers(mappedUsers)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const toggleUser = (userId: string) => {
    const newExpanded = new Set(expandedUsers)
    if (newExpanded.has(userId)) {
      newExpanded.delete(userId)
    } else {
      newExpanded.add(userId)
    }
    setExpandedUsers(newExpanded)
  }

  const handleSimulateUsage = async (userId: string, keyId: string, currentCalls: number, currentCredits: number) => {
    try {
      const newCalls = currentCalls + Math.floor(Math.random() * 10) + 1
      const creditsToAdd = Math.floor(Math.random() * 50) + 10
      const newCreditsConsumed = currentCredits + creditsToAdd

      await blink.db.api_keys.update(keyId, { 
        callsMade: newCalls,
        creditsConsumed: newCreditsConsumed
      })

      // Also update user profile total usage for consistency
      const user = users.find(u => u.id === userId)
      if (user) {
        const newUsageTotal = (user.usageTotal || 0) + 1
        const newProfileCredits = Math.max(0, (user.credits || 0) - creditsToAdd)
        
        await blink.db.user_profiles.update(user.id, { 
          usageTotal: newUsageTotal,
          credits: newProfileCredits
        })

        // Update local state
        setUsers(users.map(u => {
          if (u.id === userId) {
            return {
              ...u,
              credits: newProfileCredits,
              usageTotal: newUsageTotal,
              apiKeys: u.apiKeys.map((k: any) => 
                k.id === keyId ? { ...k, callsMade: newCalls, creditsConsumed: newCreditsConsumed } : k
              )
            }
          }
          return u
        }))
      }
      
      toast.success('Usage simulated successfully')
    } catch (err) {
      toast.error('Failed to simulate usage')
    }
  }

  const handleUpdateKeyLimit = async (keyId: string, currentLimit: number) => {
    try {
      const amount = prompt('Enter new credit limit for this key:', currentLimit.toString())
      if (amount === null) return
      
      const newLimit = parseInt(amount)
      if (isNaN(newLimit)) return

      await blink.db.api_keys.update(keyId, { creditLimit: newLimit })
      
      // Update local state
      setUsers(users.map(u => ({
        ...u,
        apiKeys: u.apiKeys.map((k: any) => 
          k.id === keyId ? { ...k, creditLimit: newLimit } : k
        )
      })))
      
      toast.success('Key limit updated successfully')
    } catch (err) {
      toast.error('Failed to update key limit')
    }
  }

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold">Admin Management</h3>
          <p className="text-muted-foreground text-sm">Overview of all users, credit balances, and API key usage.</p>
        </div>
        <div className="flex items-center gap-3">
          <Card className="px-4 py-2 bg-white/5 border-white/5 flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground uppercase font-bold">Total dApps</span>
            <span className="text-lg font-bold text-primary">{users.length}</span>
          </Card>
          <Card className="px-4 py-2 bg-white/5 border-white/5 flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground uppercase font-bold">Total Credits</span>
            <span className="text-lg font-bold text-amber-500">
              {users.reduce((acc, u) => acc + (u.credits || 0), 0).toLocaleString()}
            </span>
          </Card>
        </div>
      </div>

      <Card className="border-white/5 bg-card/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/5">
              <tr>
                <th className="w-10 px-6 py-4"></th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Email / User ID</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Plan</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-center">Credits</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-center">Keys</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-center">API Calls</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-center">Spent</th>
                <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <React.Fragment key={u.id}>
                  <tr className="hover:bg-white/2 transition-colors cursor-pointer" onClick={() => toggleUser(u.id)}>
                    <td className="px-6 py-4">
                      {expandedUsers.has(u.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium text-foreground">{u.email}</div>
                      <div className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">{u.userId}</div>
                    </td>
                    <td className="px-6 py-4 text-sm capitalize">
                      <Badge variant="outline" className={u.plan === 'pro' ? 'text-primary border-primary/20' : ''}>
                        {u.plan}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-center">{u.credits.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-center">
                      <Badge variant="secondary" className="bg-white/5">{u.apiKeys.length}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-center text-muted-foreground">
                      {(u.apiKeys.reduce((acc: number, k: any) => acc + (k.callsMade || 0), 0)).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-center">
                      ${(u.totalSpent || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <Button variant="ghost" size="sm" onClick={(e) => {
                        e.stopPropagation()
                        handleUpdateCredits(u.id, u.credits)
                      }}>
                        Edit Credits
                      </Button>
                    </td>
                  </tr>
                  <AnimatePresence>
                    {expandedUsers.has(u.id) && (
                      <motion.tr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-black/20"
                      >
                        <td colSpan={8} className="px-6 py-4">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                              <Activity className="w-4 h-4" />
                              API Key Usage Statistics
                            </div>
                            {u.apiKeys.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {u.apiKeys.map((key: any) => (
                                  <div key={key.id} className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-bold text-primary truncate max-w-[150px]">{key.name}</span>
                                      <Badge className="text-[10px] bg-primary/10 text-primary border-primary/20">Active</Badge>
                                    </div>
                                    <div className="text-[10px] font-mono text-muted-foreground bg-black/40 p-1.5 rounded truncate">
                                      {key.key}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="p-2 rounded-lg bg-white/5">
                                        <div className="text-[10px] text-muted-foreground uppercase">Calls Made</div>
                                        <div className="text-sm font-bold">{key.callsMade || 0}</div>
                                      </div>
                                      <div className="p-2 rounded-lg bg-white/5">
                                        <div className="text-[10px] text-muted-foreground uppercase">Credits Used</div>
                                        <div className="text-sm font-bold text-amber-500">{key.creditsConsumed || 0}</div>
                                      </div>
                                      <div className="p-2 rounded-lg bg-white/5 col-span-2">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <div className="text-[10px] text-muted-foreground uppercase">Remaining Credits</div>
                                            <div className="text-sm font-bold text-primary">
                                              {(key.creditLimit || 0) - (key.creditsConsumed || 0)}
                                            </div>
                                          </div>
                                          <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                            onClick={() => handleUpdateKeyLimit(key.id, key.creditLimit || 0)}
                                          >
                                            <Settings className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="w-full text-[10px] h-7 border-white/5 hover:bg-primary/10 hover:text-primary transition-all"
                                      onClick={() => handleSimulateUsage(u.id, key.id, key.callsMade || 0, key.creditsConsumed || 0)}
                                    >
                                      <RefreshCw className="w-3 h-3 mr-1" /> Simulate usage
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground italic flex items-center gap-2 py-4">
                                <Database className="w-4 h-4 opacity-50" />
                                No API keys generated for this dApp.
                              </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && !loading && (
          <div className="p-20 text-center text-muted-foreground">
            No users found.
          </div>
        )}
      </Card>
    </motion.div>
  )
}
