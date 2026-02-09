// client/src/pages/Invoices.jsx
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import html2pdf from 'html2pdf.js';

export default function Invoices() {
    const printRef = useRef();
    const [invoices, setInvoices] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null); // Track editing state
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [shopName, setShopName] = useState('');
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [formData, setFormData] = useState({
        type: 'Sale',
        customerId: '',
        supplierId: '',
        total: 0,
        tax: 0,
        currency: 'ILS',
        items: [{ name: '', qty: 1, price: 0 }]
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            console.log('Fetching Data...');

            // Suppliers
            try {
                const suppRes = await api.get('/suppliers');
                console.log('Suppliers:', suppRes.data);
                setSuppliers(suppRes.data);
            } catch (e) {
                console.error('Failed to fetch suppliers:', e);
                // alert('فشل جلب الموردين: ' + e.message);
            }

            // Customers
            try {
                const custRes = await api.get('/customers');
                console.log('Customers:', custRes.data);
                setCustomers(custRes.data);
            } catch (e) {
                console.error('Failed to fetch customers:', e);
                alert('فشل جلب العملاء: ' + (e.response?.data?.error || e.message));
            }

            // Invoices
            try {
                const invRes = await api.get('/invoices');
                console.log('Invoices:', invRes.data);
                setInvoices(invRes.data);
            } catch (e) {
                console.error('Failed to fetch invoices:', e);
                alert('فشل جلب الفواتير: ' + (e.response?.data?.error || e.message));
            }

        } catch (err) {
            console.error('General Fetch Error:', err);
        }
    };

    const handleAddItem = () => {
        setFormData({ ...formData, items: [...formData.items, { name: '', qty: 1, price: 0 }] });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        setFormData({ ...formData, items: newItems });

        // Calculate total
        const total = newItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
        setFormData(prev => ({ ...prev, items: newItems, total }));
    };

    const handlePrint = (invoice) => {
        setSelectedInvoice(invoice);
        setShowPrintModal(true);
    };

    const executePrint = () => {
        const element = printRef.current;
        const opt = {
            margin: 10,
            filename: `فاتورة_${selectedInvoice.id}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().from(element).set(opt).save();
        setShowPrintModal(false);
    };

    const handleEdit = (invoice) => {
        console.log('Editing invoice raw data:', invoice);
        try {
            const safeItems = Array.isArray(invoice.items)
                ? invoice.items.map(i => ({
                    name: i?.name || '',
                    qty: i?.qty || 1,
                    price: i?.price || 0
                }))
                : [];

            setFormData({
                type: invoice.type || 'Sale',
                customerId: invoice.customerId || '',
                supplierId: invoice.supplierId || '',
                total: invoice.total || 0,
                tax: invoice.tax || 0,
                currency: invoice.currency || 'ILS',
                items: safeItems.length ? safeItems : [{ name: '', qty: 1, price: 0 }],
                status: invoice.status || 'Unpaid'
            });
            setEditingId(invoice.id);
            setShowModal(true);
        } catch (e) {
            console.error('Error preparing edit form:', e);
            alert('حدث خطأ أثناء تحميل بيانات الفاتورة للتعديل');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Sanitize data: Convert empty strings to null for IDs
            const payload = {
                ...formData,
                customerId: formData.customerId === '' ? null : formData.customerId,
                supplierId: formData.supplierId === '' ? null : formData.supplierId
            };



            if (editingId) {
                await api.put(`/invoices/${editingId}`, payload);
            } else {
                await api.post('/invoices', payload);
            }

            setShowModal(false);
            setEditingId(null); // Reset editing state
            setFormData({
                type: 'Sale', customerId: '', supplierId: '', total: 0, tax: 0, currency: 'ILS',
                items: [{ name: '', qty: 1, price: 0 }]
            });
            fetchData();
        } catch (err) {
            console.error('Invoice Creation Error:', err);
            if (err.response) {
                console.error('Server Response:', err.response.data);
                alert(`فشل حفظ الفاتورة: ${err.response.data.error || 'خطأ غير معروف من الخادم'}`);
            } else {
                alert(`فشل الاتصال بالخادم: ${err.message}`);
            }
        }
    };



    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) {
            try {
                await api.delete(`/invoices/${id}`);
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
                <h2>إدارة الفواتير</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0 }} onClick={() => {
                    setEditingId(null);
                    setFormData({ type: 'Sale', customerId: '', supplierId: '', total: 0, tax: 0, currency: 'ILS', items: [{ name: '', qty: 1, price: 0 }] });
                    setShowModal(true);
                }}>+ إنشاء فاتورة</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>رقم الفاتورة</th>
                        <th>النوع</th>
                        <th>العميل/المورد</th>
                        <th>الإجمالي</th>
                        <th>العملة</th>
                        <th>المدفوع</th>
                        <th>الحالة</th>
                        <th>التاريخ</th>
                        <th>إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map(inv => (
                        <tr key={inv.id}>
                            <td>#{inv.id}</td>
                            <td>{inv.type === 'Sale' ? 'بيع' : 'شراء'}</td>
                            <td>{inv.Customer?.name || inv.Supplier?.name || '---'}</td>
                            <td>{inv.total}</td>
                            <td>{inv.currency === 'USD' ? '$' : '₪'}</td>
                            <td>{inv.paid}</td>
                            <td>
                                <span className={`status-badge ${inv.status.toLowerCase()}`}>
                                    {inv.status === 'Paid' ? 'مدفوعة' : inv.status === 'Partial' ? 'مدفوعة جزئياً' : 'غير مدفوعة'}
                                </span>
                            </td>
                            <td>{new Date(inv.createdAt).toLocaleDateString('ar-EG')}</td>
                            <td>
                                <button onClick={() => handlePrint(inv)} style={{ padding: '4px 8px', borderRadius: '4px', background: 'var(--primary)', color: 'white', border: 'none', cursor: 'pointer', marginRight: '0.5rem' }}>🖨️ طباعة</button>
                                <button onClick={() => handleEdit(inv)} style={{ padding: '4px 8px', borderRadius: '4px', background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer', marginRight: '0.5rem' }}>✏️ تعديل</button>
                                <button onClick={() => handleDelete(inv.id)} style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', border: '1px solid var(--error)', cursor: 'pointer' }}>حذف</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {showModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '800px', width: '90%' }}>
                        <h3>{editingId ? 'تعديل الفاتورة' : 'إنشاء فاتورة جديدة'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>نوع الفاتورة</label>
                                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                        <option value="Sale">فاتورة بيع (Sale)</option>
                                        <option value="Purchase">فاتورة شراء (Purchase)</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>العملة</label>
                                    <select value={formData.currency} onChange={e => setFormData({ ...formData, currency: e.target.value })}>
                                        <option value="ILS">شيكل (₪)</option>
                                        <option value="USD">دولار ($)</option>
                                    </select>
                                </div>
                                {editingId && (
                                    <div className="form-group">
                                        <label>الحالة</label>
                                        <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                            <option value="Unpaid">غير مدفوعة</option>
                                            <option value="Partial">مدفوعة جزئياً</option>
                                            <option value="Paid">مدفوعة</option>
                                        </select>
                                    </div>
                                )}
                                {formData.type === 'Sale' ? (
                                    <div className="form-group">
                                        <label>العميل</label>
                                        <select value={formData.customerId} onChange={e => setFormData({ ...formData, customerId: e.target.value })} required>
                                            <option value="">اختر عميل...</option>
                                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                ) : (
                                    <div className="form-group">
                                        <label>المورد</label>
                                        <select value={formData.supplierId} onChange={e => setFormData({ ...formData, supplierId: e.target.value })} required>
                                            <option value="">اختر مورد...</option>
                                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <h4>الأصناف</h4>
                            {formData.items.map((item, index) => (
                                <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem', marginBottom: '0.5rem' }}>
                                    <input placeholder="اسم الصنف" value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} required />
                                    <input type="number" placeholder="الكمية" value={item.qty} onChange={e => handleItemChange(index, 'qty', e.target.value)} required />
                                    <input type="number" placeholder="السعر" value={item.price} onChange={e => handleItemChange(index, 'price', e.target.value)} required />
                                    <div style={{ padding: '0.75rem', textAlign: 'center' }}>{(item.qty * item.price).toFixed(2)}</div>
                                </div>
                            ))}
                            <button type="button" className="auth-button" style={{ background: 'var(--bg-dark)', width: 'auto' }} onClick={handleAddItem}>+ إضافة صنف</button>

                            <div style={{ marginTop: '1rem', textAlign: 'left', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                الإجمالي: {formData.total.toFixed(2)} {formData.currency === 'USD' ? '$' : '₪'}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="submit" className="auth-button">حفظ الفاتورة</button>
                                <button type="button" className="auth-button" style={{ background: 'var(--bg-dark)' }} onClick={() => setShowModal(false)}>إلغاء</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Print Preview Modal */}
            {showPrintModal && selectedInvoice && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '800px', width: '90%' }}>
                        <h3>معاينة الفاتورة</h3>
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label>اسم المحل / الشركة (سيظهر في الفاتورة):</label>
                            <input value={shopName} onChange={e => setShopName(e.target.value)} placeholder="أدخل اسمك التجاري هنا" />
                        </div>

                        <div ref={printRef} style={{ padding: '40px', background: 'white', color: 'black', borderRadius: '8px', minHeight: '500px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #333', paddingBottom: '20px', marginBottom: '20px' }} dir="rtl">
                                <div>
                                    <h1 style={{ margin: 0, color: '#2c3e50' }}>{shopName || 'فاتورة ضريبية'}</h1>
                                    <p>التاريخ: {new Date(selectedInvoice.createdAt).toLocaleDateString('ar-EG')}</p>
                                </div>
                                <div style={{ textAlign: 'left' }}>
                                    <h2 style={{ margin: 0 }}>رقم الفاتورة: #{selectedInvoice.id}</h2>
                                    <p>النوع: {selectedInvoice.type === 'Sale' ? 'فاتورة مبيعات' : 'فاتورة مشتريات'}</p>
                                </div>
                            </div>

                            <div style={{ marginBottom: '30px' }} dir="rtl">
                                <h3>إلى: {selectedInvoice.Customer?.name || selectedInvoice.Supplier?.name || '---'}</h3>
                            </div>

                            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }} dir="rtl">
                                <thead>
                                    <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                        <th style={{ padding: '12px', textAlign: 'right' }}>الصنف</th>
                                        <th style={{ padding: '12px', textAlign: 'center' }}>الكمية</th>
                                        <th style={{ padding: '12px', textAlign: 'center' }}>السعر</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>الإجمالي</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedInvoice.items?.map((item, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>{item.name}</td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>{item.qty}</td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>{item.price}</td>
                                            <td style={{ padding: '12px', textAlign: 'left' }}>{(item.qty * item.price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div style={{ width: '250px', marginRight: 'auto', textAlign: 'left' }} dir="rtl">
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
                                    <span>الإجمالي الفرعي:</span>
                                    <span>{(selectedInvoice.total - selectedInvoice.tax).toFixed(2)} {selectedInvoice.currency}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
                                    <span>الضريبة:</span>
                                    <span>{selectedInvoice.tax} {selectedInvoice.currency}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '2px solid #333', fontWeight: 'bold', fontSize: '1.2rem' }}>
                                    <span>الإجمالي النهائي:</span>
                                    <span>{selectedInvoice.total} {selectedInvoice.currency}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: '50px', textAlign: 'center', fontSize: '0.9rem', borderTop: '1px dashed #ccc', paddingTop: '20px' }}>
                                شكراً لتعاملكم معنا!
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button className="auth-button" onClick={executePrint}>تحميل PDF</button>
                            <button className="auth-button" style={{ background: 'var(--bg-dark)' }} onClick={() => setShowPrintModal(false)}>إغلاق</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
