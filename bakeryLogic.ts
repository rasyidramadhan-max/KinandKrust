import type {
  BakeryState,
  BOMItem,
  Ingredient,
  OrderItem,
  PaymentMethod,
  POStatus,
  PreOrder,
  Product,
  ProductionBatch,
  ProductionMaterial,
  PurchaseItem,
} from '../types/bakery';

export const STORAGE_KEY = 'bakeflow_erp_v4_data';
export const GAS_URL_KEY = 'bakeflow_erp_gas_url';
export const GAS_AUTO_KEY = 'bakeflow_erp_gas_autosync';
export const VIEW_MODE_KEY = 'bakeflow_erp_view_mode';

export const DEFAULT_BRAND_LOGO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#c96429"/><text x="60" y="72" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="44" fill="#ffffff">BF</text></svg>`
  );

export function getProductFallbackImage(name: string): string {
  const initials = (name || 'Produk')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  const safeName = (name || 'Produk').replace(/[<>&"']/g, '').slice(0, 20);
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><rect width="320" height="220" fill="#faeedf"/><circle cx="160" cy="92" r="36" fill="#ecbd8c"/><text x="160" y="104" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#6c341f">${initials || 'BF'}</text><text x="160" y="160" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="14" fill="#863e23">${safeName}</text></svg>`
    )
  );
}

export function formatRupiah(num: number): string {
  return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
}

