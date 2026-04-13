'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter} from 'next/navigation';
import {Card, LoadingSpinner, Alert, Input, Button} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Package,
  Search,
  ShoppingCart,
  XCircle,
} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string | null;
  quantity: number;
  condition: string;
}

export default function EquipmentPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(12);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && token) {
      fetchEquipment();
    }
  }, [user, authLoading, token, category, page]);

  const fetchEquipment = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (category) {
        params.append('category', category);
      }

      const response = await fetch(`/api/equipment?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch equipment');
      }

      const data = await response.json();
      setEquipment(data.data.equipment);
      setTotal(data.data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load equipment');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  const categories = ['Balls', 'Dumbbells', 'Rackets', 'Mats', 'Weights', 'Accessories'];
  const filteredEquipment = equipment.filter((item) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2 inline-flex items-center gap-3">
          <Package size={34} className="text-blue-600" />
          Equipment Catalog
        </h1>
        <p className="text-gray-600">Browse and borrow from our available equipment</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Filter Section */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search equipment..."
              className="w-full pl-12 pr-4 py-3 border-2 border-stone-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 text-stone-700 inline-flex items-center gap-2 text-sm sm:text-base">
          <Package size={18} className="text-stone-500" />
          <span>Showing {filteredEquipment.length} of {total} items</span>
        </div>
      </Card>

      {/* Equipment Grid */}
      {filteredEquipment.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="flex justify-center mb-4">
            <Inbox size={36} className="text-stone-400" />
          </div>
          <p className="text-gray-600 text-lg font-medium">No equipment found</p>
          <p className="text-gray-500 mt-2">Try different filters or check back later</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredEquipment.map((item) => {
              const imageSrc = getEquipmentImageSrc(item.image, item.name, item.category);

              return (
              <Card key={item.id} hover className="flex flex-col h-full">
                {imageSrc ? (
                  <div className="mb-4 bg-linear-to-br from-blue-100 to-indigo-100 h-40 rounded-lg flex items-center justify-center overflow-hidden">
                    <img src={imageSrc} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="mb-4 bg-linear-to-br from-blue-100 to-indigo-100 h-40 rounded-lg flex items-center justify-center text-4xl">
                    <Package size={40} className="text-blue-700" />
                  </div>
                )}

                {/* Content */}
                <h3 className="text-lg font-bold text-gray-900 mb-1">{item.name}</h3>

                {item.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">{item.description}</p>
                )}

                {/* Info */}
                <div className="mb-4 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium text-blue-600">{item.category}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Condition:</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      item.condition === 'EXCELLENT' ? 'bg-green-100 text-green-800' :
                      item.condition === 'GOOD' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.condition}
                    </span>
                  </div>
                </div>

                {/* Availability */}
                <div className={`mb-4 p-3 rounded-lg text-center font-semibold ${
                  item.quantity > 0
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {item.quantity > 0 ? (
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 size={16} />
                      {item.quantity} Available
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <XCircle size={16} />
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Action Button */}
                {item.quantity > 0 ? (
                  <Link href={`/borrow?equipment=${item.id}`} className="block mt-auto">
                    <button className="w-full bg-linear-to-r from-blue-600 to-blue-700 text-white py-2.5 rounded-lg hover:shadow-lg transition-all font-semibold active:scale-95">
                      <span className="inline-flex items-center gap-2">
                        <ShoppingCart size={16} />
                        Borrow Now
                      </span>
                    </button>
                  </Link>
                ) : (
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-500 py-2.5 rounded-lg cursor-not-allowed font-semibold mt-auto"
                  >
                    Out of Stock
                  </button>
                )}
              </Card>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <span className="inline-flex items-center gap-1.5">
                <ChevronLeft size={15} />
                Previous
              </span>
            </Button>

            <div className="px-4 py-2 bg-gray-100 rounded-lg">
              <span className="text-sm font-semibold text-gray-700">
                Page <span className="text-blue-600">{page}</span> of <span className="text-blue-600">{Math.ceil(total / limit)}</span>
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= Math.ceil(total / limit)}
            >
              <span className="inline-flex items-center gap-1.5">
                Next
                <ChevronRight size={15} />
              </span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
