# Omar's Shop Database Guide

## Recommended Database: Supabase

Use **Supabase with PostgreSQL** for the Omar's Shop application.

Supabase is recommended because it provides:

- A real online PostgreSQL database
- Secure login and user accounts
- Data shared across phones, tablets, and computers
- Access rules that prevent unauthorised users from seeing or changing records
- Automatic hosted backups on suitable paid plans
- Useful dashboard tools for viewing and repairing data
- A straightforward migration from the current browser storage system

Firebase is also suitable, but Supabase is a better fit for this app because customers, loans, payments, supplier deliveries, and settings have clear relationships. PostgreSQL is therefore easier to search, report from, and back up consistently.

## Why Not Add It Immediately?

The current app stores records in the browser using `localStorage`. This means:

- Records normally remain only in the current browser.
- Clearing browser data can permanently remove records unless a backup was downloaded.
- Private-browser sessions and browser changes do not share the same records.
- Different devices cannot reliably see the same live data.

The database migration should be done carefully so that no existing local records are lost.

## Recommended System Design

```text
React app
   |
Supabase client
   |
Supabase authentication
   |
PostgreSQL database
   |- shops
   |- loans
   |- loan_payments
   |- supplier_deliveries
   |- settings
```

### Suggested Tables

#### shops

Stores one shop account.

| Column | Purpose |
|---|---|
| id | Unique shop ID |
| owner_user_id | Supabase account that owns the shop |
| name | Shop name |
| subtitle | Shop subtitle |
| currency | Store currency, for example GMD |
| created_at | When the shop was created |

#### loans

Stores customer loan records.

| Column | Purpose |
|---|---|
| id | Unique loan ID |
| shop_id | Shop that owns the loan |
| customer_name | Customer name |
| phone | Customer phone number |
| amount | Original loan amount |
| paid_amount | Total paid amount |
| loan_date | Date of the loan |
| due_date | Due date |
| notes | Optional loan notes |
| status | Pending, Partially Paid, or Fully Paid |
| created_at | Record creation time |
| updated_at | Record update time |

#### loan_payments

Stores every individual repayment instead of only a combined payment total.

| Column | Purpose |
|---|---|
| id | Unique payment ID |
| shop_id | Shop that owns the payment |
| loan_id | Related loan |
| amount | Payment amount |
| payment_date | Date of payment |
| note | Optional payment note |
| created_at | Record creation time |

#### supplier_deliveries

Stores supplier delivery batches.

| Column | Purpose |
|---|---|
| id | Unique delivery ID |
| shop_id | Shop that owns the delivery |
| supplier_name | Supplier name |
| phone | Supplier phone number |
| delivery_date | Delivery date and time |
| quantity | Quantity of loaves |
| unit_price | Price per loaf |
| total_cost | Total delivery cost |
| amount_paid | Payment made at delivery |
| notes | Optional notes |
| status | Paid or Credit |
| created_at | Record creation time |
| updated_at | Record update time |

#### app_settings

Stores dashboard, navigation, features, and shop preference settings.

## Important Data Rules

1. Loan payments should be separate records in `loan_payments`; do not rely only on `paid_amount`.
2. Never allow the browser to calculate and overwrite the database total silently.
3. Use database transactions for adding a payment and updating loan totals together.
4. Prevent negative repayment amounts.
5. Prevent a repayment from exceeding the remaining loan balance unless the business intentionally allows overpayment.
6. Add `shop_id` to all business records.
7. Enable Supabase Row-Level Security and never rely only on hidden buttons or frontend checks.

## Security and Accounts

Recommended access levels:

| Role | Can Do |
|---|---|
| Owner | Manage all shop records, settings, users, and backups |
| Staff | Create loans, suppliers, deliveries, and payments |
| Viewer | View reports and records but not change them |

Use an owner account for setup. Staff accounts should be created later only when the shop needs employees to use the app.

## Recommended Migration Process

