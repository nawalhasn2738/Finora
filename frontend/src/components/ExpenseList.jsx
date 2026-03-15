import { Zap, UtensilsCrossed, Car, Smartphone, Heart,
         BookOpen, ShoppingBag, Plane, Wallet, FileText,
         RefreshCw, Sun, TrendingUp, DollarSign } from 'lucide-react';

export const CategoryMappings = {
  'Utilities': { icon: Zap, bg: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', hex: '#3B82F6' },
  'Food': { icon: UtensilsCrossed, bg: 'linear-gradient(135deg, #10B981, #059669)', hex: '#10B981' },
  'Transport': { icon: Car, bg: 'linear-gradient(135deg, #F59E0B, #D97706)', hex: '#F59E0B' },
  'Subscriptions': { icon: Smartphone, bg: 'linear-gradient(135deg, #8B5CF6, #6D28D9)', hex: '#8B5CF6' },
  'Healthcare': { icon: Heart, bg: 'linear-gradient(135deg, #EF4444, #B91C1C)', hex: '#EF4444' },
  'Education': { icon: BookOpen, bg: 'linear-gradient(135deg, #6366F1, #4338CA)', hex: '#6366F1' },
  'Shopping': { icon: ShoppingBag, bg: 'linear-gradient(135deg, #EC4899, #BE185D)', hex: '#EC4899' },
  'Travel': { icon: Plane, bg: 'linear-gradient(135deg, #14B8A6, #0F766E)', hex: '#14B8A6' },
  'Salary': { icon: Wallet, bg: 'linear-gradient(135deg, #059669, #047857)', hex: '#059669' },
  'Other': { icon: FileText, bg: 'linear-gradient(135deg, #6B7280, #4B5563)', hex: '#6B7280' }
};

export function CategoryIcon({ category }) {
  const mapping = CategoryMappings[category] || CategoryMappings['Other'];
  const Icon = mapping.icon;
  return (
    <div style={{
      width: '48px', height: '48px', borderRadius: '50%', background: mapping.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
    }}>
      <Icon size={22} color="white" />
    </div>
  );
}

export default function ExpenseList({ expenses, error, loading, onRetry }) {
    if (loading && (!expenses || expenses.length === 0)) {
        return (
            <div className="empty-state">
                <div className="empty-icon">⏳</div>
                <div className="empty-text">Loading expenses...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty-state" style={{ color: '#ef4444' }}>
                <div className="empty-icon">⚠️</div>
                <div className="empty-text" style={{ marginBottom: '1rem' }}>{error}</div>
                <button onClick={onRetry} className="btn-primary" style={{ width: 'auto', padding: '0.6rem 2rem' }}>
                    Retry
                </button>
            </div>
        );
    }

    if (!expenses || expenses.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-icon">🧾</div>
                <div className="empty-text">No expenses yet. Add one above.</div>
            </div>
        );
    }

    return (
        <div className="expense-list card" style={{ padding: '0.5rem' }}>
            {expenses.map((expense) => {
                const mapping = CategoryMappings[expense.category] || CategoryMappings['Other'];
                
                return (
                    <div key={expense.id} className="expense-item" style={{
                      display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 0.5rem',
                      borderBottom: '1px solid var(--bg-card2)'
                    }}>
                        <CategoryIcon category={expense.category} />
                        
                        <div className="expense-details" style={{ flex: 1 }}>
                            <div className="expense-desc" style={{ fontWeight: '600' }}>{expense.description}</div>
                            <div className="expense-date" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                                {new Date(expense.date).toLocaleDateString(undefined, {
                                    year: 'numeric', month: 'short', day: 'numeric',
                                    hour: '2-digit', minute: '2-digit'
                                })}
                            </div>
                            
                            <div className="expense-flags" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                {expense.is_recurring && <span className="pill pill-recurring"><RefreshCw size={12} /> Recurring</span>}
                                {expense.is_seasonal && <span className="pill pill-seasonal"><Sun size={12} /> Seasonal</span>}
                                {expense.is_inflation_sensitive && <span className="pill pill-inflation"><TrendingUp size={12} /> Inflation</span>}
                                {expense.currency_flagged && <span className="pill pill-currency"><DollarSign size={12} /> Currency</span>}
                            </div>
                        </div>
                        
                        <div className="expense-value" style={{ textAlign: 'right' }}>
                            <div className="expense-amount" style={{ fontWeight: '700', fontSize: '1.1rem' }}>
                                Rs. {parseFloat(expense.amount).toFixed(2)}
                            </div>
                            <div style={{ color: mapping.hex, fontSize: '0.85rem', fontWeight: '600' }}>
                                {expense.category || 'Other'}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
