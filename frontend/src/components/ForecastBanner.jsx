import { useState, useEffect } from 'react';
import { getForecasts } from '../api/client';

export default function ForecastBanner() {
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
                    setError("Add at least 3 expenses to see your forecast 📊");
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

    return (
        <div className="card" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Spending Forecast</h2>
                <select 
                    value={monthsParam} 
                    onChange={(e) => setMonthsParam(Number(e.target.value))}
                    style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border)',
                        background: 'var(--card)',
                        color: 'var(--text)',
                        fontWeight: '500',
                        fontFamily: 'inherit'
                    }}
                >
                    <option value={1}>1 Month</option>
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                </select>
            </div>
            
            {loading ? (
                <div className="empty-state" style={{ padding: '1rem' }}>
                    <div className="empty-icon">⏳</div>
                    <div className="empty-text">Loading forecasts...</div>
                </div>
            ) : error ? (
                <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                    <div className="empty-text" style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--text)' }}>
                        {error}
                    </div>
                </div>
            ) : forecastData?.scenarios ? (
                <div className="forecast-results">
                    {/* Top Scenarios Row */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '1rem',
                        marginBottom: '2rem'
                    }}>
                        {/* Best Scenario */}
                        <div style={{
                            padding: '1.25rem',
                            borderRadius: '12px',
                            background: 'var(--cat-green-bg)',
                            border: '1px solid rgba(16, 185, 129, 0.2)'
                        }}>
                            <div style={{ color: 'var(--cat-green)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Best Scenario</div>
                            <div style={{ color: 'var(--text)', fontSize: '1.6rem', fontWeight: 700 }}>
                                Rs. {forecastData.scenarios.best.total.toLocaleString()}
                            </div>
                        </div>

                        {/* Likely Scenario */}
                        <div style={{
                            padding: '1.25rem',
                            borderRadius: '12px',
                            background: 'rgba(0, 200, 150, 0.1)',
                            border: '1px solid rgba(0, 200, 150, 0.3)'
                        }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Likely Scenario</div>
                            <div style={{ color: 'var(--text)', fontSize: '1.6rem', fontWeight: 700 }}>
                                Rs. {forecastData.scenarios.likely.total.toLocaleString()}
                            </div>
                        </div>

                        {/* Worst Scenario */}
                        <div style={{
                            padding: '1.25rem',
                            borderRadius: '12px',
                            background: 'var(--cat-pink-bg)',
                            border: '1px solid rgba(236, 72, 153, 0.2)'
                        }}>
                            <div style={{ color: 'var(--cat-pink)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Worst Scenario</div>
                            <div style={{ color: 'var(--text)', fontSize: '1.6rem', fontWeight: 700 }}>
                                Rs. {forecastData.scenarios.worst.total.toLocaleString()}
                            </div>
                        </div>
                    </div>

                    {/* Inflation & Table */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '1rem' }}>
                            Current Inflation Rate: <span style={{ color: 'var(--text)', fontWeight: 600 }}>{forecastData.inflation_rate}%</span>
                        </div>
                        
                        <div style={{
                            background: 'var(--bg)',
                            borderRadius: '8px',
                            padding: '1rem',
                            border: '1px solid var(--border)'
                        }}>
                            <div style={{ fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text)' }}>Likely Category Breakdown</div>
                            
                            {Object.entries(forecastData.scenarios.likely.by_category).length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {Object.entries(forecastData.scenarios.likely.by_category).map(([cat, amount]) => (
                                        <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                                            <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{cat || 'Other'}</span>
                                            <span style={{ fontWeight: 600 }}>Rs. {amount.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Not enough data to break down categories.</div>
                            )}
                        </div>
                    </div>

                    {/* Warnings */}
                    {forecastData.warnings && forecastData.warnings.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {forecastData.warnings.map((w, i) => (
                                <div key={i} style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem 1rem',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    color: '#d97706',
                                    borderRadius: '8px',
                                    fontSize: '0.85rem',
                                    fontWeight: 500
                                }}>
                                    <span>⚠️</span> {w}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}
