const PRODUCTS_KEY = 'omar_shop_products';
const SALES_KEY = 'omar_shop_sales';
const STOCK_ADJUSTMENTS_KEY = 'omar_shop_stock_adjustments';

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
  localStorage.setItem(STOCK_ADJUSTMENTS_KEY, JSON.stringify([record, ...read(STOCK_ADJUSTMENTS_KEY)]));
  return record;
};

export const updateSale = (saleId, changes) => {
  const shopId = getShopId();
  const allSales = read(SALES_KEY);
  const updated = allSales.map((sale) => sale.shopId === shopId && sale.id === saleId
    ? { ...sale, ...changes, syncStatus: 'pending' }
    : sale);
  localStorage.setItem(SALES_KEY, JSON.stringify(updated));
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
