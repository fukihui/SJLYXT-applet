
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AdminLayout from './components/admin/AdminLayout';
import { DataService } from './services/dataService';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Ensure DataService is initialized before anything else
DataService.init();

const root = ReactDOM.createRoot(rootElement);

const Root = () => {
    // Initialize state based on URL, but allow internal switching
    const [view, setView] = useState<'app' | 'admin'>(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('view') === 'admin' ? 'admin' : 'app';
    });

    // Sync state changes to URL without reloading
    const handleEnterAdmin = () => {
        setView('admin');
        const url = new URL(window.location.href);
        url.searchParams.set('view', 'admin');
        window.history.pushState({}, '', url.toString());
    };

    const handleExitAdmin = () => {
        setView('app');
        const url = new URL(window.location.href);
        url.searchParams.delete('view');
        window.history.pushState({}, '', url.toString());
    };
    
    // Handle browser back/forward buttons
    useEffect(() => {
        const handlePopState = () => {
            const params = new URLSearchParams(window.location.search);
            setView(params.get('view') === 'admin' ? 'admin' : 'app');
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    return (
        <React.StrictMode>
            {view === 'admin' ? (
                <AdminLayout onExit={handleExitAdmin} />
            ) : (
                <App onEnterAdmin={handleEnterAdmin} />
            )}
        </React.StrictMode>
    );
};

root.render(<Root />);