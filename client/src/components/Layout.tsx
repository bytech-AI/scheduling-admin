import { NavLink, Outlet, useNavigate } from 'react-router-dom';

const navItems = [
    { path: '/', label: 'ダッシュボード', icon: '📊' },
    { path: '/staffs', label: '担当者管理', icon: '👥' },
    { path: '/bookings', label: '予約ログ', icon: '📅' },
    { path: '/settings', label: 'システム設定', icon: '⚙️' },
];

export default function Layout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-surface-900/80 backdrop-blur-xl border-r border-surface-700/50 flex flex-col flex-shrink-0">
                {/* Logo */}
                <div className="p-6 border-b border-surface-700/50">
                    <h1 className="text-lg font-bold bg-gradient-to-r from-primary-400 to-primary-300 bg-clip-text text-transparent">
                        予約振り分け管理
                    </h1>
                    <p className="text-xs text-surface-500 mt-1">Bytech Scheduling System</p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <span className="text-lg">{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-surface-700/50">
                    <button
                        onClick={handleLogout}
                        className="sidebar-link w-full justify-center text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                        <span>🚪</span>
                        <span>ログアウト</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                <div className="p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
