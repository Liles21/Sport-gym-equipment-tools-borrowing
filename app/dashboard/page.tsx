'use client';

import React, {useEffect, useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import {useRouter} from 'next/navigation';
import {Card, LoadingSpinner, Alert} from '@/components/ui';
import {getEquipmentImageSrc} from '@/lib/image-url';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Archive,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  ShoppingCart,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';

interface EquipmentItem {
  id: string;
  name: string;
  image?: string | null;
}

interface BorrowRecord {
  id: string;
  quantity: number;
  status: string;
  borrowDate?: string;
  createdAt?: string;
  equipment?: EquipmentItem;
  user?: {
    id: string;
    name: string;
  };
}

interface MostBorrowedItem {
  id: string;
  name: string;
  image?: string | null;
  count?: number;
}

interface DashboardStats {
  totalEquipment?: number;
  totalQuantity?: number;
  borrowedItems?: number;
  availableItems?: number;
  overdueItems?: number;
  pendingRequests?: number;
  mostBorrowedEquipment?: MostBorrowedItem[];
  borrowedCount?: number;
  overdueCount?: number;
  returnedCount?: number;
  pendingCount?: number;
  recentBorrows?: BorrowRecord[];
}

export default function DashboardPage() {
  const {user, isLoading: authLoading, token} = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartsReady, setChartsReady] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && token) {
      fetchDashboardStats();
    }
  }, [user, authLoading, token]);

  useEffect(() => {
    setChartsReady(true);
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard stats');
      }

      const data = await response.json();
      setStats(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const borrowerTrendData = React.useMemo(() => {
    const source = stats?.recentBorrows ?? [];
    const map = new Map<string, number>();

    source.forEach((item) => {
      const name = item.equipment?.name ?? 'Unknown Equipment';
      map.set(name, (map.get(name) ?? 0) + (item.quantity || 1));
    });

    const data = Array.from(map.entries())
      .map(([name, total]) => ({name, total}))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return data.length > 0 ? data : [{name: 'No Data', total: 0}];
  }, [stats?.recentBorrows]);

  const adminTrendData = React.useMemo(() => {
    const source = stats?.mostBorrowedEquipment ?? [];
    const data = source.map((item) => ({
      name: item.name,
      total: item.count || 0,
    }));

    return data.length > 0 ? data : [{name: 'No Data', total: 0}];
  }, [stats?.mostBorrowedEquipment]);

  const borrowerPieData = [
    {name: 'Available', value: Math.max(0, stats?.availableItems || 0), color: '#10b981'},
    {name: 'Borrowed', value: Math.max(0, stats?.borrowedCount || 0), color: '#3b82f6'},
    {name: 'Overdue', value: Math.max(0, stats?.overdueCount || 0), color: '#ef4444'},
  ];

  const adminPieData = [
    {name: 'Available', value: Math.max(0, stats?.availableItems || 0), color: '#10b981'},
    {name: 'Borrowed', value: Math.max(0, stats?.borrowedItems || 0), color: '#3b82f6'},
    {name: 'Overdue', value: Math.max(0, stats?.overdueItems || 0), color: '#ef4444'},
  ];

  if (authLoading || isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null;
  }

  // Get formatted date
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = new Date().toLocaleDateString('en-US', options);

  return (
    <div className="space-y-8">
      <section className="surface-panel rounded-3xl p-6 sm:p-8 reveal">
        {user.role === 'ADMIN' ? (
          <>
            <p className="text-sm uppercase tracking-[0.24em] text-teal-700 mb-2">Control Center</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-2">Welcome, {user.name}</h1>
            <p className="text-stone-600">Monitor requests, equipment activity, and overdue trends in one place.</p>
          </>
        ) : (
          <>
            <p className="text-sm uppercase tracking-[0.24em] text-teal-700 mb-2">Borrower Dashboard</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-1">Welcome back, {user.name}</h1>
            <p className="text-stone-600">{formattedDate}</p>
          </>
        )}
      </section>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {user.role === 'ADMIN' ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="reveal reveal-delay-1">
              <Archive size={18} className="text-teal-700 mb-3" />
              <p className="text-stone-500 font-semibold text-xs uppercase tracking-[0.2em] mb-3">Total Equipment</p>
              <p className="text-4xl font-bold text-teal-800">{stats?.totalEquipment || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-1">
              <ShoppingCart size={18} className="text-indigo-700 mb-3" />
              <p className="text-stone-500 font-semibold text-xs uppercase tracking-[0.2em] mb-3">Currently Borrowed</p>
              <p className="text-4xl font-bold text-emerald-700">{stats?.borrowedItems || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-2">
              <CheckCircle2 size={18} className="text-emerald-700 mb-3" />
              <p className="text-stone-500 font-semibold text-xs uppercase tracking-[0.2em] mb-3">Available</p>
              <p className="text-4xl font-bold text-amber-700">{stats?.availableItems || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-2">
              <Clock3 size={18} className="text-amber-700 mb-3" />
              <p className="text-stone-500 font-semibold text-xs uppercase tracking-[0.2em] mb-3">Pending Approvals</p>
              <p className="text-4xl font-bold text-rose-700">{stats?.pendingRequests || 0}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="reveal reveal-delay-2">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp size={20} className="text-teal-700" />
                <h3 className="text-xl font-bold text-stone-900">Most Borrowed Equipment</h3>
              </div>
              <div className="h-72">
                {chartsReady ? (
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-130 flex justify-center">
                      <BarChart width={520} height={260} data={adminTrendData} margin={{top: 4, right: 12, left: -14, bottom: 10}}>
                        <XAxis dataKey="name" tick={{fill: '#57534e', fontSize: 12}} axisLine={false} tickLine={false} interval={0} angle={-8} height={42} />
                        <YAxis allowDecimals={false} tick={{fill: '#78716c', fontSize: 12}} axisLine={false} tickLine={false} />
                        <Tooltip
                          cursor={{fill: 'rgba(15, 118, 110, 0.08)'}}
                          contentStyle={{borderRadius: '0.75rem', border: '1px solid #d6d3d1', background: '#fff'}}
                          formatter={(value) => [`${String(value)} borrows`, 'Count']}
                        />
                        <Bar dataKey="total" fill="#3b82f6" radius={[8, 8, 0, 0]} maxBarSize={72} />
                      </BarChart>
                    </div>
                  </div>
                ) : (
                  <div className="h-full rounded-xl bg-stone-100/70 animate-pulse" />
                )}
                {adminTrendData[0]?.name === 'No Data' && (
                  <p className="text-center text-stone-500 text-sm mt-2">No borrow trend data yet.</p>
                )}
              </div>
            </Card>

            <Card className="reveal reveal-delay-3">
              <div className="flex items-center gap-2 mb-6">
                <Boxes size={20} className="text-teal-700" />
                <h3 className="text-xl font-bold text-stone-900">Equipment Status</h3>
              </div>
              <div className="h-72">
                {chartsReady ? (
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-90 flex justify-center">
                      <PieChart width={360} height={260}>
                        <Pie
                          data={adminPieData}
                          cx="50%"
                          cy="52%"
                          innerRadius={0}
                          outerRadius={98}
                          dataKey="value"
                          nameKey="name"
                          stroke="#f5f5f4"
                          strokeWidth={2}
                        >
                          {adminPieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{borderRadius: '0.75rem', border: '1px solid #d6d3d1', background: '#fff'}}
                          formatter={(value, name) => [`${String(value)}`, String(name)]}
                        />
                      </PieChart>
                    </div>
                  </div>
                ) : (
                  <div className="h-full rounded-xl bg-stone-100/70 animate-pulse" />
                )}
                <div className="mt-1 flex flex-wrap items-center justify-center gap-4 text-sm">
                  {adminPieData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-stone-700">
                      <span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: item.color}} />
                      <span>{item.name}: {item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {stats?.recentBorrows && stats.recentBorrows.length > 0 && (
            <Card className="reveal reveal-delay-3">
              <h3 className="text-2xl font-bold mb-6 text-stone-900 inline-flex items-center gap-2">
                <CalendarDays size={22} className="text-emerald-700" />
                Recent Activity
              </h3>
              <div className="space-y-4">
                {stats.recentBorrows.map((borrow) => {
                  const imageSrc = getEquipmentImageSrc(borrow.equipment?.image, borrow.equipment?.name);

                  return (
                  <div key={borrow.id} className="flex items-center justify-between gap-3 p-4 bg-white/80 rounded-xl border border-stone-200">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-200 shrink-0">
                        {imageSrc ? (
                          <img src={imageSrc} alt={borrow.equipment?.name || 'Equipment image'} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-stone-500">
                            <Archive size={18} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-lg text-stone-900 truncate">{borrow.equipment?.name || 'Unknown Equipment'}</p>
                        <p className="text-sm text-stone-600 truncate">
                          By {borrow.user?.name || 'Unknown User'} 
                          {' '}•{' '}
                          {new Date(borrow.borrowDate || borrow.createdAt || Date.now()).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide shrink-0 ${
                      borrow.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      borrow.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                      borrow.status === 'OVERDUE' ? 'bg-rose-100 text-rose-800' :
                      borrow.status === 'RETURNED' ? 'bg-blue-100 text-blue-800' :
                      'bg-stone-200 text-stone-700'
                    }`}>
                      {borrow.status.charAt(0) + borrow.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="reveal reveal-delay-1">
              <Archive size={18} className="text-teal-700 mb-3" />
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">Total Equipment</p>
              <p className="text-4xl font-bold text-teal-800">{stats?.totalEquipment || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-1">
              <ClipboardCheck size={18} className="text-emerald-700 mb-3" />
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">Active Loans</p>
              <p className="text-4xl font-bold text-emerald-700">{stats?.borrowedCount || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-2">
              <Boxes size={18} className="text-amber-700 mb-3" />
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">Available</p>
              <p className="text-4xl font-bold text-amber-700">{stats?.availableItems || 0}</p>
            </Card>
            <Card className="reveal reveal-delay-2">
              <ShieldAlert size={18} className="text-rose-700 mb-3" />
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">Overdue</p>
              <p className="text-4xl font-bold text-rose-700">{stats?.overdueCount || 0}</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="reveal reveal-delay-2">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp size={20} className="text-teal-700" />
                <h3 className="text-xl font-bold text-stone-900">Most Borrowed Equipment</h3>
              </div>
              <div className="h-72">
                {chartsReady ? (
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-130 flex justify-center">
                      <BarChart width={520} height={260} data={borrowerTrendData} margin={{top: 4, right: 12, left: -14, bottom: 10}}>
                        <XAxis dataKey="name" tick={{fill: '#57534e', fontSize: 12}} axisLine={false} tickLine={false} interval={0} angle={-8} height={42} />
                        <YAxis allowDecimals={false} tick={{fill: '#78716c', fontSize: 12}} axisLine={false} tickLine={false} />
                        <Tooltip
                          cursor={{fill: 'rgba(15, 118, 110, 0.08)'}}
                          contentStyle={{borderRadius: '0.75rem', border: '1px solid #d6d3d1', background: '#fff'}}
                          formatter={(value) => [`${String(value)} borrows`, 'Count']}
                        />
                        <Bar dataKey="total" fill="#3b82f6" radius={[8, 8, 0, 0]} maxBarSize={72} />
                      </BarChart>
                    </div>
                  </div>
                ) : (
                  <div className="h-full rounded-xl bg-stone-100/70 animate-pulse" />
                )}
                {borrowerTrendData[0]?.name === 'No Data' && (
                  <p className="text-center text-stone-500 text-sm mt-2">No borrow trend data yet.</p>
                )}
              </div>
            </Card>

            <Card className="reveal reveal-delay-3">
              <div className="flex items-center gap-2 mb-6">
                <Boxes size={20} className="text-teal-700" />
                <h3 className="text-xl font-bold text-stone-900">Equipment Status</h3>
              </div>
              <div className="h-72">
                {chartsReady ? (
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-90 flex justify-center">
                      <PieChart width={360} height={260}>
                        <Pie
                          data={borrowerPieData}
                          cx="50%"
                          cy="52%"
                          innerRadius={0}
                          outerRadius={98}
                          dataKey="value"
                          nameKey="name"
                          stroke="#f5f5f4"
                          strokeWidth={2}
                        >
                          {borrowerPieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{borderRadius: '0.75rem', border: '1px solid #d6d3d1', background: '#fff'}}
                          formatter={(value, name) => [`${String(value)}`, String(name)]}
                        />
                      </PieChart>
                    </div>
                  </div>
                ) : (
                  <div className="h-full rounded-xl bg-stone-100/70 animate-pulse" />
                )}
                <div className="mt-1 flex flex-wrap items-center justify-center gap-4 text-sm">
                  {borrowerPieData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-stone-700">
                      <span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: item.color}} />
                      <span>{item.name}: {item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {stats?.recentBorrows && stats.recentBorrows.length > 0 && (
            <Card className="reveal reveal-delay-3">
              <h3 className="text-2xl font-bold mb-6 text-stone-900">Recent Borrows</h3>
              <div className="space-y-3">
                {stats.recentBorrows.map((borrow) => (
                  <div key={borrow.id} className="flex items-center justify-between p-4 bg-white/80 rounded-xl border border-stone-200">
                    <div>
                      <p className="font-semibold text-stone-900">{borrow.equipment?.name}</p>
                      <p className="text-sm text-stone-600">Qty: {borrow.quantity}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wide ${
                        borrow.status === 'RETURNED' ? 'bg-emerald-100 text-emerald-800' :
                        borrow.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                        borrow.status === 'APPROVED' ? 'bg-teal-100 text-teal-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {borrow.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}