import React, { useState } from 'react';
import type { OrderItem, PaymentMethod, Product, ViewMode } from '../types/bakery';
import { formatRupiah } from '../utils/bakeryLogic';
import { ProductImage } from './ProductImage';

interface POSViewProps {
  products: Product[];
  cart: OrderItem[];
  viewMode: ViewMode;
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (idx: number, delta: number) => void;
  onClearCart: () => void;
  onCheckout: (params: {
    customer: string;
    payment: PaymentMethod;
    discount: number;
    cashReceived: number;
  }) => boolean;
}

const CATEGORIES = ['Semua', 'Roti', 'Pastry', 'Kue', 'Minuman'] as const;

export const POSView: React.FC<POSViewProps> = ({
  products,
  cart,
  viewMode,
  onAddToCart,
  onUpdateCartQty,
  onClearCart,
  onCheckout,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [customer, setCustomer] = useState('');
  const [discount, setDiscount] = useState(0);
  const [payment, setPayment] = useState<PaymentMethod>('Tunai');
  const [cashReceived, setCashReceived] = useState('');

  const filtered = products.filter(
    (p) =>
      (category === 'Semua' || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const subtotal = cart.reduce((a, c) => a + c.price * c.qty, 0);
  const safeDiscount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - safeDiscount);
  const receivedNum = Number(cashReceived) || 0;
  const change = Math.max(0, receivedNum - total);

  const handleCheckout = () => {
    const ok = onCheckout({
      customer,
      payment,
      discount: safeDiscount,
      cashReceived: receivedNum,
    });
    if (ok) {
      setCustomer('');
      setDiscount(0);
      setCashReceived('');
    }
  };

  const isMobile = viewMode === 'mobile';

  return (
    <section
      className={`grid gap-5 ${
        isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
      }`}
    >
      {/* Left: Product Catalog */}
      <div className={`${isMobile ? '' : 'lg:col-span-7 xl:col-span-8'} space-y-4`}>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <label className="flex-1">
            <span className="sr-only">Cari produk kasir</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari roti, pastry, kue..."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-bakery-500"
            />
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap transition ${
                  category === cat
                    ? 'bg-bakery-600 text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid gap-3.5 ${
            isMobile ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filtered.length === 0 ? (
            <div className="col-span-full py-10 text-center text-xs text-stone-400 bg-white rounded-2xl border border-stone-200">
              Produk tidak ditemukan.
            </div>
          ) : (
            filtered.map((p) => {
              const out = Number(p.stock) <= 0;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={out}
                  onClick={() => onAddToCart(p.id)}
                  className={`text-left bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:border-bakery-400 hover:shadow-md active:scale-[0.98] transition flex flex-col ${
                    out ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <div className="relative w-full h-28 bg-stone-100 overflow-hidden">
                    <ProductImage
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums shadow-sm ${
                        out ? 'bg-rose-600 text-white' : 'bg-white/95 text-stone-800'
                      }`}
                    >
                      {out ? 'Habis' : `Stok: ${p.stock}`}
                    </span>
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-bold text-stone-900 text-xs leading-snug line-clamp-2">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5">{p.category}</p>
                    </div>
                    <p className="font-extrabold text-bakery-700 text-xs sm:text-sm mt-2 tabular-nums">
                      {formatRupiah(p.price)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Cart & Checkout */}
      <div className={isMobile ? '' : 'lg:col-span-5 xl:col-span-4'}>
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-4 space-y-4 sticky top-20">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-bold text-stone-900 text-sm">Keranjang Kasir</h3>
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Kosongkan
            </button>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="py-6 text-center text-xs text-stone-400">
                Klik foto produk untuk menambah pesanan
              </p>
            ) : (
              cart.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 bg-stone-50 p-2.5 rounded-xl"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-stone-900 text-xs truncate">{c.name}</p>
                    <p className="text-xs text-stone-500 tabular-nums">{formatRupiah(c.price)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Kurangi ${c.name}`}
                      onClick={() => onUpdateCartQty(idx, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-200 font-bold text-xs hover:bg-stone-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-xs tabular-nums">{c.qty}</span>
                    <button
                      type="button"
                      aria-label={`Tambah ${c.name}`}
                      onClick={() => onUpdateCartQty(idx, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-200 font-bold text-xs hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-stone-100 text-xs">
            <div>
              <label htmlFor="pos-customer" className="block text-stone-500 font-semibold mb-1">
                Nama Pelanggan
              </label>
              <input
                id="pos-customer"
                type="text"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Pelanggan Umum"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-bakery-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="pos-discount" className="block text-stone-500 font-semibold mb-1">
                  Diskon (Rp)
                </label>
                <input
                  id="pos-discount"
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-bakery-500"
                />
              </div>
              <div>
                <label htmlFor="pos-payment" className="block text-stone-500 font-semibold mb-1">
                  Metode Bayar
                </label>
                <select
                  id="pos-payment"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-bakery-500"
                >
                  <option value="Tunai">Tunai</option>
                  <option value="QRIS">QRIS</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </div>
            </div>

            {payment === 'Tunai' && (
              <div>
                <label
                  htmlFor="pos-cash-received"
                  className="block text-stone-500 font-semibold mb-1"
                >
                  Uang Diterima (Rp)
                </label>
                <input
                  id="pos-cash-received"
                  type="number"
                  min={0}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="Masukkan nominal tunai..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-bakery-500"
                />
                <p className="text-xs font-semibold text-emerald-700 mt-1 tabular-nums">
                  Kembalian: {formatRupiah(change)}
                </p>
              </div>
            )}
          </div>

          <div className="bg-stone-50 rounded-xl p-3 space-y-1 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-stone-900 text-sm pt-1 border-t border-stone-200">
              <span>Total Bayar</span>
              <span className="tabular-nums">{formatRupiah(total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="w-full py-3 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white font-bold text-sm shadow-sm transition"
          >
            Bayar &amp; Cetak Struk
          </button>
        </div>
      </div>
    </section>
  );
};
