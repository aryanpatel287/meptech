# System Architecture & Technical Context — MEPTech Consultant

## 1. Deployment Targets
- **Primary:** Netlify static CDN (case-sensitive Linux paths, Brotli/gzip compression, HTTP/2).
- **Secondary:** Direct `file:///` offline execution & PWA offline caching via `sw.js` (`meptech-tools-v1.3`).

## 2. Directory Layout
```
/media/shared/Code/meptech/
├── index.html                    # Portal hub (12 live tools)
├── <12 tool HTML files>          # Case-matched with css/pages/*.css and sw.js
├── manifest.webmanifest          # PWA manifest (#29599f theme)
├── sw.js                         # Offline Service Worker
├── favicon.ico
├── css/
│   ├── tokens.css                # MEPTech light-theme-only tokens
│   ├── base.css / app.css / components.css / utilities.css
│   └── pages/*.css               # 13 per-page extracted stylesheets
├── assets/
│   ├── img/meptech-logo.png      # 800x142 official logo
│   ├── icons/                    # PWA icons (192x192, 512x512)
│   ├── vendor/                   # 8 local offline JS libs (incl. exceljs.min.js)
│   └── js/
│       ├── meptech_logo_data.js  # Base64 PNG export logo module
│       ├── export_utils.js       # Unified export generators + watermarks
│       └── engines/pipe_sizing_engine.js
├── tests/
│   ├── export_utils.test.js      # 8/8 passing
│   └── pipe_sizing_engine.test.js # 10/10 passing
└── docs/
    ├── fixes/                    # README.md + 12 per-tool export fix docs
    └── plans/
```

## 3. Unified Export API (`assets/js/export_utils.js`)
One function per format: `exportPDF`, `exportWord`, `exportExcel`, `exportCSV`, `exportJSON`, `exportPNG`, `copyReport`.
All exports embed MEPTech Consultant logo branding/watermarks offline from `window.MEPTECH_LOGO`.
