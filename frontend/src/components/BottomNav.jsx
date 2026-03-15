import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PlusCircle, BarChart2, PieChart } from 'lucide-react';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/add', icon: PlusCircle, label: 'Add' },
    { path: '/forecast', icon: BarChart2, label: 'Forecast' },
    { path: '/stats', icon: PieChart, label: 'Stats' }
  ];

  // Hidden on login page
  if (location.pathname === '/') return null;

  return (
    <div className="bottom-nav">
      {tabs.map(tab => {
        const isActive = location.pathname === tab.path;
        const Icon = tab.icon;
        return (
          <div 
            key={tab.path}
            onClick={() => navigate(tab.path)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '4px',
              position: 'relative',
              width: '60px',
              transition: 'all 0.2s',
              color: isActive ? 'var(--primary-lt)' : 'var(--text-muted)'
            }}
          >
            {isActive && (
              <div style={{
                position: 'absolute',
                top: '-12px',
                width: '4px',
                height: '4px',
                background: 'var(--primary-lt)',
                borderRadius: '50%'
              }} />
            )}
            <Icon size={24} style={{ 
              opacity: isActive ? 1 : 0.6,
              strokeWidth: isActive ? 2.5 : 2
            }} />
            <span style={{ 
              fontSize: '0.7rem', 
              fontWeight: isActive ? '600' : '500' 
            }}>
              {tab.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
