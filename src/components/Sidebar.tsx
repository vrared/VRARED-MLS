import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { urlFor } from '../lib/sanity';
import { canListProperties, canCreateProjects } from '../types';
import type { MemberCategory } from '../types';
import {
    LayoutDashboard,
    Building2,
    PlusCircle,
    MessageSquare,
    Settings,
    LogOut,
    Home,
    ChevronLeft,
    Menu,
    Map,
    FolderKanban,
    FolderPlus,
    ClipboardList,
    CalendarDays,
    Mail,
    BarChart3,
    FileText,
    DollarSign,
    Shield,
    Code,
    Users,
    Calculator,
    Globe
} from 'lucide-react';
import { useState, useRef, useCallback, memo } from 'react';

const SIDEBAR_SCROLL_KEY = 'vrared-sidebar-scroll-position';

function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Use callback ref to track nav elements (there are 2: mobile + desktop)
    const navElements = useRef<Set<HTMLElement>>(new Set());
    const navRefCallback = useCallback((node: HTMLElement | null) => {
        if (node) {
            console.log('📌 Nav element added to tracking');
            navElements.current.add(node);

            // Restore scroll position
            const savedPosition = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
            if (savedPosition) {
                const position = parseInt(savedPosition, 10);
                node.scrollTop = position;
                console.log('✅ Restored scroll to:', position);
            }

            // Attach scroll listener
            const handleScroll = () => {
                const position = node.scrollTop;
                sessionStorage.setItem(SIDEBAR_SCROLL_KEY, position.toString());
                console.log('💾 Saved scroll position:', position);
            };

            node.addEventListener('scroll', handleScroll, { passive: true });
            console.log('🎧 Scroll listener attached');

            // Cleanup function stored on the element
            (node as any)._scrollCleanup = () => {
                node.removeEventListener('scroll', handleScroll);
                navElements.current.delete(node);
                console.log('🔴 Scroll listener removed');
            };
        }
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const category = user?.memberCategory as MemberCategory;

    // Build navigation items based on member category
    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', show: true },
        // Projects - only for Developers and Developer-Brokers
        { path: '/projects', icon: FolderKanban, label: 'My Projects', show: canCreateProjects(category) },
        { path: '/projects/new', icon: FolderPlus, label: 'Add Project', show: canCreateProjects(category) },
        // Available Projects - for Brokers and Agents to browse
        { path: '/available-projects', icon: FolderKanban, label: 'Available Projects', show: category === 'Broker' || category === 'Agent' },
        // MLS Search - Browse ALL listings from all members
        { path: '/mls-search', icon: Building2, label: 'MLS Search', show: true },
        // Listings - for Brokers, Agents, and Developer-Brokers
        { path: '/listings', icon: Building2, label: 'My Listings', show: canListProperties(category) },
        { path: '/listings/new', icon: PlusCircle, label: 'Add Listing', show: canListProperties(category) },
        // CMA Tool
        { path: '/cma', icon: FileText, label: 'CMA Tool', show: canListProperties(category) },
        // Calculators
        { path: '/calculators', icon: Calculator, label: 'Calculators', show: true },
        // Map View - for all
        { path: '/map', icon: Map, label: 'Map View', show: true },
        // Showings
        { path: '/showings', icon: CalendarDays, label: 'Showings', show: true },
        // Messages
        { path: '/messages', icon: Mail, label: 'Messages', show: true },
        // Inquiries - for all
        { path: '/inquiries', icon: MessageSquare, label: 'Inquiries', show: true },
        // Clients - Phase 8 (CRM)
        { path: '/clients', icon: Users, label: 'Clients (CRM)', show: true },
        // Analytics - Phase 9
        { path: '/analytics', icon: BarChart3, label: 'Analytics', show: true },
        // Transactions - Phase 5
        { path: '/transactions', icon: FileText, label: 'Transactions', show: true },
        { path: '/offers', icon: DollarSign, label: 'Offers', show: true },
        // Admin - Phase 6 (MLS Admin only)
        { path: '/admin', icon: Shield, label: 'Admin', show: category === 'MLS Admin' },
        // API Documentation - Phase 7
        { path: '/api-docs', icon: Code, label: 'API Docs', show: true },
        // Audit Logs - Phase 1 Feature
        { path: '/audit-logs', icon: ClipboardList, label: 'Audit Logs', show: true },
        // Syndication Management - Feature 7
        { path: '/syndication', icon: Globe, label: 'Syndication', show: canListProperties(category) },
        // Settings - for all
        { path: '/settings', icon: Settings, label: 'Settings', show: true },
    ].filter(item => item.show);

    // Helper function to check if a nav item is active
    const isNavItemActive = (itemPath: string) => {
        // Exact match
        if (location.pathname === itemPath) return true;

        // Don't highlight parent if we're on a "new" or "edit" route
        // This prevents both "My Listings" and "Add Listing" from being highlighted
        if (location.pathname.includes('/new') || location.pathname.includes('/edit')) {
            return false;
        }

        // For parent routes, check if current path starts with item path
        // This keeps parent highlighted when viewing detail pages (e.g., /listings/123)
        if (itemPath !== '/dashboard' && !itemPath.includes('/new')) {
            return location.pathname.startsWith(itemPath + '/');
        }

        return false;
    };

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
            <nav ref={navRefCallback} className="flex-1 p-3 custom-scrollbar overflow-y-auto">
                <ul className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = isNavItemActive(item.path);
                        return (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    onClick={() => {
                                        setIsMobileOpen(false);
                                    }}
                                    preventScrollReset={true}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                                    ${isActive
                                            ? 'bg-gold-500 text-navy-950 font-semibold shadow-lg shadow-gold-500/30'
                                            : 'text-gray-300 hover:bg-navy-700/50 hover:text-white'
                                        }
                                    ${isCollapsed ? 'justify-center' : ''}`}
                                >
                                    <item.icon className="w-5 h-5 shrink-0" />
                                    {!isCollapsed && (
                                        <span className="animate-fade-in">{item.label}</span>
                                    )}
                                </NavLink>
                            </li>
                        );
                    })}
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

// Wrap in memo to prevent re-renders when parent updates
export default memo(Sidebar);
