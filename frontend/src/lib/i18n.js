import { useLocation } from "react-router-dom";

// Línguas do site. O português fica na raiz (/), o espanhol em /es.
export const LANGS = ["pt", "es"];
export const LANG_KEY = "myg-lang";

export const langFromPath = (pathname = "") => (pathname === "/es" || pathname.startsWith("/es/") ? "es" : "pt");
export const stripLang = (pathname = "/") => (langFromPath(pathname) === "es" ? pathname.slice(3) || "/" : pathname);
export const withLang = (path, lang) => (lang === "es" ? (path === "/" ? "/es" : `/es${path}`) : path);

export const useLang = () => langFromPath(useLocation().pathname);

export const savePref = (lang) => { try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* sem storage */ } };
export const readPref = () => { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } };

// Língua preferida: a escolha guardada, senão a do navegador (só espanhol muda o site).
export const preferredLang = () => {
  const saved = readPref();
  if (LANGS.includes(saved)) return saved;
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return nav.toLowerCase().startsWith("es") ? "es" : null;
};

// Junta a tradução por cima do texto em português; campos vazios ficam em português.
export const localize = (r, lang) => {
  if (!r || lang === "pt") return r;
  const t = r.translations?.[lang];
  if (!t) return r;
  const pick = (k) => (Array.isArray(t[k]) ? (t[k].length ? t[k] : r[k]) : t[k] || r[k]);
  const labels = t.photo_labels || [];
  return {
    ...r,
    name: pick("name"), category: pick("category"), tag: pick("tag"), summary: pick("summary"),
    body: pick("body"), pros: pick("pros"), cons: pick("cons"), specs: pick("specs"),
    photos: (r.photos || []).map((p, i) => ({ ...p, label: labels[i] || p.label })),
  };
};

