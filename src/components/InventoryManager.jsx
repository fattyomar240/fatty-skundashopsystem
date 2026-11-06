import React, { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { getStockAdjustments, saveStockAdjustment } from '../utils/commerce';
import { toast } from 'sonner';

export default function InventoryManager({ products, onSaveProducts, settings }) {
  const [productId, setProductId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('Received');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [adjustments, setAdjustments] = useState(getStockAdjustments);

  const outOfStock = products.filter((product) => Number(product.stock) <= 0).length;
  const lowStock = products.filter((product) => {
    const stock = Number(product.stock) || 0;
    const lowStockThreshold = Math.max(1, Number(product.lowStock) || 0);
    return stock > 0 && stock <= lowStockThreshold;
  }).length;
  const units = products.reduce((total, product) => total + (Number(product.stock) || 0), 0);

  const adjustStock = (event) => {
    event.preventDefault();
    const amount = Number(quantity);
    const product = products.find((item) => item.id === productId);
    if (!product || amount <= 0) {
      toast.error('Choose an item and enter a quantity greater than zero');
      return;
    }
    const reducesStock = ['Damaged', 'Lost', 'Removed'].includes(adjustmentType);
    const newStock = adjustmentType === 'Stock count'
      ? amount
      : Number(product.stock) + (reducesStock ? -amount : amount);
    if (newStock < 0) {
      toast.error('Adjustment would make stock negative');
      return;
    }
    onSaveProducts(products.map((item) => item.id === product.id ? { ...item, stock: newStock } : item));
    saveStockAdjustment({ productId: product.id, productName: product.name, type: adjustmentType, quantity: amount, previousStock: Number(product.stock), newStock, note: note.trim() });
    setAdjustments(getStockAdjustments());
    setProductId('');
    setQuantity('');
    setNote('');
    toast.success('Inventory adjusted');
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-950 dark:text-white">Inventory</h1><p className="mt-1 text-sm text-slate-500">{settings?.shopName || 'Your shop'} stock movements</p></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Total items</p><p className="mt-3 text-2xl font-extrabold">{products.length}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Units in stock</p><p className="mt-3 text-2xl font-extrabold text-blue-600">{units}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Low stock</p><p className="mt-3 text-2xl font-extrabold text-orange-600">{lowStock}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase text-slate-400">Out of stock</p><p className="mt-3 text-2xl font-extrabold text-red-600">{outOfStock}</p></div>
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-indigo-600" />Adjust stock</CardTitle><CardDescription>Receive stock or record damage, loss, removal, return, or a stock count.</CardDescription></CardHeader>
        <CardContent><form onSubmit={adjustStock} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-1">Item<select required value={productId} onChange={(event) => setProductId(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"><option value="">Choose item</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} {product.unit || 'Piece'} in stock)</option>)}</select></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Adjustment type<select value={adjustmentType} onChange={(event) => setAdjustmentType(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"><option>Received</option><option>Stock count</option><option>Returned</option><option>Damaged</option><option>Lost</option><option>Removed</option></select></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Quantity<input required type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-4">Reason or note<input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional explanation" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
          <div className="sm:col-span-2 xl:col-span-4"><Button type="submit">Apply adjustment</Button></div>
        </form></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Adjustment history</CardTitle><CardDescription>{adjustments.length} recorded stock changes</CardDescription></CardHeader>
        <CardContent className="p-0 sm:px-6">
          {adjustments.length > 0 && <div className="hidden md:block"><div className="grid grid-cols-[1fr_140px_130px_150px] gap-4 border-b px-3 py-3 text-xs font-bold uppercase text-slate-500"><span>Item</span><span>Stock change</span><span>Type</span><span className="text-right">Date</span></div>{adjustments.map((adjustment) => <div key={adjustment.id} className="grid grid-cols-[1fr_140px_130px_150px] items-center gap-4 border-b px-3 py-3 last:border-0 dark:border-slate-800"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.note || 'No note'}</p></div><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p><Badge variant="secondary" className="h-fit w-fit">{adjustment.type}</Badge><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div>)}</div>}
          <div className="divide-y md:hidden">{adjustments.map((adjustment) => <div key={adjustment.id} className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.note || 'No note'}</p></div><Badge variant="secondary">{adjustment.type}</Badge></div><div className="mt-4 flex items-center justify-between gap-3"><div><p className="text-xs text-slate-500">Stock change</p><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p></div><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div></div>)}</div>
          {!adjustments.length && <p className="py-10 text-center text-sm text-slate-500">No stock adjustments recorded.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
