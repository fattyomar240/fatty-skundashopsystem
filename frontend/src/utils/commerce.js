const PRODUCTS_KEY = 'omar_shop_products';
const SALES_KEY = 'omar_shop_sales';
const STOCK_ADJUSTMENTS_KEY = 'omar_shop_stock_adjustments';
const TILL_SHIFTS_KEY = 'omar_shop_till_shifts';

const getShopId = () => localStorage.getItem('omar_shop_active_shop') || 'default-shop';

const read = (key, fallback = []) => {
  try {
    const records = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(records) ? records : fallback;
  } catch {
    return fallback;
  }
};

export const DEMO_PRODUCTS = [
  { id: 'product-1', name: 'Bread', sku: 'BRD-001', category: 'Bakery', costPrice: 8, sellingPrice: 12, stock: 40, lowStock: 10 },
  { id: 'product-2', name: 'Milk 500ml', sku: 'MLK-500', category: 'Drinks', costPrice: 20, sellingPrice: 28, stock: 25, lowStock: 5 },
  { id: 'product-3', name: 'Sugar 1kg', sku: 'SUG-1KG', category: 'Groceries', costPrice: 35, sellingPrice: 45, stock: 18, lowStock: 4 },
];

export const ensureDemoProducts = () => {
  const shopId = getShopId();
  const all = read(PRODUCTS_KEY);
  const shopProducts = all.filter((product) => product.shopId === shopId);
  if (shopProducts.length) return shopProducts;
  const seeded = DEMO_PRODUCTS.map((product) => ({ ...product, shopId }));
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify([...all.filter((product) => product.shopId !== shopId), ...seeded]));
  return seeded;
};

export const getProducts = () => {
  const shopId = getShopId();
  return read(PRODUCTS_KEY).filter((product) => product.shopId === shopId);
};

export const saveProducts = (products) => {
  const shopId = getShopId();
  const otherShops = read(PRODUCTS_KEY).filter((product) => product.shopId !== shopId);
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify([...otherShops, ...products.map((product) => ({ ...product, shopId }))]));
    return true;
  } catch (error) {
    console.error('Error saving products to localStorage:', error);
    return false;
  }
};

export const getSales = () => {
  const shopId = getShopId();
  return read(SALES_KEY).filter((sale) => sale.shopId === shopId);
};

export const saveSale = (sale) => {
  const shopId = getShopId();
  const receiptNumber = sale.receiptNumber || `RC-${Date.now().toString().slice(-8)}`;
  const completeSale = { ...sale, receiptNumber, shopId, status: sale.status || 'Completed', syncStatus: sale.syncStatus || 'pending' };
  try {
    localStorage.setItem(SALES_KEY, JSON.stringify([completeSale, ...read(SALES_KEY)]));
    return completeSale;
  } catch (error) {
    console.error('Error saving sale to localStorage:', error);
    return null;
  }
};

export const getStockAdjustments = () => {
  const shopId = getShopId();
  return read(STOCK_ADJUSTMENTS_KEY).filter((adjustment) => adjustment.shopId === shopId);
};

