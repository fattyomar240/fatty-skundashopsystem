import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { getStockAdjustments, saveStockAdjustment } from '../utils/commerce';
import { formatCurrency } from '../utils/formatters';
import { toast } from 'sonner';

export default function InventoryManager({
  products,
  onSaveProducts,
  onReceiveStock,
  settings,
  currentUser,
  canReceiveStock = false,
  canAdjustStock = true,
}) {
  const [searchParams] = useSearchParams();
  const preselectedProductId = searchParams.get('product') || '';
  const [productId, setProductId] = useState(canAdjustStock ? preselectedProductId : '');
  const [adjustmentType, setAdjustmentType] = useState(canReceiveStock ? 'Received' : 'Stock count');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [receiptProductId, setReceiptProductId] = useState(canReceiveStock ? preselectedProductId : '');
  const [receiptSupplier, setReceiptSupplier] = useState('');
  const [receiptQuantity, setReceiptQuantity] = useState('');
  const [receiptUnitCost, setReceiptUnitCost] = useState('');
  const [receiptReference, setReceiptReference] = useState('');
  const [receiptNote, setReceiptNote] = useState('');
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
    if (adjustmentType === 'Received' && !canReceiveStock) {
      toast.error('You do not have permission to receive stock');
      return;
    }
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
    if (onSaveProducts(products.map((item) => item.id === product.id ? { ...item, stock: newStock } : item)) === false) return;
    const savedAdjustment = saveStockAdjustment({ productId: product.id, productName: product.name, type: adjustmentType, quantity: amount, previousStock: Number(product.stock), newStock, note: note.trim() });
    if (!savedAdjustment) {
      const rolledBack = onSaveProducts(products) !== false;
      toast.error(rolledBack
        ? 'The stock change was rolled back because its history could not be saved'
        : 'Stock history could not be saved or restored. Verify the inventory before retrying.');
      return;
    }
    setAdjustments(getStockAdjustments());
    setProductId('');
    setQuantity('');
    setNote('');
    toast.success('Inventory adjusted');
  };

  const receiveStock = (event) => {
    event.preventDefault();
    const amount = Number(receiptQuantity);
    const unitCost = Number(receiptUnitCost);
    if (!receiptProductId || !receiptSupplier.trim() || !Number.isInteger(amount) || amount <= 0
      || !Number.isFinite(unitCost) || unitCost < 0) {
      toast.error('Choose an item and supplier, and enter a valid quantity and unit cost');
      return;
    }
    if (!onReceiveStock({
      productId: receiptProductId,
      quantity: amount,
      unitCost,
      supplierName: receiptSupplier,
      reference: receiptReference,
      note: receiptNote,
      receivedBy: currentUser?.name || 'Staff',
    })) return;

    setAdjustments(getStockAdjustments());
    setReceiptProductId('');
    setReceiptSupplier('');
    setReceiptQuantity('');
    setReceiptUnitCost('');
    setReceiptReference('');
    setReceiptNote('');
    toast.success('Stock receipt recorded');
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
      {canReceiveStock && (
        <Card id="receive-stock">
          <CardHeader>
            <CardTitle>Receive stock from supplier</CardTitle>
            <CardDescription>
              Record a supplier delivery, update stock, and save its unit cost and reference together.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={receiveStock} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-1">
                Item
                <select required value={receiptProductId} onChange={(event) => setReceiptProductId(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950">
                  <option value="">Choose item</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} in stock)</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Supplier
                <input required value={receiptSupplier} onChange={(event) => setReceiptSupplier(event.target.value)} placeholder="Supplier name" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Quantity received
                <input required type="number" min="1" step="1" value={receiptQuantity} onChange={(event) => setReceiptQuantity(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Unit cost (GMD)
                <input required type="number" min="0" step="0.01" value={receiptUnitCost} onChange={(event) => setReceiptUnitCost(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Invoice / delivery reference
                <input value={receiptReference} onChange={(event) => setReceiptReference(event.target.value)} placeholder="Optional reference" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-2">
                Note
                <input value={receiptNote} onChange={(event) => setReceiptNote(event.target.value)} placeholder="Optional delivery details" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <div className="flex items-end">
                <Button type="submit" className="w-full sm:w-auto">Record stock receipt</Button>
              </div>
            </form>
            {Number(receiptQuantity) > 0 && Number(receiptUnitCost) >= 0 && (
              <p className="mt-3 text-sm text-slate-500">
                Receipt total: <strong>{formatCurrency(Number(receiptQuantity) * Number(receiptUnitCost))}</strong>
              </p>
            )}
          </CardContent>
        </Card>
      )}
      {canAdjustStock && (
      <Card id="adjust-stock">
        <CardHeader><CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5 text-indigo-600" />Adjust stock</CardTitle><CardDescription>Receive stock or record damage, loss, removal, return, or a stock count.</CardDescription></CardHeader>
        <CardContent><form onSubmit={adjustStock} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-1">Item<select required value={productId} onChange={(event) => setProductId(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"><option value="">Choose item</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} {product.unit || 'Piece'} in stock)</option>)}</select></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Adjustment type<select value={adjustmentType} onChange={(event) => setAdjustmentType(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950">{canReceiveStock && <option>Received</option>}<option>Stock count</option><option>Returned</option><option>Damaged</option><option>Lost</option><option>Removed</option></select></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Quantity<input required type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2 xl:col-span-4">Reason or note<input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional explanation" className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950" /></label>
          <div className="sm:col-span-2 xl:col-span-4"><Button type="submit">Apply adjustment</Button></div>
        </form></CardContent>
      </Card>
      )}
      <Card>
        <CardHeader><CardTitle>Adjustment history</CardTitle><CardDescription>{adjustments.length} recorded stock changes</CardDescription></CardHeader>
        <CardContent className="p-0 sm:px-6">
          {adjustments.length > 0 && <div className="hidden md:block"><div className="grid grid-cols-[1fr_140px_130px_150px] gap-4 border-b px-3 py-3 text-xs font-bold uppercase text-slate-500"><span>Item / supplier</span><span>Stock change</span><span>Type</span><span className="text-right">Date</span></div>{adjustments.map((adjustment) => <div key={adjustment.id} className="grid grid-cols-[1fr_140px_130px_150px] items-center gap-4 border-b px-3 py-3 last:border-0 dark:border-slate-800"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.supplierName ? `${adjustment.supplierName}${adjustment.reference ? ` · ${adjustment.reference}` : ''} · ${formatCurrency(adjustment.totalCost || 0)}` : adjustment.note || 'No note'}</p></div><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p><Badge variant="secondary" className="h-fit w-fit">{adjustment.type}</Badge><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div>)}</div>}
          <div className="divide-y md:hidden">{adjustments.map((adjustment) => <div key={adjustment.id} className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{adjustment.productName}</p><p className="mt-0.5 text-xs text-slate-500">{adjustment.supplierName ? `${adjustment.supplierName}${adjustment.reference ? ` · ${adjustment.reference}` : ''} · ${formatCurrency(adjustment.totalCost || 0)}` : adjustment.note || 'No note'}</p></div><Badge variant="secondary">{adjustment.type}</Badge></div><div className="mt-4 flex items-center justify-between gap-3"><div><p className="text-xs text-slate-500">Stock change</p><p className="font-bold">{adjustment.previousStock} → {adjustment.newStock}</p></div><p className="text-right text-xs text-slate-500">{new Date(adjustment.createdAt).toLocaleString()}</p></div></div>)}</div>
          {!adjustments.length && <p className="py-10 text-center text-sm text-slate-500">No stock adjustments recorded.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