const DICT = {
  pt: {
    nav: [["destaque", "Destaque"], ["reviews", "Reviews"], ["metodo", "Método"], ["clube", "Newsletter"]],
    latest: "Última review",
    heroKicker: "Testado em casa · Origem sempre indicada",
    heroLine1: "Reviews honestas,", heroLine2a: "sem", heroLine2b: "rodeios.",
    heroText: "Uso os produtos a sério, em casa, e digo-te se valem o preço. Nota, prós, contras e o link para a melhor oferta.",
    seeAll: "Ver todas as reviews", weekReview: "Review da semana", newReview: "Review nova", featuredAlt: "Produto em destaque",
    featuredTitleA: "Testei a sério.", featuredTitleB: "Conto como foi.",
    pros: "Prós", cons: "Contras", seePrice: "Ver preço", readFull: "Ler a review completa",
    giftShort: "Produto oferecido para teste. Contém links de afiliado.",
    latestReviews: "Últimas reviews", gridTitleA: "Testei, avaliei", gridTitleB: "e contei.", all: "Todas",
    readReview: "Ler a review",
    methodLabel: "Como eu avalio", methodTitleA: "Quatro regras,", methodTitleB: "tudo às claras.",
    methodText: "Todas as reviews seguem o mesmo caminho, da caixa ao veredicto. Assim comparas produtos com a mesma bitola.",
    method: [
      { n: "01", title: "Digo de onde vem", text: "Alguns produtos recebo gratuitamente para teste, outros compro. Cada review diz qual é o caso." },
      { n: "02", title: "Uso a sério", text: "Semanas na rotina real da casa antes de escrever uma única linha." },
      { n: "03", title: "Comparo", text: "Preço, qualidade e alternativas lado a lado. Vale o que custa?" },
      { n: "04", title: "Falo claro", text: "Nota de 0 a 10, prós, contras e um veredicto curto. Ninguém aprova o texto antes de sair." },
    ],
    marquee: ["Reviews honestas", "Testado em casa", "Origem sempre indicada", "Compra consciente", "Nota de 0 a 10", "Prós e contras"],
    nlTitleA: "A próxima review,", nlTitleB: "no teu e-mail.", nlText: "Só quando sai uma review nova. Sem spam.",
    nlPlaceholder: "o-teu@email.com", nlSending: "A enviar…", nlDone: "Subscrito", nlSubmit: "Subscrever",
    nlOk: "Pronto! Vais receber a próxima review.", nlErr: "Confirma o e-mail e tenta novamente.", nlOff: "Inscrição indisponível no momento.",
    disclosureGift: "Recebi este produto gratuitamente para teste. Ninguém reviu ou aprovou este texto antes da publicação.",
    disclosureAffiliate: "Como Associado da Amazon, recebo uma comissão pelas compras qualificadas feitas através dos links deste site, sem custo adicional para ti.",
    footerGift: "Alguns produtos são recebidos gratuitamente para teste, e isso é indicado em cada review.",
    rights: "Todos os direitos reservados.", panel: "Painel", backTop: "Voltar ao topo",
    notFound: "Esta review não existe ou foi retirada.",
    giftTop: "Produto oferecido para teste. ", hasAffiliate: "Contém links de afiliado", seeAmazon: "Ver preço na Amazon",
    liked: "Gostei", lessGood: "Menos bom", photos: "Fotos", photosNote: "Fotos próprias. Toca para ampliar.",
    specs: "Especificações", score: "Nota", transparency: "Transparência.", close: "Fechar",
    reviewTitle: (n) => `${n}: review`, reviewDesc: (n) => `Review do ${n}`,
    noLink: "Link de oferta ainda não configurado", noLinkDesc: "Adiciona o link da loja ou de afiliado no painel.",
    themeLight: "Mudar para modo claro", themeDark: "Mudar para modo escuro", langLabel: "Idioma",
  },
  es: {
    nav: [["destaque", "Destacado"], ["reviews", "Reviews"], ["metodo", "Método"], ["clube", "Newsletter"]],
    latest: "Última review",
    heroKicker: "Probado en casa · Origen siempre indicado",
    heroLine1: "Reviews honestas,", heroLine2a: "sin", heroLine2b: "rodeos.",
    heroText: "Uso los productos de verdad, en casa, y te digo si valen lo que cuestan. Nota, pros, contras y el enlace a la mejor oferta.",
    seeAll: "Ver todas las reviews", weekReview: "Review de la semana", newReview: "Review nueva", featuredAlt: "Producto destacado",
    featuredTitleA: "Lo he probado.", featuredTitleB: "Te cuento qué tal.",
    pros: "Pros", cons: "Contras", seePrice: "Ver precio", readFull: "Leer la review completa",
    giftShort: "Producto cedido para pruebas. Contiene enlaces de afiliado.",
    latestReviews: "Últimas reviews", gridTitleA: "Lo probé, lo evalué", gridTitleB: "y te lo cuento.", all: "Todas",
    readReview: "Leer la review",
    methodLabel: "Cómo evalúo", methodTitleA: "Cuatro reglas,", methodTitleB: "todo a la vista.",
    methodText: "Todas las reviews siguen el mismo camino, de la caja al veredicto. Así comparas productos con el mismo criterio.",
    method: [
      { n: "01", title: "Digo de dónde viene", text: "Algunos productos los recibo gratis para probarlos y otros los compro. Cada review indica cuál es el caso." },
      { n: "02", title: "Lo uso de verdad", text: "Semanas en la rutina real de casa antes de escribir una sola línea." },
      { n: "03", title: "Comparo", text: "Precio, calidad y alternativas, lado a lado. ¿Vale lo que cuesta?" },
      { n: "04", title: "Hablo claro", text: "Nota de 0 a 10, pros, contras y un veredicto breve. Nadie aprueba el texto antes de publicarlo." },
    ],
    marquee: ["Reviews honestas", "Probado en casa", "Origen siempre indicado", "Compra consciente", "Nota de 0 a 10", "Pros y contras"],
    nlTitleA: "La próxima review,", nlTitleB: "en tu correo.", nlText: "Solo cuando sale una review nueva. Sin spam.",
    nlPlaceholder: "tu@email.com", nlSending: "Enviando…", nlDone: "Suscrito", nlSubmit: "Suscribirme",
    nlOk: "¡Listo! Recibirás la próxima review.", nlErr: "Revisa el correo e inténtalo de nuevo.", nlOff: "Suscripción no disponible en este momento.",
    disclosureGift: "Recibí este producto gratis para probarlo. Nadie revisó ni aprobó este texto antes de publicarlo.",
    disclosureAffiliate: "Como Afiliado de Amazon, recibo una comisión por las compras que cumplan los requisitos hechas a través de los enlaces de esta web, sin coste adicional para ti.",
    footerGift: "Algunos productos se reciben gratis para probarlos, y se indica en cada review.",
    rights: "Todos los derechos reservados.", panel: "Panel", backTop: "Volver arriba",
    notFound: "Esta review no existe o se ha retirado.",
    giftTop: "Producto cedido para pruebas. ", hasAffiliate: "Contiene enlaces de afiliado", seeAmazon: "Ver precio en Amazon",
    liked: "Me gustó", lessGood: "Mejorable", photos: "Fotos", photosNote: "Fotos propias. Toca para ampliar.",
    specs: "Especificaciones", score: "Nota", transparency: "Transparencia.", close: "Cerrar",
    reviewTitle: (n) => `${n}: review en español`, reviewDesc: (n) => `Review de ${n}`,
    noLink: "Enlace de oferta aún no configurado", noLinkDesc: "Añade el enlace de la tienda o de afiliado en el panel.",
    themeLight: "Cambiar a modo claro", themeDark: "Cambiar a modo oscuro", langLabel: "Idioma",
  },
};

export const t = (lang) => DICT[lang] || DICT.pt;
export const useT = () => t(useLang());
