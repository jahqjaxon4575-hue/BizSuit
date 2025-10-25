import React from 'react';
import type { Page } from '../types';
import { HomeIcon, DashboardIcon, SalesIcon, StockIcon, ReportsIcon, UsersIcon } from './Icons';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
}

const NavItem: React.FC<{
  page: Page;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  icon: React.ReactNode;
  label: string;
}> = ({ page, currentPage, setCurrentPage, icon, label }) => {
  const isActive = currentPage === page;
  return (
    <li>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          setCurrentPage(page);
        }}
        className={`flex items-center p-2 text-base font-normal rounded-lg transition-all duration-200 ${
          isActive
            ? 'bg-blue-600 text-white shadow-lg'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }`}
      >
        {icon}
        <span className="ml-3 flex-1 whitespace-nowrap">{label}</span>
      </a>
    </li>
  );
};


const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isSidebarOpen, setSidebarOpen }) => {
    const navItems = [
        { page: 'Home', icon: <HomeIcon className="w-6 h-6" />, label: 'Home' },
        { page: 'Dashboard', icon: <DashboardIcon className="w-6 h-6" />, label: 'Dashboard' },
        { page: 'Sales', icon: <SalesIcon className="w-6 h-6" />, label: 'Sales Tracking' },
        { page: 'Stock', icon: <StockIcon className="w-6 h-6" />, label: 'Stock Management' },
        { page: 'Reports', icon: <ReportsIcon className="w-6 h-6" />, label: 'Reports' },
        { page: 'Users', icon: <UsersIcon className="w-6 h-6" />, label: 'User Management' },
    ];

    return (
        <>
            <aside
                className={`fixed top-0 left-0 z-40 w-64 h-screen transition-transform ${
                isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700`}
                aria-label="Sidebar"
            >
                <div className="h-full px-3 py-4 overflow-y-auto">
                    <div className="flex items-center justify-between mb-10">
                        <a 
                            href="#" 
                            onClick={(e) => { e.preventDefault(); setCurrentPage('Home'); }}
                            className="flex items-center pl-2.5">
                            <svg className="w-8 h-8 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM5 10a5 5 0 1110 0 5 5 0 01-10 0z"></path></svg>
                            <span className="self-center text-xl font-semibold whitespace-nowrap dark:text-white">BizSuite</span>
                        </a>
                    </div>
                    <ul className="space-y-2">
                        {navItems.map((item) => (
                        <NavItem
                            key={item.page}
                            page={item.page}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            icon={item.icon}
                            label={item.label}
                        />
                        ))}
                    </ul>
                </div>
            </aside>
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black opacity-50 z-30 sm:hidden"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}
        </>
    );
};

export default Sidebar;