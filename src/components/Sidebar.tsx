import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { urlFor } from '../lib/sanity';
import {
    LayoutDashboard,
    Building2,
    PlusCircle,
    MessageSquare,
    Settings,
    LogOut,
    Home,
    ChevronLeft,
    Menu
} from 'lucide-react';
import { useState } from 'react';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/listings', icon: Building2, label: 'My Listings' },
        { path: '/listings/new', icon: PlusCircle, label: 'Add Listing' },
        { path: '/inquiries', icon: MessageSquare, label: 'Inquiries' },
        { path: '/settings', icon: Settings, label: 'Settings' },
    ];

    const SidebarContent = () => (
        <>
            {/* Logo/Brand */}
            <div className="p-4 border-b border-navy-700/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center">
                        <span className="text-navy-950 font-bold text-lg">V</span>
                    </div>
                    {!isCollapsed && (
                        <div className="animate-fade-in">
                            <h1 className="font-serif text-lg font-bold text-white">VRARED</h1>
                            <p className="text-xs text-gold-400 font-medium">MLS Portal</p>
                        </div>
                    )}
                </div>
            </div>

            {/* User Info */}
            {user && (
                <div className={`p-4 border-b border-navy-700/50 ${isCollapsed ? 'text-center' : ''}`}>
                    <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                        {user.memberLogo ? (
                            <img
                                src={urlFor(user.memberLogo)}
                                alt={user.memberName}
                                className="w-10 h-10 rounded-full object-cover border-2 border-gold-500"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-navy-600 flex items-center justify-center">
                                <span className="text-white font-bold">{user.memberName.charAt(0)}</span>
                            </div>
                        )}
                        {!isCollapsed && (
                            <div className="animate-fade-in overflow-hidden">
                                <p className="text-white font-medium text-sm truncate max-w-[140px]">
                                    {user.memberName}
                                </p>
                                <p className="text-gold-400 text-xs">{user.memberCategory}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 p-3 custom-scrollbar overflow-y-auto">
                <ul className="space-y-1">
                    {navItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                onClick={() => setIsMobileOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                                    ${isActive
                                        ? 'bg-gold-500 text-navy-950 font-semibold shadow-lg shadow-gold-500/30'
                                        : 'text-gray-300 hover:bg-navy-700/50 hover:text-white'
                                    }
                                    ${isCollapsed ? 'justify-center' : ''}`
                                }
                            >
                                <item.icon className="w-5 h-5 shrink-0" />
                                {!isCollapsed && (
                                    <span className="animate-fade-in">{item.label}</span>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Bottom Actions */}
            <div className="p-3 border-t border-navy-700/50 space-y-1">
                <a
                    href="https://vrared.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-navy-700/50 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                >
                    <Home className="w-5 h-5 shrink-0" />
                    {!isCollapsed && <span>Back to Website</span>}
                </a>
                <button
                    onClick={handleLogout}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                >
                    <LogOut className="w-5 h-5 shrink-0" />
                    {!isCollapsed && <span>Logout</span>}
                </button>
            </div>

            {/* Collapse Toggle (Desktop) */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-navy-700 border border-navy-600 rounded-full items-center justify-center text-gray-400 hover:text-white hover:bg-navy-600 transition-colors"
            >
                <ChevronLeft className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} />
            </button>
        </>
    );

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-navy-900 text-white rounded-lg shadow-lg"
            >
                <Menu className="w-6 h-6" />
            </button>

            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/60 z-40"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar - Mobile */}
            <aside
                className={`lg:hidden fixed left-0 top-0 h-full w-64 bg-navy-900 z-50 transform transition-transform duration-300 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full relative">
                    <button
                        onClick={() => setIsMobileOpen(false)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-white"
                    >
                        ×
                    </button>
                    <SidebarContent />
                </div>
            </aside>

            {/* Sidebar - Desktop */}
            <aside
                className={`hidden lg:flex flex-col fixed left-0 top-0 h-full bg-navy-900 transition-all duration-300 z-40 ${isCollapsed ? 'w-20' : 'w-64'
                    }`}
            >
                <SidebarContent />
            </aside>

            {/* Spacer for main content */}
            <div className={`hidden lg:block shrink-0 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`} />
        </>
    );
}
