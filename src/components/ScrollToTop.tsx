import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
    const { pathname } = useLocation();

    useEffect(() => {
        // Don't scroll anything - let each page component handle its own scrolling
        // This prevents the sidebar from being scrolled back to top
    }, [pathname]);

    return null;
}
