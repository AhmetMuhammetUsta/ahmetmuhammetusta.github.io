(() => {
  "use strict";

  const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urunler>
  <urun>
    <sku>ELK-1042</sku>
    <ad>USB-C 65W GaN Hızlı Şarj Adaptörü</ad>
    <kategori>Aksesuar</kategori>
    <alis>420.00</alis>
    <stok>34</stok>
  </urun>
  <urun>
    <sku>ELK-1088</sku>
    <ad>Örgülü USB-C 100W Kablo 2m</ad>
    <kategori>Aksesuar</kategori>
    <alis>115.50</alis>
    <stok>120</stok>
  </urun>
  <urun>
    <sku>OFS-2015</sku>
    <ad>Alüminyum Laptop Yükseltici Stand</ad>
    <kategori>Ofis</kategori>
    <alis>360.00</alis>
    <stok>18</stok>
  </urun>
  <urun>
    <sku>OFS-2044</sku>
    <ad>Ergonomik Dikey Kablosuz Mouse</ad>
    <kategori>Ofis</kategori>
    <alis>540.00</alis>
    <stok>0</stok>
  </urun>
  <urun>
    <sku>SES-3011</sku>
    <ad>ANC Kablosuz Kulak Üstü Kulaklık</ad>
    <kategori>Ses</kategori>
    <alis>1280.00</alis>
    <stok>7</stok>
  </urun>
  <urun>
    <sku>SES-3059</sku>
    <ad>USB Condenser Masaüstü Mikrofon</ad>
    <kategori>Ses</kategori>
    <alis>890.00</alis>
    <stok>2</stok>
  </urun>
  <urun>
    <sku>AG-4020</sku>
    <ad>Wi-Fi 6 Çift Bant Router AX3000</ad>
    <kategori>Ağ</kategori>
    <alis>1450.00</alis>
    <stok>11</stok>
  </urun>
  <urun>
    <sku>AG-4077</sku>
    <ad>8 Port Gigabit Metal Switch</ad>
    <kategori>Ağ</kategori>
    <alis>475.00</alis>
    <stok>0</stok>
  </urun>
</urunler>`;

  const DIFF_OLD = [
    { sku: "ELK-1042", name: "USB-C 65W GaN Şarj Adaptörü", price: 620.0, stock: 34 },
    { sku: "ELK-1088", name: "Örgülü USB-C 100W Kablo 2m", price: 179.9, stock: 120 },
    { sku: "OFS-2015", name: "Alüminyum Laptop Standı", price: 540.0, stock: 18 },
    { sku: "OFS-2044", name: "Ergonomik Dikey Mouse", price: 790.0, stock: 6 },
    { sku: "SES-3011", name: "ANC Kablosuz Kulaklık", price: 1890.0, stock: 12 },
    { sku: "SES-3059", name: "USB Masaüstü Mikrofon", price: 1320.0, stock: 0 },
    { sku: "AG-4020", name: "Wi-Fi 6 Router AX3000", price: 2150.0, stock: 11 },
    { sku: "AG-4077", name: "8 Port Gigabit Switch", price: 690.0, stock: 9 }
  ];

  const DIFF_NEW = [
    { sku: "ELK-1042", name: "USB-C 65W GaN Şarj Adaptörü", price: 695.0, stock: 29 },
    { sku: "ELK-1088", name: "Örgülü USB-C 100W Kablo 2m", price: 159.9, stock: 112 },
    { sku: "OFS-2015", name: "Alüminyum Laptop Standı", price: 540.0, stock: 18 },
    { sku: "OFS-2044", name: "Ergonomik Dikey Mouse", price: 790.0, stock: 0 },
    { sku: "SES-3011", name: "ANC Kablosuz Kulaklık", price: 2120.0, stock: 7 },
    { sku: "SES-3059", name: "USB Masaüstü Mikrofon", price: 1250.0, stock: 14 },
    { sku: "AG-4020", name: "Wi-Fi 6 Router AX3000", price: 2150.0, stock: 11 },
    { sku: "DEP-5012", name: "NVMe M.2 USB 3.2 Harici Kutu", price: 485.0, stock: 25 }
  ];

  const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
  const FORMULA_PREFIX = /^[=+\-@\t\r]/;
  const tlFmt = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function formatTL(val) {
    return `${tlFmt.format(val)} TL`;
  }

  function csvEscape(raw) {
    const str = String(raw ?? "");
    const safe = FORMULA_PREFIX.test(str) ? `'${str}` : str;
    if (/[",\r\n;]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }

  function downloadCsv(filename, headers, rows) {
    const lines = [
      headers.map(csvEscape).join(";"),
      ...rows.map((r) => r.map(csvEscape).join(";"))
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function makeCell(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function makeBadge(text, variant) {
    const span = document.createElement("span");
    span.className = `badge badge-${variant}`;
    span.textContent = text;
    return span;
  }

  /* Accessible Tabs */
  function initTabs() {
    const tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) =>
      document.querySelector(`[role="tabpanel"][aria-labelledby="${tab.id}"]`)
    );

    function activate(index, shouldFocus) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panel = panels[i];
        if (panel) {
          if (selected) {
            panel.removeAttribute("hidden");
            panel.tabIndex = 0;
          } else {
            panel.setAttribute("hidden", "until-found");
            panel.removeAttribute("tabindex");
          }
        }
      });
      if (shouldFocus) {
        tabs[index].focus();
      }
      tabs[index].scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i, false));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });

    panels.forEach((panel, i) => {
      if (!panel) return;
      panel.addEventListener("beforematch", () => activate(i, false));
    });
  }

  /* Demo 1: XML / CSV Supplier Feed Converter */
  function initXmlDemo() {
    const xmlInput = document.getElementById("xml-source");
    const fileInput = document.getElementById("xml-file");
    const marginInput = document.getElementById("xml-margin");
    const vatSelect = document.getElementById("xml-vat");
    const minStockInput = document.getElementById("xml-min-stock");
    const categorySelect = document.getElementById("xml-category");
    const formatSelect = document.getElementById("xml-format");
    const resetBtn = document.getElementById("xml-reset");
    const downloadBtn = document.getElementById("xml-download");
    const statusBox = document.getElementById("xml-status");
    const tbody = document.getElementById("xml-tbody");

    const kpiTotal = document.getElementById("xml-kpi-total");
    const kpiActive = document.getElementById("xml-kpi-active");
    const kpiFiltered = document.getElementById("xml-kpi-filtered");
    const kpiAvg = document.getElementById("xml-kpi-avg");

    if (!xmlInput || !tbody) return;
    xmlInput.value = SAMPLE_XML;

    let lastExportRows = [];
    let lastHeaders = [];

    function setStatus(msg, isError) {
      statusBox.textContent = msg;
      statusBox.className = `status-msg is-visible ${isError ? "is-error" : "is-ok"}`;
    }

    function clearStatus() {
      statusBox.textContent = "";
      statusBox.className = "status-msg";
    }

    function parseXml(raw) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(raw, "text/xml");
      if (doc.querySelector("parsererror")) {
        throw new Error("XML biçimi geçersiz. Etiketlerin doğru kapandığını kontrol edin.");
      }
      const nodes = Array.from(doc.querySelectorAll("urun, product, item"));
      return nodes.map((node, idx) => {
        const get = (tags, fallback = "") => {
          for (const t of tags) {
            const el = node.querySelector(t);
            if (el && el.textContent.trim()) return el.textContent.trim();
          }
          return fallback;
        };
        const rawPrice = get(["alis", "price", "fiyat"], "0").replace(",", ".");
        const rawStock = get(["stok", "stock", "adet"], "0");
        return {
          sku: get(["sku", "kod", "id"], `SKU-${idx + 1}`),
          name: get(["ad", "name", "title", "baslik"], "Adsız Ürün"),
          category: get(["kategori", "category"], "Genel"),
          cost: Math.max(0, Number.parseFloat(rawPrice) || 0),
          stock: Math.max(0, Number.parseInt(rawStock, 10) || 0)
        };
      });
    }

    function syncCategories(items) {
      const current = categorySelect.value;
      const cats = Array.from(new Set(items.map((i) => i.category))).sort((a, b) =>
        a.localeCompare(b, "tr")
      );
      categorySelect.textContent = "";
      const allOpt = document.createElement("option");
      allOpt.value = "ALL";
      allOpt.textContent = "Tüm Kategoriler";
      categorySelect.appendChild(allOpt);
      cats.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        categorySelect.appendChild(opt);
      });
      categorySelect.value = cats.includes(current) ? current : "ALL";
    }

    function render() {
      let items;
      try {
        items = parseXml(xmlInput.value);
        clearStatus();
      } catch (err) {
        setStatus(err.message, true);
        return;
      }

      syncCategories(items);

      const margin = Math.max(0, Math.min(300, Number.parseFloat(marginInput.value) || 0));
      const vat = Math.max(0, Math.min(50, Number.parseFloat(vatSelect.value) || 0));
      const minStock = Math.max(0, Number.parseInt(minStockInput.value, 10) || 0);
      const selectedCat = categorySelect.value;
      const format = formatSelect.value;

      const enriched = items.map((item) => {
        const net = item.cost * (1 + margin / 100);
        const sale = Math.round(net * (1 + vat / 100) * 100) / 100;
        const passed =
          item.stock >= minStock &&
          (selectedCat === "ALL" || item.category === selectedCat);
        return { ...item, sale, passed };
      });

      const active = enriched.filter((i) => i.passed);
      const avgSale = active.length
        ? active.reduce((acc, cur) => acc + cur.sale, 0) / active.length
        : 0;

      kpiTotal.textContent = String(enriched.length);
      kpiActive.textContent = String(active.length);
      kpiFiltered.textContent = String(enriched.length - active.length);
      kpiAvg.textContent = formatTL(avgSale);

      tbody.textContent = "";
      enriched.forEach((item) => {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell("th", item.sku));
        tr.appendChild(makeCell("td", item.name));
        tr.appendChild(makeCell("td", item.category));
        tr.appendChild(makeCell("td", formatTL(item.cost), "num"));
        tr.appendChild(makeCell("td", formatTL(item.sale), "num"));
        tr.appendChild(makeCell("td", String(item.stock), "num"));

        const statusTd = document.createElement("td");
        if (item.passed) {
          statusTd.appendChild(makeBadge("Aktarıma Hazır", "ok"));
        } else if (item.stock < minStock) {
          statusTd.appendChild(makeBadge("Stok Altı", "danger"));
        } else {
          statusTd.appendChild(makeBadge("Kategori Dışı", "muted"));
        }
        tr.appendChild(statusTd);
        tbody.appendChild(tr);
      });

      if (format === "trendyol") {
        lastHeaders = ["Barkod", "Urun Adi", "Kategori", "Stok Adedi", "Trendyol Satis Fiyati", "KDV Orani"];
        lastExportRows = active.map((i) => [i.sku, i.name, i.category, i.stock, i.sale.toFixed(2), vat]);
      } else if (format === "shopify") {
        lastHeaders = ["Variant SKU", "Title", "Type", "Variant Inventory Qty", "Variant Price"];
        lastExportRows = active.map((i) => [i.sku, i.name, i.category, i.stock, i.sale.toFixed(2)]);
      } else {
        lastHeaders = ["SKU", "Urun Adi", "Kategori", "Alis Fiyati", "Satis Fiyati (KDV Dahil)", "Stok"];
        lastExportRows = active.map((i) => [i.sku, i.name, i.category, i.cost.toFixed(2), i.sale.toFixed(2), i.stock]);
      }
    }

    [marginInput, vatSelect, minStockInput, categorySelect, formatSelect].forEach((el) =>
      el.addEventListener("input", render)
    );
    xmlInput.addEventListener("input", render);

    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (file.size > MAX_UPLOAD_BYTES) {
        setStatus("Dosya boyutu 2 MB sınırını aşıyor.", true);
        fileInput.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        xmlInput.value = String(reader.result || "");
        render();
        setStatus(`"${file.name}" yüklendi ve işlendi.`, false);
      };
      reader.onerror = () => setStatus("Dosya okunamadı.", true);
      reader.readAsText(file, "UTF-8");
    });

    resetBtn.addEventListener("click", () => {
      xmlInput.value = SAMPLE_XML;
      marginInput.value = "25";
      vatSelect.value = "20";
      minStockInput.value = "1";
      categorySelect.value = "ALL";
      formatSelect.value = "standard";
      fileInput.value = "";
      render();
      setStatus("Örnek tedarikçi kataloğu geri yüklendi.", false);
    });

    downloadBtn.addEventListener("click", () => {
      if (!lastExportRows.length) {
        setStatus("Dışa aktarılacak uygun ürün bulunamadı.", true);
        return;
      }
      downloadCsv(`katalog-${formatSelect.value}.csv`, lastHeaders, lastExportRows);
      setStatus(`${lastExportRows.length} ürün güvenli CSV olarak indirildi.`, false);
    });

    render();
  }

  /* Demo 2: Price & Stock Diff Tool */
  function initDiffDemo() {
    const tbody = document.getElementById("diff-tbody");
    const chips = Array.from(document.querySelectorAll("[data-diff-filter]"));
    const downloadBtn = document.getElementById("diff-download");
    const kpiUp = document.getElementById("diff-kpi-up");
    const kpiDown = document.getElementById("diff-kpi-down");
    const kpiOos = document.getElementById("diff-kpi-oos");
    const kpiNew = document.getElementById("diff-kpi-new");

    if (!tbody) return;

    const oldMap = new Map(DIFF_OLD.map((i) => [i.sku, i]));
    const newMap = new Map(DIFF_NEW.map((i) => [i.sku, i]));
    const allSkus = Array.from(new Set([...oldMap.keys(), ...newMap.keys()]));

    const records = allSkus.map((sku) => {
      const prev = oldMap.get(sku);
      const curr = newMap.get(sku);
      if (!prev && curr) {
        return {
          sku,
          name: curr.name,
          oldPrice: null,
          newPrice: curr.price,
          pct: null,
          stockText: `— → ${curr.stock}`,
          type: "new",
          label: "Yeni Ürün",
          variant: "info"
        };
      }
      if (prev && !curr) {
        return {
          sku,
          name: prev.name,
          oldPrice: prev.price,
          newPrice: null,
          pct: null,
          stockText: `${prev.stock} → —`,
          type: "removed",
          label: "Kaldırıldı",
          variant: "muted"
        };
      }
      const delta = curr.price - prev.price;
      const pct = prev.price > 0 ? (delta / prev.price) * 100 : 0;
      let type = "same";
      let label = "Değişmedi";
      let variant = "muted";

      if (prev.stock > 0 && curr.stock === 0) {
        type = "oos";
        label = "Stok Tükendi";
        variant = "danger";
      } else if (delta > 0.005) {
        type = "up";
        label = "Zam";
        variant = "warn";
      } else if (delta < -0.005) {
        type = "down";
        label = "İndirim";
        variant = "ok";
      }

      return {
        sku,
        name: curr.name,
        oldPrice: prev.price,
        newPrice: curr.price,
        pct,
        stockText: `${prev.stock} → ${curr.stock}`,
        type,
        label,
        variant
      };
    });

    kpiUp.textContent = String(records.filter((r) => r.type === "up").length);
    kpiDown.textContent = String(records.filter((r) => r.type === "down").length);
    kpiOos.textContent = String(records.filter((r) => r.type === "oos").length);
    kpiNew.textContent = String(records.filter((r) => r.type === "new").length);

    let activeFilter = "all";

    function render() {
      const visible =
        activeFilter === "all"
          ? records
          : records.filter((r) => r.type === activeFilter);

      tbody.textContent = "";
      visible.forEach((r) => {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell("th", r.sku));
        tr.appendChild(makeCell("td", r.name));
        tr.appendChild(makeCell("td", r.oldPrice === null ? "—" : formatTL(r.oldPrice), "num"));
        tr.appendChild(makeCell("td", r.newPrice === null ? "—" : formatTL(r.newPrice), "num"));

        let diffStr = "—";
        if (r.pct !== null) {
          const sign = r.pct > 0 ? "+" : "";
          diffStr = `${sign}%${r.pct.toFixed(1)}`;
        }
        tr.appendChild(makeCell("td", diffStr, "num"));
        tr.appendChild(makeCell("td", r.stockText, "num"));

        const statusTd = document.createElement("td");
        statusTd.appendChild(makeBadge(r.label, r.variant));
        tr.appendChild(statusTd);
        tbody.appendChild(tr);
      });
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.diffFilter || "all";
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        render();
      });
    });

    downloadBtn.addEventListener("click", () => {
      const rows = records.map((r) => [
        r.sku,
        r.name,
        r.oldPrice === null ? "" : r.oldPrice.toFixed(2),
        r.newPrice === null ? "" : r.newPrice.toFixed(2),
        r.pct === null ? "" : `${r.pct.toFixed(1)}%`,
        r.stockText,
        r.label
      ]);
      downloadCsv(
        "fiyat-stok-fark-raporu.csv",
        ["SKU", "Urun", "Eski Fiyat", "Yeni Fiyat", "Fark %", "Stok Degisimi", "Durum"],
        rows
      );
    });

    render();
  }

  /* Demo 3: Responsive Landing Viewport Toggle */
  function initLandingPreview() {
    const frame = document.getElementById("landing-preview-frame");
    const buttons = Array.from(document.querySelectorAll("[data-viewport]"));
    if (!frame || !buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.viewport;
        frame.classList.toggle("is-mobile", mode === "mobile");
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });
  }

  /* Demo 4: API / Webhook & Bot Flow Simulator */
  function initWebhookDemo() {
    const input = document.getElementById("webhook-input");
    const output = document.getElementById("webhook-output");
    const outputTitle = document.getElementById("webhook-output-title");
    const targetSelect = document.getElementById("webhook-target");
    const copyBtn = document.getElementById("webhook-copy");
    const statusBox = document.getElementById("webhook-status");
    const presets = Array.from(document.querySelectorAll("[data-webhook-preset]"));

    if (!input || !output) return;

    const PRESETS = {
      order: {
        event: "order.created",
        order_id: "TR-2026-8841",
        store: "Trendyol",
        customer: "A. Yılmaz",
        total_try: 1845.5,
        items: 3,
        city: "İzmir"
      },
      stock: {
        event: "inventory.low",
        sku: "SES-3059",
        product: "USB Condenser Mikrofon",
        remaining: 2,
        threshold: 5,
        warehouse: "Merkez Depo"
      },
      refund: {
        event: "order.refund_requested",
        order_id: "SH-2026-4410",
        store: "Shopify",
        amount_try: 695.0,
        reason: "Beden / model değişimi",
        status: "İnceleme bekliyor"
      }
    };

    function setStatus(msg, isError) {
      statusBox.textContent = msg;
      statusBox.className = `status-msg is-visible ${isError ? "is-error" : "is-ok"}`;
    }

    function clearStatus() {
      statusBox.textContent = "";
      statusBox.className = "status-msg";
    }

    function sqlLit(val) {
      if (typeof val === "number") return String(val);
      return `'${String(val ?? "").replace(/'/g, "''")}'`;
    }

    function render() {
      let data;
      try {
        data = JSON.parse(input.value);
        clearStatus();
      } catch {
        setStatus("JSON biçimi geçersiz. Tırnak ve virgülleri kontrol edin.", true);
        return;
      }

      const mode = targetSelect.value;
      const entries = Object.entries(data);

      if (mode === "telegram") {
        outputTitle.textContent = "Üretilen Telegram Bot Mesajı";
        const lines = [
          `[OTOMASYON BİLDİRİMİ]`,
          `Olay: ${data.event || "bilinmiyor"}`,
          "-------------------------",
          ...entries
            .filter(([k]) => k !== "event")
            .map(([k, v]) => `${k}: ${typeof v === "number" && k.includes("try") ? formatTL(v) : v}`)
        ];
        output.textContent = lines.join("\n");
      } else if (mode === "discord") {
        outputTitle.textContent = "Üretilen Discord Webhook JSON";
        const payload = {
          username: "Katalog & Sipariş Botu",
          embeds: [
            {
              title: `Olay: ${data.event || "webhook"}`,
              color: 1011282,
              fields: entries
                .filter(([k]) => k !== "event")
                .map(([k, v]) => ({ name: k, value: String(v), inline: true }))
            }
          ]
        };
        output.textContent = JSON.stringify(payload, null, 2);
      } else {
        outputTitle.textContent = "Üretilen Parametreli SQL Kayıt Sorgusu";
        const cols = entries.map(([k]) => k.replace(/[^a-zA-Z0-9_]/g, "_")).join(", ");
        const vals = entries.map(([, v]) => sqlLit(v)).join(", ");
        output.textContent = `INSERT INTO webhook_events (${cols})\nVALUES (${vals});`;
      }
    }

    presets.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.webhookPreset;
        if (!PRESETS[key]) return;
        input.value = JSON.stringify(PRESETS[key], null, 2);
        presets.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        render();
      });
    });

    input.addEventListener("input", render);
    targetSelect.addEventListener("change", render);

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(output.textContent || "");
        setStatus("Üretilen çıktı panoya kopyalandı.", false);
      } catch {
        setStatus("Kopyalama izni engellendi; metni seçip kopyalayabilirsiniz.", true);
      }
    });

    input.value = JSON.stringify(PRESETS.order, null, 2);
    render();
  }

  /* Demo 5: Responsive HTML Email Preview */
  function initEmailDemo() {
    const frame = document.getElementById("email-preview-frame");
    const buttons = Array.from(document.querySelectorAll("[data-email-viewport]"));
    const copyBtn = document.getElementById("email-copy");
    const statusBox = document.getElementById("email-status");
    if (!frame || !buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.emailViewport;
        frame.classList.toggle("is-mobile", mode === "mobile");
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });

    if (copyBtn && statusBox) {
      copyBtn.addEventListener("click", async () => {
        try {
          const res = await fetch("demo-email.html");
          const html = await res.text();
          await navigator.clipboard.writeText(html);
          statusBox.textContent = "Responsive HTML e-posta kodu panoya kopyalandı.";
          statusBox.className = "status-msg is-visible is-ok";
        } catch {
          statusBox.textContent = "HTML kodu kopyalanamadı; 'Tam Sayfa Aç' ile görüntüleyebilirsiniz.";
          statusBox.className = "status-msg is-visible is-error";
        }
      });
    }
  }

  initTabs();
  initXmlDemo();
  initDiffDemo();
  initLandingPreview();
  initWebhookDemo();
  initEmailDemo();
})();
