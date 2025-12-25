import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

interface DashboardLayoutProps {
    children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const location = useLocation();

    // Don't show sidebar on login page
    if (location.pathname === '/login') {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Sidebar />
            <main className="flex-1 lg:ml-0 min-h-screen">
                {/* Top Padding for mobile menu */}
                <div className="lg:hidden h-16" />
                {children}
            </main>
        </div>
    );
}
