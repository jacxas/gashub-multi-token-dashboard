import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, BadgeCheck, CircleDollarSign, KeyRound, RefreshCw, ShieldCheck, Users } from 'lucide-react'
import { toast } from 'sonner'
import { blink } from '../../lib/blink'
import type { ApiKeysRow, TransactionsRow, UserProfilesRow } from '../../lib/db-types'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'

type Period = '7d' | '30d' | 'all'

const numberValue = (value: number | string | null | undefined) => Number(value || 0)
const currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
const compactNumber = (value: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

function maskKey(value: string) {
  return value.length > 8 ? `${value.slice(0, 5)}••••••${value.slice(-3)}` : '••••••••'
}

export function AdminPanelTab({ userId, userEmail }: { userId: string; userEmail: string }) {
  const [profile, setProfile] = useState<UserProfilesRow | null>(null)
  const [apiKeys, setApiKeys] = useState<ApiKeysRow[]>([])
  const [transactions, setTransactions] = useState<TransactionsRow[]>([])
  const [period, setPeriod] = useState<Period>('30d')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadAnalytics = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    try {
      const [profiles, keys, txs] = await Promise.all([
        blink.db.table<UserProfilesRow>('user_profiles').list({ where: { userId }, limit: 1 }),
        blink.db.table<ApiKeysRow>('api_keys').list({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        blink.db.table<TransactionsRow>('transactions').list({ where: { userId }, orderBy: { createdAt: 'desc' } }),
      ])
      setProfile(profiles[0] ?? null)
      setApiKeys(keys)
      setTransactions(txs)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load analytics.'
      toast.error(message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [userId])

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics])

  const filteredTransactions = useMemo(() => {
    if (period === 'all') return transactions
    const days = period === '7d' ? 7 : 30
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    return transactions.filter((transaction) => new Date(transaction.createdAt).getTime() >= cutoff)
  }, [period, transactions])

  const metrics = useMemo(() => {
    const calls = apiKeys.reduce((sum, key) => sum + numberValue(key.callsMade), 0)
    const creditsUsed = apiKeys.reduce((sum, key) => sum + numberValue(key.creditsConsumed), 0)
    const spend = filteredTransactions.reduce((sum, transaction) => sum + numberValue(transaction.amountUsd), 0)
    const credits = numberValue(profile?.credits)
    const now = Date.now()
    const dayMs = 24 * 60 * 60 * 1000
    const firstTransaction = filteredTransactions.reduce((earliest, transaction) => {
      const timestamp = new Date(transaction.createdAt).getTime()
      return Number.isFinite(timestamp) ? Math.min(earliest, timestamp) : earliest
    }, now)
    const chartStart = period === 'all' ? firstTransaction : now - (period === '7d' ? 7 : 30) * dayMs
    const bucketSize = Math.max((now - chartStart) / 7, dayMs / 24)
    const bars = Array.from({ length: 7 }, (_, index) => {
      const start = chartStart + index * bucketSize
      const end = index === 6 ? now + 1 : chartStart + (index + 1) * bucketSize
      const amount = filteredTransactions
        .filter((transaction) => {
          const created = new Date(transaction.createdAt).getTime()
          return created >= start && created < end
        })
        .reduce((sum, transaction) => sum + numberValue(transaction.amountUsd), 0)
      return { amount, label: new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
    })
    return { calls, creditsUsed, spend, credits, bars }
  }, [apiKeys, filteredTransactions, period, profile])

  const maxBar = Math.max(...metrics.bars.map((bar) => bar.amount), 1)

  return (
    <section className="space-y-6" aria-labelledby="admin-analytics-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            <Activity className="h-3.5 w-3.5" /> Creator workspace
          </div>
          <h1 id="admin-analytics-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">Admin analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Live usage and billing activity for your signed-in creator account.</p>
        </div>
        <Button variant="outline" className="border-border bg-background" onClick={() => void loadAnalytics(true)} disabled={loading || refreshing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh data
        </Button>
      </div>

      <Card className="flex flex-col gap-4 border-primary/15 bg-primary/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><ShieldCheck className="h-5 w-5" /></div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold">Creator access</p>
              <Badge variant="outline" className="border-primary/25 text-primary">Current account</Badge>
            </div>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{userEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground"><BadgeCheck className="h-4 w-4 text-primary" /> Signed-in account</div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="API calls" value={compactNumber(metrics.calls)} detail="Across your keys" icon={<Activity className="h-4 w-4" />} loading={loading} />
        <MetricCard label="Credits remaining" value={compactNumber(metrics.credits)} detail={`${compactNumber(metrics.creditsUsed)} used across keys`} icon={<CircleDollarSign className="h-4 w-4" />} loading={loading} />
        <MetricCard label={`Spend · ${periodLabel(period)}`} value={currency(metrics.spend)} detail={`${filteredTransactions.length} recorded purchases`} icon={<ArrowUpRight className="h-4 w-4" />} loading={loading} />
        <MetricCard label="Active API keys" value={String(apiKeys.length)} detail="Key values are masked" icon={<KeyRound className="h-4 w-4" />} loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        <Card className="border-border/70 bg-card/70 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">Purchase activity</h2>
              <p className="mt-1 text-sm text-muted-foreground">Recorded transactions grouped over the selected period.</p>
            </div>
            <div className="flex rounded-lg border border-border bg-background p-1" aria-label="Analytics period">
              {(['7d', '30d', 'all'] as const).map((value) => (
                <button key={value} type="button" onClick={() => setPeriod(value)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${period === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`} aria-pressed={period === value}>
                  {value === 'all' ? 'All time' : value}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-7 flex h-44 items-end gap-2 border-b border-border/70 pb-2 sm:gap-4" role="img" aria-label={`Purchase activity chart, total ${currency(metrics.spend)}`}>
            {metrics.bars.map((bar, index) => (
              <div key={`${bar.label}-${index}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-medium text-muted-foreground">{bar.amount ? currency(bar.amount) : ''}</span>
                <div className="flex w-full flex-1 items-end rounded-t-md bg-muted/40">
                  <div className="w-full rounded-t-md bg-primary/80 transition-[height] duration-300" style={{ height: `${bar.amount > 0 ? Math.max((bar.amount / maxBar) * 100, 6) : 2}%` }} />
                </div>
                <span className="text-[10px] text-muted-foreground">{bar.label}</span>
              </div>
            ))}
          </div>
          {!loading && filteredTransactions.length === 0 && <p className="pt-3 text-center text-xs text-muted-foreground">No purchases recorded for this period.</p>}
        </Card>

        <Card className="border-border/70 bg-card/70 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="font-semibold">API key usage</h2><p className="mt-1 text-sm text-muted-foreground">Lifetime calls by key</p></div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Users className="h-4 w-4" /></div>
          </div>
          <div className="mt-5 space-y-4">
            {apiKeys.length ? apiKeys.slice(0, 5).map((key) => {
              const calls = numberValue(key.callsMade)
              const share = metrics.calls ? (calls / metrics.calls) * 100 : 0
              return <div key={key.id}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium">{key.name || 'Unnamed key'}</span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{compactNumber(calls)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${share}%` }} /></div>
                <p className="mt-1 text-[10px] text-muted-foreground">{maskKey(key.key)}</p>
              </div>
            }) : !loading ? <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center"><KeyRound className="mx-auto h-5 w-5 text-muted-foreground" /><p className="mt-2 text-sm font-medium">No API keys yet</p><p className="mt-1 text-xs text-muted-foreground">Create a key to start tracking usage.</p></div> : <div className="h-24 animate-pulse rounded-lg bg-muted/50" />}
            {apiKeys.length > 5 && <p className="text-xs text-muted-foreground">Showing 5 of {apiKeys.length} keys.</p>}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden border-border/70 bg-card/70">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-4 sm:px-6">
          <div><h2 className="font-semibold">Recent transactions</h2><p className="mt-1 text-sm text-muted-foreground">Latest purchases linked to this account.</p></div>
          <Badge variant="secondary">{filteredTransactions.length} in range</Badge>
        </div>
        {filteredTransactions.length ? <div className="divide-y divide-border/60">
          {filteredTransactions.slice(0, 5).map((transaction) => <div key={transaction.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><ArrowDownRight className="h-4 w-4" /></div>
              <div className="min-w-0"><p className="truncate text-sm font-medium">{transaction.plan} plan · {transaction.credits} credits</p><p className="text-xs text-muted-foreground">{transaction.token} · {new Date(transaction.createdAt).toLocaleString()}</p></div>
            </div>
            <span className="pl-12 text-sm font-semibold sm:pl-0">{currency(numberValue(transaction.amountUsd))}</span>
          </div>)}
        </div> : !loading ? <div className="px-5 py-10 text-center text-sm text-muted-foreground">No transactions recorded in this period.</div> : <div className="h-24 animate-pulse bg-muted/30" />}
      </Card>
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ArrowDownRight className="h-3.5 w-3.5" /> Analytics shown here come from this signed-in account’s records.</p>
    </section>
  )
}

function MetricCard({ label, value, detail, icon, loading }: { label: string; value: string; detail: string; icon: React.ReactNode; loading: boolean }) {
  return <Card className="border-border/70 bg-card/70 p-4 transition-colors hover:border-primary/20 sm:p-5">
    <div className="flex items-center justify-between"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p><span className="text-primary">{icon}</span></div>
    {loading ? <div className="mt-4 h-8 w-24 animate-pulse rounded bg-muted" /> : <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>}
    <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
  </Card>
}

function periodLabel(period: Period) {
  return period === 'all' ? 'all time' : period === '7d' ? '7 days' : '30 days'
}
