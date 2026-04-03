# Currency Exchange Rate Dashboard

A professional, real-time currency exchange rate dashboard built with Angular 21 and PrimeNG.

## Features

- **Real-Time Exchange Rates**: Fetched from ExchangeRate-API with live updates via SignalR-style polling.
- **Historical Trends**: Compare up to 3 currencies over a month with daily, weekly, and monthly views (Chart.js).
- **Currency Converter**: Instant calculation between two currencies.
- **Global Filtering**: Search and sort through over 160 currencies.
- **Offline Mode**: LocalStorage caching allows the app to function without an internet connection.
- **Dynamic Theming**: Support for Light and Dark modes.

## Tech Stack

- **Framework**: Angular 21+ (Standalone Components)
- **UI Library**: PrimeNG 21+ (Aura Theme)
- **Charts**: Chart.js integration via PrimeNG
- **Real-Time**: @microsoft/signalr
- **API**: ExchangeRate-API

## Getting Started

1. **Prerequisites**: Node.js 22+, npm 11+
2. **Installation**:
   ```bash
   npm install
   ```
3. **Run Locally**:
   ```bash
   npm start
   ```
   Navigate to `http://localhost:4200/`.

4. **Build**:
   ```bash
   npm run build
   ```

## Architecture Decisions

- **Modular Components**: Each feature (Rates Table, Converter, Trends) is a standalone component for better maintainability.
- **Service-Based Logic**: API communication and caching are centralized in `ExchangeRateService`.
- **SignalR Wrapper**: Designed to easily switch between real-time polling and a live hub connection.
- **PrimeNG Aura Integration**: Uses the latest PrimeNG styling system with `providePrimeNG` and theme presets.

## Deployment & CI/CD

A GitHub Action workflow is included in `.github/workflows/main.yml` for automated linting, testing, and building.
