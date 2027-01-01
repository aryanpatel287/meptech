# Production Export Fixes & Per-Tool Documentation Plan
# Production Export Fixes, MEPTech Watermarks & Per-Tool Docs Plan

> **Status:** Draft for User Review — **NO tool HTML files modified yet.**
> **Status:** Revised Draft for User Review — **NO HTML/JS tool files modified yet.**
> **For agentic workers:** Upon approval, execute with `superpowers:subagent-driven-development` or `superpowers:executing-plans`.

**Goal:** Eliminate every crash, silent failure, encoding/Unicode corruption, layout defect, security gap, and browser-compatibility bug across all exports (PDF, Word `.doc`/`.docx`, Excel `.xlsx`, CSV, JSON, PNG, Print, Clipboard) in all 11 MEPTech Consultant engineering calculators — using researched production patterns while preserving 100% offline `file:///` portability — and record every change in `docs/fixes/<tool>.md`.
**Goal:** Unify all browser-based exports (PDF, Word, Excel, CSV, JSON, PNG, Print, Clipboard) into **one parameterized function per format** inside `assets/js/export_utils.js`, add **MEPTech Consultant logo branding / watermarks** at the appropriate location in every exported file type (100% offline `file:///` compatible via embedded Base64 logo module), fix every audited export bug across all 11 calculators, and document every tool's fixes inside `docs/fixes/<tool>.md`.

**Architecture:** Introduce one small, dependency-free, dual-exported utility module `assets/js/export_utils.js` (matching the existing `assets/js/engines/pipe_sizing_engine.js` pattern) paired with a Node.js unit test suite `tests/export_utils.test.js`. Each calculator HTML file imports `assets/js/export_utils.js` before its inline script, wraps exports in `try/catch` with explicit CDN availability guards, and follows uniform MEPTech Consultant export branding (`#29599f`, `#ff7a00`, `#12294a`, `#f3f6fa`). Every tool receives its own fix document under `docs/fixes/`.
**Architecture:**
- **`assets/js/meptech_logo_data.js`** *(generated once from `assets/img/meptech-logo.png`, 800×142 PNG)* — exposes `window.MEPTECH_LOGO` (`{ dataUrl, width, height, aspectRatio }`) with zero `fetch()` / CORS issues on `file:///`.
- **`assets/js/export_utils.js`** *(dual-exported CommonJS + `window.ExportUtils`, matching `assets/js/engines/pipe_sizing_engine.js`)* — exposes **exactly one unified generator per export format**: `exportPDF(spec)`, `exportWord(spec)`, `exportExcel(spec)`, `exportCSV(spec)`, `exportJSON(spec)`, `exportPNG(spec)`, and `copyReport(spec)`.
- **`tests/export_utils.test.js`** — Node.js TDD unit test suite covering sanitization, CSV quoting/OWASP injection protection, Word HTML document wrapping, sheet-name sanitization, filename cleaning, and spec validation.
- **`docs/fixes/<tool>.md`** *(11 files + `docs/fixes/README.md`)* — one dedicated fix report per calculator documenting pre-fix bugs, lines changed, production rationale, watermark placement, and verification results.

**Tech Stack:** Vanilla HTML5/JS, `jsPDF` UMD `2.5.1` + `jspdf-autotable`, `SheetJS` (`xlsx@0.18.5`), `html-docx-js@0.3.1`, `FileSaver.js@2.0.5`, Node.js (unit tests for `export_utils.js`).
**Tech Stack:** Vanilla HTML5/JS, `jsPDF` UMD `2.5.1` + `jspdf-autotable@3.8.2`, `ExcelJS@4.4.0` *(replaces SheetJS CE for real `.xlsx` embedded logo + styling; see note below)*, `html-docx-js@0.3.1` *(kept for `.docx` tools with graceful `.doc` fallback)*, Node.js (unit tests).

---

## 1. Researched Production Patterns (Why We Fix Things This Way)
## 1. Confirmed Decisions

