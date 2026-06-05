import { motion } from 'framer-motion'
import { CheckCircle2, Loader2, XCircle, ExternalLink } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'

interface VerificationStatusProps {
  status: 'pending' | 'verifying' | 'success' | 'error'
  txHash?: string
  explorerUrl?: string
  error?: string
  onClose: () => void
}

export function VerificationStatus({ status, txHash, explorerUrl, error, onClose }: VerificationStatusProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <Card className="p-8 border-white/10 bg-card/90 shadow-2xl text-center space-y-6">
          {status === 'verifying' && (
            <>
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <h3 className="text-2xl font-bold">Verifying Transaction</h3>
              <p className="text-muted-foreground">
                We're confirming your transaction on-chain. This usually takes 15-30 seconds.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold">Payment Verified!</h3>
              <p className="text-muted-foreground">
                Your credits have been added to your account instantly.
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-2xl font-bold">Verification Failed</h3>
              <p className="text-muted-foreground">
                {error || 'Something went wrong while verifying your transaction.'}
              </p>
            </>
          )}

          {txHash && (
            <div className="bg-black/40 p-3 rounded-lg border border-white/5 space-y-2">
              <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Transaction Hash</div>
              <div className="font-mono text-xs truncate text-primary">{txHash}</div>
              <a 
                href={`${explorerUrl || 'https://etherscan.io'}/tx/${txHash}`} 
                target="_blank" 
                rel="noreferrer"
                className="text-[10px] text-muted-foreground hover:text-primary flex items-center justify-center gap-1 transition-colors"
              >
                View on Explorer <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          <Button onClick={onClose} className="w-full h-12" variant={status === 'error' ? 'destructive' : 'default'}>
            {status === 'verifying' ? 'Processing...' : 'Close'}
          </Button>
        </Card>
      </motion.div>
    </div>
  )
}