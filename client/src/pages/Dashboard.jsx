// client/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Dashboard() {
    const [stats, setStats] = useState({
        customers: 0,
        invoices: 0,
        balanceILS: 0,
        balanceUSD: 0,
        unpaidInvoices: 0,
        recentActivity: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [custRes, invRes, accRes] = await Promise.all([
                    api.get('/customers'),
                    api.get('/invoices'),
                    api.get('/accounts')
                ]);

                const unpaid = invRes.data.filter(inv => inv.status !== 'Paid').length;

                let ils = 0, usd = 0;
                accRes.data.forEach(acc => {
                    if (acc.currency === 'USD') usd += parseFloat(acc.balance);
                    else ils += parseFloat(acc.balance);
                });

                setStats({
                    customers: custRes.data.length,
                    invoices: invRes.data.length,
                    balanceILS: ils,
                    balanceUSD: usd,
                    unpaidInvoices: unpaid,
                    recentActivity: invRes.data.slice(-5).reverse() // Get last 5 invoices
                });
            } catch (err) {
                console.error('Error fetching dashboard stats', err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="dashboard-page">
            <h1 className="page-title">لوحة التحكم</h1>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">إجمالي العملاء</div>
                    <div className="stat-value">{stats.customers}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">إجمالي الفواتير</div>
                    <div className="stat-value">{stats.invoices}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">رصيد الشيكل (₪)</div>
                    <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.balanceILS.toLocaleString()}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">رصيد الدولار ($)</div>
                    <div className="stat-value" style={{ color: '#ffcc00' }}>{stats.balanceUSD.toLocaleString()}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">فواتير غير مدفوعة</div>
                    <div className="stat-value" style={{ color: 'var(--error)' }}>{stats.unpaidInvoices}</div>
                </div>
            </div>

            <div className="dashboard-sections">
                <div className="section-card">

                    <h3>أحدث العمليات (الفواتير)</h3>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>رقم الفاتورة</th>
                                <th>العميل</th>
                                <th>المبلغ</th>
                                <th>التاريخ</th>
                                <th>الحالة</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recentActivity.length === 0 ? (
                                <tr>
                                    <td colspan="5" style={{ textAlign: 'center' }}>لا توجد عمليات حديثة</td>
                                </tr>
                            ) : (
                                stats.recentActivity.map(item => (
                                    <tr key={item.id}>
                                        <td>#{item.id}</td>
                                        <td>{item.Customer ? item.Customer.name : '-'}</td>
                                        <td>{item.total}</td>
                                        <td>{new Date(item.date).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`status-badge ${item.status === 'Paid' ? 'paid' : item.status === 'Unpaid' ? 'unpaid' : 'partial'}`}>
                                                {item.status === 'Paid' ? 'مدفوع' : item.status === 'Unpaid' ? 'غير مدفوع' : 'جزئي'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
