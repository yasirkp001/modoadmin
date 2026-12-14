# modoadmin

Admin panel for managing the MODO e-commerce platform.

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls

## Directory Structure

```
admin/
├── src/
│   ├── pages/          # Page components
│   ├── components/     # Reusable UI components
│   ├── api/            # API client and services
│   ├── App.jsx         # Root component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
└── index.html          # HTML template
```

## Development

Install dependencies:
```bash
npm install
```

Start dev server (runs on port 5174):
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Environment Variables

The development server proxies API and image requests to `http://127.0.0.1:5001`. To use a separate API origin, copy `.env.example` to `.env` and set `VITE_API_URL` before building. Keep credentials on the backend.

## Deployment

Publish `dist/` and configure the web server to serve `index.html` for client-side routes.
