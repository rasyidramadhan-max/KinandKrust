export type TabId =
  | 'dashboard'
  | 'pos'
  | 'preorder'
  | 'settlement'
  | 'production'
  | 'products'
  | 'ingredients'
  | 'cashflow'
  | 'assets'
  | 'appscript';

export type ViewMode = 'desktop' | 'mobile';

export type ProductCategory = 'Roti' | 'Pastry' | 'Kue' | 'Minuman';
export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer';
export type POStatus =
  | 'Menunggu'
  | 'Diproses'
  | 'Siap Diambil'
  | 'Terkirim'
  | 'Selesai'
  | 'Dibatalkan';
export type AssetCondition = 'Baik' | 'Perlu Perawatan' | 'Rusak';
export type CashflowType = 'masuk' | 'keluar';

export interface BrandSettings {
  name: string;
  subtitle: string;
  address: string;
  logo: string;
}

export interface BOMItem {
  ingredientId: string;
  qty: number;
}

export interface Product {
  id: string;
  image: string;
  name: string;
  category: ProductCategory;
  cost: number;
  price: number;
  stock: number;
  bom: BOMItem[];
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  costPerUnit: number;
}

export interface PurchaseItem {
  ingredientId: string;
  name: string;
  unit: string;
  qty: number;
  actualTotal: number;
  unitCost: number;
}

export interface PurchaseNota {
  id: string;
  date: string;
  supplier: string;
  extraFee: number;
  total: number;
  items: PurchaseItem[];
}

export interface ProductionMaterial {
  ingredientId: string;
  name: string;
  unit: string;
  qty: number;
}

export interface ProductionBatch {
  id: string;
  date: string;
  productId: string;
  productName: string;
  poId: string;
  qty: number;
  totalCost: number;
  note: string;
  materialsUsed: ProductionMaterial[];
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface PaymentRecord {
  date: string;
  amount: number;
  method: PaymentMethod;
  type: string;
}

export interface PreOrder {
  id: string;
  orderDate: string;
  dueDate: string;
  customer: string;
  phone: string;
  status: POStatus;
  stockDeducted?: boolean;
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  note: string;
  items: OrderItem[];
  payments: PaymentRecord[];
}

export interface POSSale {
  id: string;
  date: string;
  customer: string;
  payment: PaymentMethod;
  subtotal: number;
  discount: number;
  total: number;
  items: OrderItem[];
}

export interface CashflowEntry {
  id: string;
  date: string;
  type: CashflowType;
  category: string;
  note: string;
  amount: number;
}

export interface AssetItem {
  id: string;
  name: string;
  category: string;
  qty: number;
  price: number;
  purchaseDate: string;
  condition: AssetCondition;
  location: string;
}

export interface BakeryState {
  brand: BrandSettings;
  products: Product[];
  ingredients: Ingredient[];
  purchases: PurchaseNota[];
  productions: ProductionBatch[];
  preorders: PreOrder[];
  sales: POSSale[];
  cashflow: CashflowEntry[];
  assets: AssetItem[];
}

export interface ReceiptData {
  title: string;
  id: string;
  date: string;
  customer: string;
  payment: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  paidAmount?: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
