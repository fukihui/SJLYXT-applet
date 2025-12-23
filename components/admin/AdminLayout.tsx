
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import ContentManagementPage from './pages/ContentManagementPage';
import OrderManagementPage from './pages/OrderManagementPage';
import SystemSettingsPage from './pages/SystemSettingsPage';
import FeedbackManagementPage from './pages/FeedbackManagementPage';

type AdminPage = 'dashboard' | 'users' | 'content' | 'orders' | 'settings' | 'feedback';

const AdminLayout: React.FC<{ onExit: () => void }> = ({ onExit }) => {
    const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage />;
            case 'users':
                return <UserManagementPage />;
            case 'content':
                return <ContentManagementPage />;
            case 'orders':
                return <OrderManagementPage />;
            case 'feedback':
                return <FeedbackManagementPage />;
            case 'settings':
                return <SystemSettingsPage />;
            default:
                return <DashboardPage />;
        }
    };
    
    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} onExit={onExit} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