| Failure Mode | Production Root Cause | Chosen Production Fix | Tradeoffs / Notes |
|---|---|---|---|
| **jsPDF UMD `ReferenceError: jsPDF is not defined`** | `jspdf.umd.min.js` v2.x exports `window.jspdf.jsPDF`, NOT global `window.jsPDF`. | Always access `window.jspdf?.jsPDF` via `ExportUtils.getJsPDF()` before calling `new jsPDF(...)`. Show a user-friendly alert + fallback to `window.print()` if CDN failed. | Prevents hard crash on offline / blocked CDNs. |
| **jsPDF Unicode Mojibake (`³`, `₃`, `≤`, `₹`, `✓`, `✗`, `→`, `—`)** | Core PDF Type-1 fonts (`Helvetica`, `Times`, `Courier`) only cover WinAnsi/ASCII; they lack Unicode glyph maps. | **Option A (Recommended for static `file:///`):** Deterministic ASCII sanitizer `ExportUtils.sanitizePdfText()` (`m³` → `m3`, `CaCO₃` → `CaCO3`, `≤` → `<=`, `→` → `->`, `✓` → `OK`, `✗` → `X`, `₹` → `Rs.`, `—` → `-`, `×` → `x`, `Ø` → `Dia `). **Option B (Optional future upgrade):** Embed Base64 subsetted TTF (`NotoSans`/`Roboto`) into VFS (note: adds ~400–800 KB per font variant and requires matching Bold TTF). | Option A keeps zero-bloat instant offline loading with 100% legible PDFs. Option B is available if user explicitly wants literal `₹` / `³` / `≤` glyphs in PDFs. |
| **`html-docx-js` Word `.docx` corruption / LibreOffice quirks** | `htmlDocx.asBlob()` expects a **complete HTML document** (`<!DOCTYPE html><html><head><meta charset="utf-8">...</head><body>...</body></html>`), not a fragment (`<h1>...`). External CSS is ignored; only `<style>` / inline CSS works. Also `html-docx-js` uses `altChunk`, which MS Word supports well while LibreOffice/Google Docs may render blank. | Wrap all Word exports with a complete HTML document + `<meta charset="utf-8">` + inline `<style>`. Add note in `docs/fixes/` regarding MS Word vs LibreOffice compatibility for `html-docx-js` `.docx` vs `.doc` HTML-Word format. | **Open Decision #2** below: keep `.docx` via `html-docx-js` (already working in MS Word) or standardize all Word exports to `.doc` (wider viewer support, zero CDN needed). |
| **CSV garbled symbols, broken commas & OWASP Formula Injection** | Excel opens raw CSVs as ANSI without a UTF-8 BOM (`\uFEFF`). Unquoted fields containing commas/quotes/newlines break columns (RFC 4180). Values starting with `=`, `+`, `-`, `@`, `\t`, `\r` execute formulas in Excel (OWASP CSV Injection). | `ExportUtils.csvCell()` quotes per RFC 4180 (`"` doubled to `""`), prefixes dangerous non-numeric strings with `'`, joins rows with `\r\n`, and prepends `\uFEFF` BOM with MIME `text/csv;charset=utf-8;`. | Pure numeric values (including negative numbers like `-12.5`) stay numeric so engineering sheets remain summable in Excel. |
| **Failed/cancelled Blob downloads & memory leaks** | Calling `URL.revokeObjectURL(url)` synchronously right after `link.click()` can abort download initiation on Safari/Firefox. Never calling it leaks memory. | `ExportUtils.downloadBlob()` appends `<a>` to `document.body`, calls `click()`, removes `<a>`, and calls `setTimeout(() => URL.revokeObjectURL(url), 1000)`. | Universally safe across Chrome, Brave, Firefox, Safari, and `file:///`. |
| **`navigator.clipboard.writeText()` silent failure on `file:///` / HTTP** | Async Clipboard API requires a Secure Context (HTTPS or `localhost`). On `file:///` or LAN HTTP, `navigator.clipboard` is `undefined` or rejects with `NotAllowedError`. | `ExportUtils.copyText()` checks `navigator.clipboard && window.isSecureContext`, catches rejection, and falls back to an off-screen `<textarea>` + `document.execCommand('copy')` triggered synchronously inside the click gesture, with clear success/failure UI feedback. | Works reliably on `file:///`, HTTP, and HTTPS. |
| **`<script defer>` boot race condition** | `<script defer src="...cdn...">` finishes **after** synchronous inline `<script>` tags parse and run. Calling `THREE` or `new Chart(...)` at top level before `DOMContentLoaded` throws `ReferenceError`. | Wrap initial `init()` / `calculate()` boot calls inside `document.addEventListener('DOMContentLoaded', ...)` and guard `typeof THREE !== 'undefined'` / `typeof Chart !== 'undefined'` before rendering optional visuals. | Zero race conditions on slow or offline networks. |
| **SheetJS client-side export crashes** | `XLSX.writeFile()` is synchronous and throws on missing CDN (`typeof XLSX === 'undefined'`), invalid sheet names, empty arrays, or division-by-zero `NaN` values. | Guard `typeof XLSX !== 'undefined'`, validate data exists before generating workbook, wrap in `try/catch`, and surface user-facing alerts + console diagnostics. | Clean degradation when offline or given zero/empty inputs. |
| **Print / Popup blockers (`window.open`)** | Browsers block `window.open('', '_blank')` or lose formatting; returning from `window.print()` can reset the user's active tab. | For `stp_design_calculator.html`, preserve direct `window.print()` fallback and evaluate replacing popup PDF with real `jsPDF` (or clearly labelling "Print / Save PDF"). For `nbcs_2026_drainage_calculator.html`, capture and restore the previously active tab ID after print. | **Open Decision #3** below for `stp_design_calculator.html`. |
1. **PDF Unicode Strategy:** **Option A** — deterministic ASCII sanitizer (`m³`→`m3`, `CaCO₃`→`CaCO3`, `≤`→`<=`, `≥`→`>=`, `×`→`x`, `—`→`-`, `→`→`->`, `✓`→`OK`, `✗`→`X`, `₹`→`Rs.`, `·`→`|`, `Ø`→`Dia `, `⁻`→`-`, `¹`→`1`). Zero font bloat, 100% legible in built-in Helvetica.
2. **Word Format:** **Option A** — keep `.docx` (`html-docx-js`) on `nbcs_2026_drainage_calculator.html` and `water_treatment_plant_designer.html` (with full `<!DOCTYPE html>` wrapper & fallback to `.doc` if CDN unavailable), and `.doc` (HTML-as-Word) on the other 5 tools — **all generated by the single `ExportUtils.exportWord(spec)` function**.
3. **`stp_design_calculator.html`:** **Option A** — add `jsPDF` + `jspdf-autotable` + `ExcelJS` CDNs so **Excel** outputs a true multi-sheet `.xlsx` workbook with embedded logo and **PDF** downloads a direct watermarked `.pdf` file without popups.
4. **One Function per Format:** Every tool builds a clean declarative `spec` object and delegates 100% of rendering, branding, error handling, and download lifecycle to `ExportUtils`.
5. **MEPTech Logo Watermark / Thumbnail:** Every file format carries the **official MEPTech logo** (`assets/img/meptech-logo.png` via `assets/js/meptech_logo_data.js`) in the format-appropriate location (detailed in Section 2).

