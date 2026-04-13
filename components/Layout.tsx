'use client';

import React from 'react';
import {Navbar} from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({children}) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {children}
      </main>
      <footer className="mt-16 border-t border-teal-900/10 bg-[#ece4d8]/70 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-stone-900 font-bold mb-4 flex items-center gap-2">
                <span className="w-9 h-9 rounded-lg bg-teal-700 text-white inline-flex items-center justify-center text-sm">GH</span>
                GymHub
              </h3>
              <p className="text-sm text-stone-600">A cleaner way to borrow, track, and return gym equipment without friction.</p>
            </div>
            <div>
              <h4 className="text-stone-900 font-semibold mb-4">Quick Links</h4>
              <ul className="text-sm space-y-2 text-stone-600">
                <li><a href="/dashboard" className="hover:text-teal-800 transition-colors">Dashboard</a></li>
                <li><a href="/equipment" className="hover:text-teal-800 transition-colors">Equipment</a></li>
                <li><a href="/history" className="hover:text-teal-800 transition-colors">History</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-stone-900 font-semibold mb-4">Contact</h4>
              <p className="text-sm text-stone-600">support@gymhub.local</p>
              <p className="text-sm text-stone-600">+1 (555) 000-0000</p>
            </div>
          </div>
          <div className="border-t border-stone-300 pt-8 text-center text-sm text-stone-600">
            <p>&copy; 2026 GymHub. Built for fast checkouts and reliable returns.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
