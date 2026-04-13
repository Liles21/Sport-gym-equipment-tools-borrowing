'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter} from 'next/navigation';
import {Card, LoadingSpinner, Alert, Input, Select, Button} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import {Package, Pencil, Plus, Search, Trash2, X} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  description?: string;
  image?: string;
  category: string;
  quantity: number;
  totalQuantity: number;
  condition: string;
}

export default function EquipmentManagementPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    image: '',
    totalQuantity: '',
    quantity: '',
    condition: 'GOOD',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }

    if (user && token) {
      fetchEquipment();
    }
  }, [user, authLoading, token]);

  const fetchEquipment = async () => {
    try {
      const response = await fetch('/api/equipment?limit=100', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch equipment');
      }

      const data = await response.json();
      setEquipment(data.data.equipment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load equipment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.category) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/equipment/${editingId}` : '/api/equipment';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          totalQuantity: parseInt(formData.totalQuantity) || 1,
          quantity: parseInt(formData.quantity) || parseInt(formData.totalQuantity) || 1,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save equipment');
      }

      setSuccess(editingId ? 'Equipment updated successfully' : 'Equipment created successfully');
      setFormData({
        name: '',
        description: '',
        category: '',
        image: '',
        totalQuantity: '',
        quantity: '',
        condition: 'GOOD',
      });
      setEditingId('');
      setShowForm(false);
      fetchEquipment();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save equipment');
    }
  };

  const handleEdit = (equip: Equipment) => {
    setFormData({
      name: equip.name,
      description: equip.description || '',
      category: equip.category,
      image: equip.image || '',
      totalQuantity: equip.totalQuantity.toString(),
      quantity: equip.quantity.toString(),
      condition: equip.condition,
    });
    setEditingId(equip.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this equipment?')) {
      return;
    }

    try {
      const response = await fetch(`/api/equipment/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete equipment');
      }

      setSuccess('Equipment deleted successfully');
      fetchEquipment();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete equipment');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId('');
    setFormData({
      name: '',
      description: '',
      category: '',
      image: '',
      totalQuantity: '',
      quantity: '',
      condition: 'GOOD',
    });
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  const categories = ['Balls', 'Dumbbells', 'Rackets', 'Mats', 'Weights', 'Accessories'];
  const filteredEquipment = equipment.filter((item) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesCategory = categoryFilter ? item.category === categoryFilter : true;
    const matchesSearch = query
      ? item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query)
      : true;

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-stone-900">Equipment</h1>
          <p className="text-stone-600 mt-2 text-sm sm:text-base">Browse and manage gym equipment</p>
        </div>
        <Button
          onClick={() => {
            setEditingId('');
            setFormData({
              name: '',
              description: '',
              category: '',
              image: '',
              totalQuantity: '',
              quantity: '',
              condition: 'GOOD',
            });
            setShowForm(true);
          }}
          variant="primary"
          className="h-12 px-6"
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={16} />
            Add Equipment
          </span>
        </Button>
      </div>

      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
            <div className="px-8 py-6 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-stone-900">{editingId ? 'Edit Equipment' : 'Add New Equipment'}</h2>
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center justify-center rounded-xl p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
                aria-label="Close form"
              >
                <X size={26} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 max-h-[75vh] overflow-y-auto space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Equipment Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Basketball"
                  required
                  className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Category *</label>
                <input
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  placeholder="e.g., Ball Sports"
                  required
                  className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Brief description of the equipment"
                  rows={4}
                  required
                  className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500 resize-y min-h-36"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Total Quantity *</label>
                  <input
                    name="totalQuantity"
                    type="number"
                    min="1"
                    value={formData.totalQuantity}
                    onChange={handleInputChange}
                    placeholder="1"
                    required
                    className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Available Quantity *</label>
                  <input
                    name="quantity"
                    type="number"
                    min="0"
                    max={formData.totalQuantity || undefined}
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder={formData.totalQuantity || '1'}
                    required
                    className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Image URL *</label>
                <input
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  required
                  className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Condition</label>
                <Select
                  name="condition"
                  options={[
                    {value: 'EXCELLENT', label: 'Excellent'},
                    {value: 'GOOD', label: 'Good'},
                    {value: 'FAIR', label: 'Fair'},
                    {value: 'NEEDS_REPAIR', label: 'Needs Repair'},
                  ]}
                  value={formData.condition}
                  onChange={handleInputChange}
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <Button type="button" variant="secondary" onClick={handleCancel} className="h-11 px-6">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="h-11 px-6">
                  <span className="inline-flex items-center gap-2">
                    {editingId ? <Pencil size={16} /> : <Plus size={16} />}
                    {editingId ? 'Update Equipment' : 'Create Equipment'}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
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
          <span>Showing {filteredEquipment.length} of {equipment.length} items</span>
        </div>
      </Card>

      {filteredEquipment.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600 text-lg">No equipment found</p>
          <Button onClick={() => setShowForm(true)} variant="primary" className="mt-4">
            <span className="inline-flex items-center gap-2">
              <Plus size={16} />
              Add the first equipment
            </span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEquipment.map((equip) => (
            <Card key={equip.id} className="p-0 overflow-hidden">
              <div className="h-56 bg-stone-100 relative">
                <img
                  src={getEquipmentImageSrc(equip.image, equip.name, equip.category)}
                  alt={equip.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 right-4 px-4 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">
                  {equip.quantity > 0 ? 'Available' : 'Out'}
                </span>
              </div>

              <div className="p-6 space-y-3">
                <h3 className="text-xl font-bold text-stone-900">{equip.name}</h3>
                <p className="text-sm text-indigo-700 font-medium">{equip.category}</p>
                <p className="text-sm text-stone-600 line-clamp-2 min-h-14">
                  {equip.description || 'No description available for this equipment.'}
                </p>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <div>
                    <p className="text-stone-500">Available</p>
                    <p className="font-bold text-blue-700 text-xl">{equip.quantity}/{equip.totalQuantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-stone-500">In Use</p>
                    <p className="font-bold text-violet-700 text-xl">{Math.max(0, equip.totalQuantity - equip.quantity)}</p>
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <Button
                    onClick={() => handleEdit(equip)}
                    variant="secondary"
                    className="flex-1"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Pencil size={16} />
                      Edit
                    </span>
                  </Button>
                  <Button
                    onClick={() => handleDelete(equip.id)}
                    variant="danger"
                    className="flex-1"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Trash2 size={16} />
                      Delete
                    </span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
