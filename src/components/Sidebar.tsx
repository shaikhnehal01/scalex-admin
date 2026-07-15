import { 
  LayoutDashboard, 
  Users, 
  PlusCircle, 
  BarChart3, 
  Database, 
  TrendingUp,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onSimulateLoader: () => void;
  onLogout: () => void;
  isMobileOpen: boolean;
  onCloseMobileMenu: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onSimulateLoader, onLogout, isMobileOpen, onCloseMobileMenu }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'Leads Directory', icon: Users },
    { id: 'add-lead', label: 'Add New Lead', icon: PlusCircle },
    { id: 'analytics', label: 'Analytics Insights', icon: BarChart3 },
    { id: 'schema', label: 'Supabase Schema', icon: Database },
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 md:hidden"
          onClick={onCloseMobileMenu}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-dark-card border-r border-dark-border flex flex-col h-screen text-gray-300 select-none transition-transform duration-300 md:sticky md:top-0 md:left-0 md:w-64 md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Brand Logo Section */}
      <div className="p-6 border-b border-dark-border flex items-center gap-3">
        <div className="h-9 w-9 bg-neon-lime/10 border border-neon-lime/40 rounded-xl flex items-center justify-center shadow-neon">
          <TrendingUp className="h-5 w-5 text-neon-lime" />
        </div>
        <div>
          <h1 className="text-xl font-bold font-display text-white leading-none flex items-center gap-1">
            Scale<span className="text-neon-lime">X</span>
          </h1>
          <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mt-1">Growth Kit</p>
        </div>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-3">
          SaaS Admin Panel
        </div>
        
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onCloseMobileMenu();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative group cursor-pointer ${
                isActive 
                  ? 'text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-dark-hover border border-transparent'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav-indicator"
                  className="absolute inset-0 bg-gradient-to-r from-neon-lime/10 to-neon-lime/5 border border-neon-lime/20 rounded-xl -z-10 shadow-neon"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className={`h-4 w-4 transition-colors duration-200 ${
                isActive ? 'text-neon-lime shadow-neon' : 'text-gray-500 group-hover:text-neon-lime'
              }`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-6 border-t border-dark-border/60 my-4 space-y-1">
          <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
            System Utilities
          </div>
          <button
            onClick={() => {
              onSimulateLoader();
              onCloseMobileMenu();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-gray-400 hover:text-neon-lime hover:bg-neon-lime/5 border border-transparent hover:border-neon-lime/20 transition-all duration-200 text-left cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync from Supabase</span>
          </button>
        </div>
      </nav>

      {/* Admin Profile Section */}
      <div className="p-4 border-t border-dark-border bg-black/20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-neon-lime/10 border border-neon-lime/40 flex items-center justify-center font-bold text-neon-lime">
              AD
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-neon-lime border-2 border-dark-card shadow-neon" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">Administrator</p>
            <p className="text-[10px] text-gray-500 font-mono truncate">admin@scalex.in</p>
          </div>
          {/* Logout Button */}
          <button
            onClick={() => {
              onLogout();
              onCloseMobileMenu();
            }}
            title="Logout"
            className="h-8 w-8 flex items-center justify-center rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 cursor-pointer shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
    </>
  );
}
