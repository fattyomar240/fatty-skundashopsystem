# Recent Changes

## Login / App Lock

### Suggested Options
- **Simple PIN lock (recommended first version):** Show a PIN screen before the app loads. Store the PIN securely as a salted hash rather than plain text, and keep the app offline.
- **Username and password:** Add account credentials and a login screen. This is still only client-side protection when the app uses local browser storage.
- **Biometric unlock:** Support device biometrics where available, usually after setting a PIN as a fallback.
- **Session lock and auto-lock:** Ask the user to log in only once, then lock the app again after inactivity or when the browser is closed/reopened.
- **Multiple users and roles:** Add accounts such as Owner, Manager, and Staff. This requires a backend/database for reliable user access and permissions.
- **Cloud authentication:** Use secure email/password or social login with a hosted authentication service. This also supports synchronisation across devices, but requires internet access and hosting changes.

### Recommendation
Start with a **PIN/app-lock screen plus automatic inactivity lock**. It fits this offline-first application, adds a useful barrier against casual access on a shared device, and can be implemented without a backend.

For real security, move to a backend account system before storing sensitive business or customer information. Browser-only PIN or password checks are not secure against someone who can access the device's browser storage or developer tools.

### Implementation Scope
A first version would include:
- A login screen shown before all routes.
- PIN setup and validation.
- A “Remember this device” option, if desired, with a configurable session.
- Automatic lock after a period of inactivity.
- A logout/lock option in settings or navigation.
- Login settings in the existing settings page.

### Status — Implemented
- Added a first-launch owner account setup and a PIN unlock screen.
- PINs are stored as PBKDF2 SHA-256 hashes with a random salt rather than plain text.
- Added a 15-minute inactivity lock and a manual Lock Shop action.
- Added PIN change controls in Settings.
- Added eye visibility buttons to the login PIN and account setup PIN fields so users can show or hide the entered PIN.
- Logging out or locking now returns the user directly to the login/unlock screen.
- Browser session unlock state is kept in sessionStorage and is cleared when the user locks or remains inactive.

Browser-only authentication remains a local device lock and can be bypassed by someone with access to browser developer tools or browser storage. It is not a replacement for server-side account security.

## Customer Profiles

### Added
- Added a Customers page that groups existing loan records by customer phone number or name.
- Added customer search, balance summaries, overdue/settled status, and complete loan history.
- Added customer profile totals for loaned, paid, and outstanding amounts.
- Added customer WhatsApp reminder actions when an outstanding balance is available.
- Added Customers to both sidebar and top/mobile navigation.

## Settings Page

### Added
- Shop name and subtitle now save while they are being edited.
- Added a temporary “Saved automatically” confirmation with a check icon after shop details change.
- Added storage failure handling that displays an error when settings cannot be saved.
- Redesigned settings switches with an “On”/“Off” label and a blue toggle control.
- Settings toggles now save immediately when changed.
- Navigation layout selection saves immediately.
- Shop name and subtitle save automatically when a user leaves an input field.
- The dashboard actions now support the new indigo button style.

### Removed
- Removed the top **Save Changes** button from the Settings page.
- Removed the bottom **Save Settings** button from the Settings page.
- Settings changes no longer require an extra save step for toggles and navigation.

### Fixed
- Fixed the Settings page JSX closing-tag error so the settings page renders correctly.
- Repaired customer-loan desktop notes and missing due-date values that displayed corrupted mojibake text instead of the stored note or "Not set".

## Dashboard Actions

### Added
- Added a dashboard notification bell showing the overdue-loan count; clicking it opens overdue loans.
- Added larger dashboard action buttons matching the requested layout.
- Added the indigo **Record Bread Delivery** button style.
- Added a dedicated row for the outlined **Download Records** button.
- Fixed dashboard button icons so they use explicit dimensions and do not shrink or disappear.

### Updated
- Updated **New Customer Loan** to use a brighter amber button style.
- Updated dashboard action spacing, icon size, and text size for the reference layout.

## Customer Loans Table

### Updated
- Improved the desktop loans table spacing, row height, and alignment.
- Added softer hover and shadow styling for the records container.
- Improved table header styling and increased the Pay button size.
- Improved balance, paid, and loan amount emphasis.
- Stacked the customer name, phone number, and items taken vertically in the customer column.
- Fixed the three-dot actions button so all dots are the same size and evenly aligned.

## Settings Feature Controls

### Added
- Added a **Features and tools** settings section.
- Added switches for overdue notifications, WhatsApp reminders, loan PDFs, PDF phone details, PDF notes, compact tables, and delete confirmations.
- Feature switches save immediately and control their corresponding app actions.

## Customer Loan PDF Statements

### Added
- Added **Download loan PDF** to each loan's action menu.
- Added a downloadable customer loan statement containing shop branding, customer details, amounts, due date, items/notes, and payment history.
- PDF filenames include the customer name and loan date.
- Added the `jspdf` package for PDF generation.

## Reusable Buttons

### Added
- Added an `indigo` variant to the reusable button component.

### Updated
- Updated the reusable `amber` button color to a brighter amber that better matches the requested design.

## Verification

- The application production build has been run successfully after the changes.
