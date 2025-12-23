
import React from 'react';
import { Page } from '../../types';
import { ICONS } from '../../constants';

interface BottomNavProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactElement;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center w-full transition-colors duration-300 ${
      isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]'
    }`}
  >
    {icon}
    <span className="text-xs mt-1 font-medium">{label}</span>
    {isActive && (
        <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-gradient-to-r from-green-400 to-purple-400"></span>
    )}
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ currentPage, setCurrentPage }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-20 bg-white/70 backdrop-blur-lg border-t border-[var(--color-border)] flex justify-around items-center pt-1 pb-4 shadow-top-lg z-50">
      <NavItem
        label="首页"
        icon={ICONS.Home}
        isActive={currentPage === Page.Home}
        onClick={() => setCurrentPage(Page.Home)}
      />
      <NavItem
        label="模版市场"
        icon={ICONS.Market}
        isActive={currentPage === Page.Market}
        onClick={() => setCurrentPage(Page.Market)}
      />
      <NavItem
        label="我的"
        icon={ICONS.Profile}
        isActive={currentPage === Page.Profile}
        onClick={() => setCurrentPage(Page.Profile)}
      />
    </div>
  );
};

export default BottomNav;
