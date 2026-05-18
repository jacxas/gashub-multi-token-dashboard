import { motion } from 'framer-motion'
import { RefreshCw, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'

interface ContractTabProps {
  contractBalance: string
  onContractBuy: () => void
  web3Loading: boolean
  account: string | null
}

export function ContractTab({ contractBalance, onContractBuy, web3Loading, account }: ContractTabProps) {
  return (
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
            <Button onClick={onContractBuy} disabled={web3Loading} className="w-full h-12 bg-primary">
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
  )
}