### One Quick Library Note for Review (`ExcelJS` vs `SheetJS CE`)
- **SheetJS Community Edition (`xlsx@0.18.5`) does NOT support embedding PNG images/logos or styled fills** (image embedding is locked behind paid SheetJS Pro).
- **ExcelJS (`exceljs@4.4.0` via browser CDN, MIT / Free)** natively embeds PNG logos/watermarks, MEPTech royal-blue header fills, orange accent borders, bold headers, and column widths right inside `.xlsx` in the browser!
- **Plan default:** Use **ExcelJS** inside `ExportUtils.exportExcel(spec)` for true embedded MEPTech logo branding + styled workbooks, with an automatic warning/fallback to `XLSX` (if still loaded) only if ExcelJS CDN fails. Please confirm if you approve switching the 6 Excel tools + STP to `exceljs@4.4.0`!

---

## 2. Decisions for User Review Before Execution
## 2. MEPTech Logo Watermark & Thumbnail Placement (Per Format)

1. **PDF Unicode Strategy:**
   - **Option A (Recommended):** Use `ExportUtils.sanitizePdfText()` (clean ASCII equivalents: `m3`, `CaCO3`, `<=`, `->`, `OK`/`X`, `Rs.`, `Dia`, `-`). Zero bundle bloat, works 100% offline.
   - **Option B:** Embed a Base64 TTF font (e.g., `Roboto-Regular` + `Roboto-Bold` or `NotoSans`) so literal `₹`, `³`, `₃`, `≤`, `✓` render in PDFs. (~800 KB+ added asset size, needs font license & subsetting.)
2. **Word Export Format:**
   - **Option A (Recommended — minimal change):** Keep `.docx` (`html-docx-js`) on tools that already use it (`nbcs_2026_drainage_calculator.html`, `water_treatment_plant_designer.html`) with full HTML wrappers & LibreOffice compatibility note, and keep `.doc` (HTML-as-Word) on the other 5 tools.
   - **Option B:** Standardize all 7 Word exports to `.doc` (removes `html-docx-js` + `FileSaver.js` CDN dependencies, opens in both MS Word and LibreOffice).
3. **`stp_design_calculator.html` Excel & PDF Upgrades:**
   - **Option A (Recommended):** Add `SheetJS` + `jsPDF` + `jspdf-autotable` CDNs (matching the other 6 tools) so the **Excel** button outputs a true multi-sheet `.xlsx` workbook and **PDF** downloads a direct `.pdf` file without popups!
   - **Option B:** Keep zero CDN dependencies and relabel buttons to **CSV** and **Print / Save PDF** while fixing RFC 4180 CSV quoting + BOM.
4. **Per-Tool Documentation Timing:**
   - Plan creates **`docs/fixes/`** containing **11 dedicated Markdown files** (one per tool) documenting every bug found, exact line numbers, production fix applied, library/method used, and verification result.
