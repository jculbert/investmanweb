# Investment Manager

Angular application for managing investment accounts, holdings, symbols, uploads, dividends, and notes.

## Development

```bash
npm install
npm run dev
```

The app runs through the Angular development server and proxies `/api` and `/backend` requests to the configured backend services. Update `proxy.conf.json` if backend hosts or ports differ.

## Build

```bash
npm run build
```

The production bundle is written to `dist/angular2-angular`.
