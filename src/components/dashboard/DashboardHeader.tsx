import { Wallet } from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'

interface DashboardHeaderProps {
  activeTab: string
  account: string | null
  connect: () => void
  web3Loading: boolean
}

export function DashboardHeader({ activeTab, account, connect, web3Loading }: DashboardHeaderProps) {
  return (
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
  )
}
