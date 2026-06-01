# Project: Manajemen Keuangan Multi-Dompet (Walletify Pro)

## Project Overview
Walletify Pro is a comprehensive personal finance management application designed with a mobile-first approach. It allows users to manage multiple wallets (e.g., Bank Accounts, E-Wallets, Cash), track income and expenses, perform transfers between wallets, and analyze financial performance through visual charts.

### Main Technologies
- **Framework:** React 19 (TypeScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **Animations:** Motion
- **Persistence:** LocalStorage

### Architecture
The application follows a centralized state management pattern within `src/App.tsx`, handling global states for wallets, transactions, and categories. It utilizes a modular component architecture located in `src/components/`.

- **Data Models:** Defined in `src/types.ts`.
- **Seed Data:** Initial states and constants in `src/data.ts`.
- **Utilities:** Formatting and date calculation helpers in `src/utils.ts`.

## Building and Running
The following commands are available as defined in `package.json`:

- **Install Dependencies:**
  ```bash
  npm install
  ```
- **Development Server:**
  Starts the app on `http://localhost:3000`.
  ```bash
  npm run dev
  ```
- **Build for Production:**
  ```bash
  npm run build
  ```
- **Type Checking:**
  ```bash
  npm run lint
  ```
- **Cleanup:**
  Removes `dist` and other temporary files.
  ```bash
  npm run clean
  ```

## Development Conventions

### Language and Localization
- The application UI and data content are primarily in **Indonesian**.
- Currency formatting uses **IDR (Rupiah)** via `Intl.NumberFormat` and custom compact formatting in `src/utils.ts`.

### Styling
- Uses **Tailwind CSS 4** with the new `@tailwindcss/vite` plugin.
- Design is mobile-first, utilizing a simulated "phone frame" for desktop views.
- Color palettes for wallets and categories are defined using Tailwind classes in `src/data.ts`.

### Component Structure
- Components are located in `src/components/`.
- Functional components with React Hooks are used throughout.
- Navigation is handled via a custom `BottomNav` component and state-based rendering in `App.tsx`.

### Data Management
- **Transaction Consistency:** Transfers are handled as atomic updates to two wallets within the `handleSaveTransaction` function in `App.tsx`.
- **Billing Cycle:** Supports custom billing cycle start days (e.g., starting on the 25th of each month), with logic handled in `src/utils.ts`.
- **Persistence:** Data is automatically saved to and loaded from `localStorage` using keys like `multi_wallet_wallets` and `multi_wallet_transactions`.

### Testing & Validation
- Currently, the project relies on manual testing and TypeScript for static analysis (`npm run lint`).
- A "Reset Demo" feature is available in the UI to restore initial state for testing purposes.
