/* Gera HTML estático (com SEO) para a página inicial e para cada review publicada,
 * em português (/, /reviews/...) e em espanhol (/es, /es/reviews/...).
 * Corre depois do "craco build". Variáveis:
 *   REACT_APP_BACKEND_URL  URL do backend (Render)
 *   SITE_URL               Domínio público do site, ex.: https://www.mygreviews.pt
 * Se o backend não responder, o build continua (fica só a SPA normal).
 */
const fs = require("fs");
const path = require("path");

const BUILD = path.join(__dirname, "..", "build");
const API = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
const SITE = (process.env.SITE_URL || process.env.REACT_APP_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` || "").replace(/\/$/, "");
const SITE_NAME = "Myg Reviews";
const AUTHOR = process.env.REVIEW_AUTHOR || "Miguel Peixoto";

const LANGS = {
  pt: {
    prefix: "", htmlLang: "pt-PT", ogLocale: "pt_PT",
    homeTitle: `${SITE_NAME} | Reviews honestas de produtos testados em casa`,
    homeDesc: "Reviews honestas de produtos testados em casa. Nota, prós, contras e o melhor preço, com a origem de cada produto sempre indicada.",
    homeH1: "reviews honestas de produtos testados em casa",
    reviewTitle: (n) => `${n}: review | ${SITE_NAME}`,
    reviewDesc: (n) => `Review do ${n}: prós, contras e se vale o preço.`,
    gift: "Recebi este produto gratuitamente para teste. Ninguém reviu ou aprovou este texto antes da publicação.",
    affiliate: "Como Associado da Amazon, recebo uma comissão pelas compras qualificadas feitas através dos links deste site, sem custo adicional para ti.",
    giftShort: "Produto oferecido para teste. Contém links de afiliado.", affShort: "Contém links de afiliado.",
    score: "Nota", liked: "Gostei", lessGood: "Menos bom", specs: "Especificações", price: "Ver preço na Amazon",
  },
  es: {
    prefix: "/es", htmlLang: "es", ogLocale: "es_ES",
    homeTitle: `${SITE_NAME} | Reviews honestas de productos probados en casa`,
    homeDesc: "Reviews honestas de productos probados en casa. Nota, pros, contras y el mejor precio, con el origen de cada producto siempre indicado.",
    homeH1: "reviews honestas de productos probados en casa",
    reviewTitle: (n) => `${n}: review en español | ${SITE_NAME}`,
    reviewDesc: (n) => `Review de ${n}: pros, contras y si vale lo que cuesta.`,
    gift: "Recibí este producto gratis para probarlo. Nadie revisó ni aprobó este texto antes de publicarlo.",
    affiliate: "Como Afiliado de Amazon, recibo una comisión por las compras que cumplan los requisitos hechas a través de los enlaces de esta web, sin coste adicional para ti.",
    giftShort: "Producto cedido para pruebas. Contiene enlaces de afiliado.", affShort: "Contiene enlaces de afiliado.",
    score: "Nota", liked: "Me gustó", lessGood: "Mejorable", specs: "Especificaciones", price: "Ver precio en Amazon",
  },
};

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s = "") => esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const abs = (src = "") => (/^https?:\/\//.test(src) ? src : src.startsWith("/api/") ? `${API}${src}` : `${SITE}${src}`);
const score = (v) => (v === null || v === undefined ? null : Number(v));
const pageUrl = (lang, p) => `${SITE}${LANGS[lang].prefix}${p === "/" && LANGS[lang].prefix ? "" : p}`;

// Igual a src/lib/i18n.js: a tradução por cima do português, campos vazios ficam em português.
function localize(r, lang) {
  if (lang === "pt") return r;
  const t = r.translations?.[lang];
  if (!t) return r;
  const pick = (k) => (Array.isArray(t[k]) ? (t[k].length ? t[k] : r[k]) : t[k] || r[k]);
  const labels = t.photo_labels || [];
  return {
    ...r, name: pick("name"), category: pick("category"), tag: pick("tag"), summary: pick("summary"),
    body: pick("body"), pros: pick("pros"), cons: pick("cons"), specs: pick("specs"),
    photos: (r.photos || []).map((p, i) => ({ ...p, label: labels[i] || p.label })),
  };
}
const hasLang = (r, lang) => lang === "pt" || Boolean(r.translations?.[lang]?.body);

function bodyHtml(text = "") {
  const out = []; let para = []; let list = null;
  const fp = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const fl = () => { if (list) { out.push(`<ul>${list.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>`); list = null; } };
  for (const raw of text.split("\n")) {
    const l = raw.trim();
    if (!l) { fp(); fl(); continue; }
    if (l.startsWith("### ")) { fp(); fl(); out.push(`<h3>${inline(l.slice(4))}</h3>`); continue; }
    if (l.startsWith("## ")) { fp(); fl(); out.push(`<h2>${inline(l.slice(3))}</h2>`); continue; }
    if (l.startsWith("- ")) { fp(); (list = list || []).push(l.slice(2)); continue; }
    fl(); para.push(l);
  }
  fp(); fl();
  return out.join("\n");
}

const ldJson = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

function jsonLd(r, url, lang) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: r.name,
    image: (r.photos || []).map((p) => abs(p.src)),
    description: r.summary || undefined,
    review: {
      "@type": "Review",
      name: `Review: ${r.name}`,
      url,
      inLanguage: LANGS[lang].htmlLang,
      author: { "@type": "Person", name: AUTHOR },
      datePublished: (r.created_at || "").slice(0, 10),
      dateModified: (r.updated_at || "").slice(0, 10),
      reviewBody: r.summary || undefined,
      positiveNotes: r.pros?.length ? { "@type": "ItemList", itemListElement: r.pros.map((name, i) => ({ "@type": "ListItem", position: i + 1, name })) } : undefined,
      negativeNotes: r.cons?.length ? { "@type": "ItemList", itemListElement: r.cons.map((name, i) => ({ "@type": "ListItem", position: i + 1, name })) } : undefined,
    },
  };
  const brand = (r.specs || []).find((s) => /marca/i.test(s.label));
  if (brand) data.brand = { "@type": "Brand", name: brand.value.split(" ")[0] };
  if (score(r.score) !== null) data.review.reviewRating = { "@type": "Rating", ratingValue: score(r.score), bestRating: 10, worstRating: 0 };
  return ldJson(data);
}

// <link rel="alternate" hreflang> para todas as línguas em que a página existe, mais x-default (português).
function alternates(p, langs) {
  if (!SITE) return "";
  const links = langs.map((l) => `<link rel="alternate" hreflang="${LANGS[l].htmlLang === "pt-PT" ? "pt" : l}" href="${esc(pageUrl(l, p))}" />`);
  links.push(`<link rel="alternate" hreflang="x-default" href="${esc(pageUrl("pt", p))}" />`);
  return links.join("\n        ");
}

function headFor({ lang, title, description, url, image, extra = "" }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    url ? `<link rel="canonical" href="${esc(url)}" />` : "",
    `<meta property="og:type" content="article" />`,
    `<meta property="og:locale" content="${LANGS[lang].ogLocale}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    url ? `<meta property="og:url" content="${esc(url)}" />` : "",
    image ? `<meta property="og:image" content="${esc(image)}" />` : "",
    `<meta name="twitter:card" content="summary_large_image" />`,
    extra,
  ].filter(Boolean).join("\n        ");
}

