import React, { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Clock3, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { getTillShiftTotals } from '../utils/commerce';

export default function TillShiftManager({
  shifts,
  activeShift,
  sales,
  currentUser,
  onStartShift,
  onCloseShift,
}) {
  const [openingCash, setOpeningCash] = useState('0');
  const [countedCash, setCountedCash] = useState('');
  const totals = useMemo(
    () => (activeShift ? getTillShiftTotals(activeShift, sales) : null),
    [activeShift, sales],
  );

  const startShift = (event) => {
    event.preventDefault();
    if (!onStartShift(openingCash)) return;
    setOpeningCash('0');
    toast.success('Till shift opened');
  };

  const closeShift = (event) => {
    event.preventDefault();
    if (countedCash === '') {
      toast.error('Enter the cash counted in the drawer');
      return;
    }
    if (!onCloseShift(countedCash)) return;
    setCountedCash('');
    toast.success('Till shift closed');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-amber-600">SALES CONTROL</p>
        <h1 className="mt-1 text-2xl font-bold dark:text-white">Till shifts</h1>
        <p className="mt-1 text-sm text-slate-500">
          Record opening cash and reconcile the drawer when the shift ends.
        </p>
      </div>

      {activeShift ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-emerald-600" />
              Shift in progress
            </CardTitle>
            <CardDescription>
              Opened by {activeShift.openedBy} on {new Date(activeShift.openedAt).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Summary label="Opening cash" value={formatCurrency(activeShift.openingCash)} />
              <Summary label="Cash sales" value={formatCurrency(totals.cashSales)} />
              <Summary label="Cash refunds" value={formatCurrency(totals.cashRefunds)} />
              <Summary label="Expected in drawer" value={formatCurrency(totals.expectedCash)} emphasized />
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              {totals.salesCount} completed sale{totals.salesCount === 1 ? '' : 's'} · Total sales {formatCurrency(totals.totalSales)} · Non-cash sales {formatCurrency(totals.nonCashSales)}
            </div>
            <form onSubmit={closeShift} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Closing cash counted
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={countedCash}
                  onChange={(event) => setCountedCash(event.target.value)}
                  placeholder="Count all cash in the drawer"
                  className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <Button type="submit" variant="destructive">
                <ArrowUpFromLine className="mr-2 h-4 w-4" />
                Close shift
              </Button>
            </form>
            {countedCash !== '' && Number.isFinite(Number(countedCash)) && (
              <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
                Estimated difference: <strong>{formatCurrency(Number(countedCash) - totals.expectedCash)}</strong>
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-indigo-600" />
              Open a till shift
            </CardTitle>
            <CardDescription>
              Enter the cash float before sales begin. {currentUser?.name || 'The signed-in user'} will be recorded as the opener.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={startShift} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Opening cash
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={openingCash}
                  onChange={(event) => setOpeningCash(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <Button type="submit">
                <ArrowDownToLine className="mr-2 h-4 w-4" />
                Start shift
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent shifts</CardTitle>
          <CardDescription>{shifts.length} shift{shifts.length === 1 ? '' : 's'} recorded on this device</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {shifts.slice(0, 10).map((shift) => {
            const liveTotals = shift.status === 'Open' ? getTillShiftTotals(shift, sales) : null;
            return (
              <div key={shift.id} className="grid gap-2 rounded-xl border p-4 dark:border-slate-700 sm:grid-cols-[1fr_repeat(3,auto)] sm:items-center">
                <div>
                  <p className="font-bold">{shift.openedBy} · {new Date(shift.openedAt).toLocaleString()}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {shift.status === 'Open'
                      ? 'In progress'
                      : `Closed by ${shift.closedBy || 'Staff'} · ${new Date(shift.closedAt).toLocaleString()}`}
                  </p>
                </div>
                <div className="text-sm"><span className="text-slate-500">Sales</span><p className="font-bold">{formatCurrency(liveTotals?.totalSales ?? shift.totalSales ?? 0)}</p></div>
                <div className="text-sm"><span className="text-slate-500">Expected cash</span><p className="font-bold">{formatCurrency(liveTotals?.expectedCash ?? shift.expectedCash ?? shift.openingCash)}</p></div>
                {shift.status === 'Closed' && (
                  <div className="text-sm">
                    <span className="text-slate-500">Variance</span>
                    <p className={`font-bold ${Number(shift.cashVariance) === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {formatCurrency(shift.cashVariance)}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
          {!shifts.length && <p className="py-8 text-center text-sm text-slate-500">No till shifts recorded yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

function Summary({ label, value, emphasized = false }) {
  return (
    <div className={`rounded-xl border p-4 dark:border-slate-700 ${emphasized ? 'border-indigo-200 bg-indigo-50 dark:bg-indigo-950/30' : ''}`}>
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-extrabold">{value}</p>
    </div>
  );
}
