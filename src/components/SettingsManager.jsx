import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Download,
  Eye,
  Layout,
  RotateCcw,
  Settings,
  Shield,
  Store,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

function SettingSwitch({ id, checked, onChange, label }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`inline-flex h-9 min-w-[4.25rem] shrink-0 items-center justify-center rounded-xl border px-3 text-xs font-extrabold tracking-wide shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
        checked
          ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
          : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
      }`}
    >
      {checked ? 'ON' : 'OFF'}
    </button>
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
}) {
  const [shopName, setShopName] = useState(settings?.shopName || "Fatty's Shop");
  const [shopSubtitle, setShopSubtitle] = useState(settings?.shopSubtitle || 'Loans & Supplies Tracker');
  const [navigationMode, setNavigationMode] = useState(settings?.navigationMode || 'sidebar');
  const [showOverdueAlert, setShowOverdueAlert] = useState(settings?.showOverdueAlert ?? true);
  const [widgets, setWidgets] = useState({
    customerLoansDue: settings?.dashboardWidgets?.customerLoansDue ?? true,
    totalLoansCollected: settings?.dashboardWidgets?.totalLoansCollected ?? true,
    breadBalanceOwed: settings?.dashboardWidgets?.breadBalanceOwed ?? true,
    breadReceivedToday: settings?.dashboardWidgets?.breadReceivedToday ?? true,
    recentLoans: settings?.dashboardWidgets?.recentLoans ?? true,
    recentDeliveries: settings?.dashboardWidgets?.recentDeliveries ?? true,
  });

  useEffect(() => {
    setShopName(settings?.shopName || "Fatty's Shop");
    setShopSubtitle(settings?.shopSubtitle || 'Loans & Supplies Tracker');
    setNavigationMode(settings?.navigationMode || 'sidebar');
    setShowOverdueAlert(settings?.showOverdueAlert ?? true);
    setWidgets({
      customerLoansDue: settings?.dashboardWidgets?.customerLoansDue ?? true,
      totalLoansCollected: settings?.dashboardWidgets?.totalLoansCollected ?? true,
      breadBalanceOwed: settings?.dashboardWidgets?.breadBalanceOwed ?? true,
      breadReceivedToday: settings?.dashboardWidgets?.breadReceivedToday ?? true,
      recentLoans: settings?.dashboardWidgets?.recentLoans ?? true,
      recentDeliveries: settings?.dashboardWidgets?.recentDeliveries ?? true,
    });
  }, [settings]);

  const handleToggleWidget = (key) => {
    setWidgets((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!shopName.trim()) {
      toast.error('Shop Name Required', { description: 'Please provide a shop name.' });
      return;
    }

    onSaveSettings({
      ...settings,
      shopName: shopName.trim(),
      shopSubtitle: shopSubtitle.trim(),
      navigationMode,
      showOverdueAlert,
      dashboardWidgets: widgets,
    });
    toast.success('Settings Saved', {
      description: 'Your shop preferences have been updated.',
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
          <Button type="submit" form="shop-settings-form" variant="amber" className="w-full sm:w-auto">
            <CheckCircle className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <form id="shop-settings-form" onSubmit={handleSave} className="space-y-5">
        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg dark:text-slate-100">
              <Store className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Shop identity
            </CardTitle>
            <CardDescription className="dark:text-slate-400">
              This name and subtitle are shown in the app header and shop pages.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Shop name
              <input
                type="text"
                required
                value={shopName}
                onChange={(event) => setShopName(event.target.value)}
                placeholder="e.g. Omar's Shop"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case tracking-normal text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Header subtitle
              <input
                type="text"
                value={shopSubtitle}
                onChange={(event) => setShopSubtitle(event.target.value)}
                placeholder="e.g. Loans & Supplies Tracker"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium normal-case tracking-normal text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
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
                  onClick={() => setNavigationMode(option.value)}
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
                onChange={() => setShowOverdueAlert((current) => !current)}
              />
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Summary cards
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {widgetOptions.slice(0, 4).map((option) => (
                  <SettingRow
                    key={option.key}
                    id={`widget-${option.key}`}
                    title={option.title}
                    description={option.description}
                    checked={widgets[option.key]}
                    onChange={() => handleToggleWidget(option.key)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Recent activity
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {widgetOptions.slice(4).map((option) => (
                  <SettingRow
                    key={option.key}
                    id={`widget-${option.key}`}
                    title={option.title}
                    description={option.description}
                    checked={widgets[option.key]}
                    onChange={() => handleToggleWidget(option.key)}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="amber" className="w-full px-8 sm:w-auto">
            <CheckCircle className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