| Export Format | Logo Placement | Technical Method (100% Offline `file:///`) |
|---|---|---|
| **PDF (`.pdf`)** | 1. **Header thumbnail:** crisp MEPTech logo inside a white plate at top-right of the `#29599f` banner.<br>2. **Watermark (every page):** centered MEPTech logo at **8% opacity** (`GState`) stamped across every page after content generation (preserving 800:142 aspect ratio, ~120 mm × 21.3 mm). | `window.MEPTECH_LOGO.dataUrl` passed to `doc.addImage(..., 'PNG', ...)` wrapped inside `doc.saveGraphicsState()` / `doc.setGState(new doc.GState({ opacity: 0.08 }))` / `doc.restoreGraphicsState()` in a final `1..pageCount` loop. |
| **Word (`.docx` & `.doc`)** | 1. **Header thumbnail:** inline base64 MEPTech logo (`height="32"`) in the report header band above a `3px solid #ff7a00` divider.<br>2. **Running footer thumbnail:** subtle small logo (`height="18"`, `opacity: 0.65`) + `MEPTech Consultant` attribution.<br>3. **Page watermark:** subtle CSS fixed/centered print watermark (`opacity: 0.07`) in HTML-Word preview & MS Word Print Layout compatible `mso-element` footer/header block. | Pre-embedded Base64 data URI inside full `<!DOCTYPE html>` document (no external file paths, so MS Word embeds the image offline). Note: `html-docx-js` `altChunk` caveat in LibreOffice/Google Docs documented in `docs/fixes/`. |
| **Excel (`.xlsx`)** | 1. **Sheet 1 (`Summary`) banner:** embedded MEPTech PNG logo anchored at cell `A1` (`height: 36px`, `width: 203px`), beside the `#29599f` report title block and `#ff7a00` accent underline.<br>2. **Secondary sheets:** compact logo thumbnail (`height: 24px`, `width: 135px`) at `A1` above each table header.<br>3. **Print footer:** `&LMepTech Consultant` header/footer text on `pageSetup`. | `ExcelJS` `workbook.addImage({ base64, extension: 'png' })` + `worksheet.addImage(imgId, { tl: { col: 0, row: 0 }, ext: { width, height } })`. *(No external image fetch; uses `MEPTECH_LOGO.dataUrl`.)* |
| **PNG Diagrams (`PFD`, `P&ID`, `3D`)** | 1. **Corner badge:** subtle white-backed MEPTech logo thumbnail in bottom-right corner (`opacity: 0.9`, padded cleanly).<br>2. **Optional center watermark:** ultra-light (`opacity: 0.08`) centered logo behind/over diagram when `watermark: 'both'`. | Offscreen `<canvas>` clone (never mutates the live on-screen diagram!), drawn via `ctx.drawImage(logoImg, ...)` from `MEPTECH_LOGO.dataUrl`, exported via `canvas.toBlob()`. |
| **CSV (`.csv`)** | Plain text cannot hold images — places standardized **MEPTech Consultant** branded metadata header block (`Company: MEPTech Consultant`, tool name, date) + disclaimer footer. | `ExportUtils.exportCSV(spec)` with `\uFEFF` UTF-8 BOM, RFC 4180 quoting, OWASP formula-injection guard, CRLF. |
| **JSON (`.json`)** | Structured metadata object: `"brand": { "name": "MEPTech Consultant", "logo": "assets/img/meptech-logo.png" }` at top of exported payload. | `ExportUtils.exportJSON(spec)` via `downloadBlob()`. |
| **Browser Print (`window.print()`)** | Fixed small **MEPTech Consultant** logo thumbnail (`height: 22px`, `opacity: 0.85`) in bottom-right print footer on every printed page (including `ro_plant_sizing_calculator.html`). | `@media print` `.mep-print-watermark` rule in `assets/css/layout.css` (hidden on screen, visible only when printing). |
| **Clipboard Text (`copyReport`)** | Plain-text header banner: `MEPTech Consultant — <Tool Title>` + `===` rule + timestamp. | `ExportUtils.copyReport(spec)` with secure-context Clipboard API + `file:///` `execCommand('copy')` fallback. |

---

## 3. Shared Module & Test Suite (Tasks 1–2)
## 3. Unified API Design — `assets/js/export_utils.js`

### Task 1: Create `tests/export_utils.test.js` (TDD — failing tests first)
- Tests `sanitizePdfText()` on every problematic engineering symbol (`³`, `₃`, `≤`, `≥`, `×`, `·`, `—`, `→`, `✓`, `✗`, `₹`, `⁻`, `¹`, `Ø`).
- Tests `csvCell()` on: plain strings, numbers, negative numbers (`-12.5` stays unquoted `-12.5`), commas, embedded double quotes, newlines, formula-injection payloads (`=SUM(A1)`, `+cmd|...`, `@evil`, `\tfoo`), `null`/`undefined`.
- Tests `toCsvString()` line endings (`\r\n`).
- Tests `safeFilename()` stripping `/ \ : * ? " < > |` and collapsing whitespace.
- Tests `wrapWordHtml()` outputs full `<!DOCTYPE html>`, `<meta charset="utf-8">`, `<style>`, `<body>...</body></html>`.
Exactly **one** parameterized function per export format (plus pure internal helpers for sanitization and Blob download):

