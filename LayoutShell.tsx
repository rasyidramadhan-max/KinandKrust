import React from 'react';
import {
  LayoutGrid,
  ShoppingCart,
  CalendarDays,
  Wallet,
  Flame,
  Package,
  ClipboardList,
  CircleDollarSign,
  Building2,
  Database,
  RefreshCw,
  Pencil,
  Monitor,
  Smartphone,
  Plus,
} from 'lucide-react';
import type { BrandSettings, TabId, ViewMode } from '../types/bakery';
import { DEFAULT_BRAND_LOGO_SVG } from '../utils/bakeryLogic';

interface LayoutShellProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  brand: BrandSettings;
  unpaidCount: number;
  syncStatusLabel: string;
  syncing: boolean;
  onSyncNow: () => void;
  onOpenBrandModal: () => void;
  onOpenNewPO: () => void;
  children: React.ReactNode;
}

const PAGE_META: Record<TabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Ringkasan arus kas, piutang PO, bahan menipis, dan nilai aset',
  },
  pos: {
    title: 'Kasir (POS)',
    subtitle: 'Penjualan langsung di etalase dengan cetak struk',
  },
  preorder: {
    title: 'Pre-Order (PO)',
    subtitle: 'Kelola pesanan terjadwal, DP, dan status pengerjaan',
  },
  settlement: {
    title: 'Pelunasan PO',
    subtitle: 'Pantau piutang PO dan catat cicilan atau pelunasan',
  },
  production: {
    title: 'Produksi & BOM',
    subtitle: 'Pilih PO yang diproduksi, potong stok bahan, tambah stok produk',
  },
  products: {
    title: 'Katalog Produk',
    subtitle: 'Kelola produk berbasis foto, HPP, harga jual, dan resep BOM',
  },
  ingredients: {
    title: 'Bahan Baku & Nota',
    subtitle: 'Stok dapur & input pembelian berdasarkan harga aktual nota',
  },
  cashflow: {
    title: 'Arus Kas',
    subtitle: 'Pencatatan uang masuk & keluar lengkap dengan export CSV',
  },
  assets: {
    title: 'Aset & Inventaris',
    subtitle: 'Daftar peralatan oven, mixer, showcase, dan kondisi aset',
  },
  appscript: {
    title: 'Apps Script & Sheets',
    subtitle: 'Launch Web App & sinkronisasi database ke Google Sheets',
  },
};

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'pos', label: 'Kasir (POS)', icon: ShoppingCart },
  { id: 'preorder', label: 'Pre-Order (PO)', icon: CalendarDays },
  { id: 'settlement', label: 'Pelunasan PO', icon: Wallet },
  { id: 'production', label: 'Produksi & BOM', icon: Flame },
  { id: 'products', label: 'Katalog Produk', icon: Package },
  { id: 'ingredients', label: 'Bahan Baku & Nota', icon: ClipboardList },
  { id: 'cashflow', label: 'Arus Kas', icon: CircleDollarSign },
  { id: 'assets', label: 'Aset & Inventaris', icon: Building2 },
];

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeTab,
  onSelectTab,
  viewMode,
  onChangeViewMode,
  brand,
  unpaidCount,
  syncStatusLabel,
  syncing,
  onSyncNow,
  onOpenBrandModal,
  onOpenNewPO,
  children,
}) => {
  const isMobilePreview = viewMode === 'mobile';
  const meta = PAGE_META[activeTab];
  const logoSrc = brand.logo || DEFAULT_BRAND_LOGO_SVG;

  return (
    <div className={isMobilePreview ? 'min-h-screen bg-stone-800' : 'min-h-screen bg-stone-100'}>
      <div
        className={
          isMobilePreview
            ? 'max-w-[430px] mx-auto min-h-screen bg-stone-100 shadow-2xl relative flex flex-col'
            : 'min-h-screen flex flex-col'
        }
      >
        {/* Desktop Sidebar */}
        {!isMobilePreview && (
          <aside className="hidden lg:flex lg:flex-col w-64 fixed inset-y-0 left-0 bg-stone-900 text-stone-200 border-r border-stone-800 z-30">
            <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-stone-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={logoSrc}
                  alt={`Logo ${brand.name}`}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover border border-stone-700 shrink-0 bg-bakery-500"
                />
                <div className="min-w-0">
                  <h1 className="font-bold text-sm text-white leading-tight tracking-tight truncate">
                    {brand.name}
                  </h1>
                  <p className="text-[11px] text-stone-400 truncate">
                    {brand.subtitle || 'ERP Bakery, PO & POS'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenBrandModal}
                aria-label="Ubah logo dan profil toko"
                title="Ganti Logo & Nama Toko"
                className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition shrink-0"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            <nav aria-label="Menu utama" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-bakery-600 text-white shadow-sm'
                        : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'settlement' && unpaidCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-600 text-white tabular-nums">
                        {unpaidCount}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => onSelectTab('appscript')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'appscript'
                      ? 'bg-bakery-600 text-white shadow-sm'
                      : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                  }`}
                >
                  <Database className="w-4 h-4 shrink-0" />
                  <span>Apps Script & Sheets</span>
                </button>
              </div>
            </nav>

            <div className="p-4 border-t border-stone-800 bg-stone-950/60 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-400">Status Cloud</span>
                <span className="font-semibold text-stone-200">{syncStatusLabel}</span>
              </div>
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 disabled:opacity-60 text-xs font-semibold text-stone-200 transition flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Menyinkronkan...' : 'Sinkronisasi Sekarang'}</span>
              </button>
            </div>
          </aside>
        )}

        {/* Main Content Wrapper */}
        <div
          className={`flex-1 flex flex-col min-w-0 ${
            isMobilePreview ? 'pb-20' : 'lg:pl-64 pb-20 lg:pb-8'
          }`}
        >
          {/* Sticky Top Header */}
          <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onOpenBrandModal}
                aria-label="Ubah logo dan profil toko"
                className={`${isMobilePreview ? 'flex' : 'flex lg:hidden'} shrink-0`}
              >
                <img
                  src={logoSrc}
                  alt={`Logo ${brand.name}`}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-xl object-cover border border-stone-200 bg-bakery-500"
                />
              </button>
              <div className="min-w-0">
                <p
                  className={`${
                    isMobilePreview ? 'block' : 'block lg:hidden'
                  } text-[11px] font-bold text-bakery-700 truncate leading-none mb-0.5`}
                >
                  {brand.name}
                </p>
                <h2 className="text-base sm:text-xl font-bold text-stone-900 leading-tight truncate">
                  {meta.title}
                </h2>
                {!isMobilePreview && (
                  <p className="hidden sm:block text-xs text-stone-500 truncate">{meta.subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Pilih tipe tampilan"
                className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200"
              >
                <button
                  type="button"
                  aria-label="Mode Desktop"
                  onClick={() => onChangeViewMode('desktop')}
                  aria-pressed={viewMode === 'desktop'}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                    viewMode === 'desktop'
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span className={isMobilePreview ? 'hidden' : 'hidden sm:inline'}>Desktop</span>
                </button>
                <button
                  type="button"
                  aria-label="Mode Handphone"
                  onClick={() => onChangeViewMode('mobile')}
                  aria-pressed={viewMode === 'mobile'}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                    viewMode === 'mobile'
                      ? 'bg-bakery-600 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className={isMobilePreview ? 'hidden' : 'hidden sm:inline'}>HP</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenNewPO}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold shadow-sm transition whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>PO Baru</span>
              </button>
            </div>
          </header>

          {/* Mobile / Compact Quick Module Bar */}
          <div
            className={`${
              isMobilePreview ? 'flex' : 'flex lg:hidden'
            } bg-white border-b border-stone-200 px-3 py-2 items-center gap-1.5 overflow-x-auto`}
          >
            {[
              { id: 'products' as TabId, label: 'Produk' },
              { id: 'ingredients' as TabId, label: 'Bahan & Nota' },
              { id: 'settlement' as TabId, label: 'Pelunasan PO' },
              { id: 'cashflow' as TabId, label: 'Arus Kas' },
              { id: 'assets' as TabId, label: 'Aset' },
              { id: 'appscript' as TabId, label: 'Apps Script' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  activeTab === item.id
                    ? 'bg-bakery-600 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-7xl w-full mx-auto">{children}</main>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Navigasi bawah"
          className={`${
            isMobilePreview ? 'flex max-w-[430px] mx-auto' : 'flex lg:hidden'
          } fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 items-center justify-around shadow-lg`}
        >
          {[
            { id: 'dashboard' as TabId, label: 'Beranda', icon: LayoutGrid },
            { id: 'pos' as TabId, label: 'Kasir', icon: ShoppingCart },
            { id: 'preorder' as TabId, label: 'PO', icon: CalendarDays },
            { id: 'production' as TabId, label: 'Produksi', icon: Flame },
            { id: 'appscript' as TabId, label: 'Sheets', icon: Database },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-2.5 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'text-bakery-700 bg-bakery-50' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
