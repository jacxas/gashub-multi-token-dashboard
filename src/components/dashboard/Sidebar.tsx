import { Fuel, LayoutDashboard, Key, History, ShoppingCart, Database, ShieldCheck, User, LogOut } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Progress } from '../ui/progress'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: any) => void
  isAdmin: boolean
  profile: any
  user: any
  onLogout: () => void
}

export function Sidebar({ activeTab, setActiveTab, isAdmin, profile, user, onLogout }: SidebarProps) {
  return (
    <aside className="w-64 border-r border-white/5 flex flex-col glass z-50">
      <div className="p-6 flex items-center gap-2">
        <Fuel className="text-primary w-6 h-6" />
        <span className="font-bold text-xl tracking-tight">GasHub</span>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        <SidebarItem 
          icon={<LayoutDashboard className="w-5 h-5" />} 
          label="Overview" 
          active={activeTab === 'overview'} 
          onClick={() => setActiveTab('overview')} 
        />
        <SidebarItem 
          icon={<Key className="w-5 h-5" />} 
          label="API Keys" 
          active={activeTab === 'keys'} 
          onClick={() => setActiveTab('keys')} 
        />
        <SidebarItem 
          icon={<History className="w-5 h-5" />} 
          label="Transactions" 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')} 
        />
        <SidebarItem 
          icon={<ShoppingCart className="w-5 h-5" />} 
          label="Buy Credits" 
          active={activeTab === 'store'} 
          onClick={() => setActiveTab('store')} 
        />
        <SidebarItem 
          icon={<Database className="w-5 h-5" />} 
          label="Gas Contract" 
          active={activeTab === 'contract'} 
          onClick={() => setActiveTab('contract')} 
        />
        {isAdmin && (
          <SidebarItem 
            icon={<ShieldCheck className="w-5 h-5 text-amber-500" />} 
            label="Admin Panel" 
            active={activeTab === 'admin'} 
            onClick={() => setActiveTab('admin')} 
          />
        )}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-4">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">PLAN</span>
            <Badge variant="outline" className="text-[10px] uppercase bg-primary/10 text-primary border-primary/20">
              {profile?.plan || 'Free'}
            </Badge>
          </div>
          <div className="text-sm font-bold mb-1">{profile?.credits?.toLocaleString() || 0} Credits</div>
          <Progress value={Math.min(100, (profile?.credits / 10000) * 100)} className="h-1.5" />
        </div>

        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.displayName || user?.email}</p>
            <button onClick={onLogout} className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
          : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  )
}
