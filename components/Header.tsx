import React from 'react';
import type { Page } from '../types';
import { MenuIcon } from './Icons';

interface HeaderProps {
  currentPage: Page;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, toggleSidebar }) => {
  return (
    <header className="relative z-10 bg-white dark:bg-gray-800 shadow-md p-4 flex items-center justify-between sm:justify-start">
      <button onClick={toggleSidebar} className="text-gray-500 focus:outline-none focus:text-gray-700 dark:text-gray-400 dark:hover:text-white mr-4">
        <MenuIcon className="h-6 w-6" />
      </button>
      <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">{currentPage}</h1>
    </header>
  );
};

export default Header;