export const saveStockAdjustment = (adjustment) => {
  const shopId = getShopId();
  const record = {
    id: `adjustment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    shopId,
    createdAt: new Date().toISOString(),
    syncStatus: 'pending',
    ...adjustment,
  };
  try {
    localStorage.setItem(STOCK_ADJUSTMENTS_KEY, JSON.stringify([record, ...read(STOCK_ADJUSTMENTS_KEY)]));
    return record;
  } catch (error) {
    console.error('Error saving stock adjustment:', error);
    return null;
  }
};

export const recordStockReceipt = ({
  productId,
  quantity,
  unitCost,
  supplierName,
  reference = '',
  note = '',
  receivedBy = '',
}) => {
  const shopId = getShopId();
  const amount = Number(quantity);
  const cost = Number(unitCost);
  const supplier = String(supplierName || '').trim();
  if (!productId || !Number.isInteger(amount) || amount <= 0 || !Number.isFinite(cost) || cost < 0 || !supplier) {
    throw new Error('Choose a product and supplier, and enter a valid quantity and unit cost.');
  }

  const allProducts = read(PRODUCTS_KEY);
  const product = allProducts.find((item) => item.shopId === shopId && String(item.id) === String(productId));
  if (!product) throw new Error('The selected product could not be found.');

  const previousStock = Number(product.stock) || 0;
  const nextStock = previousStock + amount;
  const oldCost = Number(product.costPrice) || 0;
  const nextCost = nextStock > 0
    ? ((previousStock * oldCost) + (amount * cost)) / nextStock
    : cost;
  const updatedProducts = allProducts.map((item) => (
    item.shopId === shopId && String(item.id) === String(productId)
      ? { ...item, stock: nextStock, costPrice: Number(nextCost.toFixed(2)) }
      : item
  ));
  const adjustment = {
    id: `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    shopId,
    productId,
    productName: product.name,
    type: 'Received',
    quantity: amount,
    previousStock,
    newStock: nextStock,
    supplierName: supplier,
    reference: String(reference || '').trim(),
    unitCost: cost,
    totalCost: Number((amount * cost).toFixed(2)),
    note: String(note || '').trim(),
    receivedBy,
    createdAt: new Date().toISOString(),
    syncStatus: 'pending',
  };
  const previousProducts = localStorage.getItem(PRODUCTS_KEY);
  const previousAdjustments = localStorage.getItem(STOCK_ADJUSTMENTS_KEY);
  const adjustments = read(STOCK_ADJUSTMENTS_KEY);

  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts));
    localStorage.setItem(STOCK_ADJUSTMENTS_KEY, JSON.stringify([adjustment, ...adjustments]));
  } catch (error) {
    try {
      if (previousProducts === null) localStorage.removeItem(PRODUCTS_KEY);
      else localStorage.setItem(PRODUCTS_KEY, previousProducts);
      if (previousAdjustments === null) localStorage.removeItem(STOCK_ADJUSTMENTS_KEY);
      else localStorage.setItem(STOCK_ADJUSTMENTS_KEY, previousAdjustments);
    } catch (rollbackError) {
      console.error('Stock receipt save failed and local rollback was incomplete:', rollbackError);
      throw new Error('Stock receipt could not be saved completely. Check inventory before retrying.');
    }
    console.error('Error saving stock receipt:', error);
    throw new Error('Stock receipt could not be saved. Check browser storage and try again.');
  }

  return {
    products: updatedProducts.filter((item) => item.shopId === shopId),
    adjustment,
  };
};

export const getTillShifts = () => {
  const shopId = getShopId();
  return read(TILL_SHIFTS_KEY)
    .filter((shift) => shift.shopId === shopId)
    .sort((a, b) => new Date(b.openedAt) - new Date(a.openedAt));
};

export const saveTillShifts = (shifts) => {
  const shopId = getShopId();
  const otherShops = read(TILL_SHIFTS_KEY).filter((shift) => shift.shopId !== shopId);
  try {
    localStorage.setItem(
      TILL_SHIFTS_KEY,
      JSON.stringify([...otherShops, ...shifts.map((shift) => ({ ...shift, shopId }))]),
    );
    return true;
  } catch (error) {
    console.error('Error saving till shifts:', error);
    return false;
  }
};

export const getOpenTillShift = () => getTillShifts().find((shift) => shift.status === 'Open') || null;

