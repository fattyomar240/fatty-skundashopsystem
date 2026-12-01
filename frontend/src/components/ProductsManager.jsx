 import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Boxes, ClipboardList, Plus, Search, Pencil, MoreVertical, Trash2 } from 'lucide-react';
import { getStockAdjustments, saveStockAdjustment } from '../utils/commerce';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';

const emptyProduct = { name: '', sku: '', category: '', unit: 'Piece', costPrice: '', sellingPrice: '', stock: '', lowStock: 5 };
const CATEGORY_OPTIONS = ['General', 'Bakery', 'Groceries', 'Drinks', 'Food and Snacks', 'Household', 'Personal Care', 'Cosmetics', 'Clothing', 'Electronics', 'Health and Pharmacy', 'Stationery', 'Other'];
const UNIT_OPTIONS = ['Piece', 'Pack', 'Box', 'Carton', 'Pair', 'Dozen', 'Kilogram (kg)', 'Gram (g)', 'Litre (L)', 'Millilitre (ml)', 'Metre (m)', 'Centimetre (cm)', 'Millimetre (mm)', 'Square metre (m²)', 'Other'];

export default function ProductsManager({
  products,
  onSaveProducts,
  settings,
  initialTab = 'items',
  canReceiveStock = false,
  canManageStock = false,
  canAdjustStock = false,
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [adjustmentProductId, setAdjustmentProductId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState(canReceiveStock ? 'Received' : 'Stock count');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [adjustmentNote, setAdjustmentNote] = useState('');
  const [adjustments, setAdjustments] = useState(getStockAdjustments);
  const [stockFilter, setStockFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showProductForm, setShowProductForm] = useState(false);

  const getStockLevel = (product) => {
    const stock = Number(product.stock) || 0;
    const lowStock = Number(product.lowStock) || 0;
    if (stock <= 0) return 'out';
    if (stock <= Math.max(1, lowStock)) return 'critical';
    if (stock <= Math.max(2, lowStock * 2)) return '50';
    if (stock <= Math.max(3, lowStock * 3)) return '75';
    return '100';
  };

  const filtered = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesStock = stockFilter === 'all' || getStockLevel(product) === stockFilter;
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesStock && matchesCategory;
  });
  const categoryOptions = [...new Set([...CATEGORY_OPTIONS, ...products.map((product) => product.category || 'General')])];
  const customCategories = [...new Set(products.map((product) => product.category).filter((category) => category && !CATEGORY_OPTIONS.includes(category)))];
  const customUnits = [...new Set(products.map((product) => product.unit).filter((unit) => unit && !UNIT_OPTIONS.includes(unit)))];

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || Number(form.stock) < 0) {
      toast.error('Enter an item name and valid opening stock');
      return;
    }
    const product = {
      ...form,
      id: editingId || `product-${Date.now()}`,
      name: form.name.trim(),
      sku: form.sku.trim() || `SKU-${Date.now().toString().slice(-6)}`,
      category: form.category.trim() || 'General',
      unit: form.unit || 'Piece',
      costPrice: Number(form.costPrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      stock: canManageStock ? Number(form.stock) || 0 : Number(products.find((item) => item.id === editingId)?.stock) || 0,
      lowStock: Number(form.lowStock) || 0,
    };
    const next = editingId ? products.map((item) => item.id === editingId ? product : item) : [product, ...products];
    if (onSaveProducts(next) === false) return;
    setForm(emptyProduct);
    setEditingId(null);
    setShowProductForm(false);
    toast.success(editingId ? 'Product updated' : 'Product added');
  };

  const edit = (product) => {
    setEditingId(product.id);
    setForm({ ...product, unit: product.unit || 'Piece' });
    setActiveTab('items');
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProduct = (product) => {
    const shouldConfirm = settings?.confirmDestructiveActions ?? true;
    if (shouldConfirm && !window.confirm(
      `Delete "${product.name}" from your catalog? Existing sale and stock history will be kept.`,
    )) return;

    if (onSaveProducts(products.filter((item) => item.id !== product.id)) === false) return;
    if (editingId === product.id) {
      setEditingId(null);
      setForm(emptyProduct);
      setShowProductForm(false);
    }
    toast.success(`${product.name} deleted`);
  };

  const adjustProductStock = (product) => {
    navigate(`/inventory?product=${encodeURIComponent(String(product.id))}`);
  };

  const adjustStock = (event) => {
    event.preventDefault();
    if (!canManageStock) {
      toast.error('You do not have permission to change stock');
      return;
    }
    const quantity = Number(adjustmentQuantity);
    const product = products.find((item) => item.id === adjustmentProductId);
    if (adjustmentType === 'Received' && !canReceiveStock) {
      toast.error('You do not have permission to receive stock');
      return;
    }
    if (!product || quantity <= 0) {
      toast.error('Choose a product and enter a quantity greater than zero');
      return;
    }
    const reducesStock = ['Damaged', 'Lost', 'Removed'].includes(adjustmentType);
    const newStock = adjustmentType === 'Stock count'
      ? quantity
      : reducesStock ? Number(product.stock) - quantity : Number(product.stock) + quantity;
    if (newStock < 0) {
      toast.error('Adjustment would make stock negative');
      return;
    }
    const next = products.map((item) => item.id === product.id ? { ...item, stock: newStock } : item);
    if (onSaveProducts(next) === false) return;
    const savedAdjustment = saveStockAdjustment({ productId: product.id, productName: product.name, type: adjustmentType, quantity, previousStock: Number(product.stock), newStock, note: adjustmentNote.trim() });
    if (!savedAdjustment) {
      const rolledBack = onSaveProducts(products) !== false;
      toast.error(rolledBack
        ? 'The stock change was rolled back because its history could not be saved'
        : 'Stock history could not be saved or restored. Verify the inventory before retrying.');
      return;
    }
    setAdjustments(getStockAdjustments());
    setAdjustmentProductId('');
    setAdjustmentQuantity('');
    setAdjustmentNote('');
    toast.success('Inventory adjusted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-2xl font-bold text-slate-950 dark:text-white">Items</h1><p className="mt-1 text-sm text-slate-500">Create and manage your shop catalog.</p></div>
      </div>
      {activeTab === 'items' && <>
      {showProductForm && <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Boxes className="h-5 w-5 text-indigo-600" />{editingId ? 'Edit item' : 'Add new item'}</CardTitle><CardDescription>New items are available in inventory and the point-of-sale screen.</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2">Item name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Bread" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">SKU / barcode<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="Scan or enter barcode" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Category<select value={form.category || 'General'} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950">
              {!form.category && <option value="General">General</option>}
              {customCategories.filter((category) => category !== form.category).map((category) => <option key={category} value={category}>{category}</option>)}
              {form.category && !CATEGORY_OPTIONS.includes(form.category) && <option value={form.category}>{form.category}</option>}
              {CATEGORY_OPTIONS.map((category) => <option key={category} value={category}>{category}</option>) }
            </select></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Measurement unit<select value={form.unit || 'Piece'} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950">{customUnits.map((unit) => <option key={unit} value={unit}>{unit}</option>)}{UNIT_OPTIONS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Cost price<input type="number" min="0" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} placeholder="0.00" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Selling price<input type="number" min="0" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} placeholder="0.00" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            {canManageStock ? (
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Opening stock<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            ) : (
              <p className="self-center text-xs text-slate-500 sm:col-span-2 lg:col-span-1">
                Stock is changed through supplier receiving or inventory controls.
              </p>
            )}
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Low-stock alert level<input type="number" min="0" value={form.lowStock} onChange={(e) => setForm({ ...form, lowStock: e.target.value })} placeholder="5" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
              <p className="mt-1 text-xs text-slate-500">Low stock starts when available stock reaches {Number(form.lowStock) || 0} or less (example: enter 30 to alert at 30 and below).</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:col-span-2 lg:col-span-4"><Button type="submit"><Plus className="mr-2 h-4 w-4" />{editingId ? 'Save changes' : 'Add item'}</Button><Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(emptyProduct); setShowProductForm(false); }}>Cancel</Button></div>
          </form>
        </CardContent>
      </Card>}
      <Card>
        <CardHeader className="pb-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center"><div className="relative lg:flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search items" className="h-10 w-full rounded-lg border pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950" /></div><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category" className="h-10 rounded-lg border bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-white"><option value="all">Category</option>{categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}</select><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter by stock level" className="h-10 rounded-lg border bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-white"><option value="all">All stock</option><option value="100">100% level - Available</option><option value="75">75% level</option><option value="50">50% level</option><option value="critical">Low stock</option><option value="out">Out of stock</option></select><Button type="button" className="h-10 shrink-0 bg-orange-500 text-white hover:bg-orange-600" onClick={() => { setEditingId(null); setForm(emptyProduct); setShowProductForm(true); }}><Plus className="mr-2 h-4 w-4" />Add item</Button></div><CardDescription className="pt-1">{filtered.length} of {products.length} items shown</CardDescription></CardHeader>
        <CardContent className="p-0 sm:px-6">
          {filtered.length > 0 && <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="px-3 py-3 font-bold">Item</th><th className="px-3 py-3 font-bold">Category</th><th className="px-3 py-3 font-bold">Cost price</th><th className="px-3 py-3 font-bold">Selling price</th><th className="px-3 py-3 font-bold">Stock</th><th className="px-3 py-3 text-right font-bold">Actions</th></tr></thead><tbody className="divide-y dark:divide-slate-800">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-3">
                    <p className="font-bold text-slate-900 dark:text-white">{product.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{product.sku || 'No barcode'} · {product.unit || 'Piece'}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{product.category}</td>
                  <td className="px-3 py-3 font-bold">GMD {Number(product.costPrice || 0).toFixed(2)}</td>
                  <td className="px-3 py-3 font-bold">GMD {Number(product.sellingPrice || 0).toFixed(2)}</td>
                  <td className="px-3 py-3">
                    <p className="font-bold">{Number(product.stock) || 0}</p>
                    {getStockLevel(product) === 'out' ? <span className="text-xs font-bold text-red-700">Out of stock</span> : getStockLevel(product) === 'critical' ? <span className="text-xs font-bold text-amber-700">Low stock</span> : <span className="text-xs font-bold text-emerald-700">Available</span>}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end">
                      <ProductActions
                        product={product}
                        canReceiveStock={canReceiveStock}
                        canAdjustStock={canAdjustStock}
                        onEdit={() => edit(product)}
                        onAdjust={() => adjustProductStock(product)}
                        onDelete={() => deleteProduct(product)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody></table>
          </div>}
          <div className="divide-y md:hidden dark:divide-slate-800">
            {filtered.map((product) => (
              <div key={product.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900 dark:text-white">{product.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{product.sku || 'No barcode'} · {product.category} · {product.unit || 'Piece'}</p>
                  </div>
                  <div className="flex shrink-0 items-start gap-2">
                    {getStockLevel(product) === 'out' ? <Badge variant="destructive">Out of stock</Badge> : getStockLevel(product) === 'critical' ? <Badge className="bg-amber-100 text-amber-800">Low stock</Badge> : <Badge variant="success">Available</Badge>}
                    <ProductActions
                      product={product}
                      canReceiveStock={canReceiveStock}
                      canAdjustStock={canAdjustStock}
                      onEdit={() => edit(product)}
                      onAdjust={() => adjustProductStock(product)}
                      onDelete={() => deleteProduct(product)}
                    />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-slate-500">Cost price</p><p className="mt-0.5 font-bold">GMD {Number(product.costPrice || 0).toFixed(2)}</p></div>
                  <div><p className="text-xs text-slate-500">Selling price</p><p className="mt-0.5 font-bold">GMD {Number(product.sellingPrice || 0).toFixed(2)}</p></div>
                  <div><p className="text-xs text-slate-500">Stock</p><p className="mt-0.5 font-bold">{Number(product.stock) || 0}</p></div>
                </div>
              </div>
            ))}
          </div>
          {!filtered.length && <p className="py-10 text-center text-sm text-slate-500">No items match this search and stock level.</p>}
        </CardContent>
      </Card>
      </>}
      {activeTab === 'inventory' && <>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Total items</p><p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{products.length}</p></div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Units in stock</p><p className="mt-3 text-2xl font-extrabold text-blue-600">{products.reduce((total, product) => total + (Number(product.stock) || 0), 0)}</p></div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Low stock</p><p className="mt-3 text-2xl font-extrabold text-orange-600">{products.filter((product) => Number(product.stock) > 0 && getStockLevel(product) === 'critical').length}</p></div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Out of stock</p><p className="mt-3 text-2xl font-extrabold text-red-600">{products.filter((product) => getStockLevel(product) === 'out').length}</p></div>
        </div>
        <Card>
          <CardHeader><CardTitle>Stock overview</CardTitle><CardDescription>Current prices and stock levels for every item.</CardDescription></CardHeader>
          <CardContent className="p-0 sm:px-6">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="px-3 py-3 font-bold">Item</th><th className="px-3 py-3 font-bold">Category</th><th className="px-3 py-3 font-bold">Cost price</th><th className="px-3 py-3 font-bold">Selling price</th><th className="px-3 py-3 font-bold">Stock</th><th className="px-3 py-3 text-right font-bold">Actions</th></tr></thead><tbody className="divide-y dark:divide-slate-800">
                {products.map((product) => <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40"><td className="px-3 py-3"><p className="font-bold text-slate-900 dark:text-white">{product.name}</p><p className="mt-0.5 text-xs text-slate-500">{product.sku || 'No barcode'} · {product.unit || 'Piece'}</p></td><td className="px-3 py-3 text-slate-600 dark:text-slate-300">{product.category || 'General'}</td><td className="px-3 py-3 font-bold">GMD {Number(product.costPrice || 0).toFixed(2)}</td><td className="px-3 py-3 font-bold">GMD {Number(product.sellingPrice || 0).toFixed(2)}</td><td className="px-3 py-3"><p className="font-bold">{Number(product.stock) || 0}</p>{getStockLevel(product) === 'out' ? <span className="text-xs font-bold text-red-700">Out of stock</span> : getStockLevel(product) === 'critical' ? <span className="text-xs font-bold text-amber-700">Low stock</span> : <span className="text-xs font-bold text-emerald-700">Available</span>}</td><td className="px-3 py-3"><div className="flex justify-end"><Button type="button" size="sm" variant="outline" onClick={() => { setAdjustmentProductId(product.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Adjust</Button></div></td></tr>)}
              </tbody></table>
            </div>
            <div className="divide-y md:hidden dark:divide-slate-800">
              {products.map((product) => <div key={product.id} className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-bold text-slate-900 dark:text-white">{product.name}</p><p className="mt-0.5 text-xs text-slate-500">{product.sku || 'No barcode'} · {product.category || 'General'}</p></div>{getStockLevel(product) === 'out' ? <Badge variant="destructive">Out of stock</Badge> : getStockLevel(product) === 'critical' ? <Badge className="bg-amber-100 text-amber-800">Low stock</Badge> : <Badge variant="success">Available</Badge>}</div><div className="mt-4 grid grid-cols-2 gap-3"><div><p className="text-xs text-slate-500">Cost price</p><p className="mt-0.5 font-bold">GMD {Number(product.costPrice || 0).toFixed(2)}</p></div><div><p className="text-xs text-slate-500">Selling price</p><p className="mt-0.5 font-bold">GMD {Number(product.sellingPrice || 0).toFixed(2)}</p></div><div><p className="text-xs text-slate-500">Stock</p><p className="mt-0.5 font-bold">{Number(product.stock) || 0}</p></div></div><div className="mt-4"><Button type="button" size="sm" variant="outline" className="w-full" onClick={() => { setAdjustmentProductId(product.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Adjust stock</Button></div></div>)}
            </div>
            {!products.length && <p className="py-10 text-center text-sm text-slate-500">No items added yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-indigo-600" />Adjust stock</CardTitle><CardDescription>Record received stock or correct damaged, lost, removed, or counted quantities.</CardDescription></CardHeader>
          <CardContent><form onSubmit={adjustStock} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-1">Item<select required value={adjustmentProductId} onChange={(e) => setAdjustmentProductId(e.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"><option value="">Choose item</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} in stock)</option>)}</select></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Adjustment type<select value={adjustmentType} onChange={(e) => setAdjustmentType(e.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950">{canReceiveStock && <option>Received</option>}<option>Stock count</option><option>Returned</option><option>Damaged</option><option>Lost</option><option>Removed</option></select></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Quantity<input required type="number" min="1" value={adjustmentQuantity} onChange={(e) => setAdjustmentQuantity(e.target.value)} placeholder="0" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-4">Reason or note<input value={adjustmentNote} onChange={(e) => setAdjustmentNote(e.target.value)} placeholder="Optional explanation" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
            <div className="sm:col-span-2 xl:col-span-4"><Button type="submit">Apply adjustment</Button></div>
          </form></CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Adjustment history</CardTitle><CardDescription>{adjustments.length} recorded stock changes</CardDescription></CardHeader><CardContent className="p-0 sm:px-6">
          {adjustments.length > 0 && <div className="hidden md:block"><div className="grid grid-cols-[1fr_140px_130px_150px] gap-4 border-b px-3 py-3 text-xs font-bold uppercase text-slate-500"><span>Item</span><span>Stock change</span><span>Type</span><span className="text-right">Date</span></div>{adjustments.map((adjustment) => <div key={adjustment.id} className="grid grid-cols-[1fr_140px_130px_150px] items-center gap-4 border-b px-3 py-3 last:border-0 dark:border-slate-800"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.note || 'No note'}</p></div><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p><Badge variant="secondary" className="h-fit w-fit">{adjustment.type}</Badge><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div>)}</div>}
          <div className="divide-y md:hidden dark:divide-slate-800">{adjustments.map((adjustment) => <div key={adjustment.id} className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.note || 'No note'}</p></div><Badge variant="secondary">{adjustment.type}</Badge></div><div className="mt-4 flex items-center justify-between gap-3"><div><p className="text-xs text-slate-500">Stock change</p><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p></div><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div></div>)}</div>
          {!adjustments.length && <p className="py-10 text-center text-sm text-slate-500">No stock adjustments recorded.</p>}
        </CardContent></Card>
      </>}
    </div>
  );
}

function ProductActions({ product, canReceiveStock, canAdjustStock, onEdit, onAdjust, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const runAction = (action) => {
    setIsOpen(false);
    action();
  };

  return (
    <div
      className="flex flex-col items-end"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          event.currentTarget.querySelector('[aria-haspopup="menu"]')?.focus();
        }
      }}
    >
      <button
        type="button"
        aria-label={`Actions for ${product.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {isOpen && (
        <div
          role="menu"
          aria-label={`${product.name} actions`}
          className="z-20 mt-1 flex min-w-40 flex-col rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <button type="button" role="menuitem" onClick={() => runAction(onEdit)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
            <Pencil className="h-4 w-4" />
            Edit item
          </button>
          {(canReceiveStock || canAdjustStock) && (
            <button type="button" role="menuitem" onClick={() => runAction(onAdjust)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
              <ClipboardList className="h-4 w-4" />
              {canReceiveStock && !canAdjustStock ? 'Receive stock' : 'Adjust stock'}
            </button>
          )}
          <button type="button" role="menuitem" onClick={() => runAction(onDelete)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
            <Trash2 className="h-4 w-4" />
            Delete item
          </button>
        </div>
      )}
    </div>
  );
}
