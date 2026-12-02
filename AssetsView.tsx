import React, { useState } from 'react';
import type { AssetItem, ViewMode } from '../types/bakery';
import { formatRupiah } from '../utils/bakeryLogic';

interface AssetsViewProps {
  assets: AssetItem[];
  viewMode: ViewMode;
  onOpenNewAsset: () => void;
  onOpenEditAsset: (id: string) => void;
  onDeleteAsset: (id: string) => void;
  onExportCSV: () => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  viewMode,
  onOpenNewAsset,
  onOpenEditAsset,
  onDeleteAsset,
  onExportCSV,
}) => {
  const [catFilter, setCatFilter] = useState('all');
  const [condFilter, setCondFilter] = useState('all');
  const [search, setSearch] = useState('');

  const totalValue = assets.reduce((acc, a) => acc + Number(a.price) * Number(a.qty), 0);
  const totalUnits = assets.reduce((acc, a) => acc + Number(a.qty), 0);
  const goodCount = assets
    .filter((a) => a.condition === 'Baik')
    .reduce((acc, a) => acc + Number(a.qty), 0);
  const issueCount = assets
    .filter((a) => a.condition !== 'Baik')
    .reduce((acc, a) => acc + Number(a.qty), 0);

  const filtered = assets.filter(
    (a) =>
      (catFilter === 'all' || a.category === catFilter) &&
      (condFilter === 'all' || a.condition === condFilter) &&
      (a.name.toLowerCase().includes(search.toLowerCase()) ||
        (a.location || '').toLowerCase().includes(search.toLowerCase()))
  );

  const condColor: Record<string, string> = {
    Baik: 'text-emerald-700',
    'Perlu Perawatan': 'text-amber-700',
    Rusak: 'text-rose-600',
  };

  return (
    <section className="space-y-5">
      <div
        className={`grid gap-3.5 ${
          viewMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-4'
        }`}
      >
        <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
          <p className="text-xs font-semibold text-stone-500">Total Nilai Aset</p>
          <p className="text-lg sm:text-2xl font-extrabold text-stone-900 mt-1 tabular-nums">
            {formatRupiah(totalValue)}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">Nilai perolehan aset</p>
        </div>
        <div className="bg-bakery-50 rounded-2xl p-4 border border-bakery-200 shadow-sm">
          <p className="text-xs font-semibold text-bakery-800">Total Unit Aset</p>
          <p className="text-lg sm:text-2xl font-extrabold text-bakery-900 mt-1 tabular-nums">
            {totalUnits} Unit
          </p>
          <p className="text-xs text-bakery-700 mt-0.5 tabular-nums">
            {assets.length} jenis peralatan
          </p>
        </div>
        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 shadow-sm">
          <p className="text-xs font-semibold text-emerald-800">Kondisi Baik</p>
          <p className="text-lg sm:text-2xl font-extrabold text-emerald-900 mt-1 tabular-nums">
            {goodCount} Unit
          </p>
          <p className="text-xs text-emerald-700 mt-0.5">Siap operasional</p>
        </div>
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">Perawatan / Rusak</p>
          <p className="text-lg sm:text-2xl font-extrabold text-amber-900 mt-1 tabular-nums">
            {issueCount} Unit
          </p>
          <p className="text-xs text-amber-700 mt-0.5">Perlu pengecekan</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="asset-filter-cat">
            Filter kategori aset
          </label>
          <select
            id="asset-filter-cat"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium"
          >
            <option value="all">Semua Kategori</option>
            <option value="Peralatan Dapur">Peralatan Dapur</option>
            <option value="Elektronik & Pendingin">Elektronik &amp; Pendingin</option>
            <option value="Furnitur & Etalase">Furnitur &amp; Etalase</option>
            <option value="Kendaraan">Kendaraan</option>
            <option value="Lainnya">Lainnya</option>
          </select>
          <label className="sr-only" htmlFor="asset-filter-cond">
            Filter kondisi aset
          </label>
          <select
            id="asset-filter-cond"
            value={condFilter}
            onChange={(e) => setCondFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium"
          >
            <option value="all">Semua Kondisi</option>
            <option value="Baik">Baik</option>
            <option value="Perlu Perawatan">Perlu Perawatan</option>
            <option value="Rusak">Rusak</option>
          </select>
          <label className="sr-only" htmlFor="asset-search">
            Cari nama aset atau lokasi
          </label>
          <input
            id="asset-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama aset / lokasi..."
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs w-44 sm:w-52"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportCSV}
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold transition whitespace-nowrap"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenNewAsset}
            className="px-4 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold shadow-sm transition whitespace-nowrap"
          >
            + Tambah Aset
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 text-xs text-stone-500 border-b border-stone-200">
                <th className="py-3 px-5 font-semibold">Nama Aset &amp; Lokasi</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold text-center">Qty</th>
                <th className="py-3 px-4 font-semibold">Tgl Beli</th>
                <th className="py-3 px-4 font-semibold text-right">Nilai Aset</th>
                <th className="py-3 px-4 font-semibold text-center">Kondisi</th>
                <th className="py-3 px-5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-stone-400">
                    Tidak ada data aset yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-stone-50">
                    <td className="py-3 px-5">
                      <p className="font-bold text-stone-900 text-xs sm:text-sm">{a.name}</p>
                      <p className="text-xs text-stone-400">
                        <span className="font-mono">{a.id}</span> · {a.location || '-'}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600">{a.category}</td>
                    <td className="py-3 px-4 text-center font-bold text-xs tabular-nums">{a.qty}</td>
                    <td className="py-3 px-4 text-xs text-stone-500 whitespace-nowrap tabular-nums">
                      {a.purchaseDate || '-'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <p className="font-bold text-xs text-stone-900 tabular-nums">
                        {formatRupiah(Number(a.price) * Number(a.qty))}
                      </p>
                      {a.qty > 1 && (
                        <p className="text-[11px] text-stone-400 tabular-nums">
                          {formatRupiah(a.price)}/unit
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`text-xs font-bold ${
                          condColor[a.condition] || 'text-stone-600'
                        }`}
                      >
                        {a.condition}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => onOpenEditAsset(a.id)}
                        className="text-xs font-semibold text-stone-600 hover:text-stone-900"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAsset(a.id)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
