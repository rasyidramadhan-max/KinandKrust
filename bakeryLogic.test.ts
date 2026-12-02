import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBOMCost,
  calculateFinancialSummary,
  checkProductionAvailability,
  createPreOrder,
  executeProductionBatch,
  generateAppsScriptCode,
  getDefaultState,
  processPOSCheckout,
  recordPOPayment,
  recordPurchaseNota,
  rollbackProductionBatch,
  updatePOStatus,
} from './bakeryLogic';

test('calculateBOMCost calculates exact recipe cost per unit', () => {
  const state = getDefaultState(new Date('2026-12-02T10:00:00Z'));
  const croissant = state.products.find((p) => p.id === 'PRD-01');
  assert.ok(croissant);
  // 0.06 * 14500 (870) + 0.035 * 165000 (5775) + 0.01 * 17500 (175) = 6820
  const cost = calculateBOMCost(croissant.bom, state.ingredients);
  assert.equal(Math.round(cost), 6820);
});

test('executeProductionBatch deducts ingredients, adds product stock, and updates linked PO status', () => {
  const state = getDefaultState(new Date('2026-12-02T10:00:00Z'));
  const beforeFlour = state.ingredients.find((i) => i.id === 'BHN-01')!.stock;
  const beforeCroissant = state.products.find((p) => p.id === 'PRD-01')!.stock;

  const result = executeProductionBatch(state, {
    productId: 'PRD-01',
    qty: 10,
    poId: 'PO-202601',
    autoUpdatePOStatus: true,
    now: new Date('2026-12-02T11:00:00Z'),
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;

  const afterFlour = result.state.ingredients.find((i) => i.id === 'BHN-01')!.stock;
  const afterCroissant = result.state.products.find((p) => p.id === 'PRD-01')!.stock;
  const linkedPO = result.state.preorders.find((p) => p.id === 'PO-202601')!;

  assert.equal(afterFlour, Number((beforeFlour - 0.6).toFixed(4)));
  assert.equal(afterCroissant, beforeCroissant + 10);
  assert.equal(linkedPO.status, 'Diproses');
  assert.equal(result.state.productions.length, 1);

  const rolledBack = rollbackProductionBatch(result.state, result.batch.id);
  assert.equal(rolledBack.ingredients.find((i) => i.id === 'BHN-01')!.stock, beforeFlour);
  assert.equal(rolledBack.products.find((p) => p.id === 'PRD-01')!.stock, beforeCroissant);
  assert.equal(rolledBack.productions.length, 0);
});

test('checkProductionAvailability blocks insufficient ingredient stock', () => {
  const state = getDefaultState();
  const painAuChoc = state.products.find((p) => p.id === 'PRD-04');
  // BHN-05 stock is 1.5kg, recipe uses 0.025kg -> max 60 pcs. 100 pcs requires 2.5kg.
  const check = checkProductionAvailability(painAuChoc, 100, state.ingredients);
  assert.equal(check.canProduce, false);
  const chocolate = check.materials.find((m) => m.ingredientId === 'BHN-05');
  assert.equal(chocolate?.enough, false);
});

test('processPOSCheckout deducts product stock and records cashflow', () => {
  const state = getDefaultState();
  const beforeStock = state.products.find((p) => p.id === 'PRD-01')!.stock;

  const res = processPOSCheckout(state, {
    cart: [{ id: 'PRD-01', name: 'Butter Croissant', price: 24000, qty: 2 }],
    customer: 'Andi',
    payment: 'Tunai',
    discount: 3000,
    cashReceived: 50000,
  });

  assert.equal(res.ok, true);
  if (!res.ok) return;

  assert.equal(res.total, 45000);
  assert.equal(res.state.products.find((p) => p.id === 'PRD-01')!.stock, beforeStock - 2);
  assert.equal(res.state.cashflow[0].amount, 45000);
  assert.equal(res.state.cashflow[0].type, 'masuk');
});

test('createPreOrder and recordPOPayment track receivables and cashflow accurately', () => {
  const state = getDefaultState();
  const created = createPreOrder(state, {
    customer: 'Siti',
    phone: '081200001111',
    dueDate: '2026-12-05',
    note: 'Box pita',
    items: [{ id: 'PRD-05', name: 'Burnt Basque Cheesecake', price: 45000, qty: 2 }],
    discount: 0,
    dpAmount: 40000,
    dpMethod: 'Transfer',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const settled = recordPOPayment(created.state, {
    poId: created.po.id,
    amount: 50000,
    method: 'QRIS',
  });
  assert.equal(settled.ok, true);
  if (!settled.ok) return;

  const updatedPO = settled.state.preorders.find((p) => p.id === created.po.id)!;
  assert.equal(updatedPO.paidAmount, 90000);
  assert.equal(updatedPO.payments.length, 2);
  assert.equal(updatedPO.payments[1].type, 'Pelunasan');
});

test('recordPurchaseNota increments stock, updates price, and logs cashflow', () => {
  const state = getDefaultState();
  const beforeStock = state.ingredients.find((i) => i.id === 'BHN-01')!.stock;

  const res = recordPurchaseNota(state, {
    notaNo: 'NOTA-99',
    date: '2026-12-02',
    supplier: 'Supplier A',
    extraFee: 10000,
    items: [
      {
        ingredientId: 'BHN-01',
        name: 'Tepung Protein Tinggi',
        unit: 'kg',
        qty: 5,
        actualTotal: 80000,
        unitCost: 16000,
      },
    ],
    updatePrice: true,
    recordCashflow: true,
  });

  assert.equal(res.ok, true);
  if (!res.ok) return;

  assert.equal(res.grandTotal, 90000);
  const ing = res.state.ingredients.find((i) => i.id === 'BHN-01')!;
  assert.equal(ing.stock, beforeStock + 5);
  assert.equal(ing.costPerUnit, 16000);
  assert.equal(res.state.cashflow[0].type, 'keluar');
  assert.equal(res.state.cashflow[0].amount, 90000);
});

test('calculateFinancialSummary aggregates KPIs accurately', () => {
  const state = getDefaultState();
  const summary = calculateFinancialSummary(state);
  // Seeded cashflow in: 430000 + 93000 + 150000 = 673000; out: 525000; net: 148000
  assert.equal(summary.cashIn, 673000);
  assert.equal(summary.cashOut, 525000);
  assert.equal(summary.netCash, 148000);
  // PO-202601 total 390000 - paid 150000 = 240000
  assert.equal(summary.poReceivable, 240000);
  assert.equal(summary.unpaidPOCount, 1);
  // Assets: 12.5M + 6.8M + 9.2M + 2*2.1M + 5.4M = 38.1M
  assert.equal(summary.totalAssetValue, 38100000);
});

test('generateAppsScriptCode supports native HtmlService and external JSON actions', () => {
  const code = generateAppsScriptCode();
  assert.ok(code.includes('function doGet(e)'));
  assert.ok(code.includes('action === "getAll"'));
  assert.ok(code.includes('action === "ping"'));
  assert.ok(code.includes('function syncAllData(p)'));
  assert.ok(code.includes('function doPost(e)'));
});

test('updatePOStatus deducts product stock when Terkirim/Selesai, prevents double deduction, and restores if cancelled', () => {
  const state = getDefaultState();
  const croissantBefore = state.products.find((p) => p.id === 'PRD-01')!.stock; // 18
  const cinnamonBefore = state.products.find((p) => p.id === 'PRD-03')!.stock; // 12

  // PO-202601 has PRD-01 x10 and PRD-03 x6
  const delivered = updatePOStatus(state, { poId: 'PO-202601', status: 'Terkirim' });
  assert.equal(delivered.ok, true);
  if (!delivered.ok) return;
  assert.equal(delivered.stockChanged, 'deducted');
  assert.equal(
    delivered.state.products.find((p) => p.id === 'PRD-01')!.stock,
    croissantBefore - 10
  );
  assert.equal(
    delivered.state.products.find((p) => p.id === 'PRD-03')!.stock,
    cinnamonBefore - 6
  );
  assert.equal(delivered.state.preorders.find((p) => p.id === 'PO-202601')!.stockDeducted, true);

  // Moving from Terkirim -> Selesai must NOT deduct stock a second time
  const completed = updatePOStatus(delivered.state, { poId: 'PO-202601', status: 'Selesai' });
  assert.equal(completed.ok, true);
  if (!completed.ok) return;
  assert.equal(completed.stockChanged, 'none');
  assert.equal(
    completed.state.products.find((p) => p.id === 'PRD-01')!.stock,
    croissantBefore - 10
  );

  // Cancelling a delivered/completed PO restores stock cleanly
  const cancelled = updatePOStatus(completed.state, { poId: 'PO-202601', status: 'Dibatalkan' });
  assert.equal(cancelled.ok, true);
  if (!cancelled.ok) return;
  assert.equal(cancelled.stockChanged, 'restored');
  assert.equal(cancelled.state.products.find((p) => p.id === 'PRD-01')!.stock, croissantBefore);
  assert.equal(cancelled.state.products.find((p) => p.id === 'PRD-03')!.stock, cinnamonBefore);
  assert.equal(
    cancelled.state.preorders.find((p) => p.id === 'PO-202601')!.stockDeducted,
    false
  );
});

test('updatePOStatus blocks Terkirim when product stock is insufficient', () => {
  const base = getDefaultState();
  const created = createPreOrder(base, {
    customer: 'Restoran',
    phone: '0811111',
    dueDate: '2026-12-06',
    note: '',
    items: [{ id: 'PRD-05', name: 'Burnt Basque Cheesecake', price: 45000, qty: 20 }], // stock is 6
    discount: 0,
    dpAmount: 0,
    dpMethod: 'Tunai',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const res = updatePOStatus(created.state, { poId: created.po.id, status: 'Terkirim' });
  assert.equal(res.ok, false);
});

