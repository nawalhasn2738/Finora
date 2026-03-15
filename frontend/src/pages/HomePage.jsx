import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, getExpenses } from '../api/client';
import { PlusCircle, List, BarChart2, PieChart, RefreshCw, Star, Sun, Moon } from 'lucide-react';
import { CategoryIcon } from '../components/ExpenseList';
import { useTheme } from '../ThemeContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [stats, setStats] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('finora_user') || '{"name": "User"}');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, expensesData] = await Promise.all([
          getStats(),
          getExpenses()
        ]);
        setStats(statsData);
        setRecentExpenses(expensesData.slice(0, 3));
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);



  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'var(--gradient-card)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
          }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>Good morning,</div>
            <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{user.name}</div>
          </div>
        </div>
        <div 
          onClick={toggleTheme}
          style={{ cursor: 'pointer', padding: '8px', background: 'var(--bg-card2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </div>
      </div>

      {/* Hero Card */}
      <div style={{
        background: 'var(--gradient-hero)',
        borderRadius: 'var(--radius-card)',
        padding: '1.5rem',
        color: 'white',
        marginBottom: '1.5rem',
        boxShadow: 'var(--shadow)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative circle */}
        <div style={{ position: 'absolute', right: '-20px', top: '-20px', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        
        <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Balance</div>
        {loading ? (
          <div className="skeleton-box" style={{ width: '60%', height: '2.5rem', background: 'rgba(255,255,255,0.2)' }} />
        ) : (
          <div style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>
            Rs. {stats?.total_amount?.toLocaleString() || '0'}
          </div>
        )}
        
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          background: 'rgba(0,0,0,0.2)', padding: '0.4rem 0.8rem', borderRadius: '50px', fontSize: '0.8rem'
        }}>
          This Month: Rs. {stats?.this_month_amount?.toLocaleString() || '0'}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
        <div className="card-elevated" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}><List size={20} color="var(--primary-lt)" /></div>
          <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{stats?.total_count || 0}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>Expenses</div>
        </div>
        <div className="card-elevated" style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}><RefreshCw size={20} color="var(--cat-green)" /></div>
          <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{stats?.recurring_count || 0}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>Recurring</div>
        </div>
        <div className="card-elevated" style={{ textAlign: 'center', padding: '1rem 0.2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}><Star size={20} color="var(--cat-orange)" /></div>
          <div style={{ fontWeight: '700', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {stats?.top_category || 'None'}
          </div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>Top Category</div>
        </div>
      </div>

      <h2 className="section-title">Quick Actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card-elevated" onClick={() => navigate('/add')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--cat-blue-bg)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PlusCircle color="white" size={20} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Add Expense</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/add')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--cat-purple-bg)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><List color="white" size={20} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>View All</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/forecast')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--cat-orange-bg)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><BarChart2 color="white" size={20} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Forecasts</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/stats')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--cat-pink-bg)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PieChart color="white" size={20} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Statistics</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Recent</h2>
        <span className="text-muted" onClick={() => navigate('/add')} style={{ cursor: 'pointer', fontSize: '0.85rem' }}>See all →</span>
      </div>

      <div className="card" style={{ padding: '0', background: 'transparent', boxShadow: 'none' }}>
        {recentExpenses.length === 0 && !loading ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>No recent expenses.</div>
        ) : (
          recentExpenses.map(expense => (
            <div key={expense.id} className="card-elevated" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <CategoryIcon category={expense.category} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: '600', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{expense.description}</div>
                <div className="text-muted">{new Date(expense.date).toLocaleDateString()}</div>
              </div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
                Rs. {expense.amount.toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
