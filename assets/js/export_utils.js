/* ==========================================================================
   MEPTech Consultant — Unified Production Export Utilities (export_utils.js)
   One parameterized generator per format:
     - exportPDF(spec)    -> .pdf (jsPDF + autoTable + logo header + 8% watermark)
     - exportWord(spec)   -> .doc / .docx (full HTML5 + inline base64 logo + watermark)
     - exportExcel(spec)  -> .xlsx (ExcelJS + embedded PNG logo + MEPTech styling)
     - exportCSV(spec)    -> .csv (UTF-8 BOM + RFC 4180 + OWASP guard)
     - exportJSON(spec)   -> .json (brand metadata + pretty payload)
     - exportPNG(spec)    -> .png (offscreen canvas clone + logo badge/watermark)
     - copyReport(spec)   -> Clipboard API + file:/// execCommand fallback
   Works offline on file:/// and static hosts (Netlify).
   ========================================================================== */

(function (root) {
  'use strict';

  var BRAND = {
    name: 'MEPTech Consultant',
    blue: '#29599f',
    blueRgb: [41, 89, 159],
    blueArgb: 'FF29599F',
    blueDark: '#1f467f',
    orange: '#ff7a00',
    orangeRgb: [255, 122, 0],
    orangeArgb: 'FFFF7A00',
    navy: '#12294a',
    navyRgb: [18, 41, 74],
    navyArgb: 'FF12294A',
    ice: '#f3f6fa',
    iceArgb: 'FFF3F6FA',
    border: '#dde4ee',
    borderArgb: 'FFDDE4EE',
    muted: '#52627a'
  };

  function getLogo() {
    if (root && root.MEPTECH_LOGO && root.MEPTECH_LOGO.dataUrl) {
      return root.MEPTECH_LOGO;
    }
    return null;
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizePdfText(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/\u20b9/g, 'Rs.')
      .replace(/\u00b2/g, '2')
      .replace(/\u00b3/g, '3')
      .replace(/\u00b9/g, '1')
      .replace(/\u207b/g, '-')
      .replace(/\u2080/g, '0')
      .replace(/\u2081/g, '1')
      .replace(/\u2082/g, '2')
      .replace(/\u2083/g, '3')
      .replace(/\u2084/g, '4')
      .replace(/\u2264/g, '<=')
      .replace(/\u2265/g, '>=')
      .replace(/\u00d7/g, 'x')
      .replace(/\u00f7/g, '/')
      .replace(/\u00b7/g, '|')
      .replace(/\u2022/g, '*')
      .replace(/\u2013|\u2014/g, '-')
      .replace(/\u2192/g, '->')
      .replace(/\u2190/g, '<-')
      .replace(/\u2713|\u2714/g, 'OK')
      .replace(/\u2717|\u2718|\u2715/g, 'X')
      .replace(/\u00d8|\u00f8/g, 'Dia ')
      .replace(/\u03a3/g, 'Sum ')
      .replace(/\u03c0/g, 'pi')
      .replace(/\u0394/g, 'd')
      .replace(/\u00b0/g, ' deg ')
      .replace(/\u00bd/g, '1/2')
      .replace(/\u00be/g, '3/4')
      .replace(/\u00bc/g, '1/4')
      .replace(/\u2248/g, '~')
      .replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '');
  }

  function csvCell(value) {
    if (value === null || value === undefined) return '';
    var s = String(value);
    // Preserve pure numeric values (including negative decimals like -12.5)
    var isNumeric = /^-?\d+(\.\d+)?$/.test(s.trim());
    // OWASP CSV Formula Injection Mitigation
    if (!isNumeric && /^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    // RFC 4180 Quoting
    if (/[",\n\r]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function toCsvString(rows) {
    return (rows || []).map(function (row) {
      return (row || []).map(csvCell).join(',');
    }).join('\r\n');
  }

  function safeFilename(name, fallback) {
    var fb = fallback || 'MEPTech_Report';
    if (!name || !String(name).trim()) return fb;
    var cleaned = String(name)
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
    return cleaned || fb;
  }

  function ensureExt(filename, ext) {
    var clean = safeFilename(filename);
    var dotExt = ext.charAt(0) === '.' ? ext : '.' + ext;
    if (clean.toLowerCase().slice(-dotExt.length) === dotExt.toLowerCase()) {
      return clean;
    }
    return clean.replace(/\.[a-z0-9]{1,5}$/i, '') + dotExt;
  }

  function safeSheetName(name, fallback) {
    var fb = fallback || 'Sheet';
    if (!name || !String(name).trim()) return fb;
    var cleaned = String(name)
      .replace(/[?*[\]]/g, '')
      .replace(/[:\\/]/g, '_')
      .replace(/_+/g, '_')
      .replace(/\s+/g, ' ')
      .replace(/^[_ ]+|[_ ]+$/g, '')
      .slice(0, 31);
    return cleaned || fb;
  }

  function getJsPDF() {
    if (typeof window !== 'undefined') {
      if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
      if (typeof window.jsPDF === 'function') return window.jsPDF;
    }
    return null;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function defaultStamp() {
    try {
      return new Date().toLocaleString('en-IN');
    } catch (e) {
      return new Date().toISOString();
    }
  }

  /* --------------------------------------------------------------------------
     1. UNIFIED PDF GENERATOR — exportPDF(spec)
     Header banner with MEPTech logo plate + centered 8% watermark on every page
     -------------------------------------------------------------------------- */
  function exportPDF(spec) {
    try {
      var JsPDFCtor = getJsPDF();
      if (!JsPDFCtor) {
        alert('PDF library (jsPDF) is not loaded. Falling back to Print (Save as PDF).');
        if (typeof window !== 'undefined' && window.print) window.print();
        return false;
      }

      var logo = getLogo();
      var orientation = spec.orientation || 'p';
      var doc = new JsPDFCtor(orientation, 'mm', 'a4');
      var pageW = doc.internal.pageSize.getWidth();
      var pageH = doc.internal.pageSize.getHeight();
      var margin = spec.margin || 14;
      var contentW = pageW - margin * 2;
      var wmOpacity = typeof spec.watermarkOpacity === 'number' ? spec.watermarkOpacity : 0.08;

      // Header Banner (Royal Blue + Orange Rule + White Logo Plate)
      var bannerH = 26;
      doc.setFillColor(BRAND.blueRgb[0], BRAND.blueRgb[1], BRAND.blueRgb[2]);
      doc.rect(0, 0, pageW, bannerH, 'F');
      doc.setFillColor(BRAND.orangeRgb[0], BRAND.orangeRgb[1], BRAND.orangeRgb[2]);
      doc.rect(0, bannerH, pageW, 2, 'F');

      if (logo && logo.dataUrl) {
        var logoH = 9;
        var logoW = logoH * (logo.aspectRatio || 5.63);
        var platePadX = 3;
        var platePadY = 2;
        var plateX = pageW - margin - logoW - platePadX * 2;
        var plateY = (bannerH - logoH - platePadY * 2) / 2;
        doc.setFillColor(255, 255, 255);
        doc.rect(plateX, plateY, logoW + platePadX * 2, logoH + platePadY * 2, 'F');
        doc.addImage(logo.dataUrl, 'PNG', plateX + platePadX, plateY + platePadY, logoW, logoH);
      }

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(sanitizePdfText(spec.title || BRAND.name + ' Report'), margin, 11);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      var subText = spec.subtitle || (BRAND.name + ' | Generated: ' + defaultStamp());
      doc.text(sanitizePdfText(subText), margin, 17);
      doc.setFontSize(7.5);
      doc.text(sanitizePdfText(BRAND.name + '  |  Generated: ' + defaultStamp()), margin, 22);

      var y = bannerH + 10;

      // Meta lines
      if (spec.metaLines && spec.metaLines.length) {
        doc.setTextColor(BRAND.navyRgb[0], BRAND.navyRgb[1], BRAND.navyRgb[2]);
        doc.setFontSize(8.5);
        spec.metaLines.forEach(function (line) {
          doc.text(sanitizePdfText(line), margin, y);
          y += 4.5;
        });
        y += 2;
      }

      // KPI Strip
      if (spec.kpis && spec.kpis.length) {
        var count = spec.kpis.length;
        var gap = 3;
        var boxW = (contentW - gap * (count - 1)) / count;
        spec.kpis.forEach(function (kpi, idx) {
          var bx = margin + idx * (boxW + gap);
          doc.setFillColor(243, 246, 250);
          doc.rect(bx, y, boxW, 14, 'F');
          doc.setFillColor(BRAND.orangeRgb[0], BRAND.orangeRgb[1], BRAND.orangeRgb[2]);
          doc.rect(bx, y, 1.5, 14, 'F');
          doc.setTextColor(82, 98, 122);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(6.5);
          doc.text(sanitizePdfText(String(kpi.label || '').toUpperCase()), bx + 3.5, y + 4.5);
          doc.setTextColor(BRAND.navyRgb[0], BRAND.navyRgb[1], BRAND.navyRgb[2]);
          doc.setFontSize(10);
          doc.text(sanitizePdfText(kpi.value), bx + 3.5, y + 10.5);
        });
        y += 20;
      }

      // Table Sections
      var hasAutoTable = typeof doc.autoTable === 'function';
      (spec.sections || []).forEach(function (sec) {
        if (!sec) return;
        if (y > pageH - 36) {
          doc.addPage();
          y = 18;
        }
        if (sec.heading) {
          doc.setTextColor(BRAND.blueRgb[0], BRAND.blueRgb[1], BRAND.blueRgb[2]);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10.5);
          doc.text(sanitizePdfText(sec.heading), margin, y);
          doc.setDrawColor(BRAND.orangeRgb[0], BRAND.orangeRgb[1], BRAND.orangeRgb[2]);
          doc.setLineWidth(0.5);
          doc.line(margin, y + 1.5, margin + 22, y + 1.5);
          y += 4.5;
        }
        if (sec.note && !sec.body) {
          doc.setTextColor(82, 98, 122);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          var noteLines = doc.splitTextToSize(sanitizePdfText(sec.note), contentW);
          doc.text(noteLines, margin, y);
          y += noteLines.length * 4 + 4;
          return;
        }
        if (!hasAutoTable) {
          throw new Error('jspdf-autotable plugin is not loaded.');
        }
        var headRows = sec.head ? sec.head.map(function (r) { return r.map(sanitizePdfText); }) : [];
        var bodyRows = (sec.body || []).map(function (r) { return r.map(sanitizePdfText); });
        var footRows = sec.foot ? sec.foot.map(function (r) { return r.map(sanitizePdfText); }) : undefined;
        var headColor = sec.headColor || BRAND.blueRgb;

        var tableOpts = {
          startY: y,
          theme: sec.theme || 'grid',
          margin: { left: margin, right: margin, bottom: 18 },
          tableWidth: contentW,
          head: headRows,
          body: bodyRows,
          headStyles: { fillColor: headColor, textColor: [255, 255, 255], fontSize: (sec.styles && sec.styles.fontSize) || 8, fontStyle: 'bold' },
          styles: Object.assign({ fontSize: 8, textColor: BRAND.navyRgb, lineColor: [221, 228, 238], cellPadding: 2.2 }, sec.styles || {}),
          alternateRowStyles: { fillColor: [248, 250, 253] }
        };
        if (footRows) {
          tableOpts.foot = footRows;
          tableOpts.footStyles = { fillColor: BRAND.navyRgb, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 };
        }
        if (sec.columnStyles) tableOpts.columnStyles = sec.columnStyles;
        if (sec.didParseCell) tableOpts.didParseCell = sec.didParseCell;

        doc.autoTable(tableOpts);
        y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y + 10) + 7;
      });

      // Extra Canvas / Diagram Pages (skips missing canvases so no blank pages!)
      (spec.extraPages || []).forEach(function (ep) {
        var canvas = ep.canvasId && typeof document !== 'undefined' ? document.getElementById(ep.canvasId) : null;
        if (!canvas && ep.skipIfMissing !== false) return;
        if (!canvas) return;
        var imgData = canvas.toDataURL('image/png', 1.0);
        doc.addPage();
        doc.setTextColor(BRAND.blueRgb[0], BRAND.blueRgb[1], BRAND.blueRgb[2]);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(sanitizePdfText(ep.heading || 'Diagram'), pageW / 2, 16, { align: 'center' });
        var wMm = ep.widthMm || contentW;
        var hMm = ep.heightMm || (wMm * (canvas.height / Math.max(canvas.width, 1)));
        if (hMm > pageH - 42) {
          var scale = (pageH - 42) / hMm;
          hMm *= scale;
          wMm *= scale;
        }
        doc.addImage(imgData, 'PNG', (pageW - wMm) / 2, 22, wMm, hMm);
      });

      // Disclaimer Block
      if (spec.disclaimer) {
        if (y > pageH - 30) {
          doc.addPage();
          y = 18;
        }
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(82, 98, 122);
        var discLines = doc.splitTextToSize(sanitizePdfText('Disclaimer: ' + spec.disclaimer), contentW);
        doc.text(discLines, margin, y);
      }

      // Stamp Centered Low-Opacity MEPTech Watermark + Footer on EVERY Page
      var totalPages = doc.internal.getNumberOfPages();
      for (var p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        if (logo && logo.dataUrl && wmOpacity > 0) {
          var wmW = Math.min(pageW * 0.62, 130);
          var wmH = wmW / (logo.aspectRatio || 5.63);
          var wmX = (pageW - wmW) / 2;
          var wmY = (pageH - wmH) / 2;
          if (typeof doc.saveGraphicsState === 'function' && typeof doc.GState === 'function') {
            doc.saveGraphicsState();
            doc.setGState(new doc.GState({ opacity: wmOpacity }));
            doc.addImage(logo.dataUrl, 'PNG', wmX, wmY, wmW, wmH);
            doc.restoreGraphicsState();
          }
        }
        doc.setDrawColor(221, 228, 238);
        doc.setLineWidth(0.3);
        doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(108, 125, 150);
        var fText = spec.footerText || (BRAND.name + ' | Preliminary Engineering Calculation - Verify with Applicable IS/NBC Codes');
        doc.text(sanitizePdfText(fText), margin, pageH - 8);
        doc.text('Page ' + p + ' of ' + totalPages, pageW - margin, pageH - 8, { align: 'right' });
      }

      doc.save(ensureExt(spec.filename || spec.title, '.pdf'));
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportPDF] error:', err);
      alert('PDF export failed: ' + err.message + '\n\nFalling back to Print (Save as PDF).');
      if (typeof window !== 'undefined' && window.print) window.print();
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     2. UNIFIED WORD GENERATOR — exportWord(spec)
     Complete HTML5 document with inline base64 MEPTech logo + subtle print watermark
     Supports format: 'doc' (default, opens in Word & LibreOffice) or 'docx' (html-docx-js)
     -------------------------------------------------------------------------- */
  function wrapWordHtml(bodyHtml, title, extraCss, opts) {
    var options = opts || {};
    var logo = getLogo();
    var logoDataUrl = options.logoDataUrl || (logo ? logo.dataUrl : '');
    var subtitle = options.subtitle || '';
    var disclaimer = options.disclaimer || '';
    var footerText = options.footerText || (BRAND.name + ' - Verify all results against applicable IS/NBC codes before execution.');
    var headerLogo = logoDataUrl
      ? '<img src="' + logoDataUrl + '" alt="MEPTech Consultant" style="height:30px;width:auto;display:block;" />'
      : '<strong style="color:#29599f;font-size:15pt;">' + escapeHtml(BRAND.name) + '</strong>';
    var wmBlock = logoDataUrl
      ? '<div class="mep-wm"><img src="' + logoDataUrl + '" alt="" /></div>'
      : '';
    var footerLogo = logoDataUrl
      ? '<img src="' + logoDataUrl + '" alt="MEPTech" style="height:16px;width:auto;vertical-align:middle;margin-right:8px;opacity:0.75;" />'
      : '';

    return '<!DOCTYPE html>' +
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word" ' +
      'xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8">' +
      '<title>' + escapeHtml(title || BRAND.name + ' Report') + '</title>' +
      '<style>' +
      'body{font-family:Calibri,Arial,sans-serif;font-size:10.5pt;color:#12294a;line-height:1.45;margin:18pt;}' +
      '.mep-header{border-bottom:3px solid #ff7a00;padding-bottom:8pt;margin-bottom:14pt;}' +
      '.mep-header table{width:100%;border:none;border-collapse:collapse;margin:0;}' +
      '.mep-header td{border:none;padding:0;vertical-align:middle;}' +
      'h1{color:#29599f;font-size:18pt;margin:0 0 2pt 0;}' +
      'h2{color:#29599f;font-size:12.5pt;margin:16pt 0 6pt 0;border-left:5px solid #ff7a00;padding-left:8pt;}' +
      'table{border-collapse:collapse;width:100%;margin:6pt 0 10pt 0;font-size:9.5pt;}' +
      'th{background:#29599f;color:#ffffff;padding:5pt 6pt;border:1px solid #29599f;text-align:left;}' +
      'td{padding:4.5pt 6pt;border:1px solid #dde4ee;vertical-align:top;}' +
      'tr:nth-child(even) td{background:#f3f6fa;}' +
      '.mep-kpis{width:100%;border-collapse:separate;border-spacing:6pt 0;margin:8pt -6pt 12pt -6pt;}' +
      '.mep-kpis td{background:#f3f6fa;border:1px solid #dde4ee;border-left:4px solid #ff7a00;padding:6pt 8pt;}' +
      '.mep-kpi-lbl{font-size:7.5pt;color:#52627a;text-transform:uppercase;display:block;}' +
      '.mep-kpi-val{font-size:13pt;color:#12294a;font-weight:bold;}' +
      '.mep-note{background:#fff3e6;border-left:4px solid #ff7a00;padding:7pt 10pt;margin:6pt 0 10pt 0;font-size:9pt;}' +
      '.mep-disclaimer{background:#f3f6fa;border:1px solid #dde4ee;padding:8pt 10pt;margin-top:16pt;font-size:8.5pt;color:#52627a;}' +
      '.mep-footer{margin-top:16pt;padding-top:8pt;border-top:1px solid #dde4ee;font-size:8pt;color:#52627a;}' +
      '.mep-wm{position:fixed;top:45%;left:15%;width:70%;opacity:0.06;z-index:-1;pointer-events:none;text-align:center;}' +
      '.mep-wm img{width:100%;height:auto;}' +
      '@media print{.mep-wm{display:block;}}' +
      (extraCss || '') +
      '</style></head><body>' +
      wmBlock +
      '<div class="mep-header"><table><tr>' +
      '<td>' + headerLogo + '</td>' +
      '<td style="text-align:right;font-size:8.5pt;color:#52627a;">' +
      '<strong>' + escapeHtml(BRAND.name) + '</strong><br>' +
      (subtitle ? escapeHtml(subtitle) + '<br>' : '') +
      'Generated: ' + escapeHtml(defaultStamp()) +
      '</td></tr></table></div>' +
      bodyHtml +
      (disclaimer ? '<div class="mep-disclaimer"><strong>Disclaimer:</strong> ' + escapeHtml(disclaimer) + '</div>' : '') +
      '<div class="mep-footer">' + footerLogo + escapeHtml(footerText) + '</div>' +
      '</body></html>';
  }

  function exportWord(spec) {
    try {
      var body = '<h1>' + escapeHtml(spec.title || BRAND.name + ' Report') + '</h1>';
      if (spec.subtitle) {
        body += '<p style="color:#52627a;font-size:9.5pt;margin:0 0 8pt 0;">' + escapeHtml(spec.subtitle) + '</p>';
      }
      if (spec.metaLines && spec.metaLines.length) {
        body += '<p style="font-size:9pt;margin:0 0 10pt 0;">' + spec.metaLines.map(escapeHtml).join('<br>') + '</p>';
      }
      if (spec.kpis && spec.kpis.length) {
        body += '<table class="mep-kpis"><tr>';
        spec.kpis.forEach(function (kpi) {
          body += '<td><span class="mep-kpi-lbl">' + escapeHtml(kpi.label) + '</span>' +
            '<span class="mep-kpi-val">' + escapeHtml(kpi.value) + '</span></td>';
        });
        body += '</tr></table>';
      }
      (spec.sections || []).forEach(function (sec) {
        if (!sec) return;
        if (sec.heading) body += '<h2>' + escapeHtml(sec.heading) + '</h2>';
        if (sec.html) {
          body += sec.html;
        } else if (sec.head || sec.body) {
          body += '<table>';
          if (sec.head && sec.head.length) {
            sec.head.forEach(function (hRow) {
              body += '<tr>' + hRow.map(function (c) { return '<th>' + escapeHtml(c) + '</th>'; }).join('') + '</tr>';
            });
          }
          (sec.body || []).forEach(function (row) {
            body += '<tr>' + row.map(function (c) { return '<td>' + escapeHtml(c) + '</td>'; }).join('') + '</tr>';
          });
          if (sec.foot && sec.foot.length) {
            sec.foot.forEach(function (fRow) {
              body += '<tr style="background:#e8eef6;font-weight:bold;">' + fRow.map(function (c) { return '<td><strong>' + escapeHtml(c) + '</strong></td>'; }).join('') + '</tr>';
            });
          }
          body += '</table>';
        }
        if (sec.note) {
          body += '<div class="mep-note">' + escapeHtml(sec.note) + '</div>';
        }
      });

      var fullHtml = wrapWordHtml(body, spec.title, spec.extraCss, {
        subtitle: spec.subtitle,
        disclaimer: spec.disclaimer,
        footerText: spec.footerText
      });

      var reqFmt = (spec.format || 'doc').toLowerCase();
      if (reqFmt === 'docx' && typeof window !== 'undefined' && window.htmlDocx && typeof window.htmlDocx.asBlob === 'function') {
        var docxBlob = window.htmlDocx.asBlob(fullHtml);
        downloadBlob(docxBlob, ensureExt(spec.filename || spec.title, '.docx'));
        return true;
      }

      // Fallback or explicit .doc (opens cleanly in MS Word AND LibreOffice)
      var docBlob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
      downloadBlob(docBlob, ensureExt(spec.filename || spec.title, '.doc'));
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportWord] error:', err);
      alert('Word export failed: ' + err.message);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     3. UNIFIED EXCEL GENERATOR — exportExcel(spec)
     Uses ExcelJS (MIT, local assets/vendor/exceljs.min.js) to embed the real
     MEPTech PNG logo + royal-blue/orange styled headers + print footer.
     -------------------------------------------------------------------------- */
  async function exportExcel(spec) {
    try {
      var ExcelJSLib = (typeof window !== 'undefined' && window.ExcelJS) ? window.ExcelJS : null;
      if (!ExcelJSLib) {
        alert('Excel library (ExcelJS) is not loaded. Falling back to CSV.');
        var first = (spec.sheets && spec.sheets[0]) || { rows: [] };
        return exportCSV({
          filename: ensureExt(spec.filename || spec.title, '.csv'),
          title: spec.title,
          subtitle: spec.subtitle,
          metaLines: spec.metaLines,
          rows: first.rows || []
        });
      }

      var wb = new ExcelJSLib.Workbook();
      wb.creator = BRAND.name;
      wb.created = new Date();
      var logo = getLogo();
      var imgId = null;
      if (logo && logo.base64) {
        imgId = wb.addImage({ base64: logo.base64, extension: 'png' });
      }

      var usedNames = {};
      (spec.sheets || []).forEach(function (sheetSpec, sIdx) {
        var rawName = safeSheetName(sheetSpec.name, 'Sheet ' + (sIdx + 1));
        var name = rawName;
        var suffix = 2;
        while (usedNames[name.toLowerCase()]) {
          name = rawName.slice(0, 28) + '_' + suffix++;
        }
        usedNames[name.toLowerCase()] = true;

        var ws = wb.addWorksheet(name, {
          views: [{ showGridLines: true }]
        });
        ws.headerFooter = {
          oddFooter: '&L' + BRAND.name + '&RPage &P of &N'
        };

        var rows = sheetSpec.rows || [];
        var maxCols = Math.max(
          2,
          sheetSpec.colWidths ? sheetSpec.colWidths.length : 0,
          rows.reduce(function (m, r) { return Math.max(m, (r || []).length); }, 0)
        );

        // Top Branding Banner (Row 1: Logo + Title, Row 2: Subtitle/Timestamp, Row 3: Orange Rule)
        ws.getRow(1).height = sIdx === 0 ? 34 : 26;
        ws.getRow(2).height = 18;
        ws.getRow(3).height = 4;

        for (var c = 1; c <= maxCols; c++) {
          ws.getCell(1, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.blueArgb } };
          ws.getCell(2, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.iceArgb } };
          ws.getCell(3, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.orangeArgb } };
        }

        if (imgId !== null) {
          var logoH = sIdx === 0 ? 30 : 22;
          var logoW = Math.round(logoH * (logo.aspectRatio || 5.63));
          ws.addImage(imgId, {
            tl: { col: 0.1, row: 0.15 },
            ext: { width: logoW, height: logoH }
          });
        }

        var titleCol = maxCols >= 3 ? 2 : 2;
        ws.getCell(1, titleCol).value = sheetSpec.title || spec.title || BRAND.name;
        ws.getCell(1, titleCol).font = { name: 'Calibri', size: sIdx === 0 ? 14 : 12, bold: true, color: { argb: 'FFFFFFFF' } };
        ws.getCell(1, titleCol).alignment = { vertical: 'middle', horizontal: maxCols >= 3 ? 'right' : 'left' };
        if (maxCols > titleCol) {
          ws.mergeCells(1, titleCol, 1, maxCols);
        }

        ws.getCell(2, 1).value = (spec.subtitle ? spec.subtitle + ' | ' : '') + BRAND.name + ' | Generated: ' + defaultStamp();
        ws.getCell(2, 1).font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF52627A' } };
        ws.getCell(2, 1).alignment = { vertical: 'middle', horizontal: 'left' };
        if (maxCols > 1) ws.mergeCells(2, 1, 2, maxCols);

        // Blank spacer row 4
        var startRow = 5;
        rows.forEach(function (r, rIdx) {
          var excelRow = ws.getRow(startRow + rIdx);
          var arr = r || [];
          var isHeaderRow = Array.isArray(sheetSpec.headerRows)
            ? sheetSpec.headerRows.indexOf(rIdx) !== -1
            : (rIdx === 0 && arr.length >= 2);
          var isSectionRow = arr.length === 1 && typeof arr[0] === 'string' && arr[0].trim().length > 0 && arr[0] === arr[0].toUpperCase();

          arr.forEach(function (val, cIdx) {
            var cell = excelRow.getCell(cIdx + 1);
            var isRich = val !== null && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date);
            if (isRich && typeof val.formula === 'string') {
              cell.value = { formula: val.formula, result: val.result };
            } else if (isRich) {
              cell.value = val.value !== undefined ? val.value : null;
            } else {
              cell.value = val;
            }
            cell.font = {
              name: 'Calibri',
              size: 10,
              bold: isRich && !!val.bold,
              color: { argb: (isRich && val.fontColorArgb) || BRAND.navyArgb }
            };
            cell.border = {
              top: { style: 'thin', color: { argb: BRAND.borderArgb } },
              left: { style: 'thin', color: { argb: BRAND.borderArgb } },
              bottom: { style: 'thin', color: { argb: BRAND.borderArgb } },
              right: { style: 'thin', color: { argb: BRAND.borderArgb } }
            };
            if (isHeaderRow) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.blueArgb } };
              cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            } else if (isSectionRow) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.iceArgb } };
              cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: BRAND.blueArgb } };
            } else if (isRich && val.fillArgb) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: val.fillArgb } };
            } else if (!sheetSpec.skipDefaultStripe && rIdx % 2 === 1) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            }
            var numFmt = (isRich && val.numFmt) || (sheetSpec.colNumFmts && sheetSpec.colNumFmts[cIdx]);
            if (numFmt && !isHeaderRow && !isSectionRow) {
              cell.numFmt = numFmt;
            }
            if (isRich && (val.align || val.wrapText)) {
              cell.alignment = {
                horizontal: val.align || 'left',
                vertical: val.wrapText ? 'top' : 'middle',
                wrapText: !!val.wrapText
              };
            } else if (sheetSpec.wrapCols && sheetSpec.wrapCols.indexOf(cIdx) !== -1 && !isHeaderRow) {
              cell.alignment = { horizontal: 'left', vertical: 'top', wrapText: true };
            }
          });
          if (isSectionRow && maxCols > 1) {
            ws.mergeCells(startRow + rIdx, 1, startRow + rIdx, maxCols);
            excelRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND.iceArgb } };
          }
        });

        // Column widths (ensure col A fits compact logo cleanly)
        for (var ci = 0; ci < maxCols; ci++) {
          var specified = sheetSpec.colWidths && sheetSpec.colWidths[ci] ? sheetSpec.colWidths[ci] : 22;
          ws.getColumn(ci + 1).width = (ci === 0 && specified < 26) ? 26 : specified;
        }
      });

      var buffer = await wb.xlsx.writeBuffer();
      var blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      downloadBlob(blob, ensureExt(spec.filename || spec.title, '.xlsx'));
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportExcel] error:', err);
      alert('Excel export failed: ' + err.message);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     4. UNIFIED CSV GENERATOR — exportCSV(spec)
     UTF-8 BOM + RFC 4180 + OWASP Formula-Injection Guard + CRLF
     -------------------------------------------------------------------------- */
  function exportCSV(spec) {
    try {
      var allRows = [
        [BRAND.name + ' - ' + (spec.title || 'Engineering Calculation Report')],
        [spec.subtitle || '', 'Generated: ' + defaultStamp()]
      ];
      (spec.metaLines || []).forEach(function (line) {
        allRows.push(Array.isArray(line) ? line : [line]);
      });
      allRows.push([]);
      (spec.rows || []).forEach(function (r) { allRows.push(r); });
      if (spec.footerNote) {
        allRows.push([]);
        allRows.push([spec.footerNote]);
      }
      var csv = '\ufeff' + toCsvString(allRows);
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      downloadBlob(blob, ensureExt(spec.filename || spec.title, '.csv'));
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportCSV] error:', err);
      alert('CSV export failed: ' + err.message);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     5. UNIFIED JSON GENERATOR — exportJSON(spec)
     -------------------------------------------------------------------------- */
  function exportJSON(spec) {
    try {
      var payload = Object.assign({
        brand: { name: BRAND.name, logo: 'assets/img/meptech-logo.png' },
        tool: spec.tool || spec.title || BRAND.name,
        generated: new Date().toISOString()
      }, spec.data || {});
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      downloadBlob(blob, ensureExt(spec.filename || spec.tool || 'Report', '.json'));
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportJSON] error:', err);
      alert('JSON export failed: ' + err.message);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     6. UNIFIED DIAGRAM PNG EXPORTER — exportPNG(spec)
     Copies source canvas onto an offscreen canvas and stamps MEPTech logo badge
     -------------------------------------------------------------------------- */
  function exportPNG(spec) {
    try {
      var src = document.getElementById(spec.canvasId);
      if (!src) {
        alert(spec.missingMessage || 'Diagram not rendered yet. Open the diagram tab first.');
        return false;
      }
      var out = document.createElement('canvas');
      out.width = src.width;
      out.height = src.height;
      var ctx = out.getContext('2d');
      ctx.drawImage(src, 0, 0);

      var finish = function () {
        out.toBlob(function (blob) {
          if (!blob) {
            alert('Failed to generate PNG image.');
            return;
          }
          downloadBlob(blob, ensureExt(spec.filename || spec.canvasId, '.png'));
        }, 'image/png');
      };

      var logo = getLogo();
      if (!logo || !logo.dataUrl) {
        finish();
        return true;
      }
      var img = new Image();
      img.onload = function () {
        var mode = spec.watermark || 'corner';
        if (mode === 'center' || mode === 'both') {
          var cw = out.width * 0.48;
          var ch = cw / (logo.aspectRatio || 5.63);
          ctx.save();
          ctx.globalAlpha = 0.08;
          ctx.drawImage(img, (out.width - cw) / 2, (out.height - ch) / 2, cw, ch);
          ctx.restore();
        }
        if (mode === 'corner' || mode === 'both') {
          var bw = Math.min(180, Math.max(100, out.width * 0.19));
          var bh = bw / (logo.aspectRatio || 5.63);
          var pad = 8;
          var rx = out.width - bw - pad * 2 - 10;
          var ry = out.height - bh - pad * 2 - 10;
          ctx.save();
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx, ry, bw + pad * 2, bh + pad * 2);
          ctx.strokeStyle = '#dde4ee';
          ctx.lineWidth = 1;
          ctx.strokeRect(rx, ry, bw + pad * 2, bh + pad * 2);
          ctx.drawImage(img, rx + pad, ry + pad, bw, bh);
          ctx.restore();
        }
        finish();
      };
      img.onerror = finish;
      img.src = logo.dataUrl;
      return true;
    } catch (err) {
      console.error('[ExportUtils.exportPNG] error:', err);
      alert('PNG export failed: ' + err.message);
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     7. UNIFIED CLIPBOARD REPORT — copyReport(spec)
     Works on HTTPS, localhost, AND file:/// / HTTP via execCommand fallback
     -------------------------------------------------------------------------- */
  async function copyReport(spec) {
    var header = BRAND.name + (spec.title ? ' - ' + spec.title : '') + '\nGenerated: ' + defaultStamp() + '\n' + '='.repeat(48) + '\n\n';
    var fullText = header + (spec.text || '');
    var ok = false;
    var method = 'none';

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof window !== 'undefined' && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(fullText);
        ok = true;
        method = 'clipboard-api';
      } catch (e) {
        ok = false;
      }
    }
    if (!ok && typeof document !== 'undefined') {
      try {
        var ta = document.createElement('textarea');
        ta.value = fullText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) method = 'execCommand';
      } catch (e2) {
        ok = false;
      }
    }

    if (ok) {
      if (typeof spec.onSuccess === 'function') spec.onSuccess({ ok: true, method: method });
      else alert('Report copied to clipboard.');
    } else {
      if (typeof spec.onError === 'function') spec.onError({ ok: false, method: method });
      else alert('Could not copy report automatically. Please select and copy manually.');
    }
    return { ok: ok, method: method };
  }

  var ExportUtils = {
    BRAND: BRAND,
    exportPDF: exportPDF,
    exportWord: exportWord,
    exportExcel: exportExcel,
    exportCSV: exportCSV,
    exportJSON: exportJSON,
    exportPNG: exportPNG,
    copyReport: copyReport,
    escapeHtml: escapeHtml,
    sanitizePdfText: sanitizePdfText,
    csvCell: csvCell,
    toCsvString: toCsvString,
    safeFilename: safeFilename,
    safeSheetName: safeSheetName,
    wrapWordHtml: wrapWordHtml,
    downloadBlob: downloadBlob,
    getJsPDF: getJsPDF
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExportUtils;
  }
  if (root) {
    root.ExportUtils = ExportUtils;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
