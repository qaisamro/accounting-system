// client/src/components/Header.jsx
export default function Header() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <header className="main-header">
            <div className="header-search">
                <input type="text" placeholder="بحث..." />
            </div>
            <div className="header-profile">
                <div className="user-info">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role">{user.role === 'Admin' ? 'مدير' : 'محاسب'}</span>
                </div>
                <button onClick={handleLogout} className="logout-btn">تسجيل خروج</button>
            </div>
        </header>
    );
}
