// client/src/components/Sidebar.jsx
import { Link, useLocation } from 'react-router-dom';

const menuItems = [
    { name: 'لوحة التحكم', path: '/dashboard', icon: '📊' },
    { name: 'العملاء', path: '/customers', icon: '👥' },
    { name: 'الموردين', path: '/suppliers', icon: '🚚' },
    { name: 'الفواتير', path: '/invoices', icon: '📄' },
    { name: 'الدفعات', path: '/payments', icon: '💰' },
    { name: 'المصروفات', path: '/expenses', icon: '💸' },
    { name: 'الحسابات المالية', path: '/accounts', icon: '🏦' },
    { name: 'التقارير', path: '/reports', icon: '📈' },
];

export default function Sidebar() {
    const location = useLocation();

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h2>نظام المحاسبة</h2>
            </div>
            <nav className="sidebar-nav">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-text">{item.name}</span>
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
