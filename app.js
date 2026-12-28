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
            panel.setAttribute("hidden", "");
            panel.removeAttribute("tabindex");
          }
        }
      });
      if (shouldFocus) {
        tabs[index].focus();
      }
      if (tablist.scrollWidth > tablist.clientWidth) {
        tabs[index].scrollIntoView({ block: "nearest", inline: "nearest" });
      }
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
      } else if (format === "woocommerce") {
        lastHeaders = ["SKU", "Name", "Categories", "Regular price", "Stock", "Tax status"];
        lastExportRows = active.map((i) => [i.sku, i.name, i.category, i.sale.toFixed(2), i.stock, "taxable"]);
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

  /* Demo 3: Excel / CSV Data Cleaner */
  function initCleanerDemo() {
    const sourceEl = document.getElementById("clean-source");
    const tbody = document.getElementById("clean-tbody");
    const statusBox = document.getElementById("clean-status");
    const resetBtn = document.getElementById("clean-reset");
    const downloadBtn = document.getElementById("clean-download");
    const ruleBtns = Array.from(document.querySelectorAll("[data-clean-rule]"));
    const kpiRaw = document.getElementById("clean-kpi-raw");
    const kpiValid = document.getElementById("clean-kpi-valid");
    const kpiRemoved = document.getElementById("clean-kpi-removed");
    const kpiFixed = document.getElementById("clean-kpi-fixed");

    if (!sourceEl || !tbody) return;

    const SAMPLE_DIRTY_CSV = [
      "Ad Soyad;Telefon;E-Posta;Sehir;Not",
      "  ahmet   YILMAZ ;0532 000 00 01; AHMET.YILMAZ@ORNEK.COM ;izmir;Kurumsal teklif",
      "ayşe demir;5330000002;ayse.demir@ornek.com;ANKARA;  Yeni müşteri  ",
      "  ahmet   YILMAZ ;+90 (532) 000-0001;ahmet.yilmaz@ornek.com;İZMİR;Tekrarlanan kayıt",
      "MEHMET  KAYA;905440000003;mehmet.kaya@ornek.com;istanbul;=CMD|' /C calc'!A0",
      "zeynep çelik;0505-000-00-04;zeynep.celik[at]ornek;bursa;Eksik e-posta",
      ";;;;",
      "burak şahin;0555 000 00 05;BURAK.SAHIN@ORNEK.COM;  antalya ;Toptan alım",
      "fatma arslan;5420000006;fatma.arslan@ornek.com;konya;+10% iskonto talebi"
    ].join("\n");

    const rules = {
      dedupe: true,
      phone: true,
      text: true,
      formula: true
    };

    let lastRows = [];

    function setStatus(msg, isError) {
      statusBox.textContent = msg;
      statusBox.className = `status-msg is-visible ${isError ? "is-error" : "is-ok"}`;
    }

    function toTitleCaseTR(str) {
      return str
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1).toLocaleLowerCase("tr-TR"))
        .join(" ");
    }

    function normalizeTrPhone(raw) {
      const digits = raw.replace(/\D/g, "");
      let local = digits;
      if (local.startsWith("90") && local.length === 12) local = local.slice(2);
      else if (local.startsWith("0") && local.length === 11) local = local.slice(1);
      if (local.length === 10 && local.startsWith("5")) {
        return `+90 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
      }
      return raw.trim();
    }

    function render() {
      const rawLines = sourceEl.value.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (rawLines.length < 2) {
        tbody.textContent = "";
        kpiRaw.textContent = "0";
        kpiValid.textContent = "0";
        kpiRemoved.textContent = "0";
        kpiFixed.textContent = "0";
        lastRows = [];
        return;
      }

      const dataLines = rawLines.slice(1);
      const sep = rawLines[0].includes(";") ? ";" : ",";
      const seen = new Set();
      let removedCount = 0;
      let fixedCells = 0;
      const cleaned = [];

      dataLines.forEach((line) => {
        const cols = line.split(sep).map((c) => c ?? "");
        if (cols.every((c) => !c.trim())) {
          removedCount += 1;
          return;
        }

        let name = cols[0] || "";
        let phone = cols[1] || "";
        let email = cols[2] || "";
        let city = cols[3] || "";
        let note = cols[4] || "";
        const flags = [];

        if (rules.text) {
          const n2 = toTitleCaseTR(name.replace(/\s+/g, " ").trim());
          if (n2 !== name) { fixedCells += 1; name = n2; }
          const e2 = email.trim().toLowerCase();
          if (e2 !== email) { fixedCells += 1; email = e2; }
          const c2 = toTitleCaseTR(city.replace(/\s+/g, " ").trim());
          if (c2 !== city) { fixedCells += 1; city = c2; }
          const nt2 = note.replace(/\s+/g, " ").trim();
          if (nt2 !== note) { fixedCells += 1; note = nt2; }
        }

        if (rules.phone) {
          const p2 = normalizeTrPhone(phone);
          if (p2 !== phone) {
            fixedCells += 1;
            phone = p2;
            flags.push("Telefon");
          }
        }

        if (rules.formula && FORMULA_PREFIX.test(note.trim())) {
          note = `'${note.trim()}`;
          fixedCells += 1;
          flags.push("Formül Korumalı");
        }

        const dedupeKey = `${phone.replace(/\D/g, "")}|${email.toLowerCase()}`;
        if (rules.dedupe && seen.has(dedupeKey)) {
          removedCount += 1;
          return;
        }
        seen.add(dedupeKey);

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        let badgeText = "Temiz";
        let badgeVariant = "ok";
        if (!emailValid) {
          badgeText = "E-Posta Kontrol";
          badgeVariant = "warn";
        } else if (flags.includes("Formül Korumalı")) {
          badgeText = "Formül Korumalı";
          badgeVariant = "info";
        } else if (flags.length) {
          badgeText = "Formatlandı";
          badgeVariant = "ok";
        }

        cleaned.push({ name, phone, email, city, note, badgeText, badgeVariant });
      });

      kpiRaw.textContent = String(dataLines.length);
      kpiValid.textContent = String(cleaned.length);
      kpiRemoved.textContent = String(removedCount);
      kpiFixed.textContent = String(fixedCells);

      tbody.textContent = "";
      cleaned.forEach((row, idx) => {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell("th", `#${String(idx + 1).padStart(2, "0")}`));
        tr.appendChild(makeCell("td", row.name));
        tr.appendChild(makeCell("td", row.phone, "num"));
        tr.appendChild(makeCell("td", row.email));
        tr.appendChild(makeCell("td", row.city));
        tr.appendChild(makeCell("td", row.note));
        const td = document.createElement("td");
        td.appendChild(makeBadge(row.badgeText, row.badgeVariant));
        tr.appendChild(td);
        tbody.appendChild(tr);
      });

      lastRows = cleaned.map((r) => [r.name, r.phone, r.email, r.city, r.note]);
    }

    ruleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.cleanRule;
        if (!(key in rules)) return;
        rules[key] = !rules[key];
        btn.setAttribute("aria-pressed", String(rules[key]));
        render();
      });
    });

    sourceEl.addEventListener("input", render);

    resetBtn.addEventListener("click", () => {
      sourceEl.value = SAMPLE_DIRTY_CSV;
      Object.keys(rules).forEach((k) => { rules[k] = true; });
      ruleBtns.forEach((b) => b.setAttribute("aria-pressed", "true"));
      render();
      setStatus("Örnek kirli veri seti yüklendi ve temizlendi.", false);
    });

    downloadBtn.addEventListener("click", () => {
      if (!lastRows.length) {
        setStatus("İndirilecek temiz kayıt bulunamadı.", true);
        return;
      }
      downloadCsv(
        "temizlenmis-kayitlar.csv",
        ["Ad Soyad", "Telefon", "E-Posta", "Sehir", "Not"],
        lastRows
      );
      setStatus(`${lastRows.length} temiz kayıt güvenli CSV olarak indirildi.`, false);
    });

    sourceEl.value = SAMPLE_DIRTY_CSV;
    render();
  }

  /* Demo 4: Responsive Landing Viewport Toggle */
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

  /* Demo 5: Web & WordPress Technical Audit */
  function initAuditDemo() {
    const sourceEl = document.getElementById("audit-source");
    const tbody = document.getElementById("audit-tbody");
    const statusBox = document.getElementById("audit-status");
    const copyBtn = document.getElementById("audit-copy");
    const presetBtns = Array.from(document.querySelectorAll("[data-audit-preset]"));
    const kpiScore = document.getElementById("audit-kpi-score");
    const kpiFail = document.getElementById("audit-kpi-fail");
    const kpiWarn = document.getElementById("audit-kpi-warn");
    const kpiPass = document.getElementById("audit-kpi-pass");

    if (!sourceEl || !tbody) return;

    const PRESETS = {
      broken: `<!DOCTYPE html>
<html>
<head>
  <title>Ürün</title>
  <script src="/wp-content/plugins/slider/heavy.js"></script>
  <script src="/wp-content/themes/shop/bundle.js"></script>
</head>
<body>
  <div style="padding:20px;color:#333">
    <h1 style="font-size:28px">Endüstriyel Klima</h1>
    <h1>Fiyat Teklifi</h1>
    <img src="urun-1.jpg">
    <img src="urun-2.jpg" alt="">
    <a href="https://example.com" target="_blank">Katalog</a>
  </div>
</body>
</html>`,
      optimized: `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Endüstriyel Klima &amp; Bakım — Kuzey Teknik</title>
  <meta name="description" content="Fabrika ve tesisler için periyodik chiller, VRF iklimlendirme ve 4 saat yerinde bakım çözümleri.">
  <script src="/assets/app.js" defer></script>
</head>
<body>
  <main>
    <h1>Endüstriyel İklimlendirme ve Periyodik Bakım</h1>
    <h2>Chiller ve VRF Çözümleri</h2>
    <img src="urun-1.webp" alt="Endüstriyel chiller ünitesi" width="800" height="520" loading="eager">
    <img src="urun-2.webp" alt="VRF dış ünite bakımı" width="800" height="520" loading="lazy">
    <a href="https://example.com" target="_blank" rel="noopener noreferrer">Kataloğu İncele</a>
  </main>
</body>
</html>`
    };

    let lastReportText = "";

    function setStatus(msg, isError) {
      statusBox.textContent = msg;
      statusBox.className = `status-msg is-visible ${isError ? "is-error" : "is-ok"}`;
    }

    function runAudit() {
      const parser = new DOMParser();
      const doc = parser.parseFromString(sourceEl.value, "text/html");
      const checks = [];

      const htmlLang = (doc.documentElement.getAttribute("lang") || "").trim();
      checks.push({
        name: "Dil Niteliği (lang)",
        area: "A11y / SEO",
        status: htmlLang ? "pass" : "warn",
        detail: htmlLang
          ? `HTML lang="${htmlLang}" tanımlı.`
          : `<html lang="tr"> eksik; ekran okuyucu ve arama motorları için eklenmeli.`
      });

      const viewport = doc.querySelector('meta[name="viewport"]');
      checks.push({
        name: "Mobil Viewport Meta",
        area: "Mobil / CWV",
        status: viewport ? "pass" : "fail",
        detail: viewport
          ? "Mobil ölçekleme meta etiketi mevcut."
          : 'meta[name="viewport"] eksik; mobilde sayfa taşar ve zoom bozulur.'
      });

      const titleText = (doc.querySelector("title")?.textContent || "").trim();
      const metaDesc = (doc.querySelector('meta[name="description"]')?.getAttribute("content") || "").trim();
      checks.push({
        name: "Title & Meta Açıklama",
        area: "SEO",
        status: titleText.length >= 15 && metaDesc.length >= 50 ? "pass" : titleText ? "warn" : "fail",
        detail:
          titleText.length >= 15 && metaDesc.length >= 50
            ? `Başlık (${titleText.length} krk) ve meta açıklama (${metaDesc.length} krk) uygun.`
            : `Başlık ${titleText.length} krk, meta açıklama ${metaDesc.length} krk; SEO için 30–60 krk başlık ve 120–155 krk açıklama önerilir.`
      });

      const h1Count = doc.querySelectorAll("h1").length;
      checks.push({
        name: "Tek H1 Başlık Yapısı",
        area: "SEO / A11y",
        status: h1Count === 1 ? "pass" : "fail",
        detail:
          h1Count === 1
            ? "Sayfada tek ana H1 başlığı kullanılmış."
            : `${h1Count} adet H1 bulundu; sayfada yalnızca 1 ana H1 olmalı.`
      });

      const imgs = Array.from(doc.querySelectorAll("img"));
      const missingAlt = imgs.filter((i) => !(i.getAttribute("alt") || "").trim()).length;
      const missingDim = imgs.filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).length;
      checks.push({
        name: "Görsel Alt & CLS Boyutu",
        area: "CWV / WP",
        status: imgs.length === 0 || (missingAlt === 0 && missingDim === 0) ? "pass" : missingDim > 0 ? "fail" : "warn",
        detail:
          imgs.length === 0
            ? "Analiz edilen kodda görsel etiketi yok."
            : missingAlt === 0 && missingDim === 0
            ? `${imgs.length} görselin tamamında alt, width ve height tanımlı (CLS güvenli).`
            : `${missingAlt} görselde alt eksik, ${missingDim} görselde width/height eksik (sayfa kayması / CLS riski).`
      });

      const blockingScripts = Array.from(doc.querySelectorAll("head script[src]")).filter(
        (s) => !s.hasAttribute("defer") && !s.hasAttribute("async") && s.getAttribute("type") !== "module"
      ).length;
      checks.push({
        name: "Render Engelleyen Script",
        area: "LCP / Hız",
        status: blockingScripts === 0 ? "pass" : "fail",
        detail:
          blockingScripts === 0
            ? "<head> içinde ilk çizimi kilitleyen harici JS yok."
            : `${blockingScripts} script defer/async olmadan <head> içinde; LCP süresini yavaşlatır.`
      });

      const unsafeLinks = Array.from(doc.querySelectorAll('a[target="_blank"]')).filter(
        (a) => !(a.getAttribute("rel") || "").toLowerCase().includes("noopener")
      ).length;
      checks.push({
        name: "Harici Bağlantı Güvenliği",
        area: "Güvenlik",
        status: unsafeLinks === 0 ? "pass" : "warn",
        detail:
          unsafeLinks === 0
            ? 'Tüm yeni sekme bağlantıları rel="noopener" korumalı.'
            : `${unsafeLinks} adet target="_blank" linkte rel="noopener noreferrer" eksik.`
      });

      const inlineStyles = doc.querySelectorAll("[style]").length;
      checks.push({
        name: "Inline CSS Temizliği",
        area: "Bakım / WP",
        status: inlineStyles === 0 ? "pass" : "warn",
        detail:
          inlineStyles === 0
            ? "Gereksiz inline style kalıntısı yok."
            : `${inlineStyles} öğede inline style var; harici CSS sınıflarına taşınmalı.`
      });

      const passCount = checks.filter((c) => c.status === "pass").length;
      const warnCount = checks.filter((c) => c.status === "warn").length;
      const failCount = checks.filter((c) => c.status === "fail").length;
      const score = Math.max(0, Math.round(((passCount + warnCount * 0.5) / checks.length) * 100));

      kpiScore.textContent = `${score} / 100`;
      kpiFail.textContent = String(failCount);
      kpiWarn.textContent = String(warnCount);
      kpiPass.textContent = String(passCount);

      tbody.textContent = "";
      checks.forEach((c) => {
        const tr = document.createElement("tr");
        tr.appendChild(makeCell("th", c.name));
        tr.appendChild(makeCell("td", c.area));
        tr.appendChild(makeCell("td", c.detail));
        const td = document.createElement("td");
        const label = c.status === "pass" ? "Geçti" : c.status === "warn" ? "Uyarı" : "Kritik";
        const variant = c.status === "pass" ? "ok" : c.status === "warn" ? "warn" : "danger";
        td.appendChild(makeBadge(label, variant));
        tr.appendChild(td);
        tbody.appendChild(tr);
      });

      lastReportText = [
        `Teknik Denetim Skoru: ${score}/100 (Kritik: ${failCount}, Uyarı: ${warnCount}, Geçti: ${passCount})`,
        ...checks.map((c) => `- [${c.status.toUpperCase()}] ${c.name} (${c.area}): ${c.detail}`)
      ].join("\n");
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.auditPreset;
        if (!PRESETS[key]) return;
        sourceEl.value = PRESETS[key];
        presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        runAudit();
      });
    });

    sourceEl.addEventListener("input", runAudit);

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(lastReportText);
        setStatus("Teknik denetim raporu panoya kopyalandı.", false);
      } catch {
        setStatus("Kopyalama izni engellendi.", true);
      }
    });

    sourceEl.value = PRESETS.broken;
    runAudit();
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

  /* Demo 7: Chrome MV3 Extension & Public HTML Extractor */
  function initExtensionDemo() {
    const sourceEl = document.getElementById("ext-source");
    const formatEl = document.getElementById("ext-format");
    const outputEl = document.getElementById("ext-output");
    const outputTitle = document.getElementById("ext-output-title");
    const statCount = document.getElementById("ext-stat-count");
    const statCols = document.getElementById("ext-stat-cols");
    const runBtn = document.getElementById("ext-run");
    const copyBtn = document.getElementById("ext-copy");
    const downloadBtn = document.getElementById("ext-download");
    const statusBox = document.getElementById("ext-status");
    const presetBtns = Array.from(document.querySelectorAll("[data-ext-preset]"));

    if (!sourceEl || !outputEl) return;

    const PRESETS = {
      products: `<section class="catalog">
  <article data-item>
    <h3 data-field="urun">USB-C 65W GaN Adaptör</h3>
    <span data-field="fiyat">695,00 TL</span>
    <span data-field="stok">Stokta (29)</span>
    <span data-field="kategori">Aksesuar</span>
  </article>
  <article data-item>
    <h3 data-field="urun">Alüminyum Laptop Standı</h3>
    <span data-field="fiyat">540,00 TL</span>
    <span data-field="stok">Stokta (18)</span>
    <span data-field="kategori">Ofis</span>
  </article>
  <article data-item>
    <h3 data-field="urun">ANC Kablosuz Kulaklık</h3>
    <span data-field="fiyat">2.120,00 TL</span>
    <span data-field="stok">Son 7 Adet</span>
    <span data-field="kategori">Ses</span>
  </article>
</section>`,
      directory: `<section class="directory">
  <div data-item>
    <strong data-field="firma">Kuzey Teknik Mühendislik</strong>
    <span data-field="sehir">İzmir</span>
    <span data-field="sektor">Endüstriyel İklimlendirme</span>
    <span data-field="durum">Aktif Tedarikçi</span>
  </div>
  <div data-item>
    <strong data-field="firma">Ege Lojistik Paketleme</strong>
    <span data-field="sehir">Manisa</span>
    <span data-field="sektor">Ambalaj &amp; Koli</span>
    <span data-field="durum">Aktif Tedarikçi</span>
  </div>
  <div data-item>
    <strong data-field="firma">Marmara Otomasyon A.Ş.</strong>
    <span data-field="sehir">Bursa</span>
    <span data-field="sektor">Sensör &amp; PLC</span>
    <span data-field="durum">Teklif Bekliyor</span>
  </div>
</section>`
    };

    let lastHeaders = [];
    let lastRows = [];

    function setStatus(msg, isError) {
      statusBox.textContent = msg;
      statusBox.className = `status-msg is-visible ${isError ? "is-error" : "is-ok"}`;
    }

    function extract(notify) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(sourceEl.value, "text/html");
      const cards = Array.from(doc.querySelectorAll("[data-item]"));
      const records = cards.map((card) => {
        const obj = {};
        card.querySelectorAll("[data-field]").forEach((node) => {
          const key = node.getAttribute("data-field") || "alan";
          obj[key] = node.textContent.replace(/\s+/g, " ").trim();
        });
        return obj;
      });

      const cols = Array.from(new Set(records.flatMap((r) => Object.keys(r))));
      lastHeaders = cols;
      lastRows = records.map((r) => cols.map((c) => r[c] || ""));

      statCount.textContent = String(records.length);
      statCols.textContent = String(cols.length);

      const fmt = formatEl.value;
      if (fmt === "json") {
        outputTitle.textContent = "Çıkarılan Yapılandırılmış JSON";
        outputEl.textContent = JSON.stringify(records, null, 2);
      } else if (fmt === "csv") {
        outputTitle.textContent = "Üretilen CSV Tablosu";
        const lines = [
          cols.map(csvEscape).join(";"),
          ...lastRows.map((row) => row.map(csvEscape).join(";"))
        ];
        outputEl.textContent = lines.join("\n");
      } else {
        outputTitle.textContent = "AI / LLM Yapılandırılmış Analiz Promptu";
        outputEl.textContent = [
          "Aşağıdaki çıkarılmış kayıtları fiyat/kategori bazında özetle ve eksik alanları listele:",
          "",
          JSON.stringify(records, null, 2)
        ].join("\n");
      }

      if (notify) {
        setStatus(`Sayfadan ${records.length} kayıt (${cols.length} alan) başarıyla ayrıştırıldı.`, false);
      }
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.extPreset;
        if (!PRESETS[key]) return;
        sourceEl.value = PRESETS[key];
        presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        extract(false);
      });
    });

    runBtn.addEventListener("click", () => extract(true));
    formatEl.addEventListener("change", () => extract(false));
    sourceEl.addEventListener("input", () => extract(false));

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(outputEl.textContent || "");
        setStatus("Çıkarılan veri panoya kopyalandı.", false);
      } catch {
        setStatus("Kopyalama izni engellendi.", true);
      }
    });

    downloadBtn.addEventListener("click", () => {
      if (!lastRows.length) {
        setStatus("İndirilecek çıkarılmış kayıt yok.", true);
        return;
      }
      downloadCsv("uzanti-veri-ciktisi.csv", lastHeaders, lastRows);
      setStatus(`${lastRows.length} kayıt güvenli CSV olarak indirildi.`, false);
    });

    sourceEl.value = PRESETS.products;
    extract(false);
  }

  /* Demo 8: Responsive HTML Email & B2B Catalog Preview */
  function initEmailDemo() {
    const frame = document.getElementById("email-preview-frame");
    const templateBtns = Array.from(document.querySelectorAll("[data-doc-template]"));
    const viewportBtns = Array.from(document.querySelectorAll("[data-email-viewport]"));
    const copyBtn = document.getElementById("email-copy");
    const openLink = document.getElementById("email-open-link");
    const statusBox = document.getElementById("email-status");
    if (!frame || !viewportBtns.length) return;

    const TEMPLATES = {
      email: {
        file: "demo-email.html",
        cls: "preview-email",
        label: "Responsive HTML e-posta"
      },
      catalog: {
        file: "demo-catalog.html",
        cls: "preview-catalog",
        label: "B2B katalog ve fiyat listesi"
      }
    };

    let activeTemplate = "email";
    let isMobile = false;

    function syncFrame() {
      const cfg = TEMPLATES[activeTemplate];
      frame.src = cfg.file;
      frame.className = `preview-frame ${cfg.cls}${isMobile ? " is-mobile" : ""}`;
      if (openLink) openLink.href = cfg.file;
    }

    templateBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.docTemplate;
        if (!TEMPLATES[key]) return;
        activeTemplate = key;
        templateBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        syncFrame();
      });
    });

    viewportBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        isMobile = btn.dataset.emailViewport === "mobile";
        frame.classList.toggle("is-mobile", isMobile);
        viewportBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });

    if (copyBtn && statusBox) {
      copyBtn.addEventListener("click", async () => {
        const cfg = TEMPLATES[activeTemplate];
        try {
          const res = await fetch(cfg.file);
          const html = await res.text();
          await navigator.clipboard.writeText(html);
          statusBox.textContent = `${cfg.label} HTML kodu panoya kopyalandı.`;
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
  initCleanerDemo();
  initLandingPreview();
  initAuditDemo();
  initWebhookDemo();
  initExtensionDemo();
  initEmailDemo();
})();
