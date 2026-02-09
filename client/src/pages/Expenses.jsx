// client/src/pages/Expenses.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [accounts, setAccounts] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        amount: 0,
        accountId: '',
        note: '',
        currency: 'ILS'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [expRes, accRes] = await Promise.all([
                api.get('/expenses'),
                api.get('/accounts')
            ]);
            setExpenses(expRes.data);
            setAccounts(accRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/expenses', formData);
            setShowModal(false);
            setFormData({ name: '', amount: 0, accountId: '', note: '' });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذا المصروف؟ سيتم إعادة المبلغ للحساب.')) {
            try {
                await api.delete(`/expenses/${id}`);
                fetchData();
            } catch (err) {
                console.error(err);
                alert('حدث خطأ أثناء الحذف');
            }
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>إدارة المصروفات</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => setShowModal(true)}>+ تسجيل مصروف</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>التاريخ</th>
                        <th>بيان المصروف</th>
                        <th>المبلغ</th>
                        <th>العملة</th>
                        <th>الحساب</th>
                        <th>الحساب</th>
                        <th>ملاحظات</th>
                        <th>إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {expenses.map(exp => (
                        <tr key={exp.id}>
                            <td>{new Date(exp.createdAt).toLocaleDateString('ar-EG')}</td>
                            <td>{exp.name}</td>
                            <td style={{ color: 'var(--error)' }}>{exp.amount}</td>
                            <td>{exp.currency === 'USD' ? '$' : '₪'}</td>
                            <td>{exp.Account?.name}</td>
                            <td>{exp.Account?.name}</td>
                            <td>{exp.note}</td>
                            <td>
                                <button onClick={() => handleDelete(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '500px' }}>
                        <h3>تسجيل مصروف جديد</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>بيان المصروف</label>
                                    <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required placeholder="مثلاً: فاتورة كهرباء، إيجار المكتب" />
                                </div>
                                <div className="form-group">
                                    <label>العملة</label>
                                    <select value={formData.currency} onChange={e => setFormData({ ...formData, currency: e.target.value })}>
                                        <option value="ILS">شيكل (₪)</option>
                                        <option value="USD">دولار ($)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>المبلغ</label>
                                <input type="number" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>الحساب المالي</label>
                                <select value={formData.accountId} onChange={e => setFormData({ ...formData, accountId: e.target.value })} required>
                                    <option value="">اختر حساب...</option>
                                    {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name} ({acc.balance})</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>ملاحظات إضافية</label>
                                <input value={formData.note} onChange={e => setFormData({ ...formData, note: e.target.value })} />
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
