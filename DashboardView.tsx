import React from 'react';
import type { BakeryState, TabId, ViewMode } from '../types/bakery';
import { calculateFinancialSummary, formatRupiah } from '../utils/bakeryLogic';

interface DashboardViewProps {
  state: BakeryState;
  viewMode: ViewMode;
  onNavigate: (tab: TabId) => void;
  onOpenBrandModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  viewMode,
  onNavigate,
  onOpenBrandModal,
}) => {
  const summary = calculateFinancialSummary(state);
  const recentCashflow = state.cashflow.slice(0, 6);
  const lowStock = state.ingredients.filter((i) => Number(i.stock) <= Number(i.minStock));
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const isMobile = viewMode === 'mobile';

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-stone-500">{todayLabel}</p>
        <button
          type="button"
          onClick={onOpenBrandModal}
          className="text-xs font-semibold text-bakery-700 hover:underline"
        >
          Ubah Logo &amp; Nama Toko
        </button>
      </div>

      {/* KPI Cards */}
      <div
        className={`grid gap-3.5 ${
          isMobile ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-4'
        }`}
      >
        <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
          <p className="text-xs font-semibold text-stone-500">Uang Masuk</p>
          <p className="text-lg sm:text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            {formatRupiah(summary.cashIn)}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">POS, DP &amp; Pelunasan PO</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
          <p className="text-xs font-semibold text-stone-500">Uang Keluar</p>
          <p className="text-lg sm:text-2xl font-extrabold text-rose-600 mt-1 tabular-nums">
            {formatRupiah(summary.cashOut)}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">Nota Bahan, Aset &amp; Biaya</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
          <p className="text-xs font-semibold text-stone-500">Saldo Kas Bersih</p>
          <p className="text-lg sm:text-2xl font-extrabold text-stone-900 mt-1 tabular-nums">
            {formatRupiah(summary.netCash)}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">Akumulasi kas saat ini</p>
        </div>

        <div className="bg-bakery-50 rounded-2xl p-4 border border-bakery-200 shadow-sm">
          <p className="text-xs font-semibold text-bakery-800">Piutang PO Aktif</p>
          <p className="text-lg sm:text-2xl font-extrabold text-bakery-900 mt-1 tabular-nums">
            {formatRupiah(summary.poReceivable)}
          </p>
          <p className="text-xs text-bakery-700 mt-0.5 tabular-nums">
            {summary.unpaidPOCount} PO belum lunas
          </p>
        </div>
      </div>

      {/* Main Split Grid */}
      <div
        className={`grid gap-5 ${
          isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Mutasi Kas Terbaru */}
        <div
          className={`${
            isMobile ? '' : 'lg:col-span-7'
          } bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden`}
        >
          <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between">
            <h3 className="font-bold text-stone-900 text-sm">Mutasi Kas Terbaru</h3>
            <button
              type="button"
              onClick={() => onNavigate('cashflow')}
              className="text-xs font-semibold text-bakery-700 hover:underline"
            >
              Lihat Semua
            </button>
          </div>
          <div className="divide-y divide-stone-100">
            {recentCashflow.length === 0 ? (
              <p className="p-6 text-center text-xs text-stone-400">Belum ada mutasi kas.</p>
            ) : (
              recentCashflow.map((c) => (
                <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-stone-900 truncate">{c.category}</p>
                    <p className="text-xs text-stone-500 truncate">{c.note}</p>
                  </div>
                  <span
                    className={`text-xs font-extrabold whitespace-nowrap tabular-nums ${
                      c.type === 'masuk' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {c.type === 'masuk' ? '+' : '-'}
                    {formatRupiah(c.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock & Assets Summary */}
        <div className={`${isMobile ? '' : 'lg:col-span-5'} space-y-5`}>
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-stone-900 text-sm">Peringatan Bahan Menipis</h3>
              <button
                type="button"
                onClick={() => onNavigate('ingredients')}
                className="text-xs font-semibold text-bakery-700 hover:underline"
              >
                Restok Nota
              </button>
            </div>
            <div className="divide-y divide-stone-100">
              {lowStock.length === 0 ? (
                <p className="p-5 text-center text-xs text-emerald-700 font-medium">
                  Semua stok bahan baku aman.
                </p>
              ) : (
                lowStock.map((i) => (
                  <div key={i.id} className="px-5 py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-stone-900">{i.name}</p>
                      <p className="text-xs text-rose-600 font-semibold tabular-nums">
                        Sisa: {i.stock} {i.unit} · Min: {i.minStock}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('ingredients')}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold whitespace-nowrap"
                    >
                      Beli Bahan
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-stone-500">Total Nilai Aset Peralatan</p>
              <p className="text-lg font-extrabold text-stone-900 mt-0.5 tabular-nums">
                {formatRupiah(summary.totalAssetValue)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assets')}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 transition whitespace-nowrap"
            >
              Kelola Aset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
