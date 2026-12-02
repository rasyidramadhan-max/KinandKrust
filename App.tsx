/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AppScriptView } from './components/AppScriptView';
import { AssetsView } from './components/AssetsView';
import { CashflowView } from './components/CashflowView';
import { DashboardView } from './components/DashboardView';
import { IngredientsView } from './components/IngredientsView';
import { LayoutShell } from './components/LayoutShell';
import {
  AssetModal,
  BOMModal,
  BrandModal,
  CashflowModal,
  ConfirmModal,
  IngredientModal,
  NewPOModal,
  PayPOModal,
  ProductModal,
  PurchaseNotaModal,
  ReceiptModal,
  ToastContainer,
} from './components/Modals';
import { POSView } from './components/POSView';
import { PreOrderView } from './components/PreOrderView';
import { ProductionView } from './components/ProductionView';
import { ProductsView } from './components/ProductsView';
import { SettlementView } from './components/SettlementView';
import type {
  AssetItem,
  BakeryState,
  OrderItem,
  POStatus,
  Product,
  ReceiptData,
  TabId,
  ToastMessage,
  ViewMode,
} from './types/bakery';
import {
  calculateBOMCost,
  createPreOrder,
  executeProductionBatch,
  GAS_AUTO_KEY,
  GAS_URL_KEY,
  getDefaultState,
  normalizeLoadedState,
  processPOSCheckout,
  recordPOPayment,
  recordPurchaseNota,
  rollbackProductionBatch,
  STORAGE_KEY,
  updatePOStatus,
  VIEW_MODE_KEY,
} from './utils/bakeryLogic';
import {
  isNativeGasEnvironment,
  pullStateFromGas,
  pushStateToGas,
  testGasConnection,
} from './utils/gasClient';

function loadInitialState(): BakeryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeLoadedState(JSON.parse(raw) as Partial<BakeryState>);
    }
  } catch {
    // fallback to default state
  }
  return getDefaultState();
}

function loadInitialViewMode(): ViewMode {
  const saved = localStorage.getItem(VIEW_MODE_KEY);
  if (saved === 'desktop' || saved === 'mobile') return saved;
  return typeof window !== 'undefined' && window.innerWidth < 1024 ? 'mobile' : 'desktop';
}

