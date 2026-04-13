'use client';

import React, {useState} from 'react';
import {useRouter} from 'next/navigation';
import {useAuth} from '@/contexts/AuthContext';
import {Card, Input, Button, Alert} from '@/components/ui';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  Dumbbell,
  FileText,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const {login} = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError('');
    setIsLoading(true);
    try {
      await login(demoEmail, 'password');
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-linear-to-r from-blue-600 to-blue-700 rounded-2xl p-4 mb-4 text-white">
            <Dumbbell size={40} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Equipment Hub</h1>
          <p className="text-gray-600">Borrow gym equipment with ease</p>
        </div>

        {/* Login Card */}
        <Card className="mb-6">
          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              icon={<Mail size={16} />}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={<Lock size={16} />}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-6"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Logging in...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  Login
                </span>
              )}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or try demo account</span>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => handleDemoLogin('admin@test.com')}
              disabled={isLoading}
            >
              <span className="inline-flex items-center gap-2">
                <Briefcase size={16} />
                Login as Admin
              </span>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => handleDemoLogin('user@test.com')}
              disabled={isLoading}
            >
              <span className="inline-flex items-center gap-2">
                <User size={16} />
                Login as User
              </span>
            </Button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            New here?{' '}
            <Link href="/register" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              Create an account
            </Link>
          </div>
        </Card>

        {/* Demo Credentials Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-blue-900 mb-2 inline-flex items-center gap-2">
            <FileText size={15} />
            Demo Credentials
          </p>
          <div className="text-xs text-blue-800 space-y-1">
            <p><span className="font-semibold">Admin:</span> admin@test.com</p>
            <p><span className="font-semibold">User:</span> user@test.com</p>
            <p><span className="font-semibold">Password:</span> password</p>
          </div>
        </div>
      </div>
    </div>
  );
}
