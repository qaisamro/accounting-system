import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { type: 'bot', text: 'مرحباً بك! أنا مساعدك الذكي. يمكنك سؤالي عن المبيعات، العملاء، أو طلب الانتقال لصفحة معينة.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { type: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const responseText = await processQuery(input);
            setMessages(prev => [...prev, { type: 'bot', text: responseText }]);
        } catch (error) {
            setMessages(prev => [...prev, { type: 'bot', text: 'عذراً، حدث خطأ أثناء معالجة طلبك.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const processQuery = async (query) => {
        const q = query.toLowerCase();

        // --- Navigation Logic ---
        const routes = {
            'dashboard': ['رئيسية', 'داشبورد', 'ملخص', 'لوحة'],
            'customers': ['عملاء', 'زبائن', 'مشترين'],
            'suppliers': ['موردين', 'تجار', 'داعمين'],
            'invoices': ['فواتير', 'مبيعات', 'مشتريات'],
            'payments': ['دفعات', 'سندات', 'قبض', 'صرف'],
            'expenses': ['مصاريف', 'نفقات', 'تكاليف']
        };

        for (const [route, keywords] of Object.entries(routes)) {
            if (keywords.some(k => q.includes(k)) && (q.includes('اذهب') || q.includes('انقلني') || q.includes('افتح') || q.includes('اريد') || q.includes('عرض'))) {
                navigate(`/${route === 'dashboard' ? '' : route}`);
                return `حسناً، جاري الانتقال إلى صفحة ${keywords[0]}... 🚀`;
            }
        }

        // Specific Action: Create Invoice
        if ((q.includes('فاتورة') || q.includes('بيع')) && (q.includes('جديد') || q.includes('انشاء') || q.includes('إضافة'))) {
            navigate('/invoices');
            return 'سأخذك لصفحة الفواتير للبدء بإنشاء فاتورة جديدة. 📝';
        }

        // --- Data Logic (Real Stats) ---

        // 1. Customers & Suppliers
        if (q.includes('كم') || q.includes('عدد')) {
            if (q.includes('عميل') || q.includes('عملاء')) {
                try {
                    const res = await api.get('/customers');
                    return `لدينا حالياً ${res.data.length} عميل في قاعدة البيانات. 👥`;
                } catch { return 'حدث خطأ في جلب بيانات العملاء.'; }
            }
            if (q.includes('مورد')) {
                try {
                    const res = await api.get('/suppliers');
                    return `لدينا ${res.data.length} مورد مسجل. 🏭`;
                } catch { return 'حدث خطأ في جلب بيانات الموردين.'; }
            }
            if (q.includes('فاتورة') || q.includes('فواتير')) {
                try {
                    const res = await api.get('/invoices');
                    return `إجمالي عدد الفواتير المسجلة هو ${res.data.length} فاتورة. 📄`;
                } catch { return 'حدث خطأ في جلب بيانات الفواتير.'; }
            }
        }

        // 2. Financial Stats
        if (q.includes('مجموع') || q.includes('إجمالي') || q.includes('اجمالي')) {
            if (q.includes('مبيعات') || q.includes('دخل')) {
                try {
                    const res = await api.get('/invoices');
                    const sales = res.data.filter(i => i.type === 'Sale');
                    const total = sales.reduce((sum, i) => sum + parseFloat(i.total), 0);
                    return `إجمالي المبيعات هو ${total.toLocaleString()} (${sales.length} فاتورة). 💰`;
                } catch { return 'خطأ في حساب المبيعات.'; }
            }
            if (q.includes('مشتريات')) {
                try {
                    const res = await api.get('/invoices');
                    const purchases = res.data.filter(i => i.type === 'Purchase');
                    const total = purchases.reduce((sum, i) => sum + parseFloat(i.total), 0);
                    return `إجمالي المشتريات هو ${total.toLocaleString()} (${purchases.length} فاتورة). 📉`;
                } catch { return 'خطأ في حساب المشتريات.'; }
            }
        }

        // 3. Debts (Unpaid)
        if (q.includes('ديون') || q.includes('غير مدفوع') || q.includes('متبقي')) {
            try {
                const res = await api.get('/invoices');
                const unpaid = res.data.filter(i => i.status !== 'Paid');
                const totalUnpaid = unpaid.reduce((sum, inv) => sum + (parseFloat(inv.total) - parseFloat(inv.paid)), 0);
                return `يوجد ${unpaid.length} فاتورة غير مدفوعة بالكامل. إجمالي الديون المستحقة لنا هو ${totalUnpaid.toLocaleString()}. ⏳`;
            } catch { return 'خطأ في حساب الديون.'; }
        }

        // Greetings
        if (q.includes('مرحبا') || q.includes('هلا') || q.includes('سلام')) {
            return 'أهلاً بك! أنا مساعدك المحاسبي الذكي. 🤖\nيمكنك سؤالي عن:\n- إجمالي المبيعات/المشتريات\n- عدد العملاء/الموردين\n- الديون والمدفوعات\n- أو اطلب مني فتح أي صفحة!';
        }

        if (q.includes('شكرا')) {
            return 'على الرحب والسعة! في خدمتك دائماً. ✨';
        }

        return 'عذراً، لم أفهم تماماً. جرب أن تسألني "كم مجموع المبيعات؟" أو "افتح صفحة المصاريف".';
    };

    return (
        <div className="chatbot-container">
            {/* Chat Window */}
            <div className={`chatbot-window ${isOpen ? 'open' : ''}`}>
                <div className="chatbot-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.5rem' }}>🤖</span>
                        <div>
                            <h4 style={{ margin: 0 }}>المساعد الذكي</h4>
                            <small style={{ color: '#aaa' }}>متصل الآن</small>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
                </div>

                <div className="chatbot-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`message ${msg.type}`}>
                            {msg.text}
                        </div>
                    ))}
                    {isLoading && <div className="message bot">جاري الكتابة...</div>}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSend} className="chatbot-input">
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="اكتب رسالتك هنا..."
                    />
                    <button type="submit">إرسال</button>
                </form>
            </div>

            {/* Floating Button */}
            <button className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? '✕' : '💬'}
            </button>
        </div>
    );
}
