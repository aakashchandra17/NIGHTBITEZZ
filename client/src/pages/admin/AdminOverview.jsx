import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import {
  ShoppingBag,
  IndianRupee,
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .get('/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-[#101426] animate-pulse" />
        ))}
      </div>
    );
  }

  const k = data?.kpis || {};
  const cards = [
    { label: 'Total Orders', value: k.totalOrders ?? 0, icon: ShoppingBag, color: '#00D9FF' },
    { label: "Today's Orders", value: k.todaysOrders ?? 0, icon: Clock, color: '#A855F7' },
    { label: 'Total Revenue', value: `₹${k.totalRevenue ?? 0}`, icon: IndianRupee, color: '#00D9FF' },
    { label: "Today's Revenue", value: `₹${k.todaysRevenue ?? 0}`, icon: IndianRupee, color: '#FF762E' },
    { label: 'Pending Orders', value: k.pendingOrders ?? 0, icon: Clock, color: '#FF762E' },
    { label: 'Total Products', value: k.totalProducts ?? 0, icon: Package, color: '#A855F7' },
    { label: 'Available Products', value: k.availableProducts ?? 0, icon: CheckCircle2, color: '#10B981' },
    { label: 'Low-Stock Products', value: k.lowStockProducts ?? 0, icon: AlertTriangle, color: '#FF762E' },
    { label: 'Out-of-Stock Products', value: k.outOfStockProducts ?? 0, icon: XCircle, color: '#FF36C9' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl sm:text-3xl">COMMAND OVERVIEW</h1>
          <p className="text-xs text-[#A7AEC2] mt-1">
            Live database metrics • Store is currently{' '}
            <span className={data?.storeStatus?.isOpen ? 'text-[#00D9FF]' : 'text-[#FF36C9]'}>
              {data?.storeStatus?.isOpen ? 'OPEN' : 'CLOSED'}
            </span>{' '}
            ({data?.storeStatus?.openTimeFormatted} – {data?.storeStatus?.closeTimeFormatted})
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-[#101426] border border-white/10 p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-heading text-[#A7AEC2]">{c.label}</p>
                <p className="font-display font-black text-2xl text-white mt-1">{c.value}</p>
              </div>
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${c.color}20`, border: `1px solid ${c.color}55` }}
              >
                <Icon className="w-5 h-5" style={{ color: c.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
          <h2 className="font-display font-bold text-sm tracking-wider mb-4">
            7-DAY REVENUE (INR)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.dailySeries || []}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#00D9FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="_id" stroke="#A7AEC2" fontSize={11} />
                <YAxis stroke="#A7AEC2" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1020',
                    borderColor: '#A855F7',
                    borderRadius: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00D9FF"
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
          <h2 className="font-display font-bold text-sm tracking-wider mb-4">
            ORDER STATUS BREAKDOWN
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.statusBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="_id" stroke="#A7AEC2" fontSize={11} />
                <YAxis stroke="#A7AEC2" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1020',
                    borderColor: '#00D9FF',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#A855F7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
        <h2 className="font-display font-bold text-sm tracking-wider mb-4">RECENT ORDERS</h2>
        {!data?.recentOrders?.length ? (
          <p className="text-sm text-[#A7AEC2]">No orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-[#A7AEC2] border-b border-white/10">
                <tr>
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Hostel / Room</th>
                  <th className="py-2.5 pr-4">COD Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 pr-4 font-display text-xs text-[#00D9FF]">
                      {o.orderCode}
                    </td>
                    <td className="py-3 pr-4">{o.customer?.name || 'Customer'}</td>
                    <td className="py-3 pr-4 text-xs text-[#A7AEC2]">
                      {o.deliveryInfo?.hostelName} • Rm {o.deliveryInfo?.roomNumber}
                    </td>
                    <td className="py-3 pr-4 font-bold">₹{o.totalAmount}</td>
                    <td className="py-3 text-xs font-heading text-[#A855F7]">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
