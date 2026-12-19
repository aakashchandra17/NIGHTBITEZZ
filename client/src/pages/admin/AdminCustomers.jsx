import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    adminApi.get('/customers').then((res) => setCustomers(res.data.customers || []));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-black text-2xl">CUSTOMERS</h1>
          <p className="text-xs text-[#A7AEC2]">
            Registered hostel students and their COD order activity.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-[#101426] border border-white/10 text-xs font-display flex items-center gap-2">
          <Users className="w-4 h-4 text-[#00D9FF]" />
          {customers.length} Players
        </div>
      </div>

      <div className="rounded-2xl bg-[#101426] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-[#A7AEC2] border-b border-white/10 bg-[#0B1020]">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Default Hostel</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spent</th>
              <th className="p-4">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="p-4 font-heading font-semibold">{c.name}</td>
                <td className="p-4 text-xs text-[#A7AEC2]">{c.email || c.phone}</td>
                <td className="p-4 text-xs">
                  {c.defaultHostel?.name
                    ? `${c.defaultHostel.name} (${c.defaultRoom || '-'})`
                    : 'Not set'}
                </td>
                <td className="p-4 font-bold">{c.orderCount}</td>
                <td className="p-4 font-display text-[#00D9FF]">₹{c.totalSpent}</td>
                <td className="p-4 text-xs text-[#A7AEC2]">
                  {new Date(c.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
