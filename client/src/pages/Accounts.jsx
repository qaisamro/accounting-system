// client/src/pages/Accounts.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', type: 'Cash', balance: 0, currency: 'ILS' });

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            const res = await api.get('/accounts');
            setAccounts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/accounts', formData);
            setShowModal(false);
            setFormData({ name: '', type: 'Cash', balance: 0, currency: 'ILS' });
            fetchAccounts();
        } catch (err) {
            console.error(err);
        }
    };

    const getCurrencySymbol = (cur) => cur === 'USD' ? '$' : '₪';

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>إدارة الحسابات المالية</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => setShowModal(true)}>+ إضافة حساب</button>
            </div>

            <div className="stats-grid">
                {accounts.map(acc => (
                    <div className="stat-card" key={acc.id}>
                        <div className="stat-label">{acc.name} ({acc.type === 'Cash' ? 'نقدي' : acc.type === 'Bank' ? 'بنكي' : 'رأس مال'})</div>
                        <div className="stat-value" style={{ color: parseFloat(acc.balance) < 0 ? 'var(--error)' : 'var(--accent)' }}>
                            {acc.balance} <span style={{ fontSize: '1rem', opacity: 0.7 }}>{getCurrencySymbol(acc.currency)}</span>
                        </div>
                    </div>
                ))}
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>اسم الحساب</th>
                        <th>النوع</th>
                        <th>العملة</th>
                        <th>الرصيد الحالي</th>
                    </tr>
                </thead>
                <tbody>
                    {accounts.map(acc => (
                        <tr key={acc.id}>
                            <td>{acc.name}</td>
                            <td>{acc.type === 'Cash' ? 'نقدي' : acc.type === 'Bank' ? 'بنكي' : 'رأس مال'}</td>
                            <td>{acc.currency === 'USD' ? 'دولار ($)' : 'شيكل (₪)'}</td>
                            <td>{acc.balance} {getCurrencySymbol(acc.currency)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '500px' }}>
                        <h3>إضافة حساب جديد</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>اسم الحساب</label>
                                <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required placeholder="مثلاً: صندوق الفرع الرئيسي" />
                            </div>
                            <div className="form-group">
                                <label>نوع الحساب</label>
                                <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                    <option value="Cash">نقدي (Cash)</option>
                                    <option value="Bank">بنكي (Bank)</option>
                                    <option value="Capital">رأس مال (Capital)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>العملة</label>
                                <select value={formData.currency} onChange={e => setFormData({ ...formData, currency: e.target.value })}>
                                    <option value="ILS">شيكل (₪)</option>
                                    <option value="USD">دولار ($)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>الرصيد الافتتاحي</label>
                                <input type="number" value={formData.balance} onChange={e => setFormData({ ...formData, balance: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="auth-button">حفظ</button>
                                <button type="button" className="auth-button" style={{ background: 'var(--bg-dark)' }} onClick={() => setShowModal(false)}>إلغاء</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
