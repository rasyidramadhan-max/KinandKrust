import React, { useEffect, useState } from 'react';
import type {
  AssetCondition,
  AssetItem,
  BOMItem,
  BrandSettings,
  CashflowType,
  Ingredient,
  OrderItem,
  PaymentMethod,
  PreOrder,
  Product,
  ProductCategory,
  PurchaseItem,
  ReceiptData,
  ToastMessage,
} from '../types/bakery';
import {
  calculateBOMCost,
  DEFAULT_BRAND_LOGO_SVG,
  formatDate,
  formatRupiah,
  getProductFallbackImage,
} from '../utils/bakeryLogic';

function compressImageFile(file: File, maxSize: number, cb: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;
      if (w > h && w > maxSize) {
        h = Math.round((h * maxSize) / w);
        w = maxSize;
      } else if (h >= w && h > maxSize) {
        w = Math.round((w * maxSize) / h);
        h = maxSize;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', 0.78));
      }
    };
    if (typeof ev.target?.result === 'string') {
      img.src = ev.target.result;
    }
  };
  reader.readAsDataURL(file);
}

export const ToastContainer: React.FC<{ toasts: ToastMessage[] }> = ({ toasts }) => {
  const colors: Record<ToastMessage['type'], string> = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-stone-900 text-white',
  };
  return (
    <div
      aria-live="polite"
      className="fixed top-16 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-xs font-semibold ${colors[t.type]}`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
};

