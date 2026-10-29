# 📦 Omar's Shop Management System — Project Documentation

> A lightweight, offline-first shop management web app built with React + Vite + TailwindCSS.
> All data is stored locally in the browser — no internet or server required.

---

## 🗂️ Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Pages & Routes](#-pages--routes)
5. [Features Breakdown](#-features-breakdown)
6. [Data Models](#-data-models)
7. [Utilities](#-utilities)
8. [UI Components](#-ui-components)
9. [Settings & Configuration](#-settings--configuration)
10. [Export & Import System](#-export--import-system)
11. [WhatsApp Integration](#-whatsapp-integration)
12. [How to Run the Project](#-how-to-run-the-project)
13. [Future Features / Ideas](#-future-features--ideas)

---

## 🏪 Project Overview

**Omar's Shop Management System** is a browser-based web application designed for small shop owners to:

- Track **customer loans** and repayments
- Manage **bread supplier deliveries** and payment balances
- View a **dashboard** with financial summaries
- Export records to **CSV, Excel, or JSON backup**
- Send **WhatsApp reminders** to customers with outstanding balances

The app is 100% offline — all data lives in the browser localStorage. No account, login, or internet connection is needed after the first load.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.2.0 | UI framework |
| **Vite** | 5.1.6 | Build tool & dev server |
| **TailwindCSS** | 3.4.1 | Utility-first CSS styling |
| **React Router** | 7.x | Client-side page routing |
| **Sonner** | 2.x | Toast notification system |
| **Lucide React** | 0.344.0 | Icon library |
| **class-variance-authority** | 0.7.x | Variant-based component styling |
| **clsx + tailwind-merge** | latest | Conditional CSS class merging |

---

## 📁 Project Structure

```
Omar-Shop-main/
├── index.html                   # App entry HTML
├── package.json                 # Dependencies & scripts
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # TailwindCSS config
├── postcss.config.js            # PostCSS config
└── src/
    ├── main.jsx                 # React app mount point
    ├── App.jsx                  # Root component, routing, state
    ├── index.css                # Global styles
    ├── components/
    │   ├── Dashboard.jsx        # Home page / overview
    │   ├── LoanManager.jsx      # Customer loans management
    │   ├── SupplierManager.jsx  # Bread supplier management
    │   ├── SettingsManager.jsx  # App settings page
    │   ├── ExportImportModal.jsx # Backup/restore modal
    │   ├── PaymentModal.jsx     # Record repayment modal
    │   ├── Modal.jsx            # Generic reusable modal
    │   ├── Navbar.jsx           # Top navigation bar
    │   ├── Sidebar.jsx          # Left sidebar navigation
    │   ├── SummaryCard.jsx      # Dashboard metric card
    │   └── ui/
    │       ├── button.jsx       # Button component
    │       ├── card.jsx         # Card component
    │       ├── badge.jsx        # Badge/label component
    │       └── sonner.jsx       # Toast provider wrapper
    ├── utils/
    │   ├── storage.js           # localStorage read/write helpers
    │   ├── formatters.js        # Date, time, currency formatters
    │   ├── exportRecords.js     # CSV, Excel, Print export logic
    │   └── whatsapp.js          # WhatsApp message link builder
    └── lib/
        └── utils.js             # clsx + tailwind-merge helper
```

---

## 📄 Pages & Routes

| Route | Component | Description |
|---|---|---|
| `/` | `Dashboard.jsx` | Main overview with summary cards and recent activity |
| `/loans` | `LoanManager.jsx` | Full customer loan records — add, edit, delete, pay |
| `/customers` | `CustomersManager.jsx` | Search customers and view grouped balances and repayment history |
| `/supplier` | `SupplierManager.jsx` | Bread delivery records — add, edit, delete, pay |
| `/settings` | `SettingsManager.jsx` | App preferences and data backup options |
| `*` (catch-all) | Redirect to `/` | Any unknown URL goes back to Dashboard |

---

## ✅ Features Breakdown

### 🏠 Dashboard (/)
- Welcome banner with dynamic shop name
- 4 metric summary cards:
  - Customer Loans Due (total outstanding)
  - Total Loans Collected (total repaid)
  - Bread Supplier Balance Owed
  - Bread Received Today (loaf count)
- Overdue alert banner — appears automatically when any loan passes due date
- Recent Loans panel — shows last 5 loans with status badges
- Recent Deliveries panel — shows last 5 supplier deliveries
- Quick-action buttons: New Loan, Record Delivery, Download Records
- Dashboard widgets are individually toggleable from Settings

---

### 💰 Loan Manager (/loans)
- Add new customer loan with: Customer name, Phone number, Loan amount (GMD), Due date, Notes
- Edit existing loan details
- Delete a loan record
- Record a repayment (opens PaymentModal): Payment amount, Payment date, Optional note
- Payment history per customer — full log of all past payments
- Status tracking: Pending → Partially Paid → Fully Paid
- Filter loans by: All, Overdue, Pending, Partially Paid, Fully Paid
- WhatsApp debt reminder — sends pre-formatted message to customer
- WhatsApp payment receipt — sends receipt after payment

---

### 👥 Customers (/customers)
- Customers are grouped automatically from existing customer loan records by phone number, with customer name used when no phone is available
- Search profiles by customer name or phone number
- View total loaned, amount paid, current outstanding balance, and account status
- Open a customer profile to see every loan and its repayments in one place
- Send a WhatsApp reminder directly from a profile when the customer has an outstanding balance
- Customers, individual loans, payment totals, and reminders all use the same locally stored loan data

### 🚚 Supplier Manager (/supplier)
- Add new delivery batch with: Supplier name, Phone number, Delivery date, Quantity of loaves, Unit price per loaf, Auto-calculated total cost, Amount paid at delivery, Notes
- Edit delivery records
- Delete a delivery record
- Track partial payments — shows balance owed per delivery
- Status tracking: Paid / Credit (partially paid)

---

### ⚙️ Settings (/settings)
- Shop Identity: Customize shop name and header subtitle
- Navigation Layout: Left Sidebar (collapsible) or Top Navigation Bar
- Dashboard Widget Toggles: Show/hide each of the 4 metric cards, overdue banner, recent panels
- Data Protection: Export/Import backup modal, Reset to demo records

---

## 🗃️ Data Models

### Loan Record
```json
{
  "id": "loan-1",
  "customerName": "John Doe",
  "phone": "+220 555-0192",
  "amount": 25.00,
  "paidAmount": 10.00,
  "date": "2026-10-20T08:00:00.000Z",
  "dueDate": "2026-10-27",
  "notes": "Bought groceries & milk",
  "status": "Partially Paid",
  "payments": [
    {
      "id": "pay-1",
      "amount": 10.00,
      "date": "2026-10-22T09:30:00.000Z",
      "note": "Partial payment made"
    }
  ]
}
```
**Loan Status Values:** "Pending" | "Partially Paid" | "Fully Paid"

---

### Supply / Delivery Record
```json
{
  "id": "sup-1",
  "supplierName": "Michael Baker",
  "phone": "555-0888",
  "date": "2026-10-21T07:00:00.000Z",
  "quantity": 60,
  "unitPrice": 1.20,
  "totalCost": 72.00,
  "amountPaid": 40.00,
  "status": "Credit",
  "notes": "Partial payment given at delivery"
}
```
**Supply Status Values:** "Paid" | "Credit"

---

### Settings Object
```json
{
  "shopName": "Fatty's Shop",
  "shopSubtitle": "Loans & Supplies Tracker",
  "navigationMode": "sidebar",
  "sidebarCollapsed": false,
  "showOverdueAlert": true,
  "dashboardWidgets": {
    "customerLoansDue": true,
    "totalLoansCollected": true,
    "breadBalanceOwed": true,
    "breadReceivedToday": true,
    "recentLoans": true,
    "recentDeliveries": true
  }
}
```

---

## 🔧 Utilities

### storage.js — localStorage Helpers
| Function | Description |
|---|---|
| `getLoans()` | Read all loans from localStorage |
| `saveLoans(loans)` | Write loans array to localStorage |
| `getSupplies()` | Read all supply records |
| `saveSupplies(supplies)` | Write supplies array |
| `getSettings()` | Read settings (merges with defaults) |
| `saveSettings(settings)` | Write settings object |
| `exportAllData()` | Returns full JSON backup string |
| `importAllData(json)` | Restores data from JSON string |
| `resetToDemoData()` | Resets everything to sample records |

**localStorage Keys:**
- Loans: `Fatty_shop_loans`
- Supplies: `Fatty_shop_supplies`
- Settings: `Fatty_shop_settings`

---

### formatters.js — Display Formatters
| Function | Description |
|---|---|
| `formatCurrency(amount)` | Formats number as GMD X,XXX.XX |
| `formatDate(isoString)` | e.g. Oct 23, 2026 |
| `formatTime(isoString)` | e.g. 08:30 AM |
| `formatDateTime(isoString)` | e.g. Oct 23, 2026, 08:30 AM |
| `getCurrentDateTimeLocal()` | Returns current datetime for input fields |
| `isLoanOverdue(loan)` | Returns true if unpaid and past due date |
| `getDaysOverdue(dueDate)` | Returns number of days past due |

---

### exportRecords.js — Export Functions
| Function | Description |
|---|---|
| `downloadLoansCsv(loans)` | Downloads loans as CSV file |
| `downloadSuppliesCsv(supplies)` | Downloads supplies as CSV file |
| `downloadAllRecordsExcel(loans, supplies)` | Downloads combined Excel file |
| `printAllRecords(loans, supplies)` | Opens styled browser print window |
| `buildLoanRows(loans)` | Converts loan objects to table rows |
| `buildSupplyRows(supplies)` | Converts supply objects to table rows |
| `downloadFile(filename, content, mimeType)` | Generic file download trigger |

---

### whatsapp.js — WhatsApp Helpers
| Function | Description |
|---|---|
| `cleanPhoneNumber(phone)` | Strips formatting, adds 220 for 7-digit numbers |
| `openWhatsAppDebtReminder(loan)` | Opens WA with debt reminder message |
| `openWhatsAppPaymentReceipt(loan, paid, remaining)` | Opens WA with receipt message |

---

## 🧩 UI Components

### Reusable Components
| Component | File | Purpose |
|---|---|---|
| `Button` | `ui/button.jsx` | Styled button with variants (amber, indigo, destructive, outline, link) |
| `Card / CardHeader / CardContent` | `ui/card.jsx` | Content container cards |
| `Badge` | `ui/badge.jsx` | Status labels (success, warning, destructive, info) |
| `Toaster` | `ui/sonner.jsx` | Sonner toast notification provider |

### Layout Components
| Component | File | Purpose |
|---|---|---|
| `Navbar` | `Navbar.jsx` | Top navigation bar (mobile + topbar mode) |
| `Sidebar` | `Sidebar.jsx` | Left collapsible sidebar (desktop sidebar mode) |
| `SummaryCard` | `SummaryCard.jsx` | Colored metric card for dashboard |
| `Modal` | `Modal.jsx` | Generic modal/dialog overlay |
| `PaymentModal` | `PaymentModal.jsx` | Record loan repayment modal |
| `ExportImportModal` | `ExportImportModal.jsx` | Backup & restore data modal |

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js installed on your machine

### Steps

```bash
# 1. Go into the project folder
cd Omar-Shop-main

# 2. Install dependencies (if not already installed)
npm install

# 3. Start the development server
npm run dev
```

Then open your browser at: http://localhost:5173

### Other Commands
```bash
npm run build    # Build for production
npm run preview  # Preview production build
```

---

## 💡 Future Features / Ideas

### 📊 Analytics
- [ ] Monthly charts for loans and repayments (Chart.js or Recharts)
- [ ] Date-range filtering on dashboard stats
- [ ] Profit/loss summary report for bread sales

### 👥 Customer Management
- [x] Customer profiles page — all loans per customer in one place
- [ ] Customer search bar across all records
- [ ] Customer trust/rating based on repayment history

### 🛒 Inventory & Sales
- [ ] Bread stock / inventory tracker
- [ ] Daily sales log (separate from loans)

### 💳 Financial Features
- [ ] Interest or late fee auto-calculator for overdue loans
- [ ] Multiple payment method tags (cash, mobile money, etc.)
- [ ] Currency switcher (currently locked to GMD)

### 🔔 Reminders & Alerts
- [ ] In-app notification center for upcoming due dates
- [ ] Bulk WhatsApp reminders — message all overdue customers at once

### 🔒 Security
- [ ] PIN lock screen to protect sensitive data
- [ ] Staff/viewer mode (read-only access)

### 📱 Mobile & PWA
- [ ] Dark mode toggle
- [ ] Install as mobile PWA (Progressive Web App)

### ☁️ Data & Backup
- [ ] Cloud sync (Google Drive or Dropbox)
- [ ] Auto-backup on a schedule
- [ ] Audit log — track all changes with timestamps

---

## 📝 Notes

- The app was originally built for "Fatty's Shop" but the shop name is fully customizable from Settings
- Currency is formatted in GMD (Gambian Dalasi) — this can be changed in formatters.js
- The WhatsApp phone formatter assumes Gambia (+220) country code for 7-digit numbers
- All data is browser-specific — clearing browser data will erase records unless backed up

---

*Last Updated: October 2026*

---

## 🗒️ Session Log — October 29, 2026

### ✅ Customer Profiles Added
- Added `/customers`, backed by the existing `loan` records in local storage.
- Customers are combined when they share the same phone number; customers without a phone are grouped by normalized name.
- Added customer search, loaned/paid/balance totals, overdue or settled status, complete loan history, and direct WhatsApp reminders.
- Added the Customers page to desktop sidebar and top/mobile navigation.
- Recorded the feature in `CHANGES.md` and updated this documentation.

---

## 🗒️ Session Log — October 23, 2026

> This section records everything that was discussed and done in our first working session together.

---

### ✅ What We Did This Session

#### 1. Full Project Audit
We did a complete read-through of every file in the project:
- All 4 pages: Dashboard, LoanManager, SupplierManager, SettingsManager
- All utility files: storage.js, formatters.js, exportRecords.js, whatsapp.js
- All UI components: Button, Card, Badge, Navbar, Sidebar, Modal, PaymentModal, ExportImportModal
- Config files: package.json, tailwind.config.js, vite.config.js

---

#### 2. Project Understanding Summary
After the audit, here is what the app currently does well:

**Strengths found:**
- Solid offline-first architecture using localStorage — no server needed
- Clean React component structure with good separation of concerns
- Overdue loan detection already built into formatters.js (isLoanOverdue function)
- WhatsApp integration for debt reminders and payment receipts
- Export system covering CSV, Excel, JSON backup, and Print
- Settings system with customizable dashboard widgets
- Two navigation modes: Sidebar and Topbar — switchable from Settings
- Toast notifications with Sonner already wired up across all actions
- Responsive layout with mobile bottom nav already considered

---

#### 3. Feature Ideas We Identified
These are things that could be added to make the app even more useful:

**Analytics & Reporting:**
- Monthly charts/graphs for loans and repayments (using Recharts or Chart.js)
- Date-range filtering on dashboard stats
- Profit/loss summary for bread sales

**Customer Management:**
- Customer profiles page — implemented; see all loans for one customer in one view
- Global customer search bar
- Customer trust rating based on repayment history

**Inventory & Sales:**
- Stock/inventory tracker for bread and other items
- Daily sales log separate from loans

**Financial Features:**
- Interest / late fee auto-calculator for overdue loans
- Multiple payment method tags (cash, mobile money)
- Currency switcher (currently GMD only — hardcoded in formatters.js)

**Reminders & Alerts:**
- In-app notification center for upcoming loan due dates
- Bulk WhatsApp reminder — message all overdue customers at once

**Security:**
- PIN lock screen to protect shop data
- Staff/viewer mode with read-only access

**Mobile & PWA:**
- Dark mode toggle
- Progressive Web App (PWA) — installable on phone like a real app

**Data & Backup:**
- Cloud sync (Google Drive or Dropbox)
- Auto-backup on schedule
- Audit log to track changes with timestamps

---

#### 4. Created This Documentation File
We created PROJECT_DOCS.md and saved it here in the project root.
It covers: tech stack, project structure, all pages & routes, full feature breakdown, data models (JSON schemas), all utility function references, UI component inventory, how-to-run instructions, and the future features checklist.

---

#### 5. UI / Design Review
We reviewed the entire design of the app from the source code and put together a design improvement plan.

**What the app currently has going for it design-wise:**
- Dark gradient banner on the dashboard header
- Color-coded summary metric cards
- Overdue alert banner in rose/red
- Status badges (Paid, Overdue, Pending, Partially Paid)
- Toast notifications for all CRUD actions
- Responsive layout with Tailwind breakpoints

**What needs to be improved:**

| Issue | Location |
|---|---|
| Flat grey background (bg-slate-100) — feels bland | All pages |
| No custom font — uses browser default | Everywhere |
| Buttons have no depth, glow, or personality | All pages |
| Cards are plain white — no shadow hierarchy | Dashboard, Loans, Supplier |
| Form inputs are plain HTML — no polish or focus effects | All forms |
| Sidebar has no active state glow or visual feedback | Sidebar |
| WhatsApp button has no green color (brand mismatch) | Loan Manager |
| Empty state is just italic text — no illustration or CTA | Loans, Supplier |
| No loading states or skeleton screens | All pages |
| No dark mode | Everywhere |

**Recommended Design Improvements (in order of impact):**
1. Add Google Font (Inter) — massive improvement, 10 minutes of work
2. Change background from flat grey to a soft blue-white gradient
3. Upgrade SummaryCard with gradient top strip + hover lift animation
4. Fix the Sidebar — add active state glow and gradient background
5. Color the WhatsApp button green (#25D366) with a glow shadow
6. Upgrade form inputs — round corners, focus rings, icon prefixes
7. Improve status badges — add dot indicator and pulse animation for overdue
8. Add illustrated empty states with a CTA button
9. Add dark mode toggle in the Navbar
10. Add micro-animations: card hover scale, modal slide-in, number counters

**Recommended Color Palette:**
- Amber/Gold #F59E0B — primary accent
- Indigo #6366F1 — secondary accent
- Emerald #10B981 — success / paid
- Rose #F43F5E — danger / overdue
- Orange #F97316 — warning / partial payment
- Sky Blue #0EA5E9 — info / delivery
- WhatsApp Green #25D366 — WhatsApp buttons
- Slate 900 #0F172A — sidebar background
- Soft Blue-White #F0F4FF — page background

**Recommended Font:**
- Family: Inter (from Google Fonts)
- Page headings: font-weight 800, text-2xl/3xl
- Metric numbers on cards: font-weight 800, text-3xl
- Body text: font-weight 400, text-sm
- Labels: font-weight 600, text-xs uppercase tracking-wide

---

### 📌 Things To Do Next Session

- [ ] Implement Google Font (Inter) in index.html
- [ ] Update background gradient in App.jsx
- [ ] Redesign SummaryCard.jsx with gradient strip and hover animation
- [ ] Fix sidebar active state highlighting
- [ ] Add WhatsApp green color to WhatsApp buttons
- [ ] Polish form inputs across LoanManager and SupplierManager
- [ ] Add illustrated empty states
- [ ] (Optional) Start dark mode implementation

---

*Session recorded: October 23, 2026*
