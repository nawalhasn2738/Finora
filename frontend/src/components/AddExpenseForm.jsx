import { useState, useEffect } from 'react';
import { addExpense } from '../api/client';

export default function AddExpenseForm({ onExpenseAdded }) {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    // Auto-hide success state after 2 seconds
    useEffect(() => {
        let timer;
        if (success) {
            timer = setTimeout(() => {
                setSuccess(false);
            }, 2000);
        }
        return () => clearTimeout(timer);
    }, [success]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        setSuccess(false);

        try {
            await addExpense(parseFloat(amount), description);
            setAmount('');
            setDescription('');
            setSuccess(true);
            if (onExpenseAdded) onExpenseAdded();
        } catch (err) {
            if (err.message && (err.message.includes('timed out') || err.message.includes('Failed to fetch') || err.message.includes('NetworkError'))) {
                setError('Backend is not running. Start the server first.');
            } else {
                setError(err.message || 'Error adding expense');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-expense-form">
            {success ? (
                <div className="success-state flash-success" style={{
                    background: 'var(--bg-card)', 
                    padding: '2rem 1rem', 
                    borderRadius: '16px',
                    border: '1px solid rgba(124,58,237,0.3)'
                }}>
                    <div className="check-icon">✅</div>
                    <div style={{ fontWeight: 600, color: 'var(--success)', marginTop: '0.5rem' }}>Added Successfully</div>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="amount">Amount</label>
                        <div style={{ position: 'relative' }}>
                            <span style={{ 
                                position: 'absolute', 
                                left: '1rem', 
                                top: '50%', 
                                transform: 'translateY(-50%)',
                                color: 'var(--primary-lt)',
                                fontWeight: 'bold',
                                fontSize: '1.2rem'
                            }}>Rs.</span>
                            <input
                                type="number"
                                id="amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                style={{ 
                                    paddingLeft: '3rem',
                                    fontSize: '1.5rem',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                }}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">Description (AI will categorize)</label>
                        <input
                            type="text"
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            placeholder="e.g. monthly electricity bill"
                        />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1.5rem' }}>
                        {loading ? 'Adding...' : 'Add Expense →'}
                    </button>
                </form>
            )}
            
            {error && <div className="empty-state" style={{ marginTop: '1rem', padding: '1rem', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>{error}</div>}
        </div>
    );
}
