import React from 'react';
import { 
  Sparkles, 
  Compass, 
  History, 
  PlusCircle, 
  Layers, 
  LayoutGrid, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Users, 
  FileText, 
  Bell, 
  Settings, 
  Search, 
  Key, 
  X, 
  ChevronRight, 
  Database, 
  Type, 
  Brain, 
  BarChart3, 
  Zap,
  Heart
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  highlight?: boolean;
  isDoc?: boolean;
  badge?: string;
}

interface NavGroup {
  section: string;
  items: NavItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activeView,
  setActiveView,
  onOpenSettings,
}) => {
  const navItems: NavGroup[] = [
    {
      section: '₹0 FREE MODE (ZERO PENNY)',
      items: [
        { id: 'zero-cost', label: '₹0 Free LLM Studio', icon: Heart, highlight: true, badge: '100% FREE' },
      ],
    },
    {
      section: 'AUTONOMOUS MULTI-AGENT',
      items: [
        { id: 'autonomous-loop', label: '24/7 Multi-Agent Swarm', icon: Brain, highlight: true, badge: '10 Agents' },
      ],
    },
    {
      section: 'EXPLORE',
      items: [
        { id: 'playground', label: 'Playground', icon: Compass },
        { id: 'history', label: 'History', icon: History },
        { id: 'compare-arena', label: 'Comparison Arena', icon: LayoutGrid },
      ],
    },
    {
      section: 'DATA & ARCHITECTURE',
      items: [
        { id: 'data-quality', label: 'Data Quality Studio', icon: Database, badge: 'Clean' },
        { id: 'tokenizer-studio', label: 'Indic BPE Tokenizer', icon: Type, badge: 'BPE' },
        { id: 'new-llm', label: 'New LLM Builder', icon: PlusCircle, highlight: true },
      ],
    },
    {
      section: 'POST-TRAINING & EVAL',
      items: [
        { id: 'post-training', label: 'SFT & DPO / RLHF', icon: Brain, badge: 'Align' },
        { id: 'eval-benchmarks', label: 'Evaluation & Benchmarks', icon: BarChart3, badge: 'Eval' },
        { id: 'inference-lab', label: 'Inference Optimization', icon: Zap, badge: 'vLLM' },
      ],
    },
    {
      section: 'MANAGE',
      items: [
        { id: 'my-models', label: 'My Models & Versions', icon: Layers },
        { id: 'dashboard', label: 'Live Training & Metrics', icon: Activity },
        { id: 'gpu-clusters', label: 'GPU Resource Allocator', icon: Cpu },
        { id: 'security-audit', label: 'Security & Audit Logs', icon: ShieldCheck },
        { id: 'team-rbac', label: 'Team & RBAC', icon: Users },
        { id: 'docs', label: 'Documentation', icon: FileText, isDoc: true },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header */}
        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => { setActiveView('home'); onClose(); }}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-neutral-900 dark:text-white text-base tracking-tight">CROCPLUS</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">AI</span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">LLM Studio & Supercluster</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 text-sm">
          {navItems.map((group) => (
            <div key={group.section} className="space-y-1">
              <div className="px-3 text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 tracking-wider uppercase">
                {group.section}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors font-medium ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-500 dark:text-neutral-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.highlight && (
                      <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300 px-1.5 py-0.5 rounded font-semibold">
                        Train
                      </span>
                    )}
                    {item.badge && (
                      <span className="text-[10px] bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 px-1.5 py-0.5 rounded font-semibold">
                        {item.badge}
                      </span>
                    )}
                    {item.isDoc && (
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Section Matching Screenshot 3 */}
        <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3 bg-neutral-50/50 dark:bg-neutral-900/60">
          {/* ₹0 Free Mode Banner */}
          <div 
            onClick={() => setActiveView('zero-cost')}
            className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/60 dark:from-emerald-950/60 dark:via-teal-950/40 dark:to-neutral-900 border border-emerald-300 dark:border-emerald-800/80 shadow-xs cursor-pointer hover:border-emerald-400 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>₹0 Zero Penny Mode</span>
              </span>
              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                FREE
              </span>
            </div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
              Colab Free T4 + Kaggle Dual-GPU. Ek rupiya bhi nahi lagega!
            </p>
          </div>

          {/* Quick Icon Row */}
          <div className="grid grid-cols-4 gap-1 px-1">
            <button 
              onClick={() => setActiveView('security-audit')}
              title="Audit Logs"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              <Bell className="w-4 h-4" />
            </button>
            <button 
              onClick={onOpenSettings}
              title="Settings"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setActiveView('my-models')}
              title="Search Models"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setActiveView('security-audit')}
              title="API Credentials & Tokens"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              <Key className="w-4 h-4" />
            </button>
          </div>

          {/* User Profile Pill matching Screenshot 3 */}
          <div 
            onClick={() => setActiveView('team-rbac')}
            className="flex items-center gap-2.5 p-2 rounded-xl border border-neutral-200 dark:border-neutral-700/80 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-purple-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              D
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                dhanlaxmihaldwani@gmail.com
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Super Admin • RBAC Verified</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
