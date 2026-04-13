'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter, useParams} from 'next/navigation';
import {Card, LoadingSpinner, Alert, Input, Button} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import {ArrowLeft, CheckCircle2, ClipboardList, Loader2} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string | null;
  quantity: number;
  condition: string;
}

export default function BorrowPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const params = useParams();
  const equipmentId = params.id as string;

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && token) {
      fetchEquipment();
    }
  }, [user, authLoading, token, equipmentId]);

  const fetchEquipment = async () => {
    try {
      const response = await fetch(`/api/equipment/${equipmentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch equipment');
      }

      const data = await response.json();
      setEquipment(data.data);

      // Set default dates
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const oneWeekLater = new Date(tomorrow);
      oneWeekLater.setDate(oneWeekLater.getDate() + 7);

      setBorrowDate(today.toISOString().split('T')[0]);
      setReturnDate(oneWeekLater.toISOString().split('T')[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load equipment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!borrowDate || !returnDate) {
      setError('Please select both borrow and return dates');
      return;
    }

    if (new Date(returnDate) <= new Date(borrowDate)) {
      setError('Return date must be after borrow date');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/borrow-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          equipmentId,
          quantity,
          borrowDate,
          returnDate,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create borrow request');
      }

      setSuccess('Borrow request submitted successfully! Please wait for admin approval.');
      setTimeout(() => {
        router.push('/history');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create borrow request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  if (!equipment) {
    return (
      <Card className="text-center">
        <p className="text-red-600">Equipment not found</p>
      </Card>
    );
  }

  const imageSrc = getEquipmentImageSrc(equipment.image, equipment.name, equipment.category);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <h1 className="text-3xl font-bold mb-4">{equipment.name}</h1>

        {imageSrc && (
          <div className="mb-6 bg-gray-200 h-96 rounded flex items-center justify-center overflow-hidden">
            <img src={imageSrc} alt={equipment.name} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="space-y-3">
          <div>
            <p className="text-gray-600 font-semibold">Description</p>
            <p className="text-gray-800">{equipment.description || 'N/A'}</p>
          </div>

          <div>
            <p className="text-gray-600 font-semibold">Category</p>
            <p className="text-gray-800">{equipment.category}</p>
          </div>

          <div>
            <p className="text-gray-600 font-semibold">Condition</p>
            <p className="text-gray-800">{equipment.condition}</p>
          </div>

          <div>
            <p className="text-gray-600 font-semibold">Available Quantity</p>
            <p className="text-2xl font-bold text-blue-600">{equipment.quantity}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold mb-6 inline-flex items-center gap-2">
          <ClipboardList size={24} className="text-blue-600" />
          Borrow Request
        </h2>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Quantity</label>
            <input
              type="number"
              min="1"
              max={equipment.quantity}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <Input
            label="Borrow Date"
            type="date"
            value={borrowDate}
            onChange={(e) => setBorrowDate(e.target.value)}
            required
          />

          <Input
            label="Return Date"
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            required
          />

          <div className="bg-blue-50 p-4 rounded mb-4">
            <p className="text-sm text-gray-700">
              <strong>Note:</strong> Your request will be sent to the admin for approval. You will receive a notification once it's approved.
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full mb-3"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                Submitting...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} />
                Submit Borrow Request
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => router.back()}
          >
            <span className="inline-flex items-center gap-2">
              <ArrowLeft size={16} />
              Go Back
            </span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