const S = "font-family:Onest,system-ui,sans-serif;max-width:760px;margin:0 auto;padding:120px 20px 60px;line-height:1.7;color:#111";

function reviewStatic(r, lang) {
  const L = LANGS[lang];
  const s = score(r.score);
  const home = L.prefix || "/";
  return `<div style="${S}">
<p><a href="${home}">Reviews</a> / ${esc(r.category)}</p>
<h1>${esc(r.name)}</h1>
${r.summary ? `<p>${esc(r.summary)}</p>` : ""}
<p>${r.vine ? L.giftShort : L.affShort}</p>
${s !== null ? `<p>${L.score}: ${s.toFixed(1)}/10</p>` : ""}
${r.photos?.[0] ? `<img src="${esc(r.photos[0].src.startsWith("/api/") ? abs(r.photos[0].src) : r.photos[0].src)}" alt="${esc(r.name)}" style="max-width:100%;height:auto" />` : ""}
${r.pros?.length ? `<h2>${L.liked}</h2><ul>${r.pros.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
${r.cons?.length ? `<h2>${L.lessGood}</h2><ul>${r.cons.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
${bodyHtml(r.body)}
${r.specs?.length ? `<h2>${L.specs}</h2><dl>${r.specs.map((x) => `<dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd>`).join("")}</dl>` : ""}
${r.price_url ? `<p><a href="${esc(r.price_url)}" rel="sponsored nofollow noopener">${L.price}</a></p>` : ""}
<p>${r.vine ? esc(L.gift) + " " : ""}${esc(L.affiliate)}</p>
</div>`;
}

function homeStatic(reviews, lang) {
  const L = LANGS[lang];
  return `<div style="${S}">
<h1>${SITE_NAME}: ${L.homeH1}</h1>
<ul>${reviews.map((r) => `<li><a href="${L.prefix}/reviews/${esc(r.slug)}">${esc(r.name)}</a>${r.summary ? `: ${esc(r.summary)}` : ""}</li>`).join("\n")}</ul>
</div>`;
}

function inject(template, lang, head, rootHtml) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, "").replace(/<meta name="description"[^>]*>/, "");
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${LANGS[lang].htmlLang}"`);
  html = html.replace("</head>", `        ${head}\n    </head>`);
  return html.replace('<div id="root"></div>', `<div id="root">${rootHtml}</div>`);
}

