import React, { useState } from 'react';
import type { POStatus, PreOrder, ViewMode } from '../types/bakery';
import { formatRupiah } from '../utils/bakeryLogic';

interface PreOrderViewProps {
  preorders: PreOrder[];
  viewMode: ViewMode;
  onOpenNewPO: () => void;
  onUpdateStatus: (poId: string, status: POStatus) => void;
  onPrintReceipt: (po: PreOrder) => void;
  onOpenPayPO: (poId: string) => void;
}

const PO_STATUSES: POStatus[] = [
  'Menunggu',
  'Diproses',
  'Siap Diambil',
  'Terkirim',
  'Selesai',
  'Dibatalkan',
];

export const PreOrderView: React.FC<PreOrderViewProps> = ({
  preorders,
  viewMode,
  onOpenNewPO,
  onUpdateStatus,
  onPrintReceipt,
  onOpenPayPO,
}) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = preorders.filter(
    (p) =>
      (statusFilter === 'all' || p.status === statusFilter) &&
      (p.customer.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="po-filter-status">
            Filter status PO
          </label>
          <select
            id="po-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium"
          >
            <option value="all">Semua Status</option>
            {PO_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="po-search">
            Cari pelanggan atau ID PO
          </label>
          <input
            id="po-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pelanggan / ID PO..."
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs w-44 sm:w-56"
          />
        </div>
        <button
          type="button"
          onClick={onOpenNewPO}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold shadow-sm transition whitespace-nowrap"
        >
          + Buat Pre-Order Baru
        </button>
      </div>

      <div className={`grid gap-4 ${viewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {filtered.length === 0 ? (
          <div className="col-span-full py-10 text-center text-xs text-stone-400 bg-white rounded-2xl border border-stone-200">
            Tidak ada data Pre-Order.
          </div>
        ) : (
          filtered.map((po) => {
            const remain = Math.max(0, Number(po.total) - Number(po.paidAmount));
            const isPaid = remain === 0;
            return (
              <div
                key={po.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-extrabold text-stone-900 text-sm font-mono">{po.id}</span>
                      <span aria-hidden="true" className="text-stone-300">
                        ·
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          isPaid ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isPaid ? 'LUNAS' : `Sisa ${formatRupiah(remain)}`}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-stone-700 mt-0.5">
                      {po.customer} {po.phone ? `· ${po.phone}` : ''}
                    </p>
                    <p className="text-xs text-bakery-700 font-semibold tabular-nums">
                      Ambil: {po.dueDate}
                      {po.stockDeducted && (
                        <span className="text-emerald-700 font-semibold"> · Stok terpotong</span>
                      )}
                    </p>
                  </div>
                  <select
                    aria-label={`Ubah status ${po.id}`}
                    value={po.status}
                    onChange={(e) => onUpdateStatus(po.id, e.target.value as POStatus)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-xs font-semibold"
                  >
                    {PO_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-stone-50 rounded-xl p-2.5 space-y-1 text-xs">
                  {po.items.map((it) => (
                    <div key={it.id} className="flex justify-between gap-2">
                      <span>
                        {it.name} x{it.qty}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(it.price * it.qty)}
                      </span>
                    </div>
                  ))}
                  {po.note && (
                    <p className="text-xs text-amber-800 pt-1 border-t border-stone-200">
                      Catatan: {po.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-extrabold text-stone-900 tabular-nums">
                    Total: {formatRupiah(po.total)}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPrintReceipt(po)}
                      className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 whitespace-nowrap"
                    >
                      Cetak Nota
                    </button>
                    {!isPaid && po.status !== 'Dibatalkan' && (
                      <button
                        type="button"
                        onClick={() => onOpenPayPO(po.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Bayar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
