import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Search, ShoppingCart, Trash2, ReceiptText } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';

export default function SalesPOS({ products, sales, onCompleteSale, settings }) {
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const searchRef = useRef(null);
  const available = products.filter((product) => Number(product.stock) > 0 && `${product.name} ${product.sku}`.toLowerCase().includes(query.toLowerCase()));
  const total = useMemo(() => cart.reduce((sum, item) => sum + Number(item.sellingPrice) * item.quantity, 0), [cart]);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  const add = (product) => {
    const current = cart.find((item) => item.id === product.id);
    const quantity = current ? current.quantity + 1 : 1;
    if (quantity > Number(product.stock)) {
      toast.error('Not enough stock');
      return;
    }
    setCart(current ? cart.map((item) => item.id === product.id ? { ...item, quantity } : item) : [...cart, { ...product, quantity }]);
  };

  const changeQuantity = (id, quantity) => {
    const product = products.find((item) => item.id === id);
    if (quantity < 1) return;
    if (quantity > Number(product.stock)) {
      toast.error('Not enough stock');
      return;
    }
    setCart(cart.map((item) => item.id === id ? { ...item, quantity } : item));
  };

  const handleScanSearch = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const scannedCode = query.trim();
    if (!scannedCode) return;
    const exactMatches = products.filter((product) => String(product.sku).trim().toLowerCase() === scannedCode.toLowerCase());
    if (exactMatches.length !== 1) {
      toast.error(exactMatches.length > 1 ? 'Multiple products use this barcode' : 'Barcode not found', { description: scannedCode });
      return;
    }
    add(exactMatches[0]);
    setQuery('');
    searchRef.current?.focus();
  };

  const complete = () => {
    if (!cart.length) {
      toast.error('Add at least one product');
      return;
    }
    const sale = { id: `sale-${Date.now()}`, createdAt: new Date().toISOString(), items: cart, total, paymentMethod };
    if (!onCompleteSale(sale)) return;
    setCart([]);
    toast.success('Sale completed', { description: `GMD ${total.toFixed(2)} received by ${paymentMethod.toLowerCase()}` });
  };

  return (
    <div className="space-y-6">
      <div><p className="text-sm font-bold text-amber-600">SALES</p><h1 className="mt-1 text-2xl font-bold dark:text-white">Point of Sale</h1><p className="mt-1 text-sm text-slate-500">Fast checkout for {settings?.shopName || 'your shop'}.</p></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleScanSearch} onFocus={() => undefined} placeholder="Scan barcode or search product" autoComplete="off" className="w-full rounded-xl border py-2.5 pl-9 pr-3 dark:border-slate-700 dark:bg-slate-950" /></div><p className="mt-2 text-xs text-slate-500">Scanner ready: scan a barcode and press Enter to add it.</p></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {available.map((product) => <button key={product.id} type="button" onClick={() => add(product)} className="rounded-xl border p-4 text-left transition hover:border-amber-400 hover:bg-amber-50/40 dark:border-slate-700 dark:hover:bg-slate-800"><p className="font-bold">{product.name}</p><p className="mt-1 text-xs text-slate-500">{product.sku} · {product.stock} in stock</p><p className="mt-3 text-lg font-extrabold text-indigo-700 dark:text-indigo-400">GMD {Number(product.sellingPrice).toFixed(2)}</p></button>)}
            {!available.length && <p className="col-span-full py-16 text-center text-sm text-slate-500">No products are available for sale.</p>}
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" />Current sale</CardTitle><CardDescription>{cart.length} product {cart.length === 1 ? 'line' : 'lines'}</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-[320px] space-y-2 overflow-auto">
              {cart.map((item) => <div key={item.id} className="rounded-xl border p-3 dark:border-slate-700"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">{item.name}</p><p className="text-xs text-slate-500">GMD {(item.sellingPrice * item.quantity).toFixed(2)}</p></div><button type="button" onClick={() => setCart(cart.filter((line) => line.id !== item.id))} className="text-slate-400 hover:text-red-600" aria-label={`Remove ${item.name}`}><Trash2 className="h-4 w-4" /></button></div><div className="mt-2 flex items-center gap-2"><button type="button" onClick={() => changeQuantity(item.id, item.quantity - 1)} className="rounded-lg border p-1.5 dark:border-slate-700"><Minus className="h-3 w-3" /></button><span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span><button type="button" onClick={() => changeQuantity(item.id, item.quantity + 1)} className="rounded-lg border p-1.5 dark:border-slate-700"><Plus className="h-3 w-3" /></button></div></div>)}
              {!cart.length && <p className="py-10 text-center text-sm text-slate-500">Select products to begin.</p>}
            </div>
            <div><p className="mb-2 text-xs font-bold uppercase text-slate-500">Payment method</p><div className="grid grid-cols-3 gap-2">{['Cash', 'Card', 'Mobile'].map((method) => <button key={method} type="button" onClick={() => setPaymentMethod(method)} className={`rounded-lg border px-2 py-2 text-xs font-bold ${paymentMethod === method ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950' : 'dark:border-slate-700'}`}>{method}</button>)}</div></div>
            <div className="border-t pt-4 dark:border-slate-700"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">Total</span><span className="text-2xl font-extrabold">GMD {total.toFixed(2)}</span></div><Button type="button" onClick={complete} className="mt-4 w-full justify-center"><ReceiptText className="mr-2 h-4 w-4" />Complete sale</Button></div>
            <p className="text-xs text-slate-500">{sales.length} sales recorded in this session.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
