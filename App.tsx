
import React, { useContext, useEffect } from 'react';
import { AppContext } from './context/AppContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import TodayView from './components/TodayView';
import TimetableView from './components/TimetableView';
import DashboardView from './components/DashboardView';
import SettingsView from './components/SettingsView';
import { Calendar, BookOpen, LayoutDashboard, Settings } from 'lucide-react';

type View = 'today' | 'timetable' | 'dashboard' | 'settings';

const App: React.FC = () => {
  const { theme, activeView, setActiveView } = useContext(AppContext);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const renderView = () => {
    switch (activeView) {
      case 'today':
        return <TodayView />;
      case 'timetable':
        return <TimetableView />;
      case 'dashboard':
        return <DashboardView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <TodayView />;
    }
  };

  const navItems = [
    { id: 'today', label: 'Today', icon: Calendar },
    { id: 'timetable', label: 'Timetable', icon: BookOpen },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-950 transition-colors duration-300">
      <div className="flex">
        <Sidebar items={navItems} activeItem={activeView} onItemClick={(id) => setActiveView(id as View)} />
        <div className="flex-1 md:ml-64">
          <Header />
          <main className="p-4 sm:p-6 pb-24 md:pb-6">
            {renderView()}
          </main>
        </div>
      </div>
      <BottomNav items={navItems} activeItem={activeView} onItemClick={(id) => setActiveView(id as View)} />
    </div>
  );
};

export default App;
