import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, RefreshCw, Wallet, CheckCircle2 } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { PLANS, SUPPORTED_TOKENS } from '../../lib/constants'

interface StoreTabProps {
  onPurchase: (plan: any, token: any) => void
  web3Loading: boolean
}

export function StoreTab({ onPurchase, web3Loading }: StoreTabProps) {
  return (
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
            onPurchase={onPurchase} 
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
                className={`p-2 rounded-lg border flex flex-col items-center gap-1 transition-all relative ${
                  selectedToken.id === token.id 
                    ? 'border-primary bg-primary/10' 
                    : 'border-white/5 bg-black/20 hover:border-white/20'
                }`}
                title={`${token.name} (${token.chain})`}
              >
                {token.chain !== 'Multi' && (
                  <div className="absolute -top-1 -right-1">
                    <Badge className="text-[8px] px-1 py-0 h-3 bg-primary/20 text-primary border-primary/20">
                      {token.chain}
                    </Badge>
                  </div>
                )}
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
