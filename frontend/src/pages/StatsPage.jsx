import { useState, useEffect } from 'react';
import { getExpenses } from '../api/client';
import { CategoryMappings, CategoryIcon } from '../components/ExpenseList';
import { RefreshCw, Sun, TrendingUp, DollarSign, Trophy } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function generateDonutSvg(categories, totalList) {
    if (totalList === 0) return null;
    let paths = [];
    let cumulativePercent = 0;
    
    categories.forEach(([cat, amount]) => {
        const percent = amount / totalList;
        const startAngle = cumulativePercent * 360;
        const endAngle = (cumulativePercent + percent) * 360;
        
        const startX = 100 + 70 * Math.sin(Math.PI * startAngle / 180);
        const startY = 100 - 70 * Math.cos(Math.PI * startAngle / 180);
        const endX = 100 + 70 * Math.sin(Math.PI * endAngle / 180);
        const endY = 100 - 70 * Math.cos(Math.PI * endAngle / 180);
        
        const largeArcFlag = percent > 0.5 ? 1 : 0;
        const mapping = CategoryMappings[cat] || CategoryMappings['Other'];
        
        // If it's a full circle (only 1 category)
        if (percent === 1) {
            paths.push(
                <circle key={cat} cx="100" cy="100" r="70" fill="none" stroke={mapping.hex} strokeWidth="25" />
            );
        } else {
            paths.push(
                <path
                    key={cat}
                    d={`M ${startX} ${startY} A 70 70 0 ${largeArcFlag} 1 ${endX} ${endY}`}
                    fill="none"
                    stroke={mapping.hex}
                    strokeWidth="25"
                />
            );
        }
        cumulativePercent += percent;
    });

    return (
        <svg viewBox="0 0 200 200" width="200" height="200" style={{ transform: 'rotate(-90deg)' }}>
            {paths}
            <text x="100" y="100" fill="white" fontSize="24" fontWeight="bold" textAnchor="middle" dominantBaseline="central" style={{ transform: 'rotate(90deg)', transformOrigin: '100px 100px' }}>
                Rs. {totalList >= 1000 ? (totalList/1000).toFixed(1) + 'k' : totalList}
            </text>
        </svg>
    );
}

function AnimatedBar({ percentage, color, cat, amount, iconElement }) {
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setWidth(percentage), 100);
        return () => clearTimeout(t);
    }, [percentage]);

    return (
        <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', alignItems: 'center' }}>
                <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {iconElement} {cat || 'Other'}
                </span>
                <span style={{ fontWeight: '600' }}>Rs. {amount.toLocaleString()} ({percentage.toFixed(1)}%)</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'var(--bg-card2)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ 
                    width: `${width}%`, 
                    height: '100%', 
                    background: color,
                    borderRadius: '4px',
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' 
                }} />
            </div>
        </div>
    );
}

