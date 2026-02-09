// client/src/pages/Customers.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/customers');
            setCustomers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/customers/${editingId}`, formData);
            } else {
                await api.post('/customers', formData);
            }
            setShowModal(false);
            setFormData({ name: '', phone: '', email: '' });
            setEditingId(null);
            fetchCustomers();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || 'حدث خطأ أثناء حفظ العميل');
        }
    };

    const handleEdit = (customer) => {
        setFormData({ name: customer.name, phone: customer.phone, email: customer.email });
        setEditingId(customer.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذا العميل؟')) {
            try {
                await api.delete(`/customers/${id}`);
                fetchCustomers();
            } catch (err) {
                console.error(err);
                alert('حدث خطأ أثناء الحذف');
            }
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>إدارة العملاء</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => {
                    setFormData({ name: '', phone: '', email: '' });
                    setEditingId(null);
                    setShowModal(true);
                }}>+ إضافة عميل</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>الاسم</th>
                        <th>رقم الهاتف</th>
                        <th>البريد الإلكتروني</th>
                        <th>الرصيد</th>
                        <th>إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {customers.map(c => (
                        <tr key={c.id}>
                            <td>{c.name}</td>
                            <td>{c.phone}</td>
                            <td>{c.email}</td>
                            <td style={{ color: parseFloat(c.balance) < 0 ? 'var(--error)' : 'var(--accent)' }}>{c.balance}</td>
                            <td>
                                <button onClick={() => handleEdit(c)} style={{ marginRight: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>✏️</button>
                                <button onClick={() => handleDelete(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '500px' }}>
                        <h3>{editingId ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>اسم العميل</label>
                                <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>رقم الهاتف</label>
                                <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>البريد الإلكتروني</label>
                                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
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