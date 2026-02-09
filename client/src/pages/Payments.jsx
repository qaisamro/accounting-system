// client/src/pages/Payments.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [accounts, setAccounts] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [formData, setFormData] = useState({
        amount: 0,
        type: 'In',
        accountId: '',
        invoiceId: '',
        note: '',
        currency: 'ILS'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [payRes, accRes, invRes] = await Promise.all([
                api.get('/payments'),
                api.get('/accounts'),
                api.get('/invoices')
            ]);
            setPayments(payRes.data);
            setAccounts(accRes.data);
            // Only show unpaid or partial invoices for payments
            setInvoices(invRes.data.filter(i => i.status !== 'Paid'));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                invoiceId: formData.invoiceId === '' ? null : formData.invoiceId
            };
            await api.post('/payments', payload);
            setShowModal(false);
            fetchData();
        } catch (err) {
            console.error(err);
            alert('فشل حفظ الدفعة: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذه الدفعة؟ سيتم عكس التأثير المالي.')) {
            try {
                await api.delete(`/payments/${id}`);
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
                <h2>إدارة الدفعات</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => setShowModal(true)}>+ تسجيل دفعة</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>التاريخ</th>
                        <th>النوع</th>
                        <th>المبلغ</th>
                        <th>العملة</th>
                        <th>الحساب</th>
                        <th>رقم الفاتورة</th>
                        <th>ملاحظات</th>
                        <th>إجراءات</th>
                        <th>إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {payments.map(p => (
                        <tr key={p.id}>
                            <td>{new Date(p.createdAt).toLocaleDateString('ar-EG')}</td>
                            <td style={{ color: p.type === 'In' ? 'var(--accent)' : 'var(--error)' }}>
                                {p.type === 'In' ? 'وارد (قبض)' : 'صادر (صرف)'}
                            </td>
                            <td>{p.amount}</td>
                            <td>{p.currency === 'USD' ? '$' : '₪'}</td>
                            <td>{p.Account?.name}</td>
                            <td>{p.invoiceId ? `#${p.invoiceId}` : '---'}</td>
                            <td>{p.note}</td>
                            <td>
                                <button onClick={() => handleDelete(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '500px' }}>
                        <h3>تسجيل دفعة جديدة</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>نوع الدفعة</label>
                                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                        <option value="In">وارد - من عميل (In)</option>
                                        <option value="Out">صادر - إلى مورد (Out)</option>
                                    </select>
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
                                <label>ارتباط بفاتورة (اختياري)</label>
                                <select value={formData.invoiceId} onChange={e => setFormData({ ...formData, invoiceId: e.target.value })}>
                                    <option value="">لا يوجد ارتباط</option>
                                    {invoices.filter(i => (formData.type === 'In' ? i.type === 'Sale' : i.type === 'Purchase')).map(inv => (
                                        <option key={inv.id} value={inv.id}>فاتورة #{inv.id} - المتبقي: {inv.total - inv.paid}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>ملاحظات</label>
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
