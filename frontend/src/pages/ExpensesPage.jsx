import { useState, useEffect } from 'react';
import AddExpenseForm from '../components/AddExpenseForm';
import { getExpenses, deleteExpense } from '../api/client';
import { CategoryIcon } from '../components/ExpenseList';
import { RefreshCw, Sun, TrendingUp, DollarSign, Trash2 } from 'lucide-react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getExpenses();
      setExpenses(data);
    } catch (err) {
      setError(err.message || "Could not load expenses. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteExpense(id);
        setExpenses(prev => prev.filter(e => e.id !== id));
      } catch (err) {
        alert("Failed to delete expense");
      }
    }
  };

  const getCategoryTheme = (cat) => {
    const map = {
      'Food': { bg: 'var(--cat-green-bg)', color: 'var(--cat-green)' },
      'Transport': { bg: 'var(--cat-orange-bg)', color: 'var(--cat-orange)' },
      'Utilities': { bg: 'var(--cat-blue-bg)', color: 'var(--cat-blue)' },
      'Subscriptions': { bg: 'var(--cat-purple-bg)', color: 'var(--cat-purple)' },
      'Healthcare': { bg: 'var(--cat-red-bg)', color: 'var(--cat-red)' },
      'Education': { bg: 'var(--cat-indigo-bg)', color: 'var(--cat-indigo)' },
      'Shopping': { bg: 'var(--cat-pink-bg)', color: 'var(--cat-pink)' },
      'Travel': { bg: 'var(--cat-teal-bg)', color: 'var(--cat-teal)' },
      'Salary': { bg: 'var(--cat-emerald-bg)', color: 'var(--cat-emerald)' }
    };
    return map[cat] || { bg: 'var(--cat-grey-bg)', color: 'var(--cat-grey)' };
  };

  return (
    <div>
      {/* Add Expense Form Section */}
      <h2 className="section-title">New Expense</h2>
      <div className="card-elevated" style={{ marginBottom: '2rem' }}>
        <AddExpenseForm onExpenseAdded={loadExpenses} />
      </div>

      {/* Expense List Section */}
      <h2 className="section-title">
        Recent Expenses
        <span className="count-badge" style={{ background: 'var(--success)' }}>
          {expenses.length}
        </span>
      </h2>

      {loading && expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <div className="text-muted">Loading expenses...</div>
        </div>
      ) : error ? (
        <div className="empty-state" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <div className="empty-icon">⚠️</div>
          <div style={{ marginBottom: '1rem' }}>{error}</div>
          <button onClick={loadExpenses} className="btn-primary" style={{ width: 'auto', padding: '0.6rem 2rem', margin: '0 auto' }}>
            Retry
          </button>
        </div>
      ) : expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🧾</div>
          <div className="text-muted">No expenses yet. Add one above.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {expenses.map((expense) => {
            const theme = getCategoryTheme(expense.category);
            
            return (
              <div key={expense.id} className="card-elevated" style={{ display: 'flex', gap: '1rem', padding: '1.25rem' }}>
                <CategoryIcon category={expense.category} />
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: '600', fontSize: '1rem', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {expense.description}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                    {new Date(expense.date).toLocaleDateString(undefined, {
                      year: 'numeric', month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </div>
                  
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {expense.is_recurring && <span className="pill pill-recurring"><RefreshCw size={12}/> Recurring</span>}
                    {expense.is_seasonal && <span className="pill pill-seasonal"><Sun size={12}/> Seasonal</span>}
                    {expense.is_inflation_sensitive && <span className="pill pill-inflation"><TrendingUp size={12}/> Inflation</span>}
                    {expense.currency_flagged && <span className="pill pill-currency"><DollarSign size={12}/> Currency</span>}
                  </div>
                </div>
                
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem', flexShrink: 0 }}>
                  <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text)' }}>
                    Rs. {parseFloat(expense.amount).toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div className="pill" style={{ background: theme.bg, color: 'white', fontSize: '0.75rem', fontWeight: 'bold' }}>
                      {expense.category || 'Other'}
                    </div>
                    <div 
                      onClick={() => handleDelete(expense.id)}
                      style={{ padding: '0.2rem', cursor: 'pointer', opacity: 0.7, transition: 'opacity 0.2s', display: 'flex', alignItems: 'center' }}
                      onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                      onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                    >
                      <Trash2 size={18} color="var(--danger)" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
