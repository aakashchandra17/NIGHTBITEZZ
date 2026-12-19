import React, { useEffect, useState } from 'react';
import { Boxes, Plus, Minus, RefreshCw } from 'lucide-react';
import { adminApi } from '../../api/client';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [action, setAction] = useState('RESTOCK');
  const [quantity, setQuantity] = useState(10);
  const [threshold, setThreshold] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await adminApi.get('/inventory');
    setProducts(data.products || []);
    setTransactions(data.transactions || []);
    if (!selectedId && data.products?.length) {
      setSelectedId(data.products[0]._id);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.post('/inventory/adjust', {
        productId: selectedId,
        action,
        quantity: Number(quantity),
        ...(threshold !== '' ? { lowStockThreshold: Number(threshold) } : {}),
        reason: reason.trim(),
      });
      setReason('');
      setThreshold('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Inventory update failed');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-2xl">INVENTORY MANAGEMENT</h1>
        <p className="text-xs text-[#A7AEC2]">
          Stock automatically decreases on order and restores once on rejection/cancellation.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FF36C9]/15 border border-[#FF36C9]/40 text-xs text-[#FF36C9]">
          {error}
        </div>
      )}

      {/* Adjust Form */}
      <form
        onSubmit={handleAdjust}
        className="rounded-2xl bg-[#101426] border border-white/10 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div className="lg:col-span-2">
          <label className="block text-xs text-[#A7AEC2] mb-1">Product</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          >
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} (Stock: {p.stock})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Operation</label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          >
            <option value="RESTOCK">Add Stock (+)</option>
            <option value="REDUCTION">Reduce Stock (-)</option>
            <option value="SET">Set Exact Stock (=)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Quantity</label>
          <input
            type="number"
            min={0}
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A7AEC2] mb-1">Low-Stock Alert</label>
          <input
            type="number"
            min={0}
            placeholder="Optional"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#050610] border border-white/10 text-sm"
          />
        </div>

        <div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-[#00D9FF] text-[#050610] font-display font-bold text-xs tracking-wider"
          >
            APPLY
          </button>
        </div>

        <div className="sm:col-span-2 lg:col-span-6">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason / note (e.g., Midnight restock batch)"
            className="w-full px-3.5 py-2 rounded-xl bg-[#050610] border border-white/10 text-xs"
          />
        </div>
      </form>

      {/* Current Stock Table */}
      <div className="rounded-2xl bg-[#101426] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-[#A7AEC2] border-b border-white/10 bg-[#0B1020]">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Current Stock</th>
              <th className="p-4">Threshold</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((p) => {
              const out = p.stock <= 0;
              const low = !out && p.stock <= p.lowStockThreshold;
              return (
                <tr key={p._id}>
                  <td className="p-4 font-heading font-semibold">{p.name}</td>
                  <td className="p-4 font-display font-bold">{p.stock}</td>
                  <td className="p-4 text-[#A7AEC2]">{p.lowStockThreshold}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        out
                          ? 'bg-[#FF36C9]/20 text-[#FF36C9]'
                          : low
                          ? 'bg-[#FF762E]/20 text-[#FF762E]'
                          : 'bg-[#00D9FF]/20 text-[#00D9FF]'
                      }`}
                    >
                      {out ? 'OUT OF STOCK' : low ? 'LOW STOCK' : 'HEALTHY'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Stock Movement History */}
      <div className="rounded-2xl bg-[#101426] border border-white/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-sm tracking-wider flex items-center gap-2">
            <Boxes className="w-4 h-4 text-[#A855F7]" />
            STOCK MOVEMENT HISTORY
          </h2>
          <button
            type="button"
            onClick={load}
            className="text-xs text-[#00D9FF] flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#A7AEC2] border-b border-white/10">
              <tr>
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Delta</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="py-2.5 pr-4 text-[#A7AEC2]">
                    {new Date(t.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold">{t.product?.name || 'Product'}</td>
                  <td className="py-2.5 pr-4 text-[#A855F7]">{t.type}</td>
                  <td
                    className={`py-2.5 pr-4 font-bold ${
                      t.quantityDelta >= 0 ? 'text-emerald-400' : 'text-[#FF36C9]'
                    }`}
                  >
                    {t.quantityDelta >= 0 ? `+${t.quantityDelta}` : t.quantityDelta}
                  </td>
                  <td className="py-2.5 pr-4">
                    {t.previousStock} → <strong>{t.newStock}</strong>
                  </td>
                  <td className="py-2.5 text-[#A7AEC2]">{t.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
