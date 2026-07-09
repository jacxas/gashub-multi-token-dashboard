import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Fuel, Key, TrendingUp, CreditCard, Activity, BarChart3 } from 'lucide-react'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface OverviewTabProps {
  profile: any
  apiKeys: any[]
  transactions: any[]
}

export function OverviewTab({ profile, apiKeys, transactions }: OverviewTabProps) {
  // Build chart data from transactions
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    })

    const byDate: Record<string, number> = {}
    transactions.forEach((tx: any) => {
      const date = new Date(tx.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      byDate[date] = (byDate[date] || 0) + (tx.credits || 0)
    })

    return last7Days.map(day => ({
      day,
      credits: byDate[day] || 0,
    }))
  }, [transactions])

  // Calculate key usage stats
  const totalCalls = apiKeys.reduce((acc: number, k: any) => acc + (k.callsMade || 0), 0)
  const totalCreditsUsed = apiKeys.reduce((acc: number, k: any) => acc + (k.creditsConsumed || 0), 0)

  return (
    <motion.div
      key="overview"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Available Credits" 
          value={profile?.credits?.toLocaleString() || '0'}
          icon={<Fuel className="text-primary" size={18} />} 
          trend={profile?.plan ? `Plan: ${profile.plan}` : undefined}
        />
        <StatCard 
          title="Total API Calls" 
          value={totalCalls.toLocaleString()}
          icon={<Activity className="text-amber-500" size={18} />} 
          trend={`${totalCreditsUsed.toLocaleString()} credits used`}
        />
        <StatCard 
          title="Active Keys" 
          value={apiKeys.length.toString()} 
          icon={<Key className="text-blue-500" size={18} />}
          trend={apiKeys.length > 0 ? `${totalCalls > 0 ? Math.round(totalCalls / apiKeys.length) : 0} avg calls/key` : undefined}
        />
        <StatCard 
          title="Total Spent" 
          value={`${transactions.reduce((acc: number, tx: any) => acc + (tx.amountUsd || 0), 0).toLocaleString()}`}
          icon={<CreditCard className="text-green-500" size={18} />}
          trend={`${transactions.length} transactions`}
        />
      </div>

      {/* Main View Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-6 border-white/5 bg-card/50">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" /> Credits Purchased (7 days)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorCredits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.3)" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  width={60}
                />
                <Tooltip 
                  contentStyle={{ 
                    background: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="credits" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  fill="url(#colorCredits)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 border-white/5 bg-card/50">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Recent Activity
          </h3>
          <div className="space-y-4">
            {transactions.slice(0, 5).map((tx, i) => (
              <div key={tx.id || i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div>
                  <p className="text-sm font-medium">+{tx.credits.toLocaleString()} Credits</p>
                  <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge variant="outline" className="text-primary border-primary/20">
                  {tx.token}
                </Badge>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No transactions yet — buy credits to get started.
              </div>
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  )
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend?: string }) {
  return (
    <Card className="p-5 border-white/5 bg-card/50 hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      {trend && <p className="text-[11px] text-muted-foreground">{trend}</p>}
    </Card>
  )
}