### 1. Create the Supabase Project

1. Create a Supabase account.
2. Create one project for Omar's Shop.
3. Choose a strong database password and store it in a password manager.
4. Never publish the database password or service-role key in the React application.

### 2. Create the Database Tables

Create the tables described above using Supabase SQL Editor or migrations in the project's source code.

Keep a SQL migration file for every future database change. Do not make irreversible production changes by clicking the dashboard only.

### 3. Add Row-Level Security

Enable Row-Level Security on every table containing shop business data.

A basic rule must ensure that a user can read or change rows only when that row's `shop_id` belongs to the authenticated user's shop.

### 4. Build a Migration Backup First

Before changing the app:

1. Open `Download & Restore Records` in the app.
2. Download the JSON backup.
3. Store two copies: one on the phone/computer and one on another device or storage location.
4. Confirm the JSON file contains the expected `loans`, `supplies`, and `settings` arrays.

### 5. Upload Existing Browser Data

Create a one-time migration tool or script that:

- Reads the JSON backup.
- Asks for confirmation.
- Creates the shop record if it does not already exist.
- Imports loans in one batch.
- Imports each loan's `payments` as separate payment rows.
- Imports supplier deliveries.
- Imports settings.
- Reports how many records succeeded or failed.

The migration must support running again without creating duplicate records. Keep a record of old browser IDs in the database during migration.

### 6. Test Before Going Live

Test with a temporary or duplicate shop using these cases:

- Add a loan.
- Add a partial payment.
- Complete a loan.
- Edit a loan.
- Delete a loan.
- Add a supplier delivery.
- Import and restore a backup.
- Log in from a second device.
- Log in with an unauthorised account.
- Lose internet access and recover safely.

Only use real records after the migration tests pass.

### 7. Switch the App to the Database

Add a temporary data-source setting such as:

```text
local storage -> migration mode -> Supabase
```

Do not remove local backup support immediately. Keep it for export and emergency recovery until the database system has been used reliably.

## How the App Should Work After Migration

1. The user signs in to the shop account.
2. The app loads the user's shop ID.
3. Loans and deliveries are requested only for that shop.
4. When a user saves or edits a record, the request goes to Supabase.
5. Supabase checks authentication and Row-Level Security.
6. The app receives the saved record and updates the visible screen.
7. The browser may keep recent data for quicker loading, but Supabase remains the source of truth.

## Offline Support

Because internet access may be unreliable, start with these protections:

- Continue downloading JSON backups regularly.
- Save records locally while offline, if the app later adds an offline queue.
- Clearly label unsynchronised records in the interface.
- Upload queued changes automatically when internet returns.
- Never silently overwrite newer database changes with an old offline copy.

Offline synchronization is a separate phase and should not be implemented as part of the first database migration. A paid internet connection and a hosted database are more reliable than trying to sync unmanaged local databases first.

## Recommended Environment Variables

Create `.env.local` for development and add these variable names:

```text
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-public-anonymous-key
```

Do not put a Supabase service-role key in this frontend file. The anonymous key is designed for browser use, but Row-Level Security must still protect all business data.

Add `.env.local` to `.gitignore`. Confirm secret files have not been committed before sharing the project publicly.

## Backup Strategy

### Daily Use

- Download a JSON backup from the app after important changes.
- Store at least one copy outside the current phone or computer.

### Database Hosting

- Enable Supabase backups based on the chosen plan.
- Export important tables regularly.
- Test restoring a backup to a separate development project at least occasionally.

### Before Major Updates

1. Stop making records or ask staff to wait briefly.
2. Download a full JSON backup.
3. Export the database from Supabase.
4. Deploy the app update.
5. Run a quick add, payment, and export test.
6. Resume normal use.

## Common Problems and Fixes

### Records Do Not Appear