export function formatDate(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDefaultState(referenceDate = new Date()): BakeryState {
  const earlier = new Date(referenceDate.getTime() - 2 * 60 * 60 * 1000).toISOString();
  const yesterday = new Date(referenceDate.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const tomorrowStr = new Date(referenceDate.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const todayStr = referenceDate.toISOString().slice(0, 10);

  return {
    brand: {
      name: 'BakeFlow Artisan Bakery',
      subtitle: 'ERP Bakery, PO & POS',
      address: 'Jl. Roti Hangat No. 12, Tangerang Selatan',
      logo: DEFAULT_BRAND_LOGO_SVG,
    },
    products: [
      {
        id: 'PRD-01',
        image: '/src/assets/images/butter_croissant_1796239462216.jpg',
        name: 'Butter Croissant',
        category: 'Pastry',
        cost: 11200,
        price: 24000,
        stock: 18,
        bom: [
          { ingredientId: 'BHN-01', qty: 0.06 },
          { ingredientId: 'BHN-02', qty: 0.035 },
          { ingredientId: 'BHN-03', qty: 0.01 },
        ],
      },
      {
        id: 'PRD-02',
        image: '/src/assets/images/sourdough_loaf_1796239462295.jpg',
        name: 'Sourdough Country Loaf',
        category: 'Roti',
        cost: 15000,
        price: 38000,
        stock: 8,
        bom: [
          { ingredientId: 'BHN-01', qty: 0.35 },
          { ingredientId: 'BHN-06', qty: 3 },
        ],
      },
      {
        id: 'PRD-03',
        image: '/src/assets/images/cinnamon_roll_1796239463360.jpg',
        name: 'Cinnamon Roll Cream Cheese',
        category: 'Pastry',
        cost: 10500,
        price: 25000,
        stock: 12,
        bom: [
          { ingredientId: 'BHN-01', qty: 0.07 },
          { ingredientId: 'BHN-02', qty: 0.02 },
          { ingredientId: 'BHN-04', qty: 0.5 },
        ],
      },
      {
        id: 'PRD-04',
        image: '/src/assets/images/pain_au_chocolat_1796239463291.jpg',
        name: 'Pain au Chocolat',
        category: 'Pastry',
        cost: 12500,
        price: 27000,
        stock: 14,
        bom: [
          { ingredientId: 'BHN-01', qty: 0.06 },
          { ingredientId: 'BHN-02', qty: 0.03 },
          { ingredientId: 'BHN-05', qty: 0.025 },
        ],
      },
      {
        id: 'PRD-05',
        image: '/src/assets/images/basque_cheesecake_1796239464069.jpg',
        name: 'Burnt Basque Cheesecake',
        category: 'Kue',
        cost: 19000,
        price: 45000,
        stock: 6,
        bom: [
          { ingredientId: 'BHN-03', qty: 0.04 },
          { ingredientId: 'BHN-04', qty: 1 },
          { ingredientId: 'BHN-07', qty: 0.08 },
        ],
      },
      {
        id: 'PRD-06',
        image: '/src/assets/images/iced_palm_coffee_1796239464218.jpg',
        name: 'Es Kopi Susu Gula Aren',
        category: 'Minuman',
        cost: 6500,
        price: 18000,
        stock: 25,
        bom: [{ ingredientId: 'BHN-07', qty: 0.15 }],
      },
    ],
    ingredients: [
      { id: 'BHN-01', name: 'Tepung Protein Tinggi', unit: 'kg', stock: 18, minStock: 5, costPerUnit: 14500 },
      { id: 'BHN-02', name: 'Unsalted Butter Anchor', unit: 'kg', stock: 4.5, minStock: 2, costPerUnit: 165000 },
      { id: 'BHN-03', name: 'Gula Pasir Halus', unit: 'kg', stock: 8, minStock: 3, costPerUnit: 17500 },
      { id: 'BHN-04', name: 'Telur Ayam Omega', unit: 'butir', stock: 45, minStock: 20, costPerUnit: 2500 },
      { id: 'BHN-05', name: 'Dark Chocolate Couverture', unit: 'kg', stock: 1.5, minStock: 2, costPerUnit: 140000 },
      { id: 'BHN-06', name: 'Ragi Instan', unit: 'gr', stock: 250, minStock: 100, costPerUnit: 150 },
      { id: 'BHN-07', name: 'Susu Full Cream UHT', unit: 'liter', stock: 9, minStock: 4, costPerUnit: 19000 },
    ],
    purchases: [
      {
        id: 'NOTA-202601',
        date: todayStr,
        supplier: 'TBK Sinar Jaya',
        extraFee: 15000,
        total: 525000,
        items: [
          {
            ingredientId: 'BHN-01',
            name: 'Tepung Protein Tinggi',
            unit: 'kg',
            qty: 10,
            actualTotal: 145000,
            unitCost: 14500,
          },
          {
            ingredientId: 'BHN-02',
            name: 'Unsalted Butter Anchor',
            unit: 'kg',
            qty: 2,
            actualTotal: 365000,
            unitCost: 182500,
          },
        ],
      },
    ],
    productions: [],
    preorders: [
      {
        id: 'PO-202601',
        orderDate: yesterday,
        dueDate: tomorrowStr,
        customer: 'Ibu Melati',
        phone: '081234567890',
        status: 'Menunggu',
        subtotal: 390000,
        discount: 0,
        total: 390000,
        paidAmount: 150000,
        note: 'Dikemas box isi 6, tambah kartu ucapan',
        items: [
          { id: 'PRD-01', name: 'Butter Croissant', price: 24000, qty: 10 },
          { id: 'PRD-03', name: 'Cinnamon Roll Cream Cheese', price: 25000, qty: 6 },
        ],
        payments: [{ date: yesterday, amount: 150000, method: 'Transfer', type: 'DP Awal' }],
      },
      {
        id: 'PO-202602',
        orderDate: earlier,
        dueDate: tomorrowStr,
        customer: 'PT Maju Bersama',
        phone: '081398765432',
        status: 'Diproses',
        subtotal: 430000,
        discount: 0,
        total: 430000,
        paidAmount: 430000,
        note: 'Snack rapat jam 09.00 pagi',
        items: [
          { id: 'PRD-04', name: 'Pain au Chocolat', price: 27000, qty: 10 },
          { id: 'PRD-06', name: 'Es Kopi Susu Gula Aren', price: 18000, qty: 8 },
        ],
        payments: [{ date: earlier, amount: 430000, method: 'QRIS', type: 'Lunas di Awal' }],
      },
    ],
    sales: [
      {
        id: 'INV-1001',
        date: earlier,
        customer: 'Budi Santoso',
        payment: 'QRIS',
        subtotal: 93000,
        discount: 0,
        total: 93000,
        items: [
          { id: 'PRD-01', name: 'Butter Croissant', price: 24000, qty: 2 },
          { id: 'PRD-05', name: 'Burnt Basque Cheesecake', price: 45000, qty: 1 },
        ],
      },
    ],
    cashflow: [
      {
        id: 'CF-1004',
        date: earlier,
        type: 'masuk',
        category: 'Pelunasan Pre-Order',
        note: 'Lunas Pre-Order #PO-202602 (PT Maju Bersama - QRIS)',
        amount: 430000,
      },
      {
        id: 'CF-1003',
        date: earlier,
        type: 'masuk',
        category: 'Penjualan POS',
        note: 'Penjualan #INV-1001 (Budi Santoso - QRIS)',
        amount: 93000,
      },
      {
        id: 'CF-1002',
        date: yesterday,
        type: 'masuk',
        category: 'DP Pre-Order',
        note: 'DP Pre-Order #PO-202601 (Ibu Melati - Transfer)',
        amount: 150000,
      },
      {
        id: 'CF-1001',
        date: yesterday,
        type: 'keluar',
        category: 'Belanja Bahan Baku',
        note: 'Nota Pembelian #NOTA-202601 (TBK Sinar Jaya) - 2 item',
        amount: 525000,
      },
    ],
    assets: [
      {
        id: 'AST-01',
        name: 'Oven Deck 2 Loyang Gas',
        category: 'Peralatan Dapur',
        qty: 1,
        price: 12500000,
        purchaseDate: '2025-06-15',
        condition: 'Baik',
        location: 'Dapur Utama',
      },
      {
        id: 'AST-02',
        name: 'Planetary Mixer 20 Liter',
        category: 'Peralatan Dapur',
        qty: 1,
        price: 6800000,
        purchaseDate: '2025-06-15',
        condition: 'Baik',
        location: 'Dapur Utama',
      },
      {
        id: 'AST-03',
        name: 'Cake Showcase Chiller 120cm',
        category: 'Elektronik & Pendingin',
        qty: 1,
        price: 9200000,
        purchaseDate: '2025-07-02',
        condition: 'Baik',
        location: 'Area Kasir',
      },
      {
        id: 'AST-04',
        name: 'Meja Kerja Stainless Steel',
        category: 'Furnitur & Etalase',
        qty: 2,
        price: 2100000,
        purchaseDate: '2025-07-10',
        condition: 'Baik',
        location: 'Area Pastry',
      },
      {
        id: 'AST-05',
        name: 'Proofer Adonan 12 Tray',
        category: 'Peralatan Dapur',
        qty: 1,
        price: 5400000,
        purchaseDate: '2025-09-20',
        condition: 'Perlu Perawatan',
        location: 'Dapur Utama',
      },
    ],
  };
}

export function normalizeLoadedState(parsed: Partial<BakeryState> | null | undefined): BakeryState {
  const def = getDefaultState();
  if (!parsed) return def;

  const products = (parsed.products ?? def.products).map((p) => ({
    ...p,
    bom: Array.isArray(p.bom) ? p.bom : [],
    image:
      p.image && !p.image.includes('placehold.co')
        ? p.image
        : def.products.find((d) => d.id === p.id)?.image || getProductFallbackImage(p.name),
  }));

  const brand = parsed.brand
    ? {
        ...parsed.brand,
        logo:
          parsed.brand.logo && !parsed.brand.logo.includes('placehold.co')
            ? parsed.brand.logo
            : DEFAULT_BRAND_LOGO_SVG,
      }
    : def.brand;

  return {
    brand,
    products,
    ingredients: parsed.ingredients ?? def.ingredients,
    purchases: parsed.purchases ?? [],
    productions: parsed.productions ?? [],
    preorders: (parsed.preorders ?? []).map((po) => ({
      ...po,
      stockDeducted:
        typeof po.stockDeducted === 'boolean'
          ? po.stockDeducted
          : po.status === 'Terkirim' || po.status === 'Selesai',
    })),
    sales: parsed.sales ?? [],
    cashflow: parsed.cashflow ?? [],
    assets: parsed.assets ?? def.assets,
  };
}

export function calculateBOMCost(bom: BOMItem[] | undefined, ingredients: Ingredient[]): number {
  return (bom || []).reduce((acc, item) => {
    const ing = ingredients.find((i) => i.id === item.ingredientId);
    return acc + (ing ? Number(ing.costPerUnit) * Number(item.qty) : 0);
  }, 0);
}

export interface ProductionCheckResult {
  canProduce: boolean;
  totalEstimatedCost: number;
  materials: Array<{
    ingredientId: string;
    name: string;
    unit: string;
    need: number;
    stock: number;
    enough: boolean;
  }>;
}

export function checkProductionAvailability(
  product: Product | undefined,
  qty: number,
  ingredients: Ingredient[]
): ProductionCheckResult {
  if (!product) {
    return { canProduce: false, totalEstimatedCost: 0, materials: [] };
  }
  const safeQty = Math.max(1, qty);
  if (!product.bom || product.bom.length === 0) {
    return {
      canProduce: true,
      totalEstimatedCost: Number(product.cost) * safeQty,
      materials: [],
    };
  }

  let canProduce = true;
  let totalEstimatedCost = 0;
  const materials = product.bom
    .map((item) => {
      const ing = ingredients.find((i) => i.id === item.ingredientId);
      if (!ing) return null;
      const need = Number((Number(item.qty) * safeQty).toFixed(4));
      const enough = Number(ing.stock) >= need;
      if (!enough) canProduce = false;
      totalEstimatedCost += need * Number(ing.costPerUnit);
      return {
        ingredientId: ing.id,
        name: ing.name,
        unit: ing.unit,
        need,
        stock: Number(ing.stock),
        enough,
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);

  return { canProduce, totalEstimatedCost, materials };
}

export function executeProductionBatch(
  state: BakeryState,
  params: {
    productId: string;
    qty: number;
    poId?: string;
    note?: string;
    autoUpdatePOStatus?: boolean;
    now?: Date;
  }
): { ok: true; state: BakeryState; batch: ProductionBatch } | { ok: false; error: string } {
  const prod = state.products.find((p) => p.id === params.productId);
  if (!prod) return { ok: false, error: 'Produk tidak ditemukan.' };
  const safeQty = Math.max(1, Math.round(params.qty));
  const check = checkProductionAvailability(prod, safeQty, state.ingredients);
  if (!check.canProduce) {
    const missing = check.materials.find((m) => !m.enough);
    return {
      ok: false,
      error: `Stok ${missing?.name || 'bahan baku'} tidak cukup!`,
    };
  }

  const materialsUsed: ProductionMaterial[] = check.materials.map((m) => ({
    ingredientId: m.ingredientId,
    name: m.name,
    unit: m.unit,
    qty: m.need,
  }));

  const nextIngredients = state.ingredients.map((ing) => {
    const used = materialsUsed.find((m) => m.ingredientId === ing.id);
    if (!used) return ing;
    return { ...ing, stock: Number((Number(ing.stock) - used.qty).toFixed(4)) };
  });

  const nextProducts = state.products.map((p) =>
    p.id === prod.id ? { ...p, stock: Number(p.stock) + safeQty } : p
  );

  const now = params.now ?? new Date();
  const batchId = 'BCH-' + now.getTime().toString().slice(-5);
  const poId = params.poId || '';
  const batch: ProductionBatch = {
    id: batchId,
    date: now.toISOString(),
    productId: prod.id,
    productName: prod.name,
    poId,
    qty: safeQty,
    totalCost: check.totalEstimatedCost > 0 ? check.totalEstimatedCost : Number(prod.cost) * safeQty,
    note: (params.note || '').trim() || (poId ? `Produksi untuk ${poId}` : 'Produksi Harian'),
    materialsUsed,
  };

  const nextPreorders = state.preorders.map((po) => {
    if (poId && params.autoUpdatePOStatus && po.id === poId && po.status === 'Menunggu') {
      return { ...po, status: 'Diproses' as const };
    }
    return po;
  });

  return {
    ok: true,
    batch,
    state: {
      ...state,
      ingredients: nextIngredients,
      products: nextProducts,
      productions: [batch, ...state.productions],
      preorders: nextPreorders,
    },
  };
}

export function rollbackProductionBatch(state: BakeryState, batchId: string): BakeryState {
  const batch = state.productions.find((b) => b.id === batchId);
  if (!batch) return state;

  const nextIngredients = state.ingredients.map((ing) => {
    const used = (batch.materialsUsed || []).find((m) => m.ingredientId === ing.id);
    if (!used) return ing;
    return { ...ing, stock: Number((Number(ing.stock) + Number(used.qty)).toFixed(4)) };
  });

  const nextProducts = state.products.map((p) =>
    p.id === batch.productId ? { ...p, stock: Math.max(0, Number(p.stock) - Number(batch.qty)) } : p
  );

  return {
    ...state,
    ingredients: nextIngredients,
    products: nextProducts,
    productions: state.productions.filter((b) => b.id !== batchId),
  };
}

export function processPOSCheckout(
  state: BakeryState,
  params: {
    cart: OrderItem[];
    customer: string;
    payment: PaymentMethod;
    discount: number;
    cashReceived?: number;
    now?: Date;
  }
):
  | { ok: true; state: BakeryState; saleId: string; total: number; subtotal: number; discount: number }
  | { ok: false; error: string } {
  if (params.cart.length === 0) {
    return { ok: false, error: 'Keranjang masih kosong!' };
  }

  for (const item of params.cart) {
    const prod = state.products.find((p) => p.id === item.id);
    if (!prod || Number(prod.stock) < item.qty) {
      return { ok: false, error: `Stok ${item.name} tidak mencukupi.` };
    }
  }

  const subtotal = params.cart.reduce((a, c) => a + c.price * c.qty, 0);
  const discount = Math.max(0, Number(params.discount) || 0);
  const total = Math.max(0, subtotal - discount);

  if (params.payment === 'Tunai' && params.cashReceived !== undefined && params.cashReceived > 0 && params.cashReceived < total) {
    return { ok: false, error: 'Uang diterima kurang dari total bayar!' };
  }

  const now = params.now ?? new Date();
  const invId = 'INV-' + now.getTime().toString().slice(-5);
  const customer = params.customer.trim() || 'Pelanggan Umum';
  const dateIso = now.toISOString();

  const nextProducts = state.products.map((p) => {
    const item = params.cart.find((c) => c.id === p.id);
    if (!item) return p;
    return { ...p, stock: Math.max(0, Number(p.stock) - item.qty) };
  });

  const sale = {
    id: invId,
    date: dateIso,
    customer,
    payment: params.payment,
    subtotal,
    discount,
    total,
    items: params.cart.map((c) => ({ ...c })),
  };

  const cfEntry = {
    id: 'CF-' + now.getTime().toString().slice(-6),
    date: dateIso,
    type: 'masuk' as const,
    category: 'Penjualan POS',
    note: `Penjualan #${invId} (${customer} - ${params.payment})`,
    amount: total,
  };

  return {
    ok: true,
    saleId: invId,
    subtotal,
    discount,
    total,
    state: {
      ...state,
      products: nextProducts,
      sales: [sale, ...state.sales],
      cashflow: [cfEntry, ...state.cashflow],
    },
  };
}

export function createPreOrder(
  state: BakeryState,
  params: {
    customer: string;
    phone: string;
    dueDate: string;
    note: string;
    items: OrderItem[];
    discount: number;
    dpAmount: number;
    dpMethod: PaymentMethod;
    now?: Date;
  }
): { ok: true; state: BakeryState; po: PreOrder } | { ok: false; error: string } {
  if (params.items.length === 0) {
    return { ok: false, error: 'Tambahkan minimal 1 item PO!' };
  }
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();
  const poId = 'PO-' + now.getTime().toString().slice(-6);
  const subtotal = params.items.reduce((a, b) => a + b.price * b.qty, 0);
  const discount = Math.max(0, Number(params.discount) || 0);
  const total = Math.max(0, subtotal - discount);
  const dp = Math.min(total, Math.max(0, Number(params.dpAmount) || 0));

  const po: PreOrder = {
    id: poId,
    orderDate: nowIso,
    dueDate: params.dueDate,
    customer: params.customer.trim(),
    phone: params.phone.trim(),
    status: 'Menunggu',
    subtotal,
    discount,
    total,
    paidAmount: dp,
    note: params.note.trim(),
    items: params.items.map((i) => ({ ...i })),
    payments:
      dp > 0
        ? [
            {
              date: nowIso,
              amount: dp,
              method: params.dpMethod,
              type: dp >= total ? 'Lunas di Awal' : 'DP Awal',
            },
          ]
        : [],
  };

  const nextCashflow =
    dp > 0
      ? [
          {
            id: 'CF-' + now.getTime().toString().slice(-6),
            date: nowIso,
            type: 'masuk' as const,
            category: dp >= total ? 'Pelunasan Pre-Order' : 'DP Pre-Order',
            note: `${dp >= total ? 'Lunas' : 'DP'} Pre-Order #${poId} (${po.customer} - ${params.dpMethod})`,
            amount: dp,
          },
          ...state.cashflow,
        ]
      : state.cashflow;

  return {
    ok: true,
    po,
    state: {
      ...state,
      preorders: [po, ...state.preorders],
      cashflow: nextCashflow,
    },
  };
}

export function recordPOPayment(
  state: BakeryState,
  params: { poId: string; amount: number; method: PaymentMethod; now?: Date }
): { ok: true; state: BakeryState } | { ok: false; error: string } {
  const po = state.preorders.find((p) => p.id === params.poId);
  if (!po) return { ok: false, error: 'Pre-Order tidak ditemukan.' };
  const amount = Number(params.amount);
  if (amount <= 0) return { ok: false, error: 'Nominal pembayaran harus lebih dari 0.' };

  const now = params.now ?? new Date();
  const nowIso = now.toISOString();
  const nextPaid = Number(po.paidAmount) + amount;
  const isLunas = nextPaid >= po.total;

  const nextPreorders = state.preorders.map((item) =>
    item.id === po.id
      ? {
          ...item,
          paidAmount: nextPaid,
          payments: [
            ...(item.payments || []),
            {
              date: nowIso,
              amount,
              method: params.method,
              type: isLunas ? 'Pelunasan' : 'Cicilan',
            },
          ],
        }
      : item
  );

  const cfEntry = {
    id: 'CF-' + now.getTime().toString().slice(-6),
    date: nowIso,
    type: 'masuk' as const,
    category: 'Pelunasan Pre-Order',
    note: `${isLunas ? 'Pelunasan' : 'Cicilan'} #${po.id} (${po.customer} - ${params.method})`,
    amount,
  };

  return {
    ok: true,
    state: {
      ...state,
      preorders: nextPreorders,
      cashflow: [cfEntry, ...state.cashflow],
    },
  };
}

const FULFILLED_PO_STATUSES: ReadonlyArray<POStatus> = ['Terkirim', 'Selesai'];

export function updatePOStatus(
  state: BakeryState,
  params: { poId: string; status: POStatus }
):
  | { ok: true; state: BakeryState; stockChanged: 'deducted' | 'restored' | 'none' }
  | { ok: false; error: string } {
  const po = state.preorders.find((p) => p.id === params.poId);
  if (!po) return { ok: false, error: 'Pre-Order tidak ditemukan.' };
  if (po.status === params.status) {
    return { ok: true, state, stockChanged: 'none' };
  }

  const wasDeducted = Boolean(po.stockDeducted);
  const willFulfill = FULFILLED_PO_STATUSES.includes(params.status);

  let nextProducts = state.products;
  let nextDeducted = wasDeducted;
  let stockChanged: 'deducted' | 'restored' | 'none' = 'none';

  if (willFulfill && !wasDeducted) {
    for (const item of po.items) {
      const prod = state.products.find((p) => p.id === item.id);
      if (!prod) {
        return {
          ok: false,
          error: `Produk ${item.name} tidak ditemukan di katalog.`,
        };
      }
      if (Number(prod.stock) < Number(item.qty)) {
        return {
          ok: false,
          error: `Stok ${prod.name} kurang untuk ${params.status} (butuh ${item.qty}, tersedia ${prod.stock}). Jalankan Produksi terlebih dahulu!`,
        };
      }
    }

    nextProducts = state.products.map((prod) => {
      const totalOrderedQty = po.items
        .filter((it) => it.id === prod.id)
        .reduce((acc, it) => acc + Number(it.qty), 0);
      if (totalOrderedQty <= 0) return prod;
      return { ...prod, stock: Math.max(0, Number(prod.stock) - totalOrderedQty) };
    });
    nextDeducted = true;
    stockChanged = 'deducted';
  } else if (!willFulfill && wasDeducted) {
    nextProducts = state.products.map((prod) => {
      const totalOrderedQty = po.items
        .filter((it) => it.id === prod.id)
        .reduce((acc, it) => acc + Number(it.qty), 0);
      if (totalOrderedQty <= 0) return prod;
      return { ...prod, stock: Number(prod.stock) + totalOrderedQty };
    });
    nextDeducted = false;
    stockChanged = 'restored';
  }

  const nextPreorders = state.preorders.map((item) =>
    item.id === po.id
      ? {
          ...item,
          status: params.status,
          stockDeducted: nextDeducted,
        }
      : item
  );

  return {
    ok: true,
    stockChanged,
    state: {
      ...state,
      products: nextProducts,
      preorders: nextPreorders,
    },
  };
}

export function recordPurchaseNota(
  state: BakeryState,
  params: {
    notaNo: string;
    date: string;
    supplier: string;
    extraFee: number;
    items: PurchaseItem[];
    updatePrice: boolean;
    recordCashflow: boolean;
    now?: Date;
  }
): { ok: true; state: BakeryState; grandTotal: number } | { ok: false; error: string } {
  if (params.items.length === 0) {
    return { ok: false, error: 'Tambahkan minimal 1 item pada nota!' };
  }
  const extraFee = Math.max(0, Number(params.extraFee) || 0);
  const grandTotal = params.items.reduce((a, b) => a + b.actualTotal, 0) + extraFee;
  const now = params.now ?? new Date();

  const nextIngredients = state.ingredients.map((ing) => {
    const matched = params.items.filter((it) => it.ingredientId === ing.id);
    if (matched.length === 0) return ing;
    const totalAddedQty = matched.reduce((acc, m) => acc + m.qty, 0);
    const lastUnitCost = matched[matched.length - 1].unitCost;
    return {
      ...ing,
      stock: Number((Number(ing.stock) + totalAddedQty).toFixed(4)),
      costPerUnit: params.updatePrice ? lastUnitCost : ing.costPerUnit,
    };
  });

  const nota = {
    id: params.notaNo.trim(),
    date: params.date,
    supplier: params.supplier.trim(),
    extraFee,
    total: grandTotal,
    items: params.items.map((i) => ({ ...i })),
  };

  const nextCashflow =
    params.recordCashflow && grandTotal > 0
      ? [
          {
            id: 'CF-' + now.getTime().toString().slice(-6),
            date: now.toISOString(),
            type: 'keluar' as const,
            category: 'Belanja Bahan Baku',
            note: `Nota #${nota.id} (${nota.supplier}) - ${params.items.length} item`,
            amount: grandTotal,
          },
          ...state.cashflow,
        ]
      : state.cashflow;

  return {
    ok: true,
    grandTotal,
    state: {
      ...state,
      ingredients: nextIngredients,
      purchases: [nota, ...state.purchases],
      cashflow: nextCashflow,
    },
  };
}

export function calculateFinancialSummary(state: BakeryState) {
  const cashIn = state.cashflow
    .filter((c) => c.type === 'masuk')
    .reduce((a, b) => a + Number(b.amount), 0);
  const cashOut = state.cashflow
    .filter((c) => c.type === 'keluar')
    .reduce((a, b) => a + Number(b.amount), 0);
  const unpaidPOs = state.preorders.filter(
    (p) => p.status !== 'Dibatalkan' && Number(p.total) - Number(p.paidAmount) > 0
  );
  const poReceivable = unpaidPOs.reduce(
    (a, p) => a + (Number(p.total) - Number(p.paidAmount)),
    0
  );
  const totalAssetValue = (state.assets || []).reduce(
    (a, x) => a + Number(x.price) * Number(x.qty),
    0
  );

  return {
    cashIn,
    cashOut,
    netCash: cashIn - cashOut,
    poReceivable,
    unpaidPOCount: unpaidPOs.length,
    totalAssetValue,
  };
}

export function generateAppsScriptCode(): string {
  return `/**
 * BakeFlow ERP Bakery — Google Apps Script Web App
 * File: Code.gs
 * Mendukung mode Native Web App (Index.html) & REST API Eksternal (doGet / doPost)
 */

function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : "";
  if (action === "ping") {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", message: "BakeFlow Google Apps Script aktif!", timestamp: new Date().toISOString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
  if (action === "getAll") {
    return ContentService.createTextOutput(JSON.stringify(getAllData()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('BakeFlow Artisan Bakery — ERP Bakery & POS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function initSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSheet(ss, "Pengaturan", ["Key", "Value"]);
  getOrCreateSheet(ss, "Produk", ["ID", "FotoURL", "Nama", "Kategori", "HPP", "HargaJual", "Stok", "BOM"]);
  getOrCreateSheet(ss, "BahanBaku", ["ID", "Nama", "Satuan", "Stok", "StokMin", "HargaSatuan"]);
  getOrCreateSheet(ss, "NotaPembelian", ["NoNota", "Tanggal", "Supplier", "Ongkir", "TotalNota", "DetailItem"]);
  getOrCreateSheet(ss, "Produksi", ["IDBatch", "Tanggal", "IDProduk", "NamaProduk", "Qty", "TotalHPP", "IDPO", "Catatan", "BahanTerpakai"]);
  getOrCreateSheet(ss, "PreOrder", ["IDPO", "TanggalOrder", "TanggalAmbil", "Pelanggan", "NoHP", "Status", "Subtotal", "Diskon", "Total", "Terbayar", "Catatan", "DetailItem", "RiwayatBayar"]);
  getOrCreateSheet(ss, "TransaksiPOS", ["NoStruk", "Tanggal", "Pelanggan", "Metode", "Subtotal", "Diskon", "Total", "DetailItem"]);
  getOrCreateSheet(ss, "ArusKas", ["ID", "Tanggal", "Jenis", "Kategori", "Keterangan", "Nominal"]);
  getOrCreateSheet(ss, "Aset", ["ID", "Nama", "Kategori", "Qty", "HargaSatuan", "TanggalBeli", "Kondisi", "Lokasi"]);
  return ss;
}

function readTable(sheet, mapper) {
  var rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];
  return rows.slice(1).filter(function(r) { return r[0] !== ""; }).map(mapper);
}

function overwriteSheet(sheet, headers, rows) {
  sheet.clearContents();
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function getAllData() {
  try {
    var ss = initSheets();
    var settingsRows = readTable(ss.getSheetByName("Pengaturan"), function(r) {
      return { key: String(r[0]), value: r[1] };
    });
    var brandObj = null;
    settingsRows.forEach(function(item) {
      if (item.key === "brand" && item.value) {
        try { brandObj = JSON.parse(item.value); } catch (e) {}
      }
    });

    var data = {
      products: readTable(ss.getSheetByName("Produk"), function(r) {
        return { id: String(r[0]), image: r[1], name: r[2], category: r[3], cost: Number(r[4]), price: Number(r[5]), stock: Number(r[6]), bom: JSON.parse(r[7] || "[]") };
      }),
      ingredients: readTable(ss.getSheetByName("BahanBaku"), function(r) {
        return { id: String(r[0]), name: r[1], unit: r[2], stock: Number(r[3]), minStock: Number(r[4]), costPerUnit: Number(r[5]) };
      }),
      purchases: readTable(ss.getSheetByName("NotaPembelian"), function(r) {
        return { id: String(r[0]), date: r[1], supplier: r[2], extraFee: Number(r[3]), total: Number(r[4]), items: JSON.parse(r[5] || "[]") };
      }),
      productions: readTable(ss.getSheetByName("Produksi"), function(r) {
        return { id: String(r[0]), date: r[1], productId: String(r[2]), productName: r[3], qty: Number(r[4]), totalCost: Number(r[5]), poId: String(r[6] || ""), note: r[7], materialsUsed: JSON.parse(r[8] || "[]") };
      }),
      preorders: readTable(ss.getSheetByName("PreOrder"), function(r) {
        return { id: String(r[0]), orderDate: r[1], dueDate: r[2], customer: r[3], phone: String(r[4]), status: r[5], subtotal: Number(r[6]), discount: Number(r[7]), total: Number(r[8]), paidAmount: Number(r[9]), note: r[10], items: JSON.parse(r[11] || "[]"), payments: JSON.parse(r[12] || "[]") };
      }),
      sales: readTable(ss.getSheetByName("TransaksiPOS"), function(r) {
        return { id: String(r[0]), date: r[1], customer: r[2], payment: r[3], subtotal: Number(r[4]), discount: Number(r[5]), total: Number(r[6]), items: JSON.parse(r[7] || "[]") };
      }),
      cashflow: readTable(ss.getSheetByName("ArusKas"), function(r) {
        return { id: String(r[0]), date: r[1], type: r[2], category: r[3], note: r[4], amount: Number(r[5]) };
      }),
      assets: readTable(ss.getSheetByName("Aset"), function(r) {
        return { id: String(r[0]), name: r[1], category: r[2], qty: Number(r[3]), price: Number(r[4]), purchaseDate: r[5], condition: r[6], location: r[7] };
      })
    };

    if (brandObj) data.brand = brandObj;
    return { status: "success", data: data };
  } catch (err) {
    return { status: "error", message: err.toString() };
  }
}

function syncAllData(p) {
  try {
    var ss = initSheets();

    if (p.brand) {
      overwriteSheet(ss.getSheetByName("Pengaturan"), ["Key", "Value"], [
        ["brand", JSON.stringify(p.brand)]
      ]);
    }
    overwriteSheet(ss.getSheetByName("Produk"), ["ID", "FotoURL", "Nama", "Kategori", "HPP", "HargaJual", "Stok", "BOM"],
      (p.products || []).map(function(x) { return [x.id, x.image || "", x.name, x.category, x.cost, x.price, x.stock, JSON.stringify(x.bom || [])]; })
    );
    overwriteSheet(ss.getSheetByName("BahanBaku"), ["ID", "Nama", "Satuan", "Stok", "StokMin", "HargaSatuan"],
      (p.ingredients || []).map(function(x) { return [x.id, x.name, x.unit, x.stock, x.minStock, x.costPerUnit]; })
    );
    overwriteSheet(ss.getSheetByName("NotaPembelian"), ["NoNota", "Tanggal", "Supplier", "Ongkir", "TotalNota", "DetailItem"],
      (p.purchases || []).map(function(x) { return [x.id, x.date, x.supplier, x.extraFee || 0, x.total, JSON.stringify(x.items || [])]; })
    );
    overwriteSheet(ss.getSheetByName("Produksi"), ["IDBatch", "Tanggal", "IDProduk", "NamaProduk", "Qty", "TotalHPP", "IDPO", "Catatan", "BahanTerpakai"],
      (p.productions || []).map(function(x) { return [x.id, x.date, x.productId, x.productName, x.qty, x.totalCost, x.poId || "", x.note, JSON.stringify(x.materialsUsed || [])]; })
    );
    overwriteSheet(ss.getSheetByName("PreOrder"), ["IDPO", "TanggalOrder", "TanggalAmbil", "Pelanggan", "NoHP", "Status", "Subtotal", "Diskon", "Total", "Terbayar", "Catatan", "DetailItem", "RiwayatBayar"],
      (p.preorders || []).map(function(x) { return [x.id, x.orderDate, x.dueDate, x.customer, x.phone, x.status, x.subtotal, x.discount, x.total, x.paidAmount, x.note, JSON.stringify(x.items || []), JSON.stringify(x.payments || [])]; })
    );
    overwriteSheet(ss.getSheetByName("TransaksiPOS"), ["NoStruk", "Tanggal", "Pelanggan", "Metode", "Subtotal", "Diskon", "Total", "DetailItem"],
      (p.sales || []).map(function(x) { return [x.id, x.date, x.customer, x.payment, x.subtotal, x.discount, x.total, JSON.stringify(x.items || [])]; })
    );
    overwriteSheet(ss.getSheetByName("ArusKas"), ["ID", "Tanggal", "Jenis", "Kategori", "Keterangan", "Nominal"],
      (p.cashflow || []).map(function(x) { return [x.id, x.date, x.type, x.category, x.note, x.amount]; })
    );
    overwriteSheet(ss.getSheetByName("Aset"), ["ID", "Nama", "Kategori", "Qty", "HargaSatuan", "TanggalBeli", "Kondisi", "Lokasi"],
      (p.assets || []).map(function(x) { return [x.id, x.name, x.category, x.qty, x.price, x.purchaseDate, x.condition, x.location || ""]; })
    );

    return { status: "success", message: "Sinkronisasi ke Google Sheets berhasil!" };
  } catch (err) {
    return { status: "error", message: err.toString() };
  }
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.action === "syncAll") {
      var res = syncAllData(req.payload || {});
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }
    if (req.action === "getAll") {
      return ContentService.createTextOutput(JSON.stringify(getAllData())).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Action tidak dikenali" })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
}

export function buildStandaloneGasHtml(state: BakeryState): string {
  const safeStateJson = JSON.stringify(state).replace(/<\/script>/gi, '<\\/script>');
  const codeGs = generateAppsScriptCode().replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${state.brand.name} — ERP Bakery & POS</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
</head>
<body class="bg-stone-100 text-stone-800 font-sans">
  <div id="root" class="max-w-5xl mx-auto p-6"></div>
  <script>
    window.__BAKEFLOW_SEED__ = ${safeStateJson};
    window.__BAKEFLOW_CODE_GS__ = ${JSON.stringify(codeGs)};
    const IS_GAS = typeof google !== 'undefined' && google.script && google.script.run;
    document.getElementById('root').innerHTML =
      '<div class="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">' +
      '<div class="flex items-center justify-between"><h1 class="text-xl font-bold text-stone-900">' + window.__BAKEFLOW_SEED__.brand.name + '</h1>' +
      '<span class="text-xs font-semibold text-stone-500">' + (IS_GAS ? 'Google Apps Script Aktif' : 'Preview Lokal') + '</span></div>' +
      '<p class="text-sm text-stone-600">File Index.html siap di-deploy ke Google Apps Script bersama Code.gs. Gunakan tombol di bawah untuk menguji sinkronisasi spreadsheet.</p>' +
      '<div class="flex gap-2"><button id="btn-push" class="px-4 py-2 rounded-xl bg-amber-700 text-white text-xs font-semibold">Push Data Awal ke Sheets</button>' +
      '<button id="btn-pull" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Tarik Data dari Sheets</button></div>' +
      '<pre id="gas-log" class="bg-stone-900 text-emerald-300 text-xs p-4 rounded-xl overflow-auto max-h-64 font-mono"></pre></div>';
    document.getElementById('btn-push').onclick = function() {
      if (!IS_GAS) { document.getElementById('gas-log').textContent = 'Jalankan melalui URL Web App Google Apps Script setelah Deploy.'; return; }
      google.script.run.withSuccessHandler(function(r){ document.getElementById('gas-log').textContent = JSON.stringify(r, null, 2); }).syncAllData(window.__BAKEFLOW_SEED__);
    };
    document.getElementById('btn-pull').onclick = function() {
      if (!IS_GAS) { document.getElementById('gas-log').textContent = 'Jalankan melalui URL Web App Google Apps Script setelah Deploy.'; return; }
      google.script.run.withSuccessHandler(function(r){ document.getElementById('gas-log').textContent = JSON.stringify(r, null, 2); }).getAllData();
    };
  </script>
</body>
</html>`;
}
