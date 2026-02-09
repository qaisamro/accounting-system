// client/src/components/Layout.jsx
import Sidebar from './Sidebar';
import Header from './Header';
import Chatbot from './Chatbot';

export default function Layout({ children }) {
    return (
        <div className="app-container" dir="rtl">
            <Sidebar />
            <div className="main-content">
                <Header />
                <main className="page-body">
                    {children}
                </main>
                <Chatbot />
            </div>
        </div>
    );
}
