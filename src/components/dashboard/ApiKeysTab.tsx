import { motion } from 'framer-motion'
import { Plus, Key, Copy, RefreshCw } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { toast } from 'sonner'

interface ApiKeysTabProps {
  apiKeys: any[]
  onGenerateKey: () => void
}

export function ApiKeysTab({ apiKeys, onGenerateKey }: ApiKeysTabProps) {
  return (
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
        <Button onClick={onGenerateKey} className="bg-primary hover:opacity-90">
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
  )
}
