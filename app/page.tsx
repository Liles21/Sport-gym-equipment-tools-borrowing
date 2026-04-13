'use client';

import {useEffect} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter} from 'next/navigation';
import {LoadingSpinner, Button, Card} from '@/components/ui';
import Link from 'next/link';

export default function Home() {
  const {user, isLoading} = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <LoadingSpinner />
    </div>
  );
}