export const getTillShiftTotals = (shift, sales) => {
  const shiftSales = sales.filter((sale) => sale.shiftId === shift.id && sale.status !== 'Cancelled');
  const completedSales = shiftSales.filter((sale) => sale.status !== 'Refunded');
  const cashSales = shiftSales
    .filter((sale) => sale.paymentMethod === 'Cash')
    .reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const cashRefunds = sales
    .filter((sale) => (
      sale.paymentMethod === 'Cash'
      && sale.status === 'Refunded'
      && (sale.refundShiftId || sale.shiftId) === shift.id
    ))
    .reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const nonCashSales = completedSales
    .filter((sale) => sale.paymentMethod !== 'Cash')
    .reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const totalSales = completedSales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const openingCash = Number(shift.openingCash) || 0;

  return {
    salesCount: completedSales.length,
    totalSales,
    cashSales,
    cashRefunds,
    nonCashSales,
    expectedCash: openingCash + cashSales - cashRefunds,
  };
};

export const startTillShift = ({ openingCash, openedBy, openedById }) => {
  const openingAmount = Number(openingCash);
  if (!Number.isFinite(openingAmount) || openingAmount < 0) {
    throw new Error('Enter a valid opening cash amount.');
  }
  if (getOpenTillShift()) throw new Error('A till shift is already open. Close it before starting another.');

  const shopId = getShopId();
  const shift = {
    id: `shift-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    shopId,
    status: 'Open',
    openingCash: openingAmount,
    openedAt: new Date().toISOString(),
    openedBy: openedBy || 'Staff',
    openedById: openedById || '',
  };
  try {
    const allShifts = read(TILL_SHIFTS_KEY);
    localStorage.setItem(TILL_SHIFTS_KEY, JSON.stringify([shift, ...allShifts]));
  } catch (error) {
    console.error('Error starting till shift:', error);
    throw new Error('Till shift could not be saved. Check browser storage and try again.');
  }
  return shift;
};

export const closeTillShift = (shiftId, { countedCash, closedBy, totals }) => {
  const countedAmount = Number(countedCash);
  if (!Number.isFinite(countedAmount) || countedAmount < 0) {
    throw new Error('Enter a valid closing cash count.');
  }
  const shopId = getShopId();
  const allShifts = read(TILL_SHIFTS_KEY);
  const shift = allShifts.find((item) => item.shopId === shopId && item.id === shiftId && item.status === 'Open');
  if (!shift) throw new Error('The open till shift could not be found.');

  const closedShift = {
    ...shift,
    status: 'Closed',
    closedAt: new Date().toISOString(),
    closedBy: closedBy || 'Staff',
    countedCash: countedAmount,
    expectedCash: Number(totals.expectedCash) || 0,
    cashVariance: Number((countedAmount - (Number(totals.expectedCash) || 0)).toFixed(2)),
    salesCount: Number(totals.salesCount) || 0,
    totalSales: Number(totals.totalSales) || 0,
    cashSales: Number(totals.cashSales) || 0,
    cashRefunds: Number(totals.cashRefunds) || 0,
    nonCashSales: Number(totals.nonCashSales) || 0,
  };
  try {
    localStorage.setItem(TILL_SHIFTS_KEY, JSON.stringify(
      allShifts.map((item) => item.id === shiftId && item.shopId === shopId ? closedShift : item),
    ));
  } catch (error) {
    console.error('Error closing till shift:', error);
    throw new Error('Till shift could not be closed. Check browser storage and try again.');
  }
  return closedShift;
};

export const updateSale = (saleId, changes) => {
  const shopId = getShopId();
  try {
    const allSales = read(SALES_KEY);
    const updated = allSales.map((sale) => sale.shopId === shopId && sale.id === saleId
      ? { ...sale, ...changes, syncStatus: 'pending' }
      : sale);
    localStorage.setItem(SALES_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error updating sale:', error);
    return false;
  }
};

export const deleteSale = (saleId) => {
  const shopId = getShopId();
  try {
    const remaining = read(SALES_KEY).filter((sale) => !(sale.shopId === shopId && sale.id === saleId));
    localStorage.setItem(SALES_KEY, JSON.stringify(remaining));
    return true;
  } catch (error) {
    console.error('Error deleting sale from localStorage:', error);
    return false;
  }
};
