import { motion } from 'framer-motion'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'

interface TransactionsTabProps {
  transactions: any[]
}

export function TransactionsTab({ transactions }: TransactionsTabProps) {
  return (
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
  )
}