function write(rel, html) {
  const file = path.join(BUILD, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

(async () => {
  const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
  // Fallback limpo para as rotas da SPA (/admin, etc.)
  fs.writeFileSync(path.join(BUILD, "spa.html"), template);
  if (!API) { console.warn("[prerender] REACT_APP_BACKEND_URL não definido: a saltar."); return; }
  if (!SITE) console.warn("[prerender] SITE_URL não definido: canonical e imagens ficam sem domínio.");
  let reviews = [];
  try {
    const res = await fetch(`${API}/api/reviews`, { signal: AbortSignal.timeout(90000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    reviews = (await res.json()).filter((r) => r.slug);
  } catch (e) {
    console.warn(`[prerender] Não consegui obter as reviews (${e.message}). Build segue sem páginas estáticas.`);
    return;
  }

  const sitemap = [];
  for (const lang of Object.keys(LANGS)) {
    const L = LANGS[lang];
    const list = reviews.filter((r) => hasLang(r, lang)).map((r) => localize(r, lang));

    for (const r of list) {
      const p = `/reviews/${r.slug}`;
      const langs = Object.keys(LANGS).filter((l) => hasLang(reviews.find((x) => x.slug === r.slug), l));
      const url = SITE ? pageUrl(lang, p) : "";
      const head = headFor({
        lang, url, title: L.reviewTitle(r.name), description: r.summary || L.reviewDesc(r.name),
        image: r.photos?.[0] ? abs(r.photos[0].src) : "",
        extra: [jsonLd(r, url, lang), alternates(p, langs)].join("\n        "),
      });
      write(`${L.prefix.slice(1)}${L.prefix ? "/" : ""}reviews/${r.slug}.html`, inject(template, lang, head, reviewStatic(r, lang)));
      sitemap.push({ p, lang, langs, lastmod: (r.updated_at || "").slice(0, 10) });
    }

    const homeUrl = SITE ? pageUrl(lang, "/") : "";
    const homeHead = headFor({
      lang, url: homeUrl, title: L.homeTitle, description: L.homeDesc,
      image: list[0]?.photos?.[0] ? abs(list[0].photos[0].src) : "",
      extra: [
        SITE ? ldJson({ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, alternateName: ["MygReviews", `${SITE_NAME}: reviews`], url: `${SITE}/`, inLanguage: L.htmlLang }) : "",
        alternates("/", Object.keys(LANGS)),
      ].filter(Boolean).join("\n        "),
    });
    // pt -> build/index.html ; es -> build/es.html (servido em /es graças a cleanUrls)
    write(lang === "pt" ? "index.html" : `${L.prefix.slice(1)}.html`, inject(template, lang, homeHead, homeStatic(list, lang)));
    sitemap.unshift({ p: "/", lang, langs: Object.keys(LANGS) });
  }

  if (SITE) {
    const hl = (l) => (l === "pt" ? "pt" : l);
    const entry = (e) => [
      `  <url><loc>${pageUrl(e.lang, e.p)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}`,
      ...e.langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${hl(l)}" href="${pageUrl(l, e.p)}" />`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl("pt", e.p)}" />`,
      "  </url>",
    ].join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.map(entry).join("\n")}\n</urlset>\n`;
    fs.writeFileSync(path.join(BUILD, "sitemap.xml"), xml);
    fs.writeFileSync(path.join(BUILD, "robots.txt"), `User-agent: *\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`);
  }
  const es = reviews.filter((r) => hasLang(r, "es")).length;
  console.log(`[prerender] ${reviews.length} review(s) em português, ${es} em espanhol.`);
})();
