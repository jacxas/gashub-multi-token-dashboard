import { Wallet, Globe } from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'

interface DashboardHeaderProps {
  activeTab: string
  account: string | null
  chainId: string | null
  connect: () => void
  web3Loading: boolean
}

export function DashboardHeader({ activeTab, account, chainId, connect, web3Loading }: DashboardHeaderProps) {
  const getNetworkName = (id: string | null) => {
    switch (id) {
      case '0x1': return 'Ethereum'
      case '0x89': return 'Polygon'
      case '0x2105': return 'Base'
      case '0xa4b1': return 'Arbitrum'
      case '0xa': return 'Optimism'
      case '0xaa36a7': return 'Sepolia'
      default: return 'Unknown Network'
    }
  }

  return (
    <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-background/50 backdrop-blur-sm z-40">
      <h2 className="font-semibold text-lg capitalize">{activeTab}</h2>
      <div className="flex items-center gap-4">
        {account ? (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden md:flex items-center gap-2 border-white/5 py-1.5 px-3 bg-white/2">
              <Globe className="w-3 h-3 text-muted-foreground" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">{getNetworkName(chainId)}</span>
            </Badge>
            <Badge variant="outline" className="flex items-center gap-2 border-primary/30 py-1.5 px-3">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-xs">{account.substring(0, 6)}...{account.substring(account.length - 4)}</span>
            </Badge>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={connect} disabled={web3Loading} className="border-white/10">
            <Wallet className="w-4 h-4 mr-2" /> Connect Wallet
          </Button>
        )}
      </div>
    </header>
  )
}
