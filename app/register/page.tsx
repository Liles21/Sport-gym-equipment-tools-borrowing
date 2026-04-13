'use client';

import React, {useState} from 'react';
import {useRouter} from 'next/navigation';
import {useAuth} from '@/contexts/AuthContext';
import {Card, Input, Button, Alert} from '@/components/ui';
import Link from 'next/link';
import {
  CheckCircle2,
  Dumbbell,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({name: '', email: '', password: '', confirmPassword: ''});
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const {register} = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      await register(formData.email, formData.password, formData.name);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join the Equipment Hub today</p>
        </div>

        {/* Register Card */}
        <Card className="mb-6">
          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              icon={<User size={16} />}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              icon={<Mail size={16} />}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              icon={<Lock size={16} />}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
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
                  Creating Account...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  Register
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              Sign in instead
            </Link>
          </div>
        </Card>

        {/* Info Box */}
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-green-900 mb-2 inline-flex items-center gap-2">
            <CheckCircle2 size={15} />
            What you can do:
          </p>
          <ul className="text-xs text-green-800 space-y-1">
            <li>• Browse and borrow equipment</li>
            <li>• Track your borrowing history</li>
            <li>• Receive notifications</li>
            <li>• Manage your equipment</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
