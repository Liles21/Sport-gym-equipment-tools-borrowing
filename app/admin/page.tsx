'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter} from 'next/navigation';
import {Card, LoadingSpinner, Alert, Button} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import Link from 'next/link';
import {
  AlertTriangle,
  Box,
  Calendar,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  Package,
  Shield,
  RotateCcw,
  Settings,
  User,
  XCircle,
  X,
} from 'lucide-react';

interface BorrowRequest {
  id: string;
  quantity: number;
  borrowDate: string;
  returnDate: string;
  status: string;
  equipment: {id: string; name: string; image?: string};
  user: {id: string; name: string; email: string};
  rejectionReason?: string;
}

type AdminFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'OVERDUE' | 'RETURNED' | 'REJECTED';

export default function AdminPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminFilter>('ALL');
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [viewRequest, setViewRequest] = useState<BorrowRequest | null>(null);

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
      fetchRequests();
    }
  }, [user, authLoading, token]);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/borrow-requests?limit=200', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }

      const data = await response.json();
      setRequests(data.data.borrowRequests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      const response = await fetch(`/api/admin/borrow-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({action: 'approve'}),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to approve request');
      }

      fetchRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve request');
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      const response = await fetch(`/api/admin/borrow-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({action: 'reject', rejectionReason}),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to reject request');
      }

      setRejectionReason('');
      setSelectedRequestId('');
      setViewRequest(null);
      fetchRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject request');
    }
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  const now = Date.now();
  const isOverdue = (request: BorrowRequest) =>
    request.status === 'APPROVED' && new Date(request.returnDate).getTime() < now;

  const filteredRequests = requests.filter((request) => {
    if (activeTab === 'ALL') {
      return true;
    }
    if (activeTab === 'OVERDUE') {
      return isOverdue(request);
    }
    return request.status === activeTab;
  });

  const stats = {
    pending: requests.filter((r) => r.status === 'PENDING').length,
    borrowed: requests.filter((r) => r.status === 'APPROVED' && !isOverdue(r)).length,
    overdue: requests.filter((r) => isOverdue(r)).length,
    total: requests.length,
  };

  const statusTabs: Array<{key: AdminFilter; label: string}> = [
    {key: 'ALL', label: 'All'},
    {key: 'PENDING', label: 'Pending'},
    {key: 'APPROVED', label: 'Approved'},
    {key: 'OVERDUE', label: 'Overdue'},
    {key: 'RETURNED', label: 'Returned'},
    {key: 'REJECTED', label: 'Rejected'},
  ];

  const statusPill = (request: BorrowRequest) => {
    if (isOverdue(request)) {
      return 'bg-red-100 text-red-700 border border-red-200';
    }
    if (request.status === 'PENDING') {
      return 'bg-amber-100 text-amber-700 border border-amber-200';
    }
    if (request.status === 'APPROVED') {
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
    }
    if (request.status === 'RETURNED') {
      return 'bg-blue-100 text-blue-700 border border-blue-200';
    }
    return 'bg-stone-100 text-stone-700 border border-stone-200';
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="inline-flex items-center gap-4">
          <span className="h-16 w-16 rounded-2xl bg-linear-to-br from-indigo-500 via-violet-600 to-purple-600 text-white flex items-center justify-center shadow-lg">
            <Shield size={30} />
          </span>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Admin Panel</h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1">Manage borrow requests and approvals</p>
          </div>
        </div>

        <Link href="/admin/equipment" className="inline-flex">
          <Button variant="primary" className="h-11 px-5">
            <span className="inline-flex items-center gap-2">
              <Package size={16} />
              Manage Equipment
            </span>
          </Button>
        </Link>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Card className="rounded-3xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-base">Pending Approval</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.pending}</p>
            </div>
            <span className="h-16 w-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock3 size={30} />
            </span>
          </div>
        </Card>

        <Card className="rounded-3xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-base">Currently Borrowed</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.borrowed}</p>
            </div>
            <span className="h-16 w-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={30} />
            </span>
          </div>
        </Card>

        <Card className="rounded-3xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-base">Overdue Items</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.overdue}</p>
            </div>
            <span className="h-16 w-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertTriangle size={30} />
            </span>
          </div>
        </Card>

        <Card className="rounded-3xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-base">Total Requests</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
            </div>
            <span className="h-16 w-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Box size={30} />
            </span>
          </div>
        </Card>
      </div>

      <Card className="rounded-3xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-slate-200 text-slate-500">
            <Filter size={19} />
          </span>
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
                  className={`px-5 py-2.5 rounded-2xl text-base font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {filteredRequests.length === 0 ? (
        <Card className="text-center py-12 rounded-3xl border border-slate-200">
          <p className="text-slate-600 text-xl">No {activeTab.toLowerCase()} requests found.</p>
        </Card>
      ) : (
        <Card className="rounded-3xl border border-slate-200 p-0 overflow-hidden">
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-5 bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wide text-sm">
            <p className="col-span-4">Equipment</p>
            <p className="col-span-2">Borrower</p>
            <p className="col-span-3">Dates</p>
            <p className="col-span-1">Qty</p>
            <p className="col-span-1">Status</p>
            <p className="col-span-1">Actions</p>
          </div>

          <div>
            {filteredRequests.map((request) => (
              <div key={request.id} className="px-6 py-5 border-b border-slate-100 last:border-b-0">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div className="lg:col-span-4 flex items-center gap-4">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                      <img
                        src={getEquipmentImageSrc(request.equipment.image, request.equipment.name)}
                        alt={request.equipment.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900">{request.equipment.name}</p>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <p className="text-xl font-semibold text-slate-900 inline-flex items-center gap-2">
                      <User size={16} className="text-slate-400" />
                      {request.user.name}
                    </p>
                    <p className="text-slate-500">{request.user.email}</p>
                  </div>

                  <div className="lg:col-span-3 text-slate-700 inline-flex items-center gap-2">
                    <Calendar size={16} className="text-slate-400 shrink-0" />
                    <span>
                      {new Date(request.borrowDate).toLocaleDateString()} → {new Date(request.returnDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="lg:col-span-1 text-lg font-bold text-slate-900">{request.quantity}</div>

                  <div className="lg:col-span-1">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${statusPill(request)}`}>
                      {isOverdue(request) ? 'Overdue' : request.status[0] + request.status.slice(1).toLowerCase()}
                    </span>
                  </div>

                  <div className="lg:col-span-1">
                    <button
                      onClick={() => {
                        setViewRequest(request);
                        setSelectedRequestId('');
                        setRejectionReason('');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-100 text-blue-700 px-4 py-2 font-semibold hover:bg-blue-200 transition-colors"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {viewRequest && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Borrow Request Details</h2>
              <button
                type="button"
                onClick={() => {
                  setViewRequest(null);
                  setSelectedRequestId('');
                  setRejectionReason('');
                }}
                className="inline-flex items-center justify-center rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close details"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-slate-500 text-sm uppercase tracking-wide">Equipment</p>
                <p className="text-xl font-bold text-slate-900">{viewRequest.equipment.name}</p>
              </div>

              <div>
                <p className="text-slate-500 text-sm uppercase tracking-wide">Borrower</p>
                <p className="text-xl font-semibold text-slate-900">{viewRequest.user.name}</p>
                <p className="text-slate-600">{viewRequest.user.email}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 text-sm uppercase tracking-wide">Borrow Date</p>
                  <p className="text-slate-900 font-medium">{new Date(viewRequest.borrowDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-sm uppercase tracking-wide">Return Date</p>
                  <p className="text-slate-900 font-medium">{new Date(viewRequest.returnDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 text-sm uppercase tracking-wide">Quantity</p>
                  <p className="text-slate-900 font-semibold">{viewRequest.quantity}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-sm uppercase tracking-wide">Status</p>
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${statusPill(viewRequest)}`}>
                    {isOverdue(viewRequest) ? 'Overdue' : viewRequest.status[0] + viewRequest.status.slice(1).toLowerCase()}
                  </span>
                </div>
              </div>

              {viewRequest.rejectionReason && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
                  <p className="font-semibold">Rejection Reason</p>
                  <p>{viewRequest.rejectionReason}</p>
                </div>
              )}

              {viewRequest.status === 'PENDING' && (
                <div className="pt-2 space-y-3">
                  {selectedRequestId === viewRequest.id && (
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Reason for rejection (optional)"
                      rows={3}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                  )}

                  <div className="flex flex-wrap gap-3">
                    <Button variant="primary" onClick={() => handleApprove(viewRequest.id)}>
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 size={16} />
                        Approve Request
                      </span>
                    </Button>

                    {selectedRequestId === viewRequest.id ? (
                      <>
                        <Button variant="danger" onClick={() => handleReject(viewRequest.id)}>
                          <span className="inline-flex items-center gap-2">
                            <XCircle size={16} />
                            Confirm Reject
                          </span>
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setSelectedRequestId('');
                            setRejectionReason('');
                          }}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="danger"
                        onClick={() => setSelectedRequestId(viewRequest.id)}
                      >
                        <span className="inline-flex items-center gap-2">
                          <XCircle size={16} />
                          Reject
                        </span>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
