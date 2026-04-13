'use client';

import React, {useEffect, useMemo, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter, useSearchParams} from 'next/navigation';
import {Alert, Button, Card, LoadingSpinner} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import {CalendarDays, Check, ClipboardList, Minus, Plus, Search, X} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string | null;
  quantity: number;
  condition: string;
}

export default function BorrowEquipmentPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.role === 'ADMIN') {
      router.push('/admin');
      return;
    }

    if (user && token) {
      void fetchEquipment();
    }
  }, [user, authLoading, token]);

  useEffect(() => {
    const today = new Date();
    const oneWeekLater = new Date(today);
    oneWeekLater.setDate(oneWeekLater.getDate() + 7);

    setBorrowDate(today.toISOString().split('T')[0]);
    setReturnDate(oneWeekLater.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    const initialEquipmentId = searchParams.get('equipment') || '';
    if (!initialEquipmentId || equipment.length === 0) {
      return;
    }

    const found = equipment.find((item) => item.id === initialEquipmentId && item.quantity > 0);
    if (found) {
      setSelectedId(found.id);
      setQuantity(1);
    }
  }, [searchParams, equipment]);

  const fetchEquipment = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/equipment?page=1&limit=200', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch equipment');
      }

      const data = await response.json();
      setEquipment(data.data.equipment || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load equipment');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredEquipment = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return equipment.filter((item) => {
      if (item.quantity <= 0) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [equipment, searchTerm]);

  const selectedEquipment = equipment.find((item) => item.id === selectedId) || null;

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    if (!selectedEquipment) {
      return;
    }
    setQuantity((prev) => Math.min(selectedEquipment.quantity, prev + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedEquipment) {
      setError('Please select equipment first');
      return;
    }

    if (!borrowDate || !returnDate) {
      setError('Please select both borrow and return dates');
      return;
    }

    if (new Date(returnDate) <= new Date(borrowDate)) {
      setError('Return date must be after borrow date');
      return;
    }

    if (quantity > selectedEquipment.quantity) {
      setError('Requested quantity is more than available stock');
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
          equipmentId: selectedEquipment.id,
          quantity,
          borrowDate,
          returnDate,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit borrow request');
      }

      setSuccess('Borrow request submitted. Please wait for admin approval.');
      setSelectedId('');
      setQuantity(1);
      void fetchEquipment();

      setTimeout(() => {
        router.push('/history');
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit borrow request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user || user.role !== 'BORROWER') {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Borrow Equipment</h1>
        <p className="text-slate-600 mt-1">Select equipment and submit a borrowing request</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search available equipment..."
                className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
          </Card>

          {filteredEquipment.length === 0 ? (
            <Card className="text-center py-10">
              <p className="text-slate-600">No available equipment found.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEquipment.map((item) => {
                const isSelected = selectedId === item.id;
                const imageSrc = getEquipmentImageSrc(item.image, item.name, item.category);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setQuantity(1);
                    }}
                    className={`text-left rounded-2xl border p-4 transition-all bg-white hover:border-blue-300 ${
                      isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex gap-4 items-start">
                      <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        {imageSrc ? (
                          <img src={imageSrc} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No image</div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xl font-bold text-slate-900 truncate">{item.name}</p>
                            <p className="text-sm text-slate-500">{item.category}</p>
                          </div>
                          {isSelected ? <Check size={22} className="text-blue-600 shrink-0" /> : null}
                        </div>

                        <span className="inline-flex mt-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold">
                          {item.quantity} available
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <Card>
            <h2 className="text-2xl font-bold text-slate-900 inline-flex items-center gap-2 mb-4">
              <ClipboardList size={20} />
              Borrow Request
            </h2>

            {selectedEquipment ? (
              <div className="space-y-4">
                <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/60">
                  <div className="flex items-start gap-3">
                    <div className="h-18 w-18 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0">
                      <img
                        src={getEquipmentImageSrc(selectedEquipment.image, selectedEquipment.name, selectedEquipment.category)}
                        alt={selectedEquipment.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xl font-bold text-slate-900 truncate">{selectedEquipment.name}</p>
                      <p className="text-sm text-slate-600">{selectedEquipment.category}</p>
                      <p className="text-sm text-slate-500 mt-1">{selectedEquipment.quantity} units available</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId('');
                        setQuantity(1);
                      }}
                      className="text-slate-400 hover:text-slate-700"
                      aria-label="Remove selected equipment"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        className="h-11 w-11 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      >
                        <Minus size={18} className="mx-auto" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={selectedEquipment.quantity}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Math.min(selectedEquipment.quantity, Number(e.target.value) || 1)))}
                        className="h-11 flex-1 rounded-xl border border-slate-200 text-center text-2xl font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={increaseQuantity}
                        className="h-11 w-11 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      >
                        <Plus size={18} className="mx-auto" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="flex text-sm font-semibold text-slate-700 mb-2 items-center gap-2">
                      <CalendarDays size={16} />
                      Borrow Date
                    </label>
                    <input
                      type="date"
                      value={borrowDate}
                      onChange={(e) => setBorrowDate(e.target.value)}
                      className="w-full h-11 rounded-xl border border-slate-200 px-3 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="flex text-sm font-semibold text-slate-700 mb-2 items-center gap-2">
                      <CalendarDays size={16} />
                      Return Date
                    </label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full h-11 rounded-xl border border-slate-200 px-3 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    Your request will be sent to admin for approval.
                  </div>

                  <Button type="submit" variant="primary" className="w-full h-11" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </Button>
                </form>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600">
                Select equipment from the left list to start your request.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
