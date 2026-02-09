// client/src/pages/Suppliers.jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const res = await api.get('/suppliers');
            setSuppliers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/suppliers/${editingId}`, formData);
            } else {
                await api.post('/suppliers', formData);
            }
            setShowModal(false);
            setFormData({ name: '', phone: '', email: '' });
            setEditingId(null);
            fetchSuppliers();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || 'حدث خطأ أثناء حفظ المورد');
        }
    };

    const handleEdit = (supplier) => {
        setFormData({ name: supplier.name, phone: supplier.phone, email: supplier.email });
        setEditingId(supplier.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذا المورد؟')) {
            try {
                await api.delete(`/suppliers/${id}`);
                fetchSuppliers();
            } catch (err) {
                console.error(err);
                alert('حدث خطأ أثناء الحذف');
            }
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2>إدارة الموردين</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => {
                    setFormData({ name: '', phone: '', email: '' });
                    setEditingId(null);
                    setShowModal(true);
                }}>+ إضافة مورد</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>الاسم</th>
                        <th>رقم الهاتف</th>
                        <th>البريد الإلكتروني</th>
                        <th>الرصيد المستحق</th>
                        <th>إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {suppliers.map(s => (
                        <tr key={s.id}>
                            <td>{s.name}</td>
                            <td>{s.phone}</td>
                            <td>{s.email}</td>
                            <td style={{ color: 'var(--error)' }}>{s.balance}</td>
                            <td>
                                <button onClick={() => handleEdit(s)} style={{ marginRight: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>✏️</button>
                                <button onClick={() => handleDelete(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '500px' }}>
                        <h3>{editingId ? 'تعديل بيانات المورد' : 'إضافة مورد جديد'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>اسم المورد</label>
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
