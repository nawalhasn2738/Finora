import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, getExpenses } from '../api/client';
import { PlusCircle, List, BarChart2, PieChart, RefreshCw, Star, Sun, Moon, Inbox, AlertOctagon, Trash2 } from 'lucide-react';
import { CategoryIcon } from '../components/ExpenseList';
import { useTheme } from '../ThemeContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [stats, setStats] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [budget, setBudget] = useState(null);
  const user = JSON.parse(localStorage.getItem('finora_user') || '{"name": "User"}');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, expensesData, budgetData] = await Promise.all([
          getStats(),
          getExpenses(),
          getBudget()
        ]);
        setStats(statsData);
        setRecentExpenses(expensesData.slice(0, 3));
        setBudget(budgetData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this expense permanently?")) {
      try {
        await import('../api/client').then(m => m.deleteExpense(id));
        setRecentExpenses(prev => prev.filter(e => e.id !== id));
        getStats().then(setStats);
        getBudget().then(setBudget);
      } catch (err) {
        alert("Failed to delete expense");
      }
    }
  };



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
      <div className="card" style={{
        background: 'var(--gradient-hero)',
        padding: '2rem 1.5rem',
        color: 'white',
        boxShadow: '0 12px 32px rgba(79, 70, 229, 0.4)',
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

      {/* Proactive Budget Progress */}
      {!loading && budget && (
        <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Monthly Spent </div>
            <div style={{ fontSize: '0.85rem' }} className={budget.utilization_percentage >= 90 ? 'text-danger' : 'text-muted'}>
              Rs. {budget.spent_this_month.toLocaleString()} / Rs. {budget.budget_limit.toLocaleString()}
            </div>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-card2)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              height: '100%', 
              width: `${Math.min(budget.utilization_percentage, 100)}%`, 
              background: budget.utilization_percentage >= 90 ? 'var(--danger)' : 'var(--primary)',
              transition: 'width 1s ease-in-out'
            }} />
          </div>
          {budget.utilization_percentage >= 90 && (
             <div style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
               <AlertOctagon size={14} /> Warning! Anomalous spending detected. Approaching strict limit.
             </div>
          )}
        </div>
      )}

      <h2 className="section-title">Quick Actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
        <div className="card-elevated" onClick={() => navigate('/add')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem' }}>
          <div style={{ background: 'var(--cat-blue-bg)', width: '36px', height: '36px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PlusCircle color="var(--cat-blue)" size={18} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>Add Expense</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/add')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem' }}>
          <div style={{ background: 'var(--cat-purple-bg)', width: '36px', height: '36px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><List color="var(--cat-purple)" size={18} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>View All</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/forecast')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem' }}>
          <div style={{ background: 'var(--cat-orange-bg)', width: '36px', height: '36px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><BarChart2 color="var(--cat-orange)" size={18} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>Forecasts</div>
        </div>
        <div className="card-elevated" onClick={() => navigate('/stats')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem' }}>
          <div style={{ background: 'var(--cat-pink-bg)', width: '36px', height: '36px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PieChart color="var(--cat-pink)" size={18} /></div>
          <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>Statistics</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Recent</h2>
        <span className="text-muted" onClick={() => navigate('/add')} style={{ cursor: 'pointer', fontSize: '0.85rem' }}>See all →</span>
      </div>

      <div className="card" style={{ padding: '0', background: 'transparent', boxShadow: 'none' }}>
        {recentExpenses.length === 0 && !loading ? (
          <div className="empty-state" style={{ padding: '3rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <Inbox size={48} strokeWidth={1} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <div style={{ fontWeight: '500' }}>No recent expenses</div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Add a new expense to see it here</div>
          </div>
        ) : (
          recentExpenses.map(expense => (
            <div key={expense.id} className="card-elevated" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <CategoryIcon category={expense.category} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ fontWeight: '600', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{expense.description}</div>
                  {expense.is_anomaly && <span className="pill" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>Anomaly</span>}
                </div>
                <div className="text-muted">{new Date(expense.date).toLocaleDateString()}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                <div style={{ fontWeight: '700', fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
                  Rs. {expense.amount.toLocaleString()}
                </div>
                <div 
                  onClick={() => handleDelete(expense.id)}
                  style={{ padding: '0.2rem', cursor: 'pointer', opacity: 0.7, transition: 'opacity 0.2s', display: 'flex', alignItems: 'center' }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                  onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                >
                  <Trash2 size={16} color="var(--danger)" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