/* 1. Brand Settings Modal */
export const BrandModal: React.FC<{
  open: boolean;
  brand: BrandSettings;
  onClose: () => void;
  onSave: (brand: BrandSettings) => void;
}> = ({ open, brand, onClose, onSave }) => {
  const [name, setName] = useState(brand.name);
  const [subtitle, setSubtitle] = useState(brand.subtitle);
  const [address, setAddress] = useState(brand.address);
  const [logo, setLogo] = useState(brand.logo);

  useEffect(() => {
    if (open) {
      setName(brand.name);
      setSubtitle(brand.subtitle);
      setAddress(brand.address);
      setLogo(brand.logo);
    }
  }, [open, brand]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-brand-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-brand-title" className="font-bold text-stone-900 text-base">
            Profil Toko &amp; Logo Bakery
          </h3>
          <button
            type="button"
            aria-label="Tutup modal profil toko"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              name: name.trim() || 'BakeFlow Artisan Bakery',
              subtitle: subtitle.trim() || 'ERP Bakery, PO & POS',
              address: address.trim() || '-',
              logo: logo.trim() || DEFAULT_BRAND_LOGO_SVG,
            });
          }}
          className="space-y-3.5"
        >
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-stone-50 border border-stone-200">
            <img
              src={logo || DEFAULT_BRAND_LOGO_SVG}
              alt="Logo Preview"
              className="w-16 h-16 rounded-xl object-cover border border-stone-200 bg-white shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <label htmlFor="brand-logo-file" className="block text-xs font-semibold text-stone-600">
                Upload Foto Logo / URL
              </label>
              <input
                id="brand-logo-file"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) compressImageFile(f, 220, setLogo);
                }}
                className="block w-full text-xs text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-bakery-100 file:text-bakery-800 cursor-pointer"
              />
              <input
                type="text"
                aria-label="URL logo toko"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="Atau tempel URL logo..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="brand-name-input" className="block text-xs font-semibold text-stone-600 mb-1">
              Nama Toko / Bakery
            </label>
            <input
              id="brand-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>

          <div>
            <label htmlFor="brand-sub-input" className="block text-xs font-semibold text-stone-600 mb-1">
              Subjudul / Tagline
            </label>
            <input
              id="brand-sub-input"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div>
            <label htmlFor="brand-address-input" className="block text-xs font-semibold text-stone-600 mb-1">
              Alamat di Struk Belanja
            </label>
            <input
              id="brand-address-input"
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setLogo(DEFAULT_BRAND_LOGO_SVG)}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Reset Logo
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
              >
                Simpan Profil
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 2. Product Modal */
export const ProductModal: React.FC<{
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    image: string;
    name: string;
    category: ProductCategory;
    stock: number;
    cost: number;
    price: number;
  }) => void;
}> = ({ open, editingProduct, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Pastry');
  const [stock, setStock] = useState(10);
  const [cost, setCost] = useState(0);
  const [price, setPrice] = useState(0);
  const [image, setImage] = useState('');

  useEffect(() => {
    if (open) {
      if (editingProduct) {
        setName(editingProduct.name);
        setCategory(editingProduct.category);
        setStock(editingProduct.stock);
        setCost(editingProduct.cost);
        setPrice(editingProduct.price);
        setImage(editingProduct.image);
      } else {
        setName('');
        setCategory('Pastry');
        setStock(10);
        setCost(0);
        setPrice(0);
        setImage('');
      }
    }
  }, [open, editingProduct]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-product-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-product-title" className="font-bold text-stone-900 text-base">
            {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h3>
          <button
            type="button"
            aria-label="Tutup modal produk"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              id: editingProduct?.id,
              image: image.trim() || getProductFallbackImage(name.trim()),
              name: name.trim(),
              category,
              stock: Math.max(0, Number(stock)),
              cost: Math.max(0, Number(cost)),
              price: Math.max(0, Number(price)),
            });
          }}
          className="space-y-3.5"
        >
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-stone-50 border border-stone-200">
            <img
              src={image || getProductFallbackImage(name || 'Produk')}
              alt="Preview Produk"
              className="w-16 h-16 rounded-xl object-cover border border-stone-200 bg-white shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="prod-img-file" className="block text-xs font-semibold text-stone-600">
                  Foto Produk
                </label>
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Reset
                </button>
              </div>
              <input
                id="prod-img-file"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) compressImageFile(f, 360, setImage);
                }}
                className="block w-full text-xs text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-bakery-100 file:text-bakery-800 cursor-pointer"
              />
              <input
                type="text"
                aria-label="URL foto produk"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Atau tempel URL foto..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-name-input" className="block text-xs font-semibold text-stone-600 mb-1">
              Nama Produk
            </label>
            <input
              id="prod-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prod-cat-input" className="block text-xs font-semibold text-stone-600 mb-1">
                Kategori
              </label>
              <select
                id="prod-cat-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                <option value="Roti">Roti</option>
                <option value="Pastry">Pastry</option>
                <option value="Kue">Kue</option>
                <option value="Minuman">Minuman</option>
              </select>
            </div>
            <div>
              <label htmlFor="prod-stock-input" className="block text-xs font-semibold text-stone-600 mb-1">
                Stok Etalase
              </label>
              <input
                id="prod-stock-input"
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prod-cost-input" className="block text-xs font-semibold text-stone-600 mb-1">
                HPP / Modal (Rp)
              </label>
              <input
                id="prod-cost-input"
                type="number"
                min={0}
                required
                value={cost}
                onChange={(e) => setCost(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prod-price-input" className="block text-xs font-semibold text-stone-600 mb-1">
                Harga Jual (Rp)
              </label>
              <input
                id="prod-price-input"
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 3. BOM Editor Modal */
export const BOMModal: React.FC<{
  open: boolean;
  product: Product | null;
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (productId: string, bom: BOMItem[], updateHPP: boolean) => void;
  onNotify: (msg: string, type: 'error' | 'info' | 'success') => void;
}> = ({ open, product, ingredients, onClose, onSave, onNotify }) => {
  const [tempBOM, setTempBOM] = useState<BOMItem[]>([]);
  const [ingId, setIngId] = useState(ingredients[0]?.id || '');
  const [qty, setQty] = useState('');
  const [updateHPP, setUpdateHPP] = useState(true);

  useEffect(() => {
    if (open && product) {
      setTempBOM(product.bom ? product.bom.map((b) => ({ ...b })) : []);
      setIngId(ingredients[0]?.id || '');
      setQty('');
      setUpdateHPP(true);
    }
  }, [open, product, ingredients]);

  if (!open || !product) return null;

  const estCost = calculateBOMCost(tempBOM, ingredients);

  const handleAdd = () => {
    const numQty = Number(qty);
    if (!ingId || numQty <= 0) {
      onNotify('Masukkan takaran bahan yang valid.', 'error');
      return;
    }
    setTempBOM((prev) => {
      const idx = prev.findIndex((x) => x.ingredientId === ingId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ingredientId: ingId, qty: numQty };
        return next;
      }
      return [...prev, { ingredientId: ingId, qty: numQty }];
    });
    setQty('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-bom-title"
        className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 id="modal-bom-title" className="font-bold text-stone-900 text-base">
              Resep (BOM) per 1 Pcs
            </h3>
            <p className="text-xs text-bakery-700 font-semibold">{product.name}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal resep BOM"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-12 gap-2">
          <select
            aria-label="Pilih bahan baku"
            value={ingId}
            onChange={(e) => setIngId(e.target.value)}
            className="col-span-6 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
          >
            {ingredients.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.unit})
              </option>
            ))}
          </select>
          <input
            type="number"
            step="any"
            min="0.001"
            aria-label="Takaran bahan"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="Takaran"
            className="col-span-3 px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="col-span-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
          >
            + Tambah
          </button>
        </div>

        <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl max-h-52 overflow-y-auto">
          {tempBOM.length === 0 ? (
            <p className="p-4 text-center text-xs text-stone-400">Belum ada bahan pada resep.</p>
          ) : (
            tempBOM.map((item, idx) => {
              const ing = ingredients.find((i) => i.id === item.ingredientId);
              if (!ing) return null;
              return (
                <div
                  key={item.ingredientId}
                  className="px-3.5 py-2 flex items-center justify-between text-xs"
                >
                  <span>
                    <strong>{ing.name}</strong> — {item.qty} {ing.unit}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-stone-500 tabular-nums">
                      {formatRupiah(Number(ing.costPerUnit) * Number(item.qty))}
                    </span>
                    <button
                      type="button"
                      aria-label={`Hapus ${ing.name}`}
                      onClick={() => setTempBOM((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-600 font-bold"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between bg-bakery-50 p-3 rounded-xl text-xs">
          <span className="font-semibold text-bakery-900">Estimasi HPP Bahan (BOM):</span>
          <span className="font-extrabold text-bakery-800 text-sm tabular-nums">
            {formatRupiah(estCost)}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
          <input
            type="checkbox"
            checked={updateHPP}
            onChange={(e) => setUpdateHPP(e.target.checked)}
            className="rounded text-bakery-600"
          />
          Perbarui HPP Produk secara otomatis sesuai total BOM
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onSave(product.id, tempBOM, updateHPP)}
            className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
          >
            Simpan Resep
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. New Pre-Order Modal */
export const NewPOModal: React.FC<{
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSave: (params: {
    customer: string;
    phone: string;
    dueDate: string;
    note: string;
    items: OrderItem[];
    discount: number;
    dpAmount: number;
    dpMethod: PaymentMethod;
  }) => void;
  onNotify: (msg: string, type: 'error' | 'info' | 'success') => void;
}> = ({ open, products, onClose, onSave, onNotify }) => {
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [itemQty, setItemQty] = useState(1);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [dpAmount, setDpAmount] = useState(0);
  const [dpMethod, setDpMethod] = useState<PaymentMethod>('Transfer');

  useEffect(() => {
    if (open) {
      setCustomer('');
      setPhone('');
      setDueDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
      setNote('');
      setSelectedProdId(products[0]?.id || '');
      setItemQty(1);
      setItems([]);
      setDiscount(0);
      setDpAmount(0);
      setDpMethod('Transfer');
    }
  }, [open, products]);

  if (!open) return null;

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const total = Math.max(0, subtotal - Math.max(0, Number(discount) || 0));
  const remain = Math.max(0, total - Math.max(0, Number(dpAmount) || 0));

  const addItem = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    const q = Math.max(1, Number(itemQty) || 1);
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.id === prod.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + q };
        return next;
      }
      return [...prev, { id: prod.id, name: prod.name, price: Number(prod.price), qty: q }];
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-po-title"
        className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-po-title" className="font-bold text-stone-900 text-base">
            Buat Pre-Order (PO) Baru
          </h3>
          <button
            type="button"
            aria-label="Tutup modal Pre-Order"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (items.length === 0) {
              onNotify('Tambahkan minimal 1 item PO!', 'error');
              return;
            }
            onSave({
              customer,
              phone,
              dueDate,
              note,
              items,
              discount: Number(discount) || 0,
              dpAmount: Number(dpAmount) || 0,
              dpMethod,
            });
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="po-customer-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Nama Pelanggan
              </label>
              <input
                id="po-customer-in"
                type="text"
                required
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label htmlFor="po-phone-in" className="block text-xs font-semibold text-stone-600 mb-1">
                No. HP / WhatsApp
              </label>
              <input
                id="po-phone-in"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="po-due-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Tanggal Ambil / Kirim
              </label>
              <input
                id="po-due-in"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label htmlFor="po-note-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Catatan Pesanan
              </label>
              <input
                id="po-note-in"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Box pita / ucapan..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
            <p className="text-xs font-bold text-stone-700">Item Pesanan</p>
            <div className="grid grid-cols-12 gap-2">
              <select
                aria-label="Pilih produk pesanan"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="col-span-7 px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatRupiah(p.price)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                aria-label="Jumlah item PO"
                min={1}
                value={itemQty}
                onChange={(e) => setItemQty(Math.max(1, Number(e.target.value) || 1))}
                className="col-span-2 px-2.5 py-2 rounded-xl border border-stone-200 text-xs text-center tabular-nums"
              />
              <button
                type="button"
                onClick={addItem}
                className="col-span-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
              >
                + Item
              </button>
            </div>

            <div className="divide-y divide-stone-200 text-xs">
              {items.length === 0 ? (
                <p className="py-2 text-center text-stone-400">Belum ada item dipilih</p>
              ) : (
                items.map((it, idx) => (
                  <div key={it.id} className="py-1.5 flex items-center justify-between">
                    <span>
                      {it.name} <strong>x{it.qty}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(it.price * it.qty)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Hapus ${it.name}`}
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-600 font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="po-disc-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Diskon (Rp)
              </label>
              <input
                id="po-disc-in"
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="po-dp-in" className="block text-xs font-semibold text-stone-600 mb-1">
                DP Awal (Rp)
              </label>
              <input
                id="po-dp-in"
                type="number"
                min={0}
                value={dpAmount}
                onChange={(e) => setDpAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="po-dp-method" className="block text-xs font-semibold text-stone-600 mb-1">
                Metode DP
              </label>
              <select
                id="po-dp-method"
                value={dpMethod}
                onChange={(e) => setDpMethod(e.target.value as PaymentMethod)}
                className="w-full px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                <option value="Transfer">Transfer</option>
                <option value="QRIS">QRIS</option>
                <option value="Tunai">Tunai</option>
              </select>
            </div>
          </div>

          <div className="bg-bakery-50 p-3 rounded-xl flex items-center justify-between text-xs">
            <span>
              Total PO: <strong className="tabular-nums">{formatRupiah(total)}</strong>
            </span>
            <span className="text-rose-700">
              Sisa: <strong className="tabular-nums">{formatRupiah(remain)}</strong>
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
            >
              Simpan Pre-Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 5. Pay PO Modal */
export const PayPOModal: React.FC<{
  po: PreOrder | null;
  onClose: () => void;
  onSubmit: (poId: string, amount: number, method: PaymentMethod) => void;
}> = ({ po, onClose, onSubmit }) => {
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>('Transfer');

  const remaining = po ? Math.max(0, Number(po.total) - Number(po.paidAmount)) : 0;

  useEffect(() => {
    if (po) {
      setAmount(remaining);
      setMethod('Transfer');
    }
  }, [po, remaining]);

  if (!po) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-pay-po-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-pay-po-title" className="font-bold text-stone-900 text-base">
            Pelunasan / Cicilan PO
          </h3>
          <button
            type="button"
            aria-label="Tutup modal pelunasan PO"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(po.id, Number(amount), method);
          }}
          className="space-y-3.5"
        >
          <div className="p-3 bg-stone-50 rounded-xl text-xs space-y-1">
            <p className="font-bold text-stone-900">
              {po.id} — {po.customer}
            </p>
            <p className="text-rose-700 font-semibold tabular-nums">
              Sisa Tagihan: {formatRupiah(remaining)}
            </p>
          </div>

          <div>
            <label htmlFor="pay-po-amount" className="block text-xs font-semibold text-stone-600 mb-1">
              Nominal Bayar (Rp)
            </label>
            <input
              id="pay-po-amount"
              type="number"
              min={1}
              max={remaining}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-bold tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="pay-po-method" className="block text-xs font-semibold text-stone-600 mb-1">
              Metode Pembayaran
            </label>
            <select
              id="pay-po-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-xs"
            >
              <option value="Transfer">Transfer</option>
              <option value="QRIS">QRIS</option>
              <option value="Tunai">Tunai</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Simpan Pembayaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 6. Add Ingredient Modal */
export const IngredientModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    unit: string;
    stock: number;
    minStock: number;
    costPerUnit: number;
  }) => void;
}> = ({ open, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [stock, setStock] = useState(0);
  const [minStock, setMinStock] = useState(2);
  const [costPerUnit, setCostPerUnit] = useState(0);

  useEffect(() => {
    if (open) {
      setName('');
      setUnit('');
      setStock(0);
      setMinStock(2);
      setCostPerUnit(0);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-ing-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-ing-title" className="font-bold text-stone-900 text-base">
            Tambah Bahan Baku
          </h3>
          <button
            type="button"
            aria-label="Tutup modal bahan baku"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              name: name.trim(),
              unit: unit.trim(),
              stock: Number(stock),
              minStock: Number(minStock),
              costPerUnit: Number(costPerUnit),
            });
          }}
          className="space-y-3.5"
        >
          <div>
            <label htmlFor="ing-name-in" className="block text-xs font-semibold text-stone-600 mb-1">
              Nama Bahan
            </label>
            <input
              id="ing-name-in"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Tepung Protein Tinggi"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="ing-unit-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Satuan
              </label>
              <input
                id="ing-unit-in"
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="kg / gr / L"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label htmlFor="ing-stock-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Stok Awal
              </label>
              <input
                id="ing-stock-in"
                type="number"
                step="any"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="ing-min-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Stok Min.
              </label>
              <input
                id="ing-min-in"
                type="number"
                step="any"
                min={0}
                required
                value={minStock}
                onChange={(e) => setMinStock(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ing-cost-in" className="block text-xs font-semibold text-stone-600 mb-1">
              Harga Satuan Referensi (Rp)
            </label>
            <input
              id="ing-cost-in"
              type="number"
              min={0}
              required
              value={costPerUnit}
              onChange={(e) => setCostPerUnit(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
            >
              Simpan Bahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 7. Purchase Nota Modal */
export const PurchaseNotaModal: React.FC<{
  open: boolean;
  preselectIngId?: string;
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (params: {
    notaNo: string;
    date: string;
    supplier: string;
    extraFee: number;
    items: PurchaseItem[];
    updatePrice: boolean;
    recordCashflow: boolean;
  }) => void;
  onNotify: (msg: string, type: 'error' | 'info' | 'success') => void;
}> = ({ open, preselectIngId, ingredients, onClose, onSave, onNotify }) => {
  const [notaNo, setNotaNo] = useState('');
  const [date, setDate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [ingId, setIngId] = useState(ingredients[0]?.id || '');
  const [itemQty, setItemQty] = useState('');
  const [actualTotal, setActualTotal] = useState('');
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [extraFee, setExtraFee] = useState(0);
  const [updatePrice, setUpdatePrice] = useState(true);
  const [recordCashflow, setRecordCashflow] = useState(true);

  useEffect(() => {
    if (open) {
      setNotaNo('NOTA-' + Date.now().toString().slice(-5));
      setDate(new Date().toISOString().slice(0, 10));
      setSupplier('');
      setIngId(preselectIngId || ingredients[0]?.id || '');
      setItemQty('');
      setActualTotal('');
      setItems([]);
      setExtraFee(0);
      setUpdatePrice(true);
      setRecordCashflow(true);
    }
  }, [open, preselectIngId, ingredients]);

  if (!open) return null;

  const grandTotal =
    items.reduce((a, b) => a + b.actualTotal, 0) + Math.max(0, Number(extraFee) || 0);

  const handleAddItem = () => {
    const qtyNum = Number(itemQty);
    const totalNum = Number(actualTotal);
    const ing = ingredients.find((i) => i.id === ingId);
    if (!ing || qtyNum <= 0 || totalNum < 0 || actualTotal === '') {
      onNotify('Isi qty dan harga total aktual sesuai nota!', 'error');
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        ingredientId: ing.id,
        name: ing.name,
        unit: ing.unit,
        qty: qtyNum,
        actualTotal: totalNum,
        unitCost: Math.round(totalNum / qtyNum),
      },
    ]);
    setItemQty('');
    setActualTotal('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-nota-title"
        className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 id="modal-nota-title" className="font-bold text-stone-900 text-base">
              Input Pembelian Berdasarkan Nota
            </h3>
            <p className="text-xs text-stone-500">
              Masukkan harga total aktual sesuai nota belanja supplier
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal nota pembelian"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (items.length === 0) {
              onNotify('Tambahkan minimal 1 item pada nota!', 'error');
              return;
            }
            onSave({
              notaNo,
              date,
              supplier,
              extraFee: Number(extraFee) || 0,
              items,
              updatePrice,
              recordCashflow,
            });
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="nota-no-in" className="block text-xs font-semibold text-stone-600 mb-1">
                No. Nota
              </label>
              <input
                id="nota-no-in"
                type="text"
                required
                value={notaNo}
                onChange={(e) => setNotaNo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-mono"
              />
            </div>
            <div>
              <label htmlFor="nota-date-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Tanggal
              </label>
              <input
                id="nota-date-in"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label htmlFor="nota-supplier-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Supplier
              </label>
              <input
                id="nota-supplier-in"
                type="text"
                required
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="TBK Sinar Jaya"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
            <p className="text-xs font-bold text-stone-700">Tambah Item dari Nota</p>
            <div className="grid grid-cols-12 gap-2">
              <select
                aria-label="Pilih bahan nota"
                value={ingId}
                onChange={(e) => setIngId(e.target.value)}
                className="col-span-5 px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.unit})
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="any"
                min="0.01"
                aria-label="Qty beli"
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                placeholder="Qty"
                className="col-span-2 px-2 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                aria-label="Total harga nota item"
                value={actualTotal}
                onChange={(e) => setActualTotal(e.target.value)}
                placeholder="Total Rp"
                className="col-span-3 px-2 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
              <button
                type="button"
                aria-label="Tambah item ke nota"
                onClick={handleAddItem}
                className="col-span-2 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
              >
                +
              </button>
            </div>
            <div className="divide-y divide-stone-200 text-xs">
              {items.length === 0 ? (
                <p className="py-2 text-center text-stone-400">Tambahkan item belanja dari nota</p>
              ) : (
                items.map((it, idx) => (
                  <div key={`${it.ingredientId}-${idx}`} className="py-1.5 flex items-center justify-between">
                    <span>
                      {it.name} <strong>{it.qty} {it.unit}</strong>{' '}
                      <span className="text-stone-400 tabular-nums">
                        ({formatRupiah(it.unitCost)}/{it.unit})
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold tabular-nums">{formatRupiah(it.actualTotal)}</span>
                      <button
                        type="button"
                        aria-label={`Hapus ${it.name}`}
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-600 font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label htmlFor="nota-fee-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Ongkir / Biaya Lain (Rp)
              </label>
              <input
                id="nota-fee-in"
                type="number"
                min={0}
                value={extraFee}
                onChange={(e) => setExtraFee(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-right">
              <p className="text-[11px] font-semibold text-emerald-700">Total Aktual Nota</p>
              <p className="text-base font-extrabold text-emerald-900 tabular-nums">
                {formatRupiah(grandTotal)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-stone-600">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={updatePrice}
                onChange={(e) => setUpdatePrice(e.target.checked)}
                className="rounded text-bakery-600"
              />
              Update harga satuan bahan baku sesuai harga aktual nota
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={recordCashflow}
                onChange={(e) => setRecordCashflow(e.target.checked)}
                className="rounded text-bakery-600"
              />
              Catat otomatis sebagai Uang Keluar di Arus Kas
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Simpan Nota &amp; Tambah Stok
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 8. Manual Cashflow Modal */
export const CashflowModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (data: { type: CashflowType; category: string; amount: number; note: string }) => void;
}> = ({ open, onClose, onSave }) => {
  const [type, setType] = useState<CashflowType>('keluar');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setType('keluar');
      setCategory('');
      setAmount('');
      setNote('');
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-cf-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-cf-title" className="font-bold text-stone-900 text-base">
            Catat Arus Kas Manual
          </h3>
          <button
            type="button"
            aria-label="Tutup modal arus kas"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              type,
              category: category.trim(),
              amount: Number(amount),
              note: note.trim(),
            });
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cf-type-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Jenis
              </label>
              <select
                id="cf-type-in"
                value={type}
                onChange={(e) => setType(e.target.value as CashflowType)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                <option value="keluar">Uang Keluar</option>
                <option value="masuk">Uang Masuk</option>
              </select>
            </div>
            <div>
              <label htmlFor="cf-cat-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Kategori
              </label>
              <input
                id="cf-cat-in"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Listrik / Gas / Modal"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cf-amt-in" className="block text-xs font-semibold text-stone-600 mb-1">
              Nominal (Rp)
            </label>
            <input
              id="cf-amt-in"
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-bold tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="cf-note-in" className="block text-xs font-semibold text-stone-600 mb-1">
              Keterangan
            </label>
            <input
              id="cf-note-in"
              type="text"
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Rincian transaksi..."
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
            >
              Simpan Mutasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 9. Asset Modal */
export const AssetModal: React.FC<{
  open: boolean;
  editingAsset: AssetItem | null;
  onClose: () => void;
  onSave: (
    data: Omit<AssetItem, 'id'> & { id?: string },
    recordCashflow: boolean
  ) => void;
}> = ({ open, editingAsset, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Peralatan Dapur');
  const [condition, setCondition] = useState<AssetCondition>('Baik');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [location, setLocation] = useState('');
  const [recordCashflow, setRecordCashflow] = useState(false);

  useEffect(() => {
    if (open) {
      if (editingAsset) {
        setName(editingAsset.name);
        setCategory(editingAsset.category);
        setCondition(editingAsset.condition);
        setQty(editingAsset.qty);
        setPrice(String(editingAsset.price));
        setPurchaseDate(editingAsset.purchaseDate || '');
        setLocation(editingAsset.location || '');
        setRecordCashflow(false);
      } else {
        setName('');
        setCategory('Peralatan Dapur');
        setCondition('Baik');
        setQty(1);
        setPrice('');
        setPurchaseDate(new Date().toISOString().slice(0, 10));
        setLocation('');
        setRecordCashflow(false);
      }
    }
  }, [open, editingAsset]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-asset-title"
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 id="modal-asset-title" className="font-bold text-stone-900 text-base">
            {editingAsset ? 'Edit Data Aset' : 'Tambah Aset Baru'}
          </h3>
          <button
            type="button"
            aria-label="Tutup modal aset"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(
              {
                id: editingAsset?.id,
                name: name.trim(),
                category,
                condition,
                qty: Math.max(1, Number(qty) || 1),
                price: Math.max(0, Number(price) || 0),
                purchaseDate,
                location: location.trim(),
              },
              recordCashflow
            );
          }}
          className="space-y-3.5"
        >
          <div>
            <label htmlFor="asset-name-in" className="block text-xs font-semibold text-stone-600 mb-1">
              Nama Aset / Peralatan
            </label>
            <input
              id="asset-name-in"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Oven Deck 2 Loyang"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="asset-cat-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Kategori
              </label>
              <select
                id="asset-cat-in"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                <option value="Peralatan Dapur">Peralatan Dapur</option>
                <option value="Elektronik & Pendingin">Elektronik &amp; Pendingin</option>
                <option value="Furnitur & Etalase">Furnitur &amp; Etalase</option>
                <option value="Kendaraan">Kendaraan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label htmlFor="asset-cond-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Kondisi
              </label>
              <select
                id="asset-cond-in"
                value={condition}
                onChange={(e) => setCondition(e.target.value as AssetCondition)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              >
                <option value="Baik">Baik</option>
                <option value="Perlu Perawatan">Perlu Perawatan</option>
                <option value="Rusak">Rusak</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="asset-qty-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Jumlah (Unit)
              </label>
              <input
                id="asset-qty-in"
                type="number"
                min={1}
                required
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="asset-price-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Harga per Unit (Rp)
              </label>
              <input
                id="asset-price-in"
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="asset-date-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Tanggal Beli
              </label>
              <input
                id="asset-date-in"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label htmlFor="asset-loc-in" className="block text-xs font-semibold text-stone-600 mb-1">
                Lokasi
              </label>
              <input
                id="asset-loc-in"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Dapur Utama / Kasir"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>
          </div>

          {!editingAsset && (
            <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
              <input
                type="checkbox"
                checked={recordCashflow}
                onChange={(e) => setRecordCashflow(e.target.checked)}
                className="rounded text-bakery-600"
              />
              Catat pembelian aset sebagai Uang Keluar di Arus Kas
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold"
            >
              Simpan Aset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 10. Receipt Print Modal */
export const ReceiptModal: React.FC<{
  receipt: ReceiptData | null;
  brand: BrandSettings;
  onClose: () => void;
}> = ({ receipt, brand, onClose }) => {
  if (!receipt) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Struk Transaksi"
        className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
      >
        <div id="print-area" className="text-xs font-mono space-y-2.5 text-stone-800">
          <div className="text-center border-b border-dashed border-stone-300 pb-2.5">
            <img
              src={brand.logo || DEFAULT_BRAND_LOGO_SVG}
              alt="Logo"
              className="w-10 h-10 rounded-xl object-cover mx-auto mb-1.5"
            />
            <p className="font-bold text-sm">{brand.name}</p>
            <p className="text-[11px] text-stone-500">{brand.address}</p>
          </div>
          <div className="text-[11px] space-y-0.5">
            <p>
              No: <strong>{receipt.id}</strong> ({receipt.title})
            </p>
            <p>Tgl: {formatDate(receipt.date)}</p>
            <p>Pelanggan: {receipt.customer}</p>
            <p>Metode: {receipt.payment}</p>
          </div>
          <div className="border-y border-dashed border-stone-300 py-2 space-y-1">
            {receipt.items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2">
                <span>
                  {it.name} x{it.qty}
                </span>
                <span className="tabular-nums">{formatRupiah(it.price * it.qty)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRupiah(receipt.subtotal)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="flex justify-between">
                <span>Diskon</span>
                <span className="tabular-nums">-{formatRupiah(receipt.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-xs pt-1 border-t border-stone-200">
              <span>TOTAL</span>
              <span className="tabular-nums">{formatRupiah(receipt.total)}</span>
            </div>
            {receipt.paidAmount !== undefined && (
              <>
                <div className="flex justify-between">
                  <span>Terbayar</span>
                  <span className="tabular-nums">{formatRupiah(receipt.paidAmount)}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Sisa</span>
                  <span className="tabular-nums">
                    {formatRupiah(Math.max(0, receipt.total - receipt.paidAmount))}
                  </span>
                </div>
              </>
            )}
          </div>
          <p className="text-center text-[11px] text-stone-400 pt-2">
            Terima kasih telah berbelanja!
          </p>
        </div>

        <div className="no-print flex gap-2 pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold"
          >
            Cetak Struk
          </button>
        </div>
      </div>
    </div>
  );
};

/* 11. Confirmation Modal */
export const ConfirmModal: React.FC<{
  confirmState: { title: string; message: string; onConfirm: () => void } | null;
  onClose: () => void;
}> = ({ confirmState, onClose }) => {
  if (!confirmState) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
      >
        <h3 id="confirm-modal-title" className="font-bold text-stone-900 text-base">
          {confirmState.title}
        </h3>
        <p className="text-xs text-stone-600">{confirmState.message}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              const fn = confirmState.onConfirm;
              onClose();
              fn();
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};
