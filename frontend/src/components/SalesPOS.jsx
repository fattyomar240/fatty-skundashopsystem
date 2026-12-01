import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Search, ShoppingCart, Trash2, ReceiptText, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { formatCurrency } from '../utils/formatters';
import { toast } from 'sonner';

const toCents = (amount) => Math.round((Number(amount) || 0) * 100);

export default function SalesPOS({ products, sales, activeShift, canManageShift, onCompleteSale, settings }) {
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [amountTendered, setAmountTendered] = useState('');
  const searchRef = useRef(null);
  const available = products.filter((product) => (
    Number(product.stock) > 0
    && `${product.name} ${product.sku || ''}`.toLowerCase().includes(query.toLowerCase())
  ));
  const totalCents = useMemo(() => cart.reduce(
    (sum, item) => sum + toCents(item.sellingPrice) * item.quantity,
    0,
  ), [cart]);
  const total = totalCents / 100;
  const tenderedCents = toCents(amountTendered);
  const change = Math.max(0, tenderedCents - totalCents) / 100;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const canComplete = Boolean(activeShift) && cart.length > 0 && (
    paymentMethod !== 'Cash'
    || (amountTendered !== '' && tenderedCents >= totalCents)
  );

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  const add = (product) => {
    if (!activeShift) {
      toast.error('A supervisor must open a till shift before sales can begin');
      return;
    }
    const current = cart.find((item) => item.id === product.id);
    const quantity = current ? current.quantity + 1 : 1;
    if (quantity > Number(product.stock)) {
      toast.error('Not enough stock');
      return;
    }
    setCart(current
      ? cart.map((item) => (item.id === product.id ? { ...item, quantity } : item))
      : [...cart, { ...product, quantity }]);
  };

  const changeQuantity = (id, quantity) => {
    const product = products.find((item) => item.id === id);
    if (!product || quantity < 1) return;
    if (quantity > Number(product.stock)) {
      toast.error('Not enough stock');
      return;
    }
    setCart(cart.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const handleScanSearch = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const scannedCode = query.trim();
    if (!scannedCode) return;
    const exactMatches = products.filter(
      (product) => String(product.sku || '').trim().toLowerCase() === scannedCode.toLowerCase(),
    );
    if (exactMatches.length !== 1) {
      toast.error(exactMatches.length > 1 ? 'Multiple products use this barcode' : 'Barcode not found', {
        description: scannedCode,
      });
      return;
    }
    add(exactMatches[0]);
    setQuery('');
    searchRef.current?.focus();
  };

  const complete = () => {
    if (!activeShift) {
      toast.error('Open a till shift before completing a sale');
      return;
    }
    if (!cart.length) {
      toast.error('Add at least one product');
      return;
    }
    if (paymentMethod === 'Cash' && tenderedCents < totalCents) {
      toast.error('Cash received is less than the sale total');
      return;
    }

    const sale = {
      id: `sale-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: cart.map(({ id, name, sku, unit, sellingPrice, quantity }) => ({
        id, name, sku, unit, sellingPrice: Number(sellingPrice), quantity,
      })),
      total,
      paymentMethod,
      ...(paymentMethod === 'Cash' ? { amountTendered: tenderedCents / 100, changeDue: change } : {}),
    };
    if (!onCompleteSale(sale)) return;
    setCart([]);
    setAmountTendered('');
    toast.success('Sale completed', {
      description: `${formatCurrency(total)} received by ${paymentMethod.toLowerCase()}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-amber-600">SALES</p>
          <h1 className="mt-1 text-2xl font-bold dark:text-white">Till</h1>
          <p className="mt-1 text-sm text-slate-500">
            Scan or select products, take payment, and complete a sale for {settings?.shopName || 'your shop'}.
          </p>
        </div>
        <Link to="/sales/history" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800">
          <ReceiptText className="h-4 w-4" />
          Sales history ({sales.length})
        </Link>
      </div>

      {activeShift ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          Till open · Started by {activeShift.openedBy} at {new Date(activeShift.openedAt).toLocaleTimeString()}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <span>No till shift is open. Sales are paused until the cash float is recorded.</span>
          {canManageShift && <Link to="/till-shifts" className="font-bold underline">Open a till shift</Link>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleScanSearch}
                placeholder="Scan barcode or search products"
                autoComplete="off"
                className="w-full rounded-xl border py-2.5 pl-9 pr-10 dark:border-slate-700 dark:bg-slate-950"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); searchRef.current?.focus(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear product search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <CardDescription>Scan a barcode and press Enter, or choose an item below.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {available.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => add(product)}
                className="rounded-xl border p-4 text-left transition hover:border-amber-400 hover:bg-amber-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <p className="font-bold">{product.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {product.sku || 'No barcode'} · {product.stock} in stock
                </p>
                <p className="mt-3 text-lg font-extrabold text-indigo-700 dark:text-indigo-400">
                  {formatCurrency(product.sellingPrice)}
                </p>
              </button>
            ))}
            {!available.length && (
              <p className="col-span-full py-16 text-center text-sm text-slate-500">
                {query ? 'No matching products are in stock.' : 'No products are available for sale.'}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Current sale
                </CardTitle>
                <CardDescription>{itemCount} item{itemCount === 1 ? '' : 's'} · {cart.length} line{cart.length === 1 ? '' : 's'}</CardDescription>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setCart([]); setAmountTendered(''); }}
                  className="text-xs font-semibold text-slate-500 hover:text-red-600"
                >
                  Clear sale
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-[320px] space-y-2 overflow-auto">
              {cart.map((item) => (
                <div key={item.id} className="rounded-xl border p-3 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(Number(item.sellingPrice) * item.quantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCart(cart.filter((line) => line.id !== item.id))}
                      className="text-slate-400 hover:text-red-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.id, item.quantity - 1)}
                      className="rounded-lg border p-1.5 dark:border-slate-700"
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => changeQuantity(item.id, item.quantity + 1)}
                      className="rounded-lg border p-1.5 dark:border-slate-700"
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {!cart.length && <p className="py-10 text-center text-sm text-slate-500">Select products to begin.</p>}
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">Payment method</p>
              <div className="grid grid-cols-3 gap-2">
                {['Cash', 'Card', 'Mobile'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method);
                      if (method !== 'Cash') setAmountTendered('');
                    }}
                    className={`rounded-lg border px-2 py-2 text-xs font-bold ${
                      paymentMethod === method
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950'
                        : 'dark:border-slate-700'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t pt-4 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Total</span>
                <span className="text-2xl font-extrabold">{formatCurrency(total)}</span>
              </div>
              {paymentMethod === 'Cash' && (
                <div className="space-y-2">
                  <label htmlFor="amount-tendered" className="block text-xs font-bold uppercase text-slate-500">
                    Cash received
                  </label>
                  <input
                    id="amount-tendered"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={amountTendered}
                    onChange={(event) => setAmountTendered(event.target.value)}
                    placeholder="Enter amount received"
                    className="w-full rounded-xl border px-3 py-2.5 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Change due</span>
                    <span className={`font-bold ${tenderedCents < totalCents ? 'text-slate-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {formatCurrency(change)}
                    </span>
                  </div>
                </div>
              )}
              <Button
                type="button"
                onClick={complete}
                disabled={!canComplete}
                className="w-full justify-center"
              >
                <ReceiptText className="mr-2 h-4 w-4" />
                {paymentMethod === 'Cash' && tenderedCents < totalCents && cart.length
                  ? 'Enter cash received'
                  : 'Complete sale'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
