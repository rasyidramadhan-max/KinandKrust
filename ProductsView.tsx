import React from 'react';
import type { Product } from '../types/bakery';
import { formatRupiah } from '../utils/bakeryLogic';
import { ProductImage } from './ProductImage';

interface ProductsViewProps {
  products: Product[];
  onOpenNewProduct: () => void;
  onOpenEditProduct: (id: string) => void;
  onOpenBOMModal: (id: string) => void;
  onDeleteProduct: (id: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onOpenNewProduct,
  onOpenEditProduct,
  onOpenBOMModal,
  onDeleteProduct,
}) => {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div>
          <h3 className="font-bold text-stone-900 text-sm">Daftar Produk Bakery</h3>
          <p className="text-xs text-stone-500">
            Semua produk menggunakan foto, harga jual, HPP, dan resep BOM
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewProduct}
          className="px-4 py-2.5 rounded-xl bg-bakery-600 hover:bg-bakery-700 text-white text-xs font-semibold shadow-sm transition shrink-0 whitespace-nowrap"
        >
          + Tambah Produk
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 text-xs text-stone-500 border-b border-stone-200">
                <th className="py-3 px-5 font-semibold">Produk</th>
                <th className="py-3 px-4 font-semibold">Kategori</th>
                <th className="py-3 px-4 font-semibold text-right">HPP</th>
                <th className="py-3 px-4 font-semibold text-right">Harga Jual</th>
                <th className="py-3 px-4 font-semibold text-center">Stok</th>
                <th className="py-3 px-5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-stone-400">
                    Belum ada produk. Tambahkan produk pertama Anda.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const margin = Number(p.price) - Number(p.cost);
                  return (
                    <tr key={p.id} className="hover:bg-stone-50">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={p.image}
                            alt={p.name}
                            className="w-11 h-11 rounded-xl object-cover border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-stone-900 text-xs sm:text-sm">{p.name}</p>
                            <p className="text-xs text-stone-400 tabular-nums">
                              Laba: {formatRupiah(margin)} · {(p.bom || []).length} bahan BOM
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-600">{p.category}</td>
                      <td className="py-3 px-4 text-right text-xs text-stone-600 tabular-nums">
                        {formatRupiah(p.cost)}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-bold text-stone-900 tabular-nums">
                        {formatRupiah(p.price)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            p.stock > 5 ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => onOpenBOMModal(p.id)}
                          className="text-xs font-semibold text-bakery-700 hover:underline"
                        >
                          Resep
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEditProduct(p.id)}
                          className="text-xs font-semibold text-stone-600 hover:text-stone-900"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
