import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, PlusCircle, BarChart2, PieChart, LogOut, Sun, Moon } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import './SideNav.css';

export default function SideNav() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // Parse user info if available from localStorage
  const userStr = localStorage.getItem('finora_user');
  const user = userStr ? JSON.parse(userStr) : { name: 'Demo User', email: 'demo@gmail.com' };

  // Initials logic
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSignout = () => {
    localStorage.removeItem('finora_user');
    navigate('/');
  };

  return (
    <nav className="side-nav">
      <div className="side-nav-header">
        <h1 className="finora-logo">Finora</h1>
        <div className="finora-tagline">Smart Expense Tracking</div>
      </div>

      <div className="side-nav-links">
        <NavLink to="/home" className={({ isActive }) => `side-nav-item ${isActive ? 'active' : ''}`}>
          <Home size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/add" className={({ isActive }) => `side-nav-item ${isActive ? 'active' : ''}`}>
          <PlusCircle size={20} />
          <span>Add</span>
        </NavLink>
        <NavLink to="/forecast" className={({ isActive }) => `side-nav-item ${isActive ? 'active' : ''}`}>
          <BarChart2 size={20} />
          <span>Forecast</span>
        </NavLink>
        <NavLink to="/stats" className={({ isActive }) => `side-nav-item ${isActive ? 'active' : ''}`}>
          <PieChart size={20} />
          <span>Stats</span>
        </NavLink>
      </div>

      <div className="side-nav-footer">
        <div className="user-profile">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-email text-muted">{user.email}</div>
          </div>
        </div>
        <button className="signout-btn flex-row" onClick={toggleTheme} style={{ width: '100%', margin: '8px 0' }}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          <span>Toggle Theme</span>
        </button>
        <button className="signout-btn flex-row" onClick={handleSignout} style={{ width: '100%' }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  );
}
