import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, BarChart3, Settings, ShieldCheck } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
    { name: 'Marques & Secteurs', path: '/brands', icon: ShieldCheck },
    { name: 'Analyses & Insights', path: '/analytics', icon: BarChart3 },
  ];

  return (
    <div className="w-64 h-screen bg-dark-secondary border-r border-slate-800 flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-mint flex items-center justify-center">
            <Target className="text-dark-primary w-5 h-5" />
          </div>
          <span className="text-xl font-serif font-bold text-white tracking-tight">BRAND MONITOR</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-mint/10 text-mint shadow-lg shadow-mint/5 border border-mint/20'
                  : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-gray-400 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Paramètres</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
