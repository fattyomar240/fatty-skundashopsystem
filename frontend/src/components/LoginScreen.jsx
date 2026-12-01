import React, { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Store } from 'lucide-react';
import { Button } from './ui/button';
import { createAccount, getAccount, getUsers, unlockSession, verifyPin } from '../utils/auth';

export default function LoginScreen({ onUnlocked, settings }) {
  const account = getAccount();
  const users = getUsers();
  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id || '');
  const [ownerName, setOwnerName] = useState(account?.ownerName || '');
  const [shopName, setShopName] = useState(account?.shopName || settings?.shopName || "Fatty's Shop");
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isSetup = !account;

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!/^\d{4,8}$/.test(pin)) {
      setError('PIN must contain 4 to 8 digits.');
      return;
    }

    if (isSetup) {
      if (!ownerName.trim()) {
        setError('Enter the account owner name.');
        return;
      }
      if (!shopName.trim()) {
        setError('Enter the shop name.');
        return;
      }
      if (pin !== confirmPin) {
        setError('PIN confirmation does not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isSetup) {
        await createAccount({ ownerName, shopName, pin });
      } else {
        const valid = await verifyPin(pin, selectedUserId);
        if (!valid) {
          setError('Incorrect PIN.');
          setLoading(false);
          return;
        }
        unlockSession(selectedUserId);
      }
      onUnlocked();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Account setup failed.');
    } finally {
      setPin('');
      setConfirmPin('');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
          {isSetup ? <Store className="h-7 w-7" /> : <LockKeyhole className="h-7 w-7" />}
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {isSetup ? 'Create your shop account' : `Welcome back, ${account.ownerName}`}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isSetup ? 'Set up the owner account for this device.' : `Unlock ${account.shopName}`}
          </p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4">
          {isSetup && (
            <>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Owner name
                <input value={ownerName} onChange={(event) => setOwnerName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950" />
              </label>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Shop name
                <input value={shopName} onChange={(event) => setShopName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950" />
              </label>
            </>
          )}
          {!isSetup && users.length > 1 && (
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              User
              <select value={selectedUserId} onChange={(event) => setSelectedUserId(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950">
                {users.map((user) => <option key={user.id} value={user.id}>{user.name} — {user.role}</option>)}
              </select>
            </label>
          )}
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
            {isSetup ? 'Create PIN' : 'PIN'}
            <div className="relative mt-1.5">
              <input type={showPin ? 'text' : 'password'} inputMode="numeric" autoComplete={isSetup ? 'new-password' : 'current-password'} maxLength={8} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} className="w-full rounded-xl border border-slate-300 px-11 py-3 text-center text-lg tracking-[0.6em] outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950" />
              <button type="button" onClick={() => setShowPin((visible) => !visible)} aria-label={showPin ? 'Hide PIN' : 'Show PIN'} title={showPin ? 'Hide PIN' : 'Show PIN'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
                {showPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </label>
          {isSetup && (
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Confirm PIN
              <div className="relative mt-1.5">
                <input type={showConfirmPin ? 'text' : 'password'} inputMode="numeric" maxLength={8} value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ''))} className="w-full rounded-xl border border-slate-300 px-11 py-3 text-center text-lg tracking-[0.6em] outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-950" />
                <button type="button" onClick={() => setShowConfirmPin((visible) => !visible)} aria-label={showConfirmPin ? 'Hide confirmed PIN' : 'Show confirmed PIN'} title={showConfirmPin ? 'Hide confirmed PIN' : 'Show confirmed PIN'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
                  {showConfirmPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </label>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full justify-center bg-amber-500 py-6 text-slate-950 hover:bg-amber-400">
            {loading ? 'Please wait…' : isSetup ? 'Create Account' : 'Unlock Shop'}
          </Button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-400">Keep your PIN private. Browser-only login is not protection against access to browser developer tools.</p>
      </section>
    </main>
  );
}
