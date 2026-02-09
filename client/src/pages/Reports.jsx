// client/src/pages/Reports.jsx
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import html2pdf from 'html2pdf.js';

export default function Reports() {
    const reportRef = useRef();
    const [report, setReport] = useState({
        salesILS: 0, salesUSD: 0,
        purchasesILS: 0, purchasesUSD: 0,
        expensesILS: 0, expensesUSD: 0,
        profitILS: 0, profitUSD: 0
    });
    const [showExportModal, setShowExportModal] = useState(false);
    const [shopName, setShopName] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [invRes, expRes] = await Promise.all([
                api.get('/invoices'),
                api.get('/expenses')
            ]);

            const invoices = invRes.data;
            const expenses = expRes.data;

            const calc = (arr, type, cur) => arr.filter(i => i.type === type && i.currency === cur).reduce((sum, i) => sum + parseFloat(i.total || i.amount), 0);
            const calcExp = (arr, cur) => arr.filter(i => i.currency === cur).reduce((sum, i) => sum + parseFloat(i.amount), 0);

            const sILS = calc(invoices, 'Sale', 'ILS');
            const sUSD = calc(invoices, 'Sale', 'USD');
            const pILS = calc(invoices, 'Purchase', 'ILS');
            const pUSD = calc(invoices, 'Purchase', 'USD');
            const eILS = calcExp(expenses, 'ILS');
            const eUSD = calcExp(expenses, 'USD');

            setReport({
                salesILS: sILS, salesUSD: sUSD,
                purchasesILS: pILS, purchasesUSD: pUSD,
                expensesILS: eILS, expensesUSD: eUSD,
                profitILS: sILS - pILS - eILS,
                profitUSD: sUSD - pUSD - eUSD
            });
        } catch (err) {
            console.error(err);
        }
    };

    const handleExportPDF = () => {
        const element = reportRef.current;
        const opt = {
            margin: 10,
            filename: `تقرير_الارباح_والخسائر_${new Date().toLocaleDateString('ar-EG')}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Add shop name header temporarily if needed or just rely on the UI displaying it
        html2pdf().from(element).set(opt).save();
        setShowExportModal(false);
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h2 className="page-title">التقارير المالية</h2>
                <button className="auth-button" style={{ width: 'auto', marginTop: 0, background: 'var(--primary)' }} onClick={() => setShowExportModal(true)}>
                    🖨️ تصدير PDF
                </button>
            </div>

            <div ref={reportRef} style={{ padding: '20px', background: 'var(--bg-dark)', borderRadius: '1rem' }}>
                {shopName && <h1 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--accent)' }}>{shopName}</h1>}
                <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>تقرير الأرباح والخسائر</h2>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-label">المبيعات (₪)</div>
                        <div className="stat-value" style={{ color: 'var(--accent)' }}>{report.salesILS.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">المبيعات ($)</div>
                        <div className="stat-value" style={{ color: 'var(--accent)' }}>{report.salesUSD.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">المشتريات (₪)</div>
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{report.purchasesILS.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">المشتريات ($)</div>
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{report.purchasesUSD.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">المصروفات (₪)</div>
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{report.expensesILS.toLocaleString()}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">المصروفات ($)</div>
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{report.expensesUSD.toLocaleString()}</div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                    <div className="stat-card" style={{ border: '2px solid var(--primary)' }}>
                        <div className="stat-label">صافي الربح (الشيكل)</div>
                        <div className="stat-value" style={{ color: report.profitILS >= 0 ? 'var(--accent)' : 'var(--error)' }}>
                            {report.profitILS.toLocaleString()} ₪
                        </div>
                    </div>
                    <div className="stat-card" style={{ border: '2px solid var(--primary)' }}>
                        <div className="stat-label">صافي الربح (الدولار)</div>
                        <div className="stat-value" style={{ color: report.profitUSD >= 0 ? 'var(--accent)' : 'var(--error)' }}>
                            {report.profitUSD.toLocaleString()} $
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '3rem', fontSize: '0.8rem', opacity: 0.5, textAlign: 'center' }}>
                    تم استخراج هذا التقرير بتاريخ: {new Date().toLocaleString('ar-EG')}
                </div>
            </div>

            {showExportModal && (
                <div className="modal-overlay">
                    <div className="auth-card" style={{ maxWidth: '400px' }}>
                        <h3>تصدير التقرير</h3>
                        <p>يرجى إدخال اسم الشركة أو المحل ليظهر في التقرير:</p>
                        <div className="form-group" style={{ marginTop: '1rem' }}>
                            <input
                                placeholder="اسم المحل / الشركة"
                                value={shopName}
                                onChange={(e) => setShopName(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button className="auth-button" onClick={handleExportPDF}>تحميل التقرير</button>
                            <button className="auth-button" style={{ background: 'var(--bg-dark)' }} onClick={() => setShowExportModal(false)}>إلغاء</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="section-card" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '1rem', marginTop: '2rem' }}>
                <h3>ملخص الأداء</h3>
                <p>هذا التقرير يعطيك نظرة سريعة على أداء عملك المالي بناءً على الفواتير والمصروفات المسجلة.</p>
            </div>
        </div>
    );
}
