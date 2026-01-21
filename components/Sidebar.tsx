
import React from 'react';
import type { LucideProps } from 'lucide-react';
import { BarChart2 } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<LucideProps>;
}

interface SidebarProps {
  items: NavItem[];
  activeItem: string;
  onItemClick: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ items, activeItem, onItemClick }) => {
  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed top-0 left-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 z-30">
        <div className="flex items-center gap-2 justify-center h-20 border-b border-slate-200 dark:border-slate-700 px-6">
           <BarChart2 className="text-brand-primary" size={28}/>
           <h1 className="text-xl font-bold text-slate-800 dark:text-slate-200">
             College<span className="text-brand-primary">Companion</span>
           </h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
        {items.map(item => {
          const isActive = activeItem === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left transition-colors duration-200 ${
                isActive 
                  ? 'bg-brand-primary/10 text-brand-primary dark:bg-brand-primary/20 dark:text-brand-primary font-semibold' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
