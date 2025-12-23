
import React from 'react';
import { LayoutDashboard, Users, FilePenLine, Receipt, MessageSquare, Settings as SettingsIcon, ArrowLeft } from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: any) => void;
  onExit: () => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactElement;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center p-3 text-base font-normal rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-green-700 text-white shadow-lg'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </a>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, onExit }) => {
  return (
    <aside className="w-64 bg-gray-800 text-white flex flex-col" aria-label="Sidebar">
      <div className="px-6 py-6 border-b border-gray-700 flex items-center gap-3">
        <img 
            src="https://i.imgur.com/8Q9Z5Yx.jpeg" 
            className="h-10 w-10 rounded-full object-cover border-2 border-gray-600 shadow-sm" 
            alt="声景系统 Logo" 
        />
        <span className="self-center text-lg font-bold whitespace-nowrap tracking-wide text-gray-100">声景管理后台</span>
      </div>
      <div className="flex-1 overflow-y-auto py-6 px-3">
        <ul className="space-y-2">
          <NavItem
            label="仪表盘"
            icon={<LayoutDashboard size={20} />}
            isActive={currentPage === 'dashboard'}
            onClick={() => setCurrentPage('dashboard')}
          />
          <NavItem
            label="用户管理"
            icon={<Users size={20} />}
            isActive={currentPage === 'users'}
            onClick={() => setCurrentPage('users')}
          />
          <NavItem
            label="订单管理"
            icon={<Receipt size={20} />}
            isActive={currentPage === 'orders'}
            onClick={() => setCurrentPage('orders')}
          />
           <NavItem
            label="内容管理"
            icon={<FilePenLine size={20} />}
            isActive={currentPage === 'content'}
            onClick={() => setCurrentPage('content')}
          />
           <NavItem
            label="建议反馈"
            icon={<MessageSquare size={20} />}
            isActive={currentPage === 'feedback'}
            onClick={() => setCurrentPage('feedback')}
          />
          <NavItem
            label="系统设置"
            icon={<SettingsIcon size={20} />}
            isActive={currentPage === 'settings'}
            onClick={() => setCurrentPage('settings')}
          />
        </ul>
      </div>
       <div className="p-4 border-t border-gray-700">
          <button
              onClick={onExit}
              className="w-full flex items-center justify-center p-3 text-base font-normal rounded-lg transition-all duration-200 text-gray-300 hover:bg-gray-700 hover:text-white group"
          >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="ml-3">返回 App</span>
          </button>
      </div>
    </aside>
  );
};

export default Sidebar;
