import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle,
  Download,
  Eye,
  Layout,
  RotateCcw,
  SlidersHorizontal,
  Settings,
  Shield,
  Store,
  LockKeyhole,
  Users,
  Trash2,
  UserPlus,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import {
  changePin,
  createUser,
  CASHIER_PERMISSIONS,
  DEFAULT_PERMISSIONS,
  deleteUser,
  getAccount,
  getCurrentUser,
  getUsers,
  updateUser,
} from '../utils/auth';

function SettingSwitch({ id, checked, onChange, label }) {
  return (
    <div className="flex items-center gap-5">
      <span className="min-w-[1.25rem] text-lg font-normal text-slate-900 dark:text-slate-100" aria-hidden="true">
        {checked ? 'On' : 'Off'}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative inline-flex h-[30px] w-[58px] shrink-0 items-center rounded-full p-[3px] shadow-inner transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
          checked
            ? 'bg-[#0878d4]'
            : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          aria-hidden="true"
          className={`block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-[28px]' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

function SettingRow({ id, title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </label>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <div className="flex shrink-0 items-center">
        <SettingSwitch id={id} checked={checked} onChange={onChange} label={title} />
      </div>
    </div>
  );
}

export default function SettingsManager({
  settings,
  onSaveSettings,
  onResetDemoData,
  onOpenExportImport,
  onLock,
  permissions = {},
}) {
  const [shopName, setShopName] = useState(settings?.shopName || "Fatty's Shop");
  const [shopSubtitle, setShopSubtitle] = useState(settings?.shopSubtitle || 'Loans & Supplies Tracker');
  const [shopLogo, setShopLogo] = useState(settings?.shopLogo || '');
  const [shopPhone, setShopPhone] = useState(settings?.shopPhone || '');
  const [shopAddress, setShopAddress] = useState(settings?.shopAddress || '');
  const [shopEmail, setShopEmail] = useState(settings?.shopEmail || '');
  const [brandColor, setBrandColor] = useState(settings?.brandColor || '#1e3a8a');
  const [breadColor, setBreadColor] = useState(settings?.breadColor || '#d97706');
  const [identitySaveStatus, setIdentitySaveStatus] = useState('');
  const identitySaveTimer = useRef(null);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const account = getAccount();
  const currentUser = getCurrentUser();
  const [users, setUsers] = useState(getUsers);
  const [newUserName, setNewUserName] = useState('');
  const [newUserPin, setNewUserPin] = useState('');
  const [newUserRole, setNewUserRole] = useState('Staff');
  const [newUserPermissions, setNewUserPermissions] = useState({ ...DEFAULT_PERMISSIONS });
  const [navigationMode, setNavigationMode] = useState(settings?.navigationMode || 'sidebar');
  const [showOverdueAlert, setShowOverdueAlert] = useState(settings?.showOverdueAlert ?? true);
  const [featureToggles, setFeatureToggles] = useState({
    overdueNotifications: settings?.overdueNotifications ?? true,
    whatsappReminders: settings?.whatsappReminders ?? true,
    loanPdfStatements: settings?.loanPdfStatements ?? true,
    showPhoneInStatements: settings?.showPhoneInStatements ?? true,
    showNotesInStatements: settings?.showNotesInStatements ?? true,
    compactLoanTable: settings?.compactLoanTable ?? false,
    confirmDestructiveActions: settings?.confirmDestructiveActions ?? true,
  });
  const [widgets, setWidgets] = useState({
    customerLoansDue: settings?.dashboardWidgets?.customerLoansDue ?? true,
    totalLoansCollected: settings?.dashboardWidgets?.totalLoansCollected ?? true,
    breadBalanceOwed: settings?.dashboardWidgets?.breadBalanceOwed ?? true,
    breadReceivedToday: settings?.dashboardWidgets?.breadReceivedToday ?? true,
    recentLoans: settings?.dashboardWidgets?.recentLoans ?? true,
    recentDeliveries: settings?.dashboardWidgets?.recentDeliveries ?? true,
    salesToday: settings?.dashboardWidgets?.salesToday ?? true,
    activeProducts: settings?.dashboardWidgets?.activeProducts ?? true,
    unitsInStock: settings?.dashboardWidgets?.unitsInStock ?? true,
    lowStock: settings?.dashboardWidgets?.lowStock ?? true,
    outOfStock: settings?.dashboardWidgets?.outOfStock ?? true,
    refunds: settings?.dashboardWidgets?.refunds ?? true,
    attentionQueue: settings?.dashboardWidgets?.attentionQueue ?? true,
  });

  useEffect(() => () => {
    if (identitySaveTimer.current) clearTimeout(identitySaveTimer.current);
  }, []);

  useEffect(() => {
    setShopName(settings?.shopName || "Fatty's Shop");
    setShopSubtitle(settings?.shopSubtitle || 'Loans & Supplies Tracker');
    setShopLogo(settings?.shopLogo || '');
    setShopPhone(settings?.shopPhone || '');
    setShopAddress(settings?.shopAddress || '');
    setShopEmail(settings?.shopEmail || '');
    setBrandColor(settings?.brandColor || '#1e3a8a');
    setBreadColor(settings?.breadColor || '#d97706');
    setNavigationMode(settings?.navigationMode || 'sidebar');
    setShowOverdueAlert(settings?.showOverdueAlert ?? true);
    setFeatureToggles({
      overdueNotifications: settings?.overdueNotifications ?? true,
      whatsappReminders: settings?.whatsappReminders ?? true,
      loanPdfStatements: settings?.loanPdfStatements ?? true,
      showPhoneInStatements: settings?.showPhoneInStatements ?? true,
      showNotesInStatements: settings?.showNotesInStatements ?? true,
      compactLoanTable: settings?.compactLoanTable ?? false,
      confirmDestructiveActions: settings?.confirmDestructiveActions ?? true,
    });
    setWidgets({
      customerLoansDue: settings?.dashboardWidgets?.customerLoansDue ?? true,
      totalLoansCollected: settings?.dashboardWidgets?.totalLoansCollected ?? true,
      breadBalanceOwed: settings?.dashboardWidgets?.breadBalanceOwed ?? true,
      breadReceivedToday: settings?.dashboardWidgets?.breadReceivedToday ?? true,
      recentLoans: settings?.dashboardWidgets?.recentLoans ?? true,
      recentDeliveries: settings?.dashboardWidgets?.recentDeliveries ?? true,
      salesToday: settings?.dashboardWidgets?.salesToday ?? true,
      activeProducts: settings?.dashboardWidgets?.activeProducts ?? true,
      unitsInStock: settings?.dashboardWidgets?.unitsInStock ?? true,
      lowStock: settings?.dashboardWidgets?.lowStock ?? true,
      outOfStock: settings?.dashboardWidgets?.outOfStock ?? true,
      refunds: settings?.dashboardWidgets?.refunds ?? true,
      attentionQueue: settings?.dashboardWidgets?.attentionQueue ?? true,
    });
  }, [settings]);

  const handleToggleOverdueAlert = () => {
    const nextValue = !showOverdueAlert;
    setShowOverdueAlert(nextValue);
    onSaveSettings({
      ...settings,
      showOverdueAlert: nextValue,
    });
  };

  const handleFeatureToggle = (key) => {
    const nextToggles = { ...featureToggles, [key]: !featureToggles[key] };
    setFeatureToggles(nextToggles);
    onSaveSettings({ ...settings, ...nextToggles });
  };

  const handleToggleWidget = (key) => {
    const nextWidgets = {
      ...widgets,
      [key]: !widgets[key],
    };
    setWidgets(nextWidgets);
    onSaveSettings({
      ...settings,
      dashboardWidgets: nextWidgets,
    });
  };

  const handleChangePin = async () => {
    if (!/^\d{4,8}$/.test(newPin)) {
      toast.error('New PIN must contain 4 to 8 digits');
      return;
    }
    if (newPin !== confirmNewPin) {
      toast.error('PIN confirmation does not match');
      return;
    }
    try {
      await changePin(currentPin, newPin);
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      toast.success('PIN changed successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'PIN could not be changed');
    }
  };

  const permissionOptions = [
    ['dashboard', 'Dashboard'], ['loans', 'Customer loans'], ['customers', 'Customers'],
    ['supplies', 'Supplier'], ['reports', 'Reports'], ['settings', 'Settings'],
    ['userManagement', 'Manage users'], ['dataManagement', 'Backup and data controls'],
    ['tillShifts', 'Open and close till shifts'], ['stockReceiving', 'Receive stock from suppliers'],
    ['inventoryAdjustments', 'Adjust stock counts, damage, and loss'],
  ];

  const handleCreateUser = async () => {
    try {
      await createUser({ name: newUserName, role: newUserRole, permissions: newUserPermissions, pin: newUserPin });
      setUsers(getUsers());
      setNewUserName('');
      setNewUserPin('');
      setNewUserRole('Staff');
      setNewUserPermissions({ ...DEFAULT_PERMISSIONS });
      toast.success('User account created');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'User could not be created');
    }
  };

  const handleUpdateUserPermissions = async (user, permission, value) => {
    try {
      await updateUser(user.id, { role: user.role, permissions: { ...user.permissions, [permission]: value } });
      setUsers(getUsers());
      toast.success(`${user.name}'s access updated`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Access could not be updated');
    }
  };

  const handleUpdateUserRole = async (user, role) => {
    try {
      const permissions = role === 'Admin'
        ? Object.fromEntries(Object.keys(DEFAULT_PERMISSIONS).map((key) => [key, true]))
        : role === 'Cashier'
          ? { ...CASHIER_PERMISSIONS }
          : { ...DEFAULT_PERMISSIONS, ...user.permissions };
      await updateUser(user.id, { role, permissions });
      setUsers(getUsers());
      toast.success(`${user.name}'s role changed to ${role}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Role could not be updated');
    }
  };

  const handleDeleteUser = (user) => {
    if (!window.confirm(`Delete the account for ${user.name}?`)) return;
    try {
      deleteUser(user.id);
      setUsers(getUsers());
      toast.success('User account deleted');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'User could not be deleted');
    }
  };

  const showSavedStatus = () => {
    setIdentitySaveStatus('Saved automatically');
    if (identitySaveTimer.current) clearTimeout(identitySaveTimer.current);
    identitySaveTimer.current = setTimeout(() => setIdentitySaveStatus(''), 2500);
  };

  const handleShopNameChange = (value) => {
    setShopName(value);
    setIdentitySaveStatus('');
  };

  const handleShopSubtitleChange = (value) => {
    setShopSubtitle(value);
    setIdentitySaveStatus('');
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Unsupported logo file', { description: 'Please choose a PNG, JPG, or WebP image.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo is too large', { description: 'Choose an image smaller than 2 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setShopLogo(String(reader.result || ''));
      setIdentitySaveStatus('');
    };
    reader.readAsDataURL(file);
  };

  const saveShopIdentity = () => {
    const trimmedName = shopName.trim();
    if (!trimmedName) {
      setShopName(settings?.shopName || "Fatty's Shop");
      toast.error('Shop Name Required', { description: 'Please provide a shop name.' });
      return false;
    }

    const updatedSettings = {
      ...settings,
      shopName: trimmedName,
      shopSubtitle: shopSubtitle.trim(),
      shopLogo,
      shopPhone: shopPhone.trim(),
      shopAddress: shopAddress.trim(),
      shopEmail: shopEmail.trim(),
      brandColor,
      breadColor,
    };
    setShopName(trimmedName);
    setShopSubtitle(shopSubtitle.trim());
    onSaveSettings(updatedSettings);
    return true;
  };

  const handleNavigationChange = (mode) => {
    setNavigationMode(mode);
    onSaveSettings({
      ...settings,
      navigationMode: mode,
    });
  };

  const widgetOptions = [
    {
      key: 'customerLoansDue',
      title: 'Customer loans due',
      description: 'Show the total customer balance still to collect.',
    },
    {
      key: 'totalLoansCollected',
      title: 'Loans collected',
      description: 'Show how much has been repaid by customers.',
    },
    {
      key: 'breadBalanceOwed',
      title: 'Supplier balance owed',
      description: 'Show the remaining amount due to suppliers.',
    },
    {
      key: 'breadReceivedToday',
      title: 'Bread received today',
      description: 'Show today’s recorded bread deliveries.',
    },
    {
      key: 'recentLoans',
      title: 'Recent customer loans',
      description: 'Show the latest customer loan records.',
    },
    {
      key: 'recentDeliveries',
      title: 'Recent deliveries',
      description: 'Show the latest supplier delivery records.',
    },
    {
      key: 'salesToday',
      title: 'Sales today',
      description: 'Show today’s completed sales and transaction value.',
    },
    {
      key: 'activeProducts',
      title: 'Active products',
      description: 'Show the number of products available in this shop.',
    },
    {
      key: 'unitsInStock',
      title: 'Units in stock',
      description: 'Show the total number of product units currently in stock.',
    },
    {
      key: 'lowStock',
      title: 'Low-stock alert',
      description: 'Show products whose stock is at or below their individual alert level.',
    },
    {
      key: 'outOfStock',
      title: 'Out of stock',
      description: 'Show products with zero stock remaining.',
    },
    {
      key: 'refunds',
      title: 'Refund summary',
      description: 'Show refunded sales and records waiting for backup.',
    },
    {
      key: 'attentionQueue',
      title: 'Needs attention',
      description: 'Show actionable low-stock, overdue, and backup alerts.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-4 text-slate-900 dark:text-slate-100">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-amber-50 p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400">
                Preferences
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Settings</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
                Personalize your shop, choose your navigation, and control what appears on the dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-3">
              <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
                <Store className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Shop identity
              </CardTitle>
              {identitySaveStatus && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status">
                  <CheckCircle className="h-4 w-4" />
                  {identitySaveStatus}
                </span>
              )}
            </div>
            <CardDescription className="dark:text-slate-400">
              This name and subtitle are shown in the app header and shop pages.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Shop name
              <input
                type="text"
                required
                value={shopName}
                onChange={(event) => handleShopNameChange(event.target.value)}
                placeholder="e.g. Omar's Shop"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case tracking-normal text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Header subtitle
              <input
                type="text"
                value={shopSubtitle}
                onChange={(event) => handleShopSubtitleChange(event.target.value)}
                placeholder="e.g. Loans & Supplies Tracker"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case tracking-normal text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            </div>

            <div className="grid gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-[120px_1fr]">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
                {shopLogo ? (
                  <img src={shopLogo} alt="Shop logo preview" className="h-full w-full object-contain" />
                ) : (
                  <Store className="h-10 w-10 text-slate-300" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Shop logo</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Recommended: square PNG or JPG, up to 2 MB. The logo will appear on PDF documents.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <label className="cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-blue-600">
                    Choose logo
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  {shopLogo && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setShopLogo('')}>Remove</Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Phone
                <input value={shopPhone} onChange={(event) => setShopPhone(event.target.value)} placeholder="e.g. +220 555 0182" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
              <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Email
                <input value={shopEmail} onChange={(event) => setShopEmail(event.target.value)} placeholder="shop@example.com" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
              <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Address
                <input value={shopAddress} onChange={(event) => setShopAddress(event.target.value)} placeholder="Shop address" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                Main brand color
                <span className="flex items-center gap-2 normal-case font-normal">
                  <input type="color" value={brandColor} onChange={(event) => setBrandColor(event.target.value)} className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent" />
                  {brandColor}
                </span>
              </label>
              <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                Bread accent color
                <span className="flex items-center gap-2 normal-case font-normal">
                  <input type="color" value={breadColor} onChange={(event) => setBreadColor(event.target.value)} className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent" />
                  {breadColor}
                </span>
              </label>
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="amber" onClick={() => {
                if (saveShopIdentity()) showSavedStatus();
              }}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Save shop details
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <Layout className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Navigation layout
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Select the desktop navigation style that works best for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {[
              {
                value: 'sidebar',
                title: 'Left sidebar',
                description: 'A vertical menu with space for more content.',
              },
              {
                value: 'topbar',
                title: 'Top navigation',
                description: 'A horizontal menu across the top of the page.',
              },
            ].map((option) => {
              const selected = navigationMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleNavigationChange(option.value)}
                  className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    selected
                      ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/30 dark:border-amber-500 dark:bg-amber-950/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-slate-900 dark:text-slate-100">{option.title}</span>
                    {selected ? (
                      <Badge variant="warning">Selected</Badge>
                    ) : (
                      <span className="h-5 w-5 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                    )}
                  </div>
                  <div className="mt-4 flex h-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-700 dark:bg-slate-800">
                    {option.value === 'sidebar' ? (
                      <>
                        <div className="flex w-8 flex-col gap-1 rounded-lg bg-slate-800 p-1">
                          <span className="h-2 rounded bg-amber-500" />
                          <span className="h-1.5 rounded bg-slate-600" />
                          <span className="h-1.5 rounded bg-slate-600" />
                        </div>
                        <div className="flex-1 space-y-1.5 p-1.5">
                          <span className="block h-2.5 w-full rounded bg-white dark:bg-slate-600" />
                          <span className="block h-2.5 w-2/3 rounded bg-white dark:bg-slate-600" />
                        </div>
                      </>
                    ) : (
                      <div className="flex w-full flex-col gap-1.5">
                        <div className="flex h-5 items-center justify-between rounded-lg bg-slate-800 px-2">
                          <span className="h-2 w-8 rounded bg-amber-500" />
                          <span className="h-2 w-12 rounded bg-slate-600" />
                        </div>
                        <div className="flex-1 space-y-1.5 p-1">
                          <span className="block h-2.5 w-full rounded bg-white dark:bg-slate-600" />
                          <span className="block h-2.5 w-2/3 rounded bg-white dark:bg-slate-600" />
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{option.description}</p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <SlidersHorizontal className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Features and tools
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Enable or disable optional features. Changes are saved immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <SettingRow
              id="overdue-notifications"
              title="Overdue notifications"
              description="Show the overdue-loan count and notification bell."
              checked={featureToggles.overdueNotifications}
              onChange={() => handleFeatureToggle('overdueNotifications')}
            />
            <SettingRow
              id="whatsapp-reminders"
              title="WhatsApp reminders"
              description="Allow overdue loan reminders to be sent from loan actions."
              checked={featureToggles.whatsappReminders}
              onChange={() => handleFeatureToggle('whatsappReminders')}
            />
            <SettingRow
              id="loan-pdf-statements"
              title="Loan PDF statements"
              description="Show the Download loan PDF action for each customer."
              checked={featureToggles.loanPdfStatements}
              onChange={() => handleFeatureToggle('loanPdfStatements')}
            />
            <SettingRow
              id="phone-in-statements"
              title="Phone in loan PDFs"
              description="Include the customer phone number in downloaded statements."
              checked={featureToggles.showPhoneInStatements}
              onChange={() => handleFeatureToggle('showPhoneInStatements')}
            />
            <SettingRow
              id="notes-in-statements"
              title="Items and notes in PDFs"
              description="Include the loan notes or items purchased in statements."
              checked={featureToggles.showNotesInStatements}
              onChange={() => handleFeatureToggle('showNotesInStatements')}
            />
            <SettingRow
              id="compact-loan-table"
              title="Compact loan table"
              description="Reduce row spacing in the desktop customer loans table."
              checked={featureToggles.compactLoanTable}
              onChange={() => handleFeatureToggle('compactLoanTable')}
            />
            <SettingRow
              id="confirm-destructive-actions"
              title="Confirm destructive actions"
              description="Ask before deleting loans, restoring backups, or resetting records."
              checked={featureToggles.confirmDestructiveActions}
              onChange={() => handleFeatureToggle('confirmDestructiveActions')}
            />
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <Eye className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Dashboard visibility
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Switch each item on or off. Your choices apply after saving.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Alerts
              </h3>
              <SettingRow
                id="show-overdue-alert"
                title="Overdue loans alert"
                description="Show a warning when a customer loan passes its due date."
                checked={showOverdueAlert}
                onChange={handleToggleOverdueAlert}
              />
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Dashboard widgets
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {widgetOptions.map((option) => (
                  <SettingRow
                    key={option.key}
                    id={`widget-${option.key}`}
                    title={option.title}
                    description={option.description}
                    checked={widgets[option.key] !== false}
                    onChange={() => handleToggleWidget(option.key)}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {currentUser?.role === 'Admin' && (
        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Users and permissions
            </CardTitle>
            <CardDescription>Admin controls what each Staff account can use.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 flex items-center gap-2"><UserPlus className="h-5 w-5 text-indigo-600" /><h3 className="font-bold text-slate-900 dark:text-white">Add a new user</h3></div>
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">User name<input value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="e.g. Omar" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">PIN<div className="relative mt-1.5"><KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={newUserPin} onChange={(e) => setNewUserPin(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={8} placeholder="4–8 digits" type="password" className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950" /></div></label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Role<select value={newUserRole} onChange={(e) => { setNewUserRole(e.target.value); setNewUserPermissions(e.target.value === 'Admin' ? Object.fromEntries(Object.keys(DEFAULT_PERMISSIONS).map((key) => [key, true])) : e.target.value === 'Cashier' ? { ...CASHIER_PERMISSIONS } : { ...DEFAULT_PERMISSIONS }); }} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="Admin">Admin - Full access</option><option value="Staff">Staff - Custom access</option><option value="Cashier">Cashier - Daily sales access</option></select></label>
              </div>
              <div className={`mt-4 rounded-xl border px-4 py-3 ${newUserRole === 'Admin' ? 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30' : 'border-indigo-100 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950/30'}`}><div className="flex items-start gap-3"><ShieldCheck className={`mt-0.5 h-5 w-5 shrink-0 ${newUserRole === 'Admin' ? 'text-amber-600' : 'text-indigo-600'}`} /><div><p className="text-sm font-bold text-slate-900 dark:text-white">{newUserRole === 'Admin' ? 'Administrator access' : newUserRole === 'Cashier' ? 'Cashier access' : 'Staff access'}</p><p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{newUserRole === 'Admin' ? 'Can manage the whole shop, all users, settings, and backups.' : newUserRole === 'Cashier' ? 'Can use daily customer and loan tasks, with permissions limited by the Cashier template.' : 'Choose only the shop sections this person should be able to use.'}</p></div></div></div>
              {newUserRole === 'Staff' && <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{permissionOptions.map(([key, label]) => <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"><input type="checkbox" checked={Boolean(newUserPermissions[key])} onChange={(e) => setNewUserPermissions((current) => ({ ...current, [key]: e.target.checked }))} />{label}</label>)}</div>}
              <Button type="button" onClick={handleCreateUser} className="mt-4 justify-center"><UserPlus className="mr-2 h-4 w-4" />Create user</Button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">Existing users</h3><Badge variant="secondary">{users.length} {users.length === 1 ? 'user' : 'users'}</Badge></div>
              {users.map((user) => {
                const allowedPermissions = permissionOptions.filter(([key]) => user.permissions?.[key]).length;
                return <div key={user.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{user.name.charAt(0).toUpperCase()}</div><div><div className="flex items-center gap-2"><p className="font-bold text-slate-900 dark:text-white">{user.name}</p>{user.id === currentUser.id && <Badge variant="secondary">Current user</Badge>}</div><p className="mt-0.5 text-xs text-slate-500">{user.role === 'Admin' ? 'Full administrative access' : `${allowedPermissions} of ${permissionOptions.length} permissions enabled`}</p></div></div>
                    <div className="flex gap-2"><select aria-label={`Role for ${user.name}`} value={user.role} disabled={user.id === currentUser.id} onChange={(e) => handleUpdateUserRole(user, e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 disabled:opacity-60"><option value="Admin">Admin - Full access</option><option value="Staff">Staff - Custom access</option><option value="Cashier">Cashier - Daily sales access</option></select>{user.id !== currentUser.id && <Button type="button" variant="outline" onClick={() => handleDeleteUser(user)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Delete</Button>}</div>
                  </div>
                  {user.role !== 'Admin' && <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{permissionOptions.map(([key, label]) => <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200"><input type="checkbox" checked={Boolean(user.permissions?.[key])} onChange={(e) => handleUpdateUserPermissions(user, key, e.target.checked)} />{label}</label>)}</div>}
                </div>;
              })}
            </div>
          </CardContent>
        </Card>
        )}

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <LockKeyhole className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Account and lock
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              {account ? `Owner: ${account.ownerName}. ` : ''}The shop locks automatically after 15 minutes of inactivity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <input type="password" inputMode="numeric" maxLength={8} value={currentPin} onChange={(event) => setCurrentPin(event.target.value.replace(/\D/g, ''))} placeholder="Current PIN" aria-label="Current PIN" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
              <input type="password" inputMode="numeric" maxLength={8} value={newPin} onChange={(event) => setNewPin(event.target.value.replace(/\D/g, ''))} placeholder="New PIN" aria-label="New PIN" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
              <input type="password" inputMode="numeric" maxLength={8} value={confirmNewPin} onChange={(event) => setConfirmNewPin(event.target.value.replace(/\D/g, ''))} placeholder="Confirm new PIN" aria-label="Confirm new PIN" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="button" onClick={handleChangePin} className="justify-center">Change PIN</Button>
              <Button type="button" variant="outline" onClick={onLock} className="justify-center">
                <LockKeyhole className="mr-2 h-4 w-4" />
                Lock Shop Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {(currentUser?.role === 'Admin' || permissions.dataManagement) && <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <Shield className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Data and backups
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              Keep a backup of your local shop records or restore the sample data.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="outline" onClick={onOpenExportImport} className="justify-center">
              <Download className="mr-2 h-4 w-4" />
              Backup or Restore
            </Button>
            <Button type="button" variant="destructive" onClick={onResetDemoData} className="justify-center">
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset to Sample Records
            </Button>
          </CardContent>
        </Card>}

      </div>
    </div>
  );
}