1. Check that the correct shop account is logged in.
2. Check the browser Network tab for failed Supabase requests.
3. Confirm Row-Level Security policies allow this account to read the shop.
4. Confirm the rows have the correct `shop_id`.
5. Refresh the app after changes to an active data subscription.

### Permission Denied or Row-Level Security Error

1. Confirm the user is signed in.
2. Confirm the user's account belongs to the expected shop.
3. Review the Supabase table policy.
4. Check that the current `shop_id` matches the authenticated shop membership.
5. Do not disable Row-Level Security as a shortcut.

### Duplicate Records After Migration

1. Stop the migration immediately.
2. Do not delete records until comparing a JSON backup and database export.
3. Confirm migration checks use stable source IDs.
4. Restore a clean database copy if there is one.
5. Run migration again with duplicate protection enabled.

### Data Is Missing After Deployment

1. Check that migration status reports are saved.
2. Confirm the production environment variables are correct.
3. Confirm the app is using the production Supabase project, not a development project.
4. Restore from the backup downloaded before deployment if necessary.
5. Preserve both the database export and the original JSON backup until the records are confirmed.

### Payment Total Is Incorrect

1. Recalculate the expected total from the loan and payment rows.
2. Compare it with `paid_amount` on the loan.
3. Check whether old browser records stored only a combined total and not payment history.
4. Repair or backfill totals using a database migration script, then verify reports.

### Users Cannot Log In

1. Confirm email/password or magic-link settings.
2. Check for Supabase authentication service problems.
3. Confirm the project URL and public key are configured in the app.
4. Check that the account exists and is approved for that shop.
5. Reset the account password through the approved admin flow.

### Backup File Cannot Be Imported

1. Confirm the file extension is `.json`.
2. Open the backup in a text editor and confirm it starts with `{` and ends with `}`.
3. Confirm `loans` and `supplies` are arrays.
4. Test in a copy of the app rather than directly against live data.
5. Re-download the backup if it may be incomplete or corrupted.

### App Shows Old Records

1. Refresh or restart the app.
2. Check whether the app is still reading browser local storage instead of Supabase.
3. Check network requests for cached responses.
4. Clear only the application cache, not browser data containing the local backup.
5. Confirm the selected shop or account is correct.

## Files to Keep as Documentation

Keep these project files:

- `DATABASE_GUIDE.md`: database design and recovery instructions.
- `CHANGES.md`: user-visible changes.
- `PROJECT_DOCS.md`: overall app documentation.
- SQL migration files: every database schema change and repair.
- `.env.example`: variable names without secret values.

## Files and Values Never to Commit to Git

Never commit:

- Supabase database passwords
- Supabase service-role keys
- `.env.local`
- Private customer exports containing real phone numbers
- JSON backups containing real shop records

The browser-safe Supabase anonymous key may be used in frontend configuration only, with Row-Level Security enabled.

## Suggested Implementation Order

1. Create Supabase project and database tables.
2. Add login and shop membership.
3. Add Row-Level Security.
4. Import and verify existing records in a test shop.
5. Switch loan reading and saving to Supabase.
6. Switch supplier and settings records to Supabase.
7. Add online/offline status and queued operations.
8. Add staff roles and permissions.
9. Add automatic database backup procedures.
10. Remove demo reset from normal production navigation or add a strong owner-only confirmation.

## Daily Checks for the Shop Owner

- Confirm loans and payments save after refresh.
- Confirm the correct phone or computer sees the newest balance.
- Download a backup periodically.
- Confirm the Supabase project subscription and usage are healthy.
- Keep owner login details in a password manager.
- Do not share owner login details with regular staff.

## Emergency Checklist

If records appear wrong or disappear:

1. Stop further edits.
2. Download or copy the latest JSON backup available.
3. Export the current Supabase database.
4. Take screenshots of the affected pages.
5. Do not reset demo data.
6. Do not run another migration script.
7. Restore only to a separate test environment first.
8. Verify the affected loan, payment, or delivery in both places before restoring live data.
