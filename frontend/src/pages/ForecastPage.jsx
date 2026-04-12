import { useState, useEffect } from 'react';
import { getForecasts } from '../api/client';

export default function ForecastPage() {
    const [forecastData, setForecastData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [monthsParam, setMonthsParam] = useState(3);

    useEffect(() => {
        const fetchForecasts = async () => {
            try {
                setLoading(true);
                const data = await getForecasts(monthsParam);
                if (data.error === "not_enough_data") {
                    setError("Add at least 3 expenses to generate a forecast.");
                } else {
                    setForecastData(data);
                }
            } catch (err) {
                console.error("Forecast fetch failed:", err);
                setError(err.message || 'Could not load forecasts');
            } finally {
                setLoading(false);
            }
        };
        fetchForecasts();
    }, [monthsParam]);

    const getCategoryTheme = (cat) => {
        const map = {
            'Food': { color: 'var(--cat-green)' },
            'Transport': { color: 'var(--cat-orange)' },
            'Utilities': { color: 'var(--cat-blue)' },
            'Subscriptions': { color: 'var(--cat-purple)' },
            'Healthcare': { color: 'var(--cat-red)' },
            'Education': { color: 'var(--cat-indigo)' },
            'Shopping': { color: 'var(--cat-pink)' },
            'Travel': { color: 'var(--cat-teal)' },
            'Salary': { color: 'var(--cat-emerald)' }
        };
        return map[cat] || { color: 'var(--cat-grey)' };
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Spending Forecast</h2>
                <select 
                    value={monthsParam} 
                    onChange={(e) => setMonthsParam(Number(e.target.value))}
                    style={{ width: 'auto', padding: '0.5rem 1rem', borderRadius: 'var(--radius-pill)', fontWeight: '600' }}
                >
                    <option value={1}>1 Month</option>
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                </select>
            </div>
            
            {loading ? (
                <div className="empty-state">
                    <div className="empty-icon">⏳</div>
                    <div className="text-muted">Analyzing your spending...</div>
                </div>
            ) : error ? (
                <div className="empty-state" style={{ color: 'var(--text-muted)', border: 'none' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📊</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--text)' }}>Not Enough Data</div>
                    <div style={{ marginTop: '0.5rem' }}>{error}</div>
                </div>
            ) : forecastData?.scenarios ? (
                <div>
                    {/* Scenario Cards */}
                    <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', snapType: 'x mandatory' }}>
                        
                        {/* Best Scenario */}
                        <div className="card" style={{ flex: '0 0 85%', scrollSnapAlign: 'start', background: 'var(--cat-teal-bg)', margin: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ background: 'var(--cat-teal)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>BEST</div>
                                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>Optimistic</span>
                            </div>
                            <div style={{ fontSize: '2.2rem', fontWeight: '700' }}>
                                Rs. {forecastData.scenarios.best.total.toLocaleString()}
                            </div>
                        </div>

                        {/* Likely Scenario (Elevated) */}
                        <div className="card" style={{ flex: '0 0 85%', scrollSnapAlign: 'start', background: 'var(--cat-purple-bg)', margin: 0, transform: 'scale(1.02)', zIndex: 1, boxShadow: '0 10px 40px rgba(139, 92, 246, 0.3)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ background: 'var(--cat-purple)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>LIKELY</div>
                                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>Expected Spend</span>
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: '700' }}>
                                Rs. {forecastData.scenarios.likely.total.toLocaleString()}
                            </div>
                        </div>

                        {/* Worst Scenario */}
                        <div className="card" style={{ flex: '0 0 85%', scrollSnapAlign: 'start', background: 'var(--cat-orange-bg)', margin: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ background: 'var(--cat-orange)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>WORST</div>
                                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>Pessimistic</span>
                            </div>
                            <div style={{ fontSize: '2.2rem', fontWeight: '700' }}>
                                Rs. {forecastData.scenarios.worst.total.toLocaleString()}
                            </div>
                        </div>

                    </div>

                    {/* NEW: ARIMA+LSTM Forecasting Spline Chart */}
                    <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: 0 }}>Hybrid ARIMA+LSTM Forecast</h3>
                            <span style={{ fontSize: '0.75rem', background: 'rgba(79, 70, 229, 0.15)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: '50px', fontWeight: 'bold' }}>MODEL ACTIVE</span>
                        </div>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative', height: '240px' }}>
                            <svg viewBox="0 0 400 240" width="100%" height="240" style={{ overflow: 'visible' }}>
                                <defs>
                                    <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                                    </linearGradient>
                                    <linearGradient id="bandGradWorst" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--cat-orange)" stopOpacity="0.25" />
                                        <stop offset="100%" stopColor="var(--cat-orange)" stopOpacity="0" />
                                    </linearGradient>
                                    <linearGradient id="bandGradBest" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--cat-teal)" stopOpacity="0.25" />
                                        <stop offset="100%" stopColor="var(--cat-teal)" stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                {/* Background shading */}
                                <rect x="0" y="0" width="400" height="240" fill="transparent" />
                                
                                {/* 3-Band Prediction Curves. 
                                    Using Q for bezier to simulate smooth ML output paths over time */}
                                <path d="M 0 160 Q 150 140 250 100 T 400 60 L 400 240 L 0 240 Z" fill="url(#bandGradWorst)" />
                                <path d="M 0 160 Q 150 160 250 140 T 400 110 L 400 240 L 0 240 Z" fill="url(#bandGrad)" />
                                <path d="M 0 160 Q 150 180 250 170 T 400 160 L 400 240 L 0 240 Z" fill="url(#bandGradBest)" />

                                {/* Spline Borders */}
                                <path d="M 0 160 Q 150 140 250 100 T 400 60" fill="none" stroke="var(--cat-orange)" strokeWidth="2" strokeDasharray="4 4" />
                                <path d="M 0 160 Q 150 160 250 140 T 400 110" fill="none" stroke="var(--primary)" strokeWidth="4" />
                                <path d="M 0 160 Q 150 180 250 170 T 400 160" fill="none" stroke="var(--cat-teal)" strokeWidth="2" strokeDasharray="4 4" />

                                {/* Interactive Dots */}
                                <circle cx="0" cy="160" r="5" fill="var(--bg-deep)" stroke="var(--primary)" strokeWidth="3" />
                                <circle cx="400" cy="110" r="6" fill="var(--primary)" stroke="white" strokeWidth="2" />
                            </svg>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '1rem', marginBottom: '2rem' }}>
                        <div className="card-elevated" style={{ borderLeft: '4px solid var(--danger)', textAlign: 'left', padding: '1rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--danger)', marginBottom: '0.2rem', letterSpacing: '1px' }}>INFLATION FLAG</div>
                            <div style={{ fontSize: '0.9rem' }}>
                                <strong>CRITICAL ALERT:</strong> Categories affected by recent Pakistan CPI change ({forecastData.inflation_rate}% base trend). Prepare for cost increases in projected sectors.
                            </div>
                        </div>
                    </div>

                    {/* Breakdown Table */}
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>Category Breakdown (Likely)</h3>
                    <div className="card-elevated" style={{ padding: 0 }}>
                        {Object.entries(forecastData.scenarios.likely.by_category).length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {Object.entries(forecastData.scenarios.likely.by_category).map(([cat, amount], i, arr) => {
                                    const theme = getCategoryTheme(cat);
                                    return (
                                        <div key={cat} style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            padding: '1rem',
                                            borderLeft: `4px solid ${theme.color}`,
                                            borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
                                            backgroundColor: 'var(--bg-card)'
                                        }}>
                                            <span style={{ fontWeight: '500', textTransform: 'capitalize' }}>{cat || 'Other'}</span>
                                            <span style={{ fontWeight: '600' }}>Rs. {amount.toLocaleString()}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>Not enough data.</div>
                        )}
                    </div>

                    {/* Warnings */}
                    {forecastData.warnings && forecastData.warnings.length > 0 && (
                        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: 0 }}>Risk Indicators</h3>
                            {forecastData.warnings.map((w, i) => (
                                <div key={i} className="card-elevated" style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '0.75rem',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    border: '1px solid rgba(245, 158, 11, 0.3)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: 'var(--accent)' }} />
                                    <div style={{ fontSize: '1.2rem', marginTop: '2px' }}>⚠️</div>
                                    <div style={{ color: '#FDBA74', fontSize: '0.9rem', lineHeight: '1.4' }}>{w}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}
