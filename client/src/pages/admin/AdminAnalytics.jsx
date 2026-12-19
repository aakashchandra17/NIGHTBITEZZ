import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { adminApi } from '../../api/client';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.get('/analytics').then((res) => setData(res.data));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-2xl">REVENUE ANALYTICS</h1>
        <p className="text-xs text-[#A7AEC2]">14-day COD sales telemetry and top hostel zones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
          <h2 className="font-display font-bold text-sm tracking-wider mb-4">
            14-DAY REVENUE TREND (INR)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.dailyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="_id" stroke="#A7AEC2" fontSize={11} />
                <YAxis stroke="#A7AEC2" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1020',
                    borderColor: '#00D9FF',
                    borderRadius: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00D9FF"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#A855F7' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
          <h2 className="font-display font-bold text-sm tracking-wider mb-4">
            TOP SNACKS BY REVENUE
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.topProducts || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#A7AEC2" fontSize={10} />
                <YAxis stroke="#A7AEC2" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1020',
                    borderColor: '#A855F7',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="#FF762E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
        <h2 className="font-display font-bold text-sm tracking-wider mb-4">HOSTEL BREAKDOWN</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(data?.hostelBreakdown || []).map((h) => (
            <div key={h._id} className="p-4 rounded-xl bg-[#050610] border border-white/10">
              <p className="font-heading font-bold text-sm text-white">{h._id}</p>
              <p className="text-xs text-[#A7AEC2] mt-1">{h.orders} orders</p>
              <p className="font-display font-bold text-lg text-[#00D9FF] mt-2">₹{h.revenue}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