### Task 2: Create `assets/js/export_utils.js` (dual CommonJS + `window.ExportUtils`)
Functions:
- `getJsPDF()` → returns `window.jspdf?.jsPDF || window.jsPDF || null`
- `hasXLSX()`, `hasHtmlDocx()`, `hasSaveAs()`
- `sanitizePdfText(value)`
- `csvCell(value)`
- `toCsvString(rows)`
- `safeFilename(name, fallback = 'Report')`
- `downloadBlob(blob, filename)` (with `setTimeout(() => URL.revokeObjectURL(url), 1000)`)
- `downloadCsv(rows, filename)` (with `\uFEFF` BOM)
- `wrapWordHtml(bodyHtml, title, cssText)` (full Word-compatible HTML5 document)
- `downloadWordDoc(bodyHtml, title, cssText, filename)` (`.doc` Blob via `downloadBlob`)
- `copyText(text)` (Clipboard API + `file:///` `execCommand('copy')` fallback)
```javascript
const ExportUtils = {
  // ---- 1. PDF (.pdf) ----
  // spec: {
  //   filename, title, subtitle?, metaLines?, kpis?,
  //   sections: [{ heading, head, body, foot?, headColor?, styles?, columnStyles?, didParseCell? }],
  //   extraPages?: [{ heading, canvasId, widthMm?, heightMm?, skipIfMissing?: true }],
  //   disclaimer?, footerText?, orientation?: 'p'|'l', watermarkOpacity?: 0.08
  // }
  exportPDF(spec) { ... },

Verify: `node tests/export_utils.test.js` → 100% pass.
  // ---- 2. Word (.doc / .docx) ----
  // spec: {
  //   filename, format?: 'doc'|'docx', title, subtitle?, metaLines?, kpis?,
  //   sections: [{ heading, head?, body?, note?, callout? }],
  //   disclaimer?, footerText?
  // }
  exportWord(spec) { ... },

---
  // ---- 3. Excel (.xlsx via ExcelJS with embedded logo) ----
  // spec: {
  //   filename, title, subtitle?, metaLines?,
  //   sheets: [{ name, title?, rows, colWidths?, headerRowIndex?, merges?, numberFormats? }],
  //   footerNote?
  // }
  async exportExcel(spec) { ... },

## 4. Per-Tool Fix Plan & Documentation Inventory (`docs/fixes/`)
  // ---- 4. CSV (.csv with BOM, RFC 4180, OWASP guard) ----
  // spec: {
  //   filename, title, subtitle?, metaLines?,
  //   rows, footerNote?
  // }
  exportCSV(spec) { ... },

Each task updates one calculator HTML file **and** writes its companion doc in `docs/fixes/<tool>.md` (following the standard template in Section 5).
  // ---- 5. JSON (.json with MEPTech brand metadata) ----
  // spec: { filename, tool, data }
  exportJSON(spec) { ... },

| Task | Tool File | Fix Doc to Create | Planned Fixes |
|---|---|---|---|
| **3** | [nbcs_2026_drainage_calculator.html](file:///media/shared/Code/meptech/nbcs_2026_drainage_calculator.html) | `docs/fixes/nbcs_2026_drainage_calculator.md` | **CRITICAL:** Fix `new jsPDF(...)` crash (L1424) via `ExportUtils.getJsPDF()`. Guard `XLSX` & `htmlDocx` before calling. Sanitize `—` in PDF text. Wrap Word HTML with `<!DOCTYPE html>`. Use `downloadBlob` delayed revoke (`L1728`). Fix `exportPrint()` (`L1844`) to save & restore the user's previously active tab instead of forcing `#panel-project`. |
| **4** | [ai_dm_plant_platform.html](file:///media/shared/Code/meptech/ai_dm_plant_platform.html) | `docs/fixes/ai_dm_plant_platform.md` | **CRITICAL:** Remove extra `''` in Compliance `Bacterial` row (L852 PDF & L867 Word) so all 8 columns align. Replace old purple `#7c3aed` in `downloadWord()` (L861) with MEPTech `#29599f`. Add `try/catch` + CDN guards to `downloadExcel`/`downloadPDF`/`downloadWord`. Use `ExportUtils.downloadBlob()` (fixes sync `revokeObjectURL` at L869). |
| **5** | [water_softener_plant_designer.html](file:///media/shared/Code/meptech/water_softener_plant_designer.html) | `docs/fixes/water_softener_plant_designer.md` | **CRITICAL:** Wrap boot `calculate()` inside `DOMContentLoaded` + guard `typeof THREE !== 'undefined'` (eliminates `defer` race). **HIGH:** Convert PDF background from dark ink-wasting `#12294a` full-page rect (L979) to crisp white page with MEPTech `#29599f` header bar & `#12294a` body text. Sanitize Unicode (`³`, `₃`, `≤`, `×`, `—`) in jsPDF text. Update Word `th` background (`#e6f3f5` → `#f3f6fa`). Add `try/catch` + CDN guards + `downloadBlob` (adds missing `revokeObjectURL`). |
| **6** | [heat_pump_sizing_tool.html](file:///media/shared/Code/meptech/heat_pump_sizing_tool.html) | `docs/fixes/heat_pump_sizing_tool.md` | **CRITICAL:** Wrap boot `init()` inside `DOMContentLoaded` + guard `typeof Chart !== 'undefined'` (fixes `defer` race). **HIGH:** Replace bare `navigator.clipboard.writeText(txt)` (`L657`) with `ExportUtils.copyText(txt)` (works on `file:///` & HTTP) + clear UI toast/alert for success or failure. |
| **7** | [water_treatment_plant_designer.html](file:///media/shared/Code/meptech/water_treatment_plant_designer.html) | `docs/fixes/water_treatment_plant_designer.md` | **HIGH:** Only add PDF 3D page (L1072-1076) when `#threeCanvas` actually exists (no blank page). Wrap `downloadWord()` HTML fragment with `ExportUtils.wrapWordHtml()` (full `<!DOCTYPE html>...<body>...`). Align Word export colors `#0d4a6e`/`#1976D2` → `#29599f`/`#ff7a00`. Sanitize jsPDF Unicode (`³`, `¹`, `⁻`, `×`, `—`, `₹`). Rename typo `cnr_W` → `cwr_W` (L453, 499, 611, 1171). Add null/`saveAs`/CDN guards & `try/catch` to PDF/Excel/Word/PFD/PID/3D PNG exports. |
| **8** | [stp_design_calculator.html](file:///media/shared/Code/meptech/stp_design_calculator.html) | `docs/fixes/stp_design_calculator.md` | Per **Decision #3**: either (A) upgrade to true multi-sheet `.xlsx` (`SheetJS`) + direct `.pdf` (`jsPDF` + autoTable, no popup blocker) + keep `.doc` with `downloadBlob` delayed revoke, OR (B) relabel buttons accurately (`CSV`, `Print / Save PDF`) + RFC 4180 quoting/BOM via `ExportUtils.downloadCsv()`. Fix missing `URL.revokeObjectURL` and sanitize `projectName` with `ExportUtils.safeFilename()`. |
| **9** | [pump-head-calculator.html](file:///media/shared/Code/meptech/pump-head-calculator.html) | `docs/fixes/pump-head-calculator.md` | Fix unsafe `const { jsPDF } = window.jspdf;` (`L1608`) via `ExportUtils.getJsPDF()`. Guard `d.flow.designFlow <= 0` in `exportExcel()` curve generator (`L1986`, prevents `NaN`/`Infinity`). Align `pdfTable()` header RGB colors (`[3,105,161]` / `[13,148,136]` / `[217,119,6]`) to MEPTech `[41,89,159]` / `[18,41,74]` / `[255,122,0]`. Add `try/catch` + `XLSX` guard + `downloadBlob` delayed revoke (`L1857`). |
| **10** | [nbcs_2026_pipe_size_calculator.html](file:///media/shared/Code/meptech/nbcs_2026_pipe_size_calculator.html) | `docs/fixes/nbcs_2026_pipe_size_calculator.md` | Sanitize jsPDF Unicode (`·`, `—`, `→`, `✓`, `✗`) via `ExportUtils.sanitizePdfText()`. Add `try/catch` + CDN guards for `jsPDF` & `XLSX`. Use `ExportUtils.downloadBlob()` in `exportWord()` (fixes missing `appendChild`/`removeChild`/`revokeObjectURL`). |
| **11** | [nbc_2026_water_demand_calculator.html](file:///media/shared/Code/meptech/nbc_2026_water_demand_calculator.html) | `docs/fixes/nbc_2026_water_demand_calculator.md` | Preserve decimal values in CSV total (`replace(/[^0-9.]/g,'')` instead of stripping `.` at `L674`). Switch `exportCSV()` to `ExportUtils.downloadCsv()` (RFC 4180 quoting, OWASP formula-injection guard, `\uFEFF` UTF-8 BOM, CRLF, delayed `revokeObjectURL`). Wrap in `try/catch`. |
| **12** | [storm_sump_design_tool.html](file:///media/shared/Code/meptech/storm_sump_design_tool.html) | `docs/fixes/storm_sump_design_tool.md` | Alert user instead of silent `return` when `!window._designData` (L950, L1025). Switch `downloadCSV()` to `ExportUtils.downloadCsv()` (adds `\uFEFF` BOM for `m²`/`m³`, RFC 4180 quoting, formula-injection guard, delayed `revokeObjectURL`). Switch `downloadJSON()` to `ExportUtils.downloadBlob()`. Wrap in `try/catch`. |
| **13** | [ro_plant_sizing_calculator.html](file:///media/shared/Code/meptech/ro_plant_sizing_calculator.html) | `docs/fixes/ro_plant_sizing_calculator.md` | No file-export functions exist (Print / Save PDF only). Verify `@media print` hides nav/tabs cleanly, confirm zero errors, and document print-only status in `docs/fixes/ro_plant_sizing_calculator.md`. |
  // ---- 6. Diagram PNG (.png offscreen clone with logo badge) ----
  // spec: { canvasId, filename, missingMessage?, watermark?: 'corner'|'center'|'both' }
  exportPNG(spec) { ... },

---
  // ---- 7. Clipboard Text (HTTPS + file:/// fallback) ----
  // spec: { title, text, onSuccess?, onError? }
  async copyReport(spec) { ... },

## 5. Standardized Per-Tool Fix Document Template (`docs/fixes/<tool>.md`)
  // ---- Pure Shared Helpers (exposed for unit tests & internal reuse) ----
  sanitizePdfText(value) { ... },
  csvCell(value) { ... },
  toCsvString(rows) { ... },
  safeFilename(name, fallback = 'MEPTech_Report') { ... },
  safeSheetName(name, fallback = 'Sheet') { ... },
  wrapWordHtml(bodyHtml, title, cssText) { ... },
  downloadBlob(blob, filename) { ... },
  getJsPDF() { ... },
};
```

Every file in `docs/fixes/` will follow this structure:
### Shared Branding Defaults (Inside `ExportUtils`)
- **Primary Blue:** `#29599f` (`[41, 89, 159]` / ARGB `FF29599F`)
- **Accent Orange:** `#ff7a00` (`[255, 122, 0]` / ARGB `FFFF7A00`)
- **Deep Navy Ink:** `#12294a` (`[18, 41, 74]` / ARGB `FF12294A`)
- **Soft Ice Surface:** `#f3f6fa` (`[243, 246, 250]` / ARGB `FFF3F6FA`)
- **Border:** `#dde4ee` (`[221, 228, 238]` / ARGB `FFDDE4EE`)
- **Brand Name:** `'MEPTech Consultant'`
- **Logo Source:** `window.MEPTECH_LOGO` (loaded from `assets/js/meptech_logo_data.js`)

```markdown
# Export Fixes — <Tool Name> (`<filename>.html`)
---

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF / Word / Excel / CSV / JSON / PNG / Print / Clipboard
## 4. Implementation Task Breakdown

## Issues Found (Pre-Fix)
| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| Task | Scope | Key Actions |
|---|---|---|
| **1** | `assets/js/meptech_logo_data.js` | Generate once via Python directly from `assets/img/meptech-logo.png` (800×142, `data:image/png;base64,...`). Zero hand-editing, exact aspect ratio preserved. |
| **2** | `tests/export_utils.test.js` | Write TDD unit tests first for `sanitizePdfText`, `csvCell` (incl. OWASP injection + negative numbers), `toCsvString`, `safeFilename`, `safeSheetName`, `wrapWordHtml` (incl. Base64 logo img + `<!DOCTYPE html>`). Confirm failing before Task 3. |
| **3** | `assets/js/export_utils.js` | Implement the unified module (one function per format) with full error handling, CDN guards, delayed `URL.revokeObjectURL` (`1000ms`), and MEPTech logo watermarking. Run `node tests/export_utils.test.js` → 100% pass. |
| **4** | `assets/css/layout.css` + print footer | Add `.mep-print-watermark` (`display: none` on screen, subtle fixed bottom-right MEPTech logo in `@media print`) for print/Save-as-PDF pages (including `ro_plant_sizing_calculator.html`). |
| **5** | `nbcs_2026_drainage_calculator.html` + `docs/fixes/nbcs_2026_drainage_calculator.md` | Replace custom `exportPDF`/`exportWord`/`exportExcel` with `ExportUtils.exportPDF`/`exportWord({ format: 'docx' })`/`exportExcel`. Fixes `new jsPDF` crash, Unicode `—`, Word HTML wrapper, delayed `revokeObjectURL`, and `exportPrint()` active-tab restoration. |
| **6** | `ai_dm_plant_platform.html` + `docs/fixes/ai_dm_plant_platform.md` | Switch to `ExportUtils.exportPDF`/`exportWord`/`exportExcel`. Fixes Compliance `Bacterial` 9-vs-8 column mismatch, replaces old purple `#7c3aed`, adds guards/try-catch & watermark. |
| **7** | `water_softener_plant_designer.html` + `docs/fixes/water_softener_plant_designer.md` | Wrap boot `calculate()` inside `DOMContentLoaded` + guard `THREE`. Switch to `ExportUtils.exportPDF`/`exportWord`/`exportExcel` — replaces dark ink-wasting `#12294a` PDF page with crisp white page + MEPTech banner & subtle watermark, sanitizes Unicode, updates `#e6f3f5`. |
| **8** | `heat_pump_sizing_tool.html` + `docs/fixes/heat_pump_sizing_tool.md` | Wrap boot `init()` inside `DOMContentLoaded` + guard `Chart`. Switch `copyReport()` to `ExportUtils.copyReport()` (adds `file:///` fallback + MEPTech header banner + feedback). |
| **9** | `water_treatment_plant_designer.html` + `docs/fixes/water_treatment_plant_designer.md` | Switch to `ExportUtils.exportPDF`/`exportWord({ format: 'docx' })`/`exportExcel`/`exportPNG`. Fixes blank 3rd PDF page when `#threeCanvas` absent, full Word HTML wrapper, `#0d4a6e`/`#1976D2` colors, Unicode sanitization, `cnr_W` → `cwr_W` typo, and PNG corner logo badge. |
| **10** | `stp_design_calculator.html` + `docs/fixes/stp_design_calculator.md` | Add `jsPDF` + `jspdf-autotable` + `ExcelJS` CDNs. Replace popup `window.open` PDF & CSV-labelled-Excel with `ExportUtils.exportPDF`/`exportExcel`/`exportWord` (true `.xlsx` + watermarked `.pdf` + `.doc` with embedded logo). |
| **11** | `pump-head-calculator.html` + `docs/fixes/pump-head-calculator.md` | Switch to `ExportUtils.exportPDF`/`exportWord`/`exportExcel`. Fixes unsafe `window.jspdf` destructure, `designFlow === 0` `NaN`/`Infinity` in curve loop, old RGB colors (`[3,105,161]` / `[13,148,136]` / `[217,119,6]`). |
| **12** | `nbcs_2026_pipe_size_calculator.html` + `docs/fixes/nbcs_2026_pipe_size_calculator.md` | Switch to `ExportUtils.exportPDF`/`exportWord`/`exportExcel`. Fixes Unicode glyphs (`·`, `—`, `→`, `✓`, `✗`), missing `revokeObjectURL`, adds try/catch + watermark. |
| **13** | `nbc_2026_water_demand_calculator.html` + `docs/fixes/nbc_2026_water_demand_calculator.md` | Switch to `ExportUtils.exportCSV()`. Preserves decimal total (`.` no longer stripped), adds BOM, RFC 4180 quoting, OWASP formula-injection guard, MEPTech header/footer. |
| **14** | `storm_sump_design_tool.html` + `docs/fixes/storm_sump_design_tool.md` | Switch to `ExportUtils.exportCSV()` and `ExportUtils.exportJSON()`. Alerts on missing `_designData`, adds BOM for `m²`/`m³`, RFC 4180 quoting, OWASP guard, brand metadata. |
| **15** | `ro_plant_sizing_calculator.html` + `docs/fixes/ro_plant_sizing_calculator.md` | Add `.mep-print-watermark` footer element for Print / Save PDF, verify `@media print` hides nav/tabs cleanly, document print-only export status. |
| **16** | `docs/fixes/README.md` + Verification + Memory Docs | Create index of all 11 fix reports. Run `node tests/pipe_sizing_engine.test.js` + `node tests/export_utils.test.js`, static audit (0 bare `new jsPDF(`, 0 sync `revokeObjectURL`, 0 unguarded `clipboard.writeText`, 0 `defer` boot races, 0 legacy colors, `index-atomep.html` SHA-256 unchanged), update `docs/CURRENT_SPRINT.md`, `docs/REPO_CONTEXT.md`, and `docs/ai/*.md`. |

## Fixes Applied & Production Rationale
- Exact code/behavior change, why it's done this way in production, and link to `assets/js/export_utils.js` helper used.
*(Each of Tasks 5–14 also swaps the tool's `xlsx` CDN tag to `exceljs@4.4.0` where ExcelJS is used, or loads `exceljs@4.4.0` cleanly with `defer`.)*

## Before / After Verification
- Static check results, error-handling check, Unicode/encoding check, offline `file:///` check, manual smoke-test checklist.

## Known Limitations
- E.g. `html-docx-js` `altChunk` caveat in LibreOffice/Google Docs, or CDN requirement for client-side PDF/XLSX generation.
```

---

## 6. Final Verification Plan (Task 14)
## 5. Final Verification Checklist

1. Run **all Node unit tests**:
   - `node tests/pipe_sizing_engine.test.js` → 10/10 passed (zero regression to math engine).
   - `node tests/export_utils.test.js` → 100% passed.
2. Run **automated static verification** across all 11 calculators:
   - Every tool using `ExportUtils` includes `<script src="assets/js/export_utils.js"></script>` before its inline script.
   - Zero bare `new jsPDF(` calls (all route through `ExportUtils.getJsPDF()`).
   - Zero synchronous `URL.revokeObjectURL(` right after `.click()`.
   - Zero unguarded `navigator.clipboard.writeText(` calls.
   - Zero `defer` race conditions on top-level `init()`/`calculate()`.
   - Zero old `#7c3aed`, `#0d4a6e`, `#1976D2`, `#e6f3f5` export headers.
   - Confirm `docs/fixes/` contains all **11** per-tool fix documents + `docs/fixes/README.md` index.
   - Confirm `index-atomep.html` SHA-256 unchanged (`2429dfe0172eb38b46c97faf8a9ab50de9ddb025389ca0014f7c868d939331a6`).
3. **Update memory docs** (`docs/CURRENT_SPRINT.md`, `docs/ai/progress_and_sprints.md`, `docs/ai/system_architecture.md`, `docs/REPO_CONTEXT.md`).
4. **Live smoke-test checklist** (to verify each downloaded `.pdf`, `.xlsx`, `.doc`/`.docx`, `.csv`, `.json`, `.png` opens cleanly with zero console errors on both `http://127.0.0.1:5500` and `file:///`).
- [ ] `node tests/pipe_sizing_engine.test.js` → 10/10 passed.
- [ ] `node tests/export_utils.test.js` → 100% passed.
- [ ] `assets/js/meptech_logo_data.js` matches `assets/img/meptech-logo.png` bytes exactly.
- [ ] Every calculator using `ExportUtils` loads `assets/js/meptech_logo_data.js` and `assets/js/export_utils.js` in order before its inline script.
- [ ] Zero duplicated PDF/Word/Excel/CSV/JSON/PNG/Clipboard boilerplate left inside calculator HTML files (only declarative `spec` builders calling `ExportUtils.export*`).
- [ ] Zero bare `new jsPDF(`, zero unguarded `navigator.clipboard.writeText(`, zero sync `URL.revokeObjectURL(` after `.click()`, zero `defer` boot races, zero legacy colors (`#7c3aed`, `#0d4a6e`, `#1976D2`, `#e6f3f5`).
- [ ] `docs/fixes/` contains `README.md` + all 11 `<tool>.md` documents.
- [ ] `index-atomep.html` SHA-256 unchanged (`2429dfe0172eb38b46c97faf8a9ab50de9ddb025389ca0014f7c868d939331a6`).

---

## Ready for Review
## Ready for Your Review

No source code or tool files have been changed yet. Review the **3 Open Decisions in Section 2** (PDF Unicode strategy, Word `.docx` vs `.doc`, and STP Excel/PDF upgrade) plus the `assets/js/export_utils.js` design, and tell me how you'd like to proceed.
Please confirm:
1. **ExcelJS (`exceljs@4.4.0`, MIT/free CDN)** inside `ExportUtils.exportExcel()` so `.xlsx` files get a **real embedded MEPTech PNG logo** (since free SheetJS CE v0.18.5 blocks images).
2. **Watermark opacity** — `8%` centered watermark + crisp header logo thumbnail in PDF/Word/PNG (and bottom-right badge on diagrams + print pages) looks right?
3. **Execution mode** once approved: **Subagent-Driven** or **Inline Execution**?