export default function App() {
  const [state, setState] = useState<BakeryState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [viewMode, setViewMode] = useState<ViewMode>(() => loadInitialViewMode());
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [gasUrl, setGasUrl] = useState<string>(() => localStorage.getItem(GAS_URL_KEY) || '');
  const [autoSync, setAutoSync] = useState<boolean>(
    () => localStorage.getItem(GAS_AUTO_KEY) === 'true'
  );
  const [syncing, setSyncing] = useState(false);

  // Modal States
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [bomProductId, setBomProductId] = useState<string | null>(null);
  const [newPOOpen, setNewPOOpen] = useState(false);
  const [payPOId, setPayPOId] = useState<string | null>(null);
  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [notaModalState, setNotaModalState] = useState<{ open: boolean; preselectIngId?: string }>({
    open: false,
  });
  const [cashflowModalOpen, setCashflowModalOpen] = useState(false);
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = String(Date.now() + Math.random());
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    document.title = `${state.brand.name} — ERP Bakery & POS`;
  }, [state.brand.name]);

  const handleSync = useCallback(
    async (mode: 'push' | 'pull', silent = false, targetState?: BakeryState) => {
      const isNative = isNativeGasEnvironment();
      if (!isNative && !gasUrl.trim()) {
        if (!silent) notify('Masukkan URL Google Apps Script terlebih dahulu.', 'error');
        return;
      }

      setSyncing(true);
      try {
        if (!silent) {
          notify(
            mode === 'push'
              ? 'Mengirim data ke Google Sheets...'
              : 'Mengambil data dari Google Sheets...',
            'info'
          );
        }

        if (mode === 'push') {
          const res = await pushStateToGas(gasUrl, targetState || state);
          if (res.status === 'success') {
            if (!silent) notify(res.message || 'Data tersimpan ke Google Sheets!', 'success');
          } else if (!silent) {
            notify(res.message || 'Sinkronisasi gagal.', 'error');
          }
        } else {
          const res = await pullStateFromGas(gasUrl);
          if (res.status === 'success' && res.data) {
            const hasCloudData =
              (res.data.products && res.data.products.length > 0) ||
              (res.data.ingredients && res.data.ingredients.length > 0);
            if (hasCloudData) {
              const merged = normalizeLoadedState({ ...state, ...res.data });
              setState(merged);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
              if (!silent) notify('Data berhasil dimuat dari Google Sheets!', 'success');
            } else if (!silent) {
              notify('Sheet masih kosong. Klik Push untuk mengirim data awal.', 'info');
            }
          } else if (!silent) {
            notify(res.message || 'Gagal membaca data dari Google Sheets.', 'error');
          }
        }
      } catch (err) {
        if (!silent) {
          notify(
            'Sinkronisasi gagal: ' + (err instanceof Error ? err.message : 'Network error'),
            'error'
          );
        }
      } finally {
        setSyncing(false);
      }
    },
    [gasUrl, state, notify]
  );

  // Pull automatically when running natively inside Google Apps Script
  useEffect(() => {
    if (isNativeGasEnvironment()) {
      void handleSync('pull', true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commitState = useCallback(
    (nextState: BakeryState, triggerAutoSync = true) => {
      setState(nextState);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        notify('Gagal menyimpan data lokal (penyimpanan penuh).', 'error');
      }
      if (triggerAutoSync && (isNativeGasEnvironment() || (autoSync && gasUrl.trim()))) {
        void handleSync('push', true, nextState);
      }
    },
    [autoSync, gasUrl, handleSync, notify]
  );

  const handleChangeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem(VIEW_MODE_KEY, mode);
    notify(`Tampilan diubah ke Mode ${mode === 'mobile' ? 'Handphone' : 'Desktop'}.`, 'info');
  };

  const unpaidCount = state.preorders.filter(
    (p) => p.status !== 'Dibatalkan' && Number(p.total) - Number(p.paidAmount) > 0
  ).length;

  const syncStatusLabel = isNativeGasEnvironment()
    ? 'GAS Native'
    : gasUrl
      ? 'Cloud Aktif'
      : 'Lokal';

  const downloadCSV = (csvText: string, filename: string) => {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify(`File ${filename} berhasil diunduh.`, 'success');
  };

  // POS Handlers
  const handleAddToCart = (productId: string) => {
    const p = state.products.find((x) => x.id === productId);
    if (!p || p.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === productId);
      if (existing) {
        if (existing.qty >= p.stock) {
          notify('Melebihi stok etalase!', 'error');
          return prev;
        }
        return prev.map((c) => (c.id === productId ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { id: p.id, name: p.name, price: Number(p.price), qty: 1 }];
    });
  };

  const handleUpdateCartQty = (idx: number, delta: number) => {
    const item = cart[idx];
    if (!item) return;
    const prod = state.products.find((p) => p.id === item.id);
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== idx));
    } else if (prod && nextQty > prod.stock) {
      notify('Stok etalase tidak mencukupi.', 'error');
    } else {
      setCart((prev) => prev.map((c, i) => (i === idx ? { ...c, qty: nextQty } : c)));
    }
  };

  const handleCheckoutPOS = (params: {
    customer: string;
    payment: 'Tunai' | 'QRIS' | 'Transfer';
    discount: number;
    cashReceived: number;
  }) => {
    const res = processPOSCheckout(state, {
      cart,
      customer: params.customer,
      payment: params.payment,
      discount: params.discount,
      cashReceived: params.payment === 'Tunai' ? params.cashReceived : undefined,
    });
    if (!res.ok) {
      notify(res.error, 'error');
      return false;
    }
    const itemsSnapshot = cart.map((c) => ({ ...c }));
    commitState(res.state);
    setReceipt({
      title: 'STRUK KASIR',
      id: res.saleId,
      date: new Date().toISOString(),
      customer: params.customer.trim() || 'Pelanggan Umum',
      payment: params.payment,
      items: itemsSnapshot,
      subtotal: res.subtotal,
      discount: res.discount,
      total: res.total,
    });
    setCart([]);
    notify(`Transaksi ${res.saleId} berhasil!`, 'success');
    return true;
  };

  const bomProduct = state.products.find((p) => p.id === bomProductId) || null;
  const payPO = state.preorders.find((p) => p.id === payPOId) || null;

  return (
    <>
      <ToastContainer toasts={toasts} />

      <LayoutShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        viewMode={viewMode}
        onChangeViewMode={handleChangeViewMode}
        brand={state.brand}
        unpaidCount={unpaidCount}
        syncStatusLabel={syncStatusLabel}
        syncing={syncing}
        onSyncNow={() => void handleSync('push')}
        onOpenBrandModal={() => setBrandModalOpen(true)}
        onOpenNewPO={() => setNewPOOpen(true)}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            viewMode={viewMode}
            onNavigate={setActiveTab}
            onOpenBrandModal={() => setBrandModalOpen(true)}
          />
        )}

        {activeTab === 'pos' && (
          <POSView
            products={state.products}
            cart={cart}
            viewMode={viewMode}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onClearCart={() => setCart([])}
            onCheckout={handleCheckoutPOS}
          />
        )}

        {activeTab === 'preorder' && (
          <PreOrderView
            preorders={state.preorders}
            viewMode={viewMode}
            onOpenNewPO={() => setNewPOOpen(true)}
            onUpdateStatus={(poId, status: POStatus) => {
              const res = updatePOStatus(state, { poId, status });
              if (!res.ok) {
                notify(res.error, 'error');
                return;
              }
              commitState(res.state);
              if (res.stockChanged === 'deducted') {
                notify(`Status ${poId} diubah ke ${status} & stok produk terpotong!`, 'success');
              } else if (res.stockChanged === 'restored') {
                notify(`Status ${poId} diubah ke ${status} & stok produk dikembalikan.`, 'info');
              } else {
                notify(`Status ${poId} diubah ke ${status}.`, 'info');
              }
            }}
            onPrintReceipt={(po) =>
              setReceipt({
                title: 'NOTA PRE-ORDER',
                id: po.id,
                date: po.orderDate,
                customer: `${po.customer} (Ambil: ${po.dueDate})`,
                payment: po.paidAmount >= po.total ? 'LUNAS' : 'DP / CICILAN',
                items: po.items,
                subtotal: po.subtotal,
                discount: po.discount,
                total: po.total,
                paidAmount: po.paidAmount,
              })
            }
            onOpenPayPO={(id) => setPayPOId(id)}
          />
        )}

        {activeTab === 'settlement' && (
          <SettlementView
            preorders={state.preorders}
            viewMode={viewMode}
            onOpenPayPO={(id) => setPayPOId(id)}
          />
        )}

        {activeTab === 'production' && (
          <ProductionView
            products={state.products}
            ingredients={state.ingredients}
            preorders={state.preorders}
            productions={state.productions}
            viewMode={viewMode}
            onExecuteProduction={(params) => {
              const res = executeProductionBatch(state, params);
              if (!res.ok) {
                notify(res.error, 'error');
                return false;
              }
              commitState(res.state);
              notify(
                `Batch ${res.batch.id}: +${res.batch.qty} pcs ${res.batch.productName} selesai & bahan terpotong!`,
                'success'
              );
              return true;
            }}
            onRollbackBatch={(batchId) =>
              setConfirmState({
                title: 'Batalkan Batch Produksi?',
                message:
                  'Stok bahan baku akan dikembalikan ke gudang dan stok produk akan dikurangi.',
                onConfirm: () => {
                  commitState(rollbackProductionBatch(state, batchId));
                  notify(`Batch ${batchId} berhasil dibatalkan.`, 'info');
                },
              })
            }
            onMarkPOReady={(poId) => {
              commitState({
                ...state,
                preorders: state.preorders.map((p) =>
                  p.id === poId ? { ...p, status: 'Siap Diambil' } : p
                ),
              });
              notify(`Status ${poId} diubah menjadi "Siap Diambil"!`, 'success');
            }}
            onOpenBOMModal={(id) => setBomProductId(id)}
          />
        )}

        {activeTab === 'products' && (
          <ProductsView
            products={state.products}
            onOpenNewProduct={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            onOpenEditProduct={(id) => {
              const p = state.products.find((x) => x.id === id) || null;
              setEditingProduct(p);
              setProductModalOpen(true);
            }}
            onOpenBOMModal={(id) => setBomProductId(id)}
            onDeleteProduct={(id) =>
              setConfirmState({
                title: 'Hapus Produk?',
                message: 'Produk akan dihapus dari katalog.',
                onConfirm: () => {
                  commitState({
                    ...state,
                    products: state.products.filter((x) => x.id !== id),
                  });
                  notify('Produk dihapus.', 'info');
                },
              })
            }
          />
        )}

        {activeTab === 'ingredients' && (
          <IngredientsView
            ingredients={state.ingredients}
            purchases={state.purchases}
            onOpenNewIngredient={() => setIngredientModalOpen(true)}
            onOpenPurchaseNota={(preselectIngId) =>
              setNotaModalState({ open: true, preselectIngId })
            }
            onDeleteIngredient={(id) =>
              setConfirmState({
                title: 'Hapus Bahan Baku?',
                message: 'Bahan ini akan dihapus dari daftar gudang.',
                onConfirm: () => {
                  commitState({
                    ...state,
                    ingredients: state.ingredients.filter((x) => x.id !== id),
                  });
                  notify('Bahan baku dihapus.', 'info');
                },
              })
            }
          />
        )}

        {activeTab === 'cashflow' && (
          <CashflowView
            cashflow={state.cashflow}
            viewMode={viewMode}
            onOpenNewCashflow={() => setCashflowModalOpen(true)}
            onExportCSV={() => {
              const headers = ['ID', 'Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal'];
              const rows = state.cashflow.map((c) => [
                c.id,
                c.date,
                c.type,
                `"${c.category}"`,
                `"${c.note.replace(/"/g, '""')}"`,
                c.amount,
              ]);
              downloadCSV(
                [headers.join(','), ...rows.map((r) => r.join(','))].join('\n'),
                `arus-kas-bakery-${new Date().toISOString().slice(0, 10)}.csv`
              );
            }}
          />
        )}

        {activeTab === 'assets' && (
          <AssetsView
            assets={state.assets}
            viewMode={viewMode}
            onOpenNewAsset={() => {
              setEditingAsset(null);
              setAssetModalOpen(true);
            }}
            onOpenEditAsset={(id) => {
              setEditingAsset(state.assets.find((x) => x.id === id) || null);
              setAssetModalOpen(true);
            }}
            onDeleteAsset={(id) =>
              setConfirmState({
                title: 'Hapus Aset?',
                message: 'Data aset ini akan dihapus dari daftar inventaris.',
                onConfirm: () => {
                  commitState({
                    ...state,
                    assets: state.assets.filter((x) => x.id !== id),
                  });
                  notify('Aset dihapus.', 'info');
                },
              })
            }
            onExportCSV={() => {
              const headers = [
                'ID',
                'Nama Aset',
                'Kategori',
                'Qty',
                'Harga Satuan',
                'Total Nilai',
                'Tgl Beli',
                'Kondisi',
                'Lokasi',
              ];
              const rows = state.assets.map((a) => [
                a.id,
                `"${a.name}"`,
                `"${a.category}"`,
                a.qty,
                a.price,
                a.qty * a.price,
                a.purchaseDate || '',
                `"${a.condition}"`,
                `"${a.location || ''}"`,
              ]);
              downloadCSV(
                [headers.join(','), ...rows.map((r) => r.join(','))].join('\n'),
                `daftar-aset-bakery-${new Date().toISOString().slice(0, 10)}.csv`
              );
            }}
          />
        )}

        {activeTab === 'appscript' && (
          <AppScriptView
            state={state}
            gasUrl={gasUrl}
            autoSync={autoSync}
            viewMode={viewMode}
            syncing={syncing}
            onSaveConfig={(url, auto) => {
              const trimmed = url.trim();
              setGasUrl(trimmed);
              setAutoSync(auto);
              localStorage.setItem(GAS_URL_KEY, trimmed);
              localStorage.setItem(GAS_AUTO_KEY, auto ? 'true' : 'false');
              notify('Pengaturan Google Apps Script disimpan!', 'success');
            }}
            onTestConnection={async (url) => {
              const res = await testGasConnection(url);
              if (res.status === 'success') {
                notify(res.message || 'Koneksi ke Google Apps Script berhasil!', 'success');
              } else {
                notify(res.message || 'Koneksi gagal.', 'error');
              }
            }}
            onSync={(mode) => handleSync(mode)}
            onResetDemo={() =>
              setConfirmState({
                title: 'Reset Data Demo?',
                message:
                  'Seluruh data lokal akan dikembalikan ke data contoh awal bakery.',
                onConfirm: () => {
                  const fresh = getDefaultState();
                  commitState(fresh);
                  setCart([]);
                  notify('Data demo berhasil direset.', 'info');
                },
              })
            }
            onNotify={notify}
          />
        )}
      </LayoutShell>

      {/* Modals */}
      <BrandModal
        open={brandModalOpen}
        brand={state.brand}
        onClose={() => setBrandModalOpen(false)}
        onSave={(brand) => {
          commitState({ ...state, brand });
          setBrandModalOpen(false);
          notify('Logo & nama toko berhasil diperbarui!', 'success');
        }}
      />

      <ProductModal
        open={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSave={(data) => {
          if (data.id) {
            commitState({
              ...state,
              products: state.products.map((p) => (p.id === data.id ? { ...p, ...data } : p)),
            });
            notify('Produk diperbarui!', 'success');
          } else {
            const newProd: Product = {
              id: 'PRD-' + Date.now().toString().slice(-4),
              image: data.image,
              name: data.name,
              category: data.category,
              cost: data.cost,
              price: data.price,
              stock: data.stock,
              bom: [],
            };
            commitState({ ...state, products: [newProd, ...state.products] });
            notify('Produk baru ditambahkan!', 'success');
          }
          setProductModalOpen(false);
        }}
      />

      <BOMModal
        open={bomProduct !== null}
        product={bomProduct}
        ingredients={state.ingredients}
        onClose={() => setBomProductId(null)}
        onSave={(productId, bom, updateHPP) => {
          commitState({
            ...state,
            products: state.products.map((p) => {
              if (p.id !== productId) return p;
              return {
                ...p,
                bom,
                cost: updateHPP ? Math.round(calculateBOMCost(bom, state.ingredients)) : p.cost,
              };
            }),
          });
          setBomProductId(null);
          notify('Resep BOM disimpan!', 'success');
        }}
        onNotify={notify}
      />

      <NewPOModal
        open={newPOOpen}
        products={state.products}
        onClose={() => setNewPOOpen(false)}
        onSave={(params) => {
          const res = createPreOrder(state, params);
          if (!res.ok) {
            notify(res.error, 'error');
            return;
          }
          commitState(res.state);
          setNewPOOpen(false);
          notify(`Pre-Order ${res.po.id} berhasil dibuat!`, 'success');
        }}
        onNotify={notify}
      />

      <PayPOModal
        po={payPO}
        onClose={() => setPayPOId(null)}
        onSubmit={(poId, amount, method) => {
          const res = recordPOPayment(state, { poId, amount, method });
          if (!res.ok) {
            notify(res.error, 'error');
            return;
          }
          commitState(res.state);
          setPayPOId(null);
          notify(`Pembayaran untuk ${poId} tercatat!`, 'success');
        }}
      />

      <IngredientModal
        open={ingredientModalOpen}
        onClose={() => setIngredientModalOpen(false)}
        onSave={(data) => {
          commitState({
            ...state,
            ingredients: [
              { id: 'BHN-' + Date.now().toString().slice(-4), ...data },
              ...state.ingredients,
            ],
          });
          setIngredientModalOpen(false);
          notify('Bahan baku baru ditambahkan!', 'success');
        }}
      />

      <PurchaseNotaModal
        open={notaModalState.open}
        preselectIngId={notaModalState.preselectIngId}
        ingredients={state.ingredients}
        onClose={() => setNotaModalState({ open: false })}
        onSave={(params) => {
          const res = recordPurchaseNota(state, params);
          if (!res.ok) {
            notify(res.error, 'error');
            return;
          }
          commitState(res.state);
          setNotaModalState({ open: false });
          notify(`Nota ${params.notaNo} tersimpan & stok bahan bertambah!`, 'success');
        }}
        onNotify={notify}
      />

      <CashflowModal
        open={cashflowModalOpen}
        onClose={() => setCashflowModalOpen(false)}
        onSave={(data) => {
          commitState({
            ...state,
            cashflow: [
              {
                id: 'CF-' + Date.now().toString().slice(-6),
                date: new Date().toISOString(),
                ...data,
              },
              ...state.cashflow,
            ],
          });
          setCashflowModalOpen(false);
          notify('Mutasi kas berhasil dicatat!', 'success');
        }}
      />

      <AssetModal
        open={assetModalOpen}
        editingAsset={editingAsset}
        onClose={() => setAssetModalOpen(false)}
        onSave={(data, recordCashflow) => {
          if (data.id) {
            commitState({
              ...state,
              assets: state.assets.map((a) => (a.id === data.id ? { ...a, ...data } : a)),
            });
            notify('Data aset diperbarui!', 'success');
          } else {
            const newId = 'AST-' + Date.now().toString().slice(-4);
            const nextAssets = [{ id: newId, ...data }, ...state.assets];
            const total = data.price * data.qty;
            const nextCashflow =
              recordCashflow && total > 0
                ? [
                    {
                      id: 'CF-' + Date.now().toString().slice(-6),
                      date: new Date().toISOString(),
                      type: 'keluar' as const,
                      category: 'Pembelian Aset',
                      note: `Beli Aset #${newId} - ${data.name} (${data.qty} unit)`,
                      amount: total,
                    },
                    ...state.cashflow,
                  ]
                : state.cashflow;
            commitState({ ...state, assets: nextAssets, cashflow: nextCashflow });
            notify('Aset baru ditambahkan!', 'success');
          }
          setAssetModalOpen(false);
        }}
      />

      <ReceiptModal
        receipt={receipt}
        brand={state.brand}
        onClose={() => setReceipt(null)}
      />

      <ConfirmModal
        confirmState={confirmState}
        onClose={() => setConfirmState(null)}
      />
    </>
  );
}
