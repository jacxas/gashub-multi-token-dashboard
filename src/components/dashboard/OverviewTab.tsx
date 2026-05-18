import { motion } from 'framer-motion'
import { Fuel, Zap, Key, TrendingUp, CreditCard } from 'lucide-react'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'

interface OverviewTabProps {
  profile: any
  apiKeys: any[]
  transactions: any[]
}

export function OverviewTab({ profile, apiKeys, transactions }: OverviewTabProps) {
  return (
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