export default function StatsPage() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Default to a month from the data, or current month
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(
        `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}` // YYYY-MM
    );
    
    useEffect(() => {
        const fetchExpenses = async () => {
            try {
                setLoading(true);
                const data = await getExpenses();
                if (data && data.length > 0) {
                    setExpenses(data);
                    
                    // Automatically select latest month available
                    const dates = data.map(e => new Date(e.date));
                    const maxDate = new Date(Math.max.apply(null, dates));
                    if (!isNaN(maxDate)) {
                        setSelectedMonth(`${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(2, '0')}`);
                    }
                }
            } catch (error) {
                console.error("Failed to load expenses for stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchExpenses();
    }, []);

    // Extract all unique 'YYYY-MM' from the last 6 months 
    const last6Months = [];
    for (let i = 0; i < 6; i++) {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        last6Months.push({
            label: MONTHS[d.getMonth()],
            value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        });
    }
    last6Months.reverse();

    // Filter by selected month & year
    const monthlyExpenses = expenses.filter(e => {
        return e.date && e.date.startsWith(selectedMonth);
    });

    const totalMonthlyAmount = monthlyExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    
    // Category Breakdown
    const catTotals = {};
    monthlyExpenses.forEach(e => {
        catTotals[e.category] = (catTotals[e.category] || 0) + parseFloat(e.amount);
    });
    const sortedCategories = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

    // Flags counts
    const flagCounts = {
        recurring: monthlyExpenses.filter(e => e.is_recurring).length,
        seasonal: monthlyExpenses.filter(e => e.is_seasonal).length,
        inflation: monthlyExpenses.filter(e => e.is_inflation_sensitive).length,
        currency: monthlyExpenses.filter(e => e.currency_flagged).length
    };

    // Top 3 expenses
    const topExpenses = [...monthlyExpenses].sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount)).slice(0, 3);
    const medalColors = ['#FBBF24', '#9CA3AF', '#B45309']; // Gold, Silver, Bronze

    // Generate Line Chart Data (Last 6 Months totals)
    const lineData = last6Months.map(m => {
        const mExpenses = expenses.filter(e => e.date && e.date.startsWith(m.value));
        const total = mExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
        return { label: m.label, total };
    });
    
    const maxLineVal = Math.max(...lineData.map(d => d.total), 1);
    
    return (
        <div>
            <h2 className="page-title">Statistics</h2>

            {/* Month Filter Pills */}
            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '1rem', scrollbarWidth: 'none' }}>
                {last6Months.map((m) => {
                    const isActive = selectedMonth === m.value;
                    return (
                        <div 
                            key={m.value}
                            onClick={() => setSelectedMonth(m.value)}
                            style={{
                                padding: '0.5rem 1.25rem',
                                borderRadius: 'var(--radius-pill)',
                                background: isActive ? 'var(--primary)' : 'var(--bg-card)',
                                color: isActive ? 'white' : 'var(--text-muted)',
                                fontWeight: isActive ? '600' : '500',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all 0.2s',
                                border: isActive ? 'none' : '1px solid var(--bg-card2)'
                            }}
                        >
                            {m.label}
                        </div>
                    );
                })}
            </div>

            <div className="stats-grid">
                {/* 1. Category Breakdown */}
                <div className="card">
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Category Breakdown</h3>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        {generateDonutSvg(sortedCategories, totalMonthlyAmount)}
                    </div>
                    <div>
                        {sortedCategories.map(([cat, amount]) => {
                            const mapping = CategoryMappings[cat] || CategoryMappings['Other'];
                            const percentage = totalMonthlyAmount ? ((amount / totalMonthlyAmount) * 100).toFixed(1) : 0;
                            return (
                                <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '8px', fontSize: '0.9rem' }}>
                                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: mapping.hex }} />
                                    <span style={{ flex: 1 }}>{cat}</span>
                                    <span style={{ fontWeight: '600' }}>{percentage}%</span>
                                </div>
                            );
                        })}
                        {sortedCategories.length === 0 && <div className="text-muted" style={{textAlign:'center'}}>No data for month</div>}
                    </div>
                </div>

                {/* 2. Monthly Trend Line Chart */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Spending Trend</h3>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative', height: '200px' }}>
                        <svg viewBox="0 0 400 200" width="100%" height="200" style={{ overflow: 'visible' }}>
                            <defs>
                                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            {/* Points extraction */}
                            {(() => {
                                const points = lineData.map((d, i) => {
                                    const x = (i / (lineData.length - 1)) * 400;
                                    const y = 180 - (d.total / maxLineVal) * 160;
                                    return {x, y, d};
                                });
                                
                                const pathD = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
                                const areaD = `${pathD} L 400 180 L 0 180 Z`;

                                return (
                                    <>
                                        <path d={areaD} fill="url(#lineGrad)" />
                                        <path d={pathD} fill="none" stroke="var(--primary)" strokeWidth="3" />
                                        {points.map((p, i) => (
                                            <g key={i}>
                                                <circle cx={p.x} cy={p.y} r="6" fill="var(--primary)" stroke="white" strokeWidth="2" />
                                                <text x={p.x} y="195" fill="var(--text-muted)" fontSize="12" textAnchor="middle">{p.d.label}</text>
                                            </g>
                                        ))}
                                    </>
                                );
                            })()}
                        </svg>
                    </div>
                </div>

                {/* 3. Animated Horizontal Bars */}
                <div className="card">
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Top Categories</h3>
                    {sortedCategories.slice(0, 5).map(([cat, amount]) => {
                        const percentage = totalMonthlyAmount ? (amount / totalMonthlyAmount) * 100 : 0;
                        const mapping = CategoryMappings[cat] || CategoryMappings['Other'];
                        const Icon = mapping.icon;
                        return (
                            <AnimatedBar 
                                key={cat} 
                                percentage={percentage} 
                                color={mapping.hex} 
                                cat={cat} 
                                amount={amount} 
                                iconElement={<Icon size={16} />} 
                            />
                        );
                    })}
                    {sortedCategories.length === 0 && <div className="text-muted" style={{textAlign:'center'}}>No categories to display</div>}
                </div>
            </div>

            <div className="scenario-cards" style={{ marginTop: '1rem' }}>
                <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>Insight Flags</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
                        <div className="card-elevated" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <RefreshCw size={20} color="#60a5fa" />
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Recurring</span>
                            </div>
                            <span className="card-value" style={{ color: '#60a5fa' }}>{flagCounts.recurring}</span>
                        </div>
                        <div className="card-elevated" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Sun size={20} color="#34d399" />
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Seasonal</span>
                            </div>
                            <span className="card-value" style={{ color: '#34d399' }}>{flagCounts.seasonal}</span>
                        </div>
                        <div className="card-elevated" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <TrendingUp size={20} color="#fb923c" />
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Inflation</span>
                            </div>
                            <span className="card-value" style={{ color: '#fb923c' }}>{flagCounts.inflation}</span>
                        </div>
                        <div className="card-elevated" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <DollarSign size={20} color="#a78bfa" />
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Currency</span>
                            </div>
                            <span className="card-value" style={{ color: '#a78bfa' }}>{flagCounts.currency}</span>
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>Top 3 Expenses</h3>
                    <div className="card" style={{ padding: '0 1.5rem', background: 'transparent', boxShadow: 'none' }}>
                        {topExpenses.length > 0 ? (
                            topExpenses.map((exp, i) => (
                                <div key={exp.id} className="card-elevated" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: '30px', textAlign: 'center', display: 'flex', justifyContent: 'center' }}>
                                        <Trophy color={medalColors[i]} size={24} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{exp.description}</div>
                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{exp.category || 'Other'}</div>
                                    </div>
                                    <div style={{ fontWeight: '700' }}>Rs. {exp.amount.toLocaleString()}</div>
                                </div>
                            ))
                        ) : (
                            <div className="text-muted" style={{ textAlign: 'center' }}>No expenses to rank.</div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}
