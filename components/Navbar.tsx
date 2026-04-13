'use client';

import React, {useEffect, useState} from 'react';
import Link from 'next/link';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter, usePathname} from 'next/navigation';
import {Bell, Menu, X} from 'lucide-react';
import {Button} from './ui';

export const Navbar: React.FC = () => {
  const {user, token, logout} = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!user || !token || user.role === 'ADMIN') {
        setUnreadCount(0);
        return;
      }

      try {
        const response = await fetch('/api/notifications?page=1&limit=1', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          return;
        }

        const data = await response.json();
        setUnreadCount(data.data.unreadCount || 0);
      } catch {
        // Keep existing badge count on transient fetch failures.
      }
    };

    fetchUnreadCount();
  }, [user, token, pathname]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
    setMobileMenuOpen(false);
  };

  // Don't show navbar on login/register pages
  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  const isActive = (path: string) =>
    pathname === path
      ? 'text-teal-900 bg-teal-100/80 border-teal-300'
      : 'text-stone-600 border-transparent hover:text-teal-800 hover:bg-teal-50';

  const isBorrowActive = pathname === '/borrow' || pathname.startsWith('/borrow/');

  return (
    <nav className="sticky top-0 z-50 border-b border-teal-900/10 bg-[#f7f4ef]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="surface-panel rounded-2xl px-3 sm:px-4">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-11 h-11 bg-teal-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                GH
              </div>
              <div>
                <p className="font-bold text-stone-900 text-lg leading-tight">GymHub</p>
                <p className="text-xs tracking-wide uppercase text-stone-500">Equipment Borrowing</p>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-2 bg-stone-100/80 p-1 rounded-xl border border-stone-200/80">
              {user ? (
                <>
                  <Link href="/dashboard" className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${isActive('/dashboard')}`}>
                    Dashboard
                  </Link>
                  {user.role === 'ADMIN' ? (
                    <>
                      <Link href="/admin" className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${isActive('/admin')}`}>
                        Admin
                      </Link>
                      <Link href="/admin/equipment" className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${isActive('/admin/equipment')}`}>
                        Equipment
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/equipment" className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${isActive('/equipment')}`}>
                        Equipment
                      </Link>
                      <Link
                        href="/borrow"
                        className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${
                          isBorrowActive ? 'text-teal-900 bg-teal-100/80 border-teal-300' : 'text-stone-600 border-transparent hover:text-teal-800 hover:bg-teal-50'
                        }`}
                      >
                        Borrow
                      </Link>
                      <Link href="/history" className={`transition-colors text-sm font-medium px-4 py-2 rounded-lg border ${isActive('/history')}`}>
                        History
                      </Link>
                    </>
                  )}
                </>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              {user && user.role !== 'ADMIN' && (
                <div className="relative hidden sm:block">
                  <Link
                    href="/history?view=notifications"
                    className="relative block text-stone-600 hover:text-teal-900 transition-colors p-2"
                    aria-label="Open notifications"
                  >
                    <Bell size={20} strokeWidth={2.25} />
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-amber-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  </Link>
                </div>
              )}
              {user ? (
                <>
                  <div className="flex items-center gap-3 sm:border-l sm:pl-4 border-stone-300">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-semibold text-stone-800">{user.name}</p>
                      <p className="text-xs text-stone-500">{user.role === 'ADMIN' ? 'Admin' : 'Borrower'}</p>
                    </div>
                    <div className="w-10 h-10 bg-teal-700 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  <div className="hidden sm:block">
                    <Button
                      onClick={handleLogout}
                      variant="secondary"
                      size="sm"
                    >
                      Logout
                    </Button>
                  </div>

                  <button
                    className="md:hidden w-10 h-10 rounded-xl border border-stone-300 text-stone-700"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-label="Toggle mobile navigation"
                  >
                    {mobileMenuOpen ? <X size={18} className="mx-auto" /> : <Menu size={18} className="mx-auto" />}
                  </button>
                </>
              ) : null}
            </div>
          </div>

          {mobileMenuOpen && user && (
            <div className="md:hidden border-t border-stone-200 py-3 px-1 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-1 gap-2 mb-3">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className={`px-4 py-2 rounded-lg border text-sm font-medium ${isActive('/dashboard')}`}>
                  Dashboard
                </Link>
                {user.role === 'ADMIN' ? (
                  <>
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className={`px-4 py-2 rounded-lg border text-sm font-medium ${isActive('/admin')}`}>
                      Admin
                    </Link>
                    <Link href="/admin/equipment" onClick={() => setMobileMenuOpen(false)} className={`px-4 py-2 rounded-lg border text-sm font-medium ${isActive('/admin/equipment')}`}>
                      Equipment
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/equipment" onClick={() => setMobileMenuOpen(false)} className={`px-4 py-2 rounded-lg border text-sm font-medium ${isActive('/equipment')}`}>
                      Equipment
                    </Link>
                    <Link
                      href="/borrow"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                        isBorrowActive ? 'text-teal-900 bg-teal-100/80 border-teal-300' : 'text-stone-600 border-transparent hover:text-teal-800 hover:bg-teal-50'
                      }`}
                    >
                      Borrow
                    </Link>
                    <Link href="/history" onClick={() => setMobileMenuOpen(false)} className={`px-4 py-2 rounded-lg border text-sm font-medium ${isActive('/history')}`}>
                      History
                    </Link>
                  </>
                )}
              </div>

              <Button
                onClick={handleLogout}
                variant="secondary"
                size="sm"
                className="w-full"
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};