import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { blink } from '../../lib/blink'
import { toast } from 'sonner'

export function AdminPanelTab() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [profiles, userAuths] = await Promise.all([
          blink.db.user_profiles.list(),
          blink.db.users.list()
        ])
        
        // Map emails to profiles
        const mappedUsers = profiles.map((profile: any) => {
          const auth = userAuths.find((u: any) => u.id === profile.userId)
          return {
            ...profile,
            email: auth?.email || 'N/A'
          }
        })
        
        setUsers(mappedUsers)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const handleUpdateCredits = async (userId: string, currentCredits: number) => {
    try {
      const amount = prompt('Enter new credit balance:', currentCredits.toString())
      if (amount === null) return
      
      const newCredits = parseInt(amount)
      if (isNaN(newCredits)) return

      await blink.db.user_profiles.update(userId, { credits: newCredits })
      setUsers(users.map(u => u.id === userId ? { ...u, credits: newCredits } : u))
      toast.success('Credits updated successfully')
    } catch (err) {
      toast.error('Failed to update credits')
    }
  }

  return (
    <motion.div
      key="admin"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <div>
        <h3 className="text-2xl font-bold">Admin Management</h3>
        <p className="text-muted-foreground text-sm">Overview of all users and credit balances.</p>
      </div>

      <Card className="border-white/5 bg-card/50 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/5">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Email / User ID</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Plan</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase">Credits</th>
              <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-white/2 transition-colors">
                <td className="px-6 py-4 text-sm">
                  <div className="font-medium text-foreground">{u.email}</div>
                  <div className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">{u.userId}</div>
                </td>
                <td className="px-6 py-4 text-sm capitalize">
                  <Badge variant="outline" className={u.plan === 'pro' ? 'text-primary border-primary/20' : ''}>
                    {u.plan}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm font-bold">{u.credits.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleUpdateCredits(u.id, u.credits)}>
                    Edit Credits
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && !loading && (
          <div className="p-20 text-center text-muted-foreground">
            No users found.
          </div>
        )}
      </Card>
    </motion.div>
  )
}
