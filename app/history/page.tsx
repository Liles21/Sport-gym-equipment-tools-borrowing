'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter, useSearchParams} from 'next/navigation';
import {Card, LoadingSpinner, Alert, Button} from '@/components/ui';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Funnel,
  History,
  Trash2,
} from 'lucide-react';

interface BorrowRequest {
  id: string;
  equipmentId: string;
  quantity: number;
  borrowDate: string;
  returnDate: string;
  actualReturnDate?: string;
  status: string;
  isOverdue: boolean;
  equipment: {id: string; name: string; image: string};
  user: {id: string; name: string; email: string};
}

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function HistoryPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activePanel, setActivePanel] = useState<'history' | 'notifications'>('history');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [deletingNotificationId, setDeletingNotificationId] = useState<string | null>(null);

  const statusTabs = [
    {value: '', label: 'All'},
    {value: 'PENDING', label: 'Pending'},
    {value: 'APPROVED', label: 'Approved'},
    {value: 'RETURNED', label: 'Returned'},
    {value: 'REJECTED', label: 'Rejected'},
    {value: 'OVERDUE', label: 'Overdue'},
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && token) {
      fetchRequests();
      fetchNotifications();
    }
  }, [user, authLoading, token, statusFilter, page]);

  useEffect(() => {
    const view = searchParams.get('view');
    setActivePanel(view === 'notifications' ? 'notifications' : 'history');
  }, [searchParams]);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await fetch(`/api/borrow-requests?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }

      const data = await response.json();
      setRequests(data.data.borrowRequests);
      setTotal(data.data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturn = async (requestId: string) => {
    try {
      const response = await fetch(`/api/borrow-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({status: 'RETURNED'}),
      });

      if (!response.ok) {
        throw new Error('Failed to return equipment');
      }

      setError('');
      fetchRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to return equipment');
    }
  };

  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      const response = await fetch('/api/notifications?page=1&limit=10', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      const data = await response.json();
      setNotifications(data.data.notifications || []);
      setUnreadCount(data.data.unreadCount || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      setDeletingNotificationId(notificationId);
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }

      setNotifications((prev) => {
        const target = prev.find((item) => item.id === notificationId);
        if (target && !target.isRead) {
          setUnreadCount((count) => Math.max(0, count - 1));
        }
        return prev.filter((item) => item.id !== notificationId);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete notification');
    } finally {
      setDeletingNotificationId(null);
    }
  };

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'RETURNED':
        return 'bg-blue-100 text-blue-800';
      case 'OVERDUE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getNotificationTone = (notification: NotificationItem) => {
    const signature = `${notification.type} ${notification.title} ${notification.message}`.toLowerCase();

    if (signature.includes('overdue') || signature.includes('rejected')) {
      return {
        icon: <AlertTriangle size={24} className="text-red-600" />,
        iconBg: 'bg-red-100',
      };
    }

    if (signature.includes('approved') || signature.includes('returned')) {
      return {
        icon: <CheckCircle2 size={24} className="text-emerald-700" />,
        iconBg: 'bg-emerald-100',
      };
    }

    return {
      icon: <Bell size={24} className="text-blue-600" />,
      iconBg: 'bg-blue-100',
    };
  };

  return (
    <div>
      <Card className="mb-6 p-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => {
              setActivePanel('history');
              router.replace('/history');
            }}
            className={`w-full rounded-xl py-3 font-bold inline-flex items-center justify-center gap-2 transition-colors ${
              activePanel === 'history'
                ? 'bg-blue-600 text-white'
                : 'border border-stone-200 bg-white text-stone-700'
            }`}
          >
            <History size={20} />
            Borrow History
          </button>
          <button
            onClick={() => {
              setActivePanel('notifications');
              router.replace('/history?view=notifications');
              if (notifications.length === 0) {
                fetchNotifications();
              }
            }}
            className={`w-full rounded-xl py-3 font-semibold inline-flex items-center justify-center gap-2 relative transition-colors ${
              activePanel === 'notifications'
                ? 'bg-blue-600 text-white'
                : 'border border-stone-200 bg-white text-stone-700'
            }`}
          >
            <Bell size={19} />
            Notifications
            <span className="absolute -top-2 right-3 w-7 h-7 rounded-full bg-red-500 text-white text-sm font-bold inline-flex items-center justify-center">
              {unreadCount}
            </span>
          </button>
        </div>
      </Card>

      {error && <Alert type="error" message={error} />}

      {activePanel === 'history' && (
        <Card className="mb-6">
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="w-10 h-10 inline-flex items-center justify-center text-slate-500">
              <Funnel size={22} />
            </div>
            {statusTabs.map((tab) => (
              <button
                key={tab.label}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-colors ${
                  statusFilter === tab.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Card>
      )}

      {activePanel === 'history' && requests.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600 text-lg">No borrow requests found</p>
          {user.role === 'BORROWER' && (
            <Link href="/equipment" className="text-blue-600 hover:underline mt-4 block">
              Browse equipment to borrow
            </Link>
          )}
        </Card>
      ) : activePanel === 'history' ? (
        <>
          <div className="space-y-4 mb-8">
            {requests.map((request) => (
              <Card key={request.id} className="hover:shadow-lg transition">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <p className="text-gray-600 font-semibold text-sm">Equipment</p>
                    <p className="font-bold text-lg">{request.equipment.name}</p>
                  </div>

                  <div>
                    <p className="text-gray-600 font-semibold text-sm">Quantity</p>
                    <p className="font-bold text-lg">{request.quantity}</p>
                  </div>

                  <div>
                    <p className="text-gray-600 font-semibold text-sm">Borrow Date</p>
                    <p className="font-bold">
                      {new Date(request.borrowDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 font-semibold text-sm">Return Date</p>
                    <p className="font-bold">{new Date(request.returnDate).toLocaleDateString()}</p>
                  </div>

                  <div>
                    <p className="text-gray-600 font-semibold text-sm">Status</p>
                    <span className={`px-3 py-1 rounded text-sm font-bold ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                </div>

                {request.isOverdue && (
                  <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <AlertTriangle size={16} />
                      This item is OVERDUE! Please return it as soon as possible.
                    </span>
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  {request.status === 'APPROVED' && !request.actualReturnDate && (
                    <Button
                      variant="primary"
                      onClick={() => handleReturn(request.id)}
                      className="bg-green-600 text-white hover:bg-green-700"
                    >
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 size={16} />
                        Mark as Returned
                      </span>
                    </Button>
                  )}
                  <Link
                    href={`/history/${request.id}`}
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Eye size={16} />
                      View Details
                    </span>
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="secondary"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <span className="inline-flex items-center gap-1.5">
                <ChevronLeft size={15} />
                Previous
              </span>
            </Button>

            <span className="text-gray-700 font-semibold">
              Page {page} of {Math.ceil(total / limit)}
            </span>

            <Button
              variant="secondary"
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
      ) : notificationsLoading ? (
        <LoadingSpinner />
      ) : notifications.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600 text-lg">No notifications yet</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => {
            const tone = getNotificationTone(notification);

            return (
              <Card
                key={notification.id}
                className={`p-0 overflow-hidden ${
                  notification.isRead
                    ? 'border-stone-200'
                    : 'border-blue-300 bg-blue-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-3 p-6">
                  <div className="flex items-center gap-5 min-w-0">
                    <div className={`w-14 h-14 rounded-2xl inline-flex items-center justify-center ${tone.iconBg}`}>
                      {tone.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base md:text-lg font-semibold text-stone-900 leading-snug">
                        {notification.message}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        {new Date(notification.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {!notification.isRead && <span className="w-3 h-3 rounded-full bg-blue-600" />}
                    <button
                      onClick={() => handleDeleteNotification(notification.id)}
                      disabled={deletingNotificationId === notification.id}
                      className="w-9 h-9 rounded-lg border border-stone-200 text-stone-500 hover:text-red-600 hover:border-red-200 inline-flex items-center justify-center transition-colors disabled:opacity-50"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
