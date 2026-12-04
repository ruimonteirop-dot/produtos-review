import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal, Label, PriceButton, EASE } from "./Base";
import { imgSrc } from "../../lib/api";
import { Link } from "react-router-dom";
import { formatScore } from "../../data/reviews";
import { useLang, t, withLang } from "../../lib/i18n";

const spanFor = (i, n) => {
  const size = Math.min(4, n - Math.floor(i / 4) * 4);
  const pos = i % 4;
  if (size === 4) return ["md:col-span-2 md:row-span-2", "md:col-span-2", "md:col-span-1", "md:col-span-1"][pos];
  if (size === 3) return ["md:col-span-2", "md:col-span-1", "md:col-span-1"][pos];
  if (size === 2) return "md:col-span-2";
  return "md:col-span-4";
};

const Card = ({ r, i, n }) => {
  const lang = useLang();
  const T = t(lang);
  const span = spanFor(i, n);
  const big = span.includes("row-span-2") || span.includes("col-span-4");
  return (
  <motion.article
    layout
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.6, ease: EASE }}
    data-testid={`review-card-${r.id}`}
    className={`group relative overflow-hidden rounded-[24px] bg-[var(--surface)] min-h-[320px] ${span}`}
  >
    {r.photos?.[0]?.src && <img src={imgSrc(r.photos[0].src)} alt={r.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105" />}
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
    <Link to={withLang(`/reviews/${r.slug}`, lang)} aria-label={`${T.readReview}: ${r.name}`} className="absolute inset-0 z-[1]" />
    <div className="absolute top-4 left-4 right-4 flex justify-between">
      <span className="rounded-full glass px-3 py-1 text-[11px] uppercase tracking-[0.16em]">{r.category}</span>
      {r.score != null && <span data-testid={`review-score-${r.id}`} className="rounded-full glass px-3 py-1 font-display text-sm">{formatScore(r.score)}</span>}
    </div>
    <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-3 text-white pointer-events-none">
      <div>
        <p className="text-xs text-white/80">{r.tag}</p>
        <h3 className={`font-display tracking-tight mt-1 ${big ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{r.name}</h3>
      </div>
      <span className="relative z-[2] pointer-events-auto"><PriceButton url={r.price_url} testId={`ver-preco-${r.id}`} dark={false} label={T.seePrice} /></span>
    </div>
  </motion.article>
  );
};

export const ReviewsGrid = ({ reviews }) => {
  const T = t(useLang());
  const ALL = "__all__";
  const [cat, setCat] = useState(ALL);
  const categories = [ALL, ...new Set(reviews.map((r) => r.category))];
  const list = cat === ALL ? reviews : reviews.filter((r) => r.category === cat);
  return (
    <section id="reviews" className="py-24 sm:py-36 border-t border-[var(--line)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-8 mb-12">
          <div>
            <Label n="02">{T.latestReviews}</Label>
            <h2 className="font-display tracking-[-0.03em] text-4xl sm:text-6xl mt-6 leading-[1.02]">{T.gridTitleA} <em className="font-serif text-[var(--muted)]">{T.gridTitleB}</em></h2>
          </div>
          <div data-testid="category-filter-buttons" className="flex gap-1 max-w-full overflow-x-auto whitespace-nowrap rounded-full border border-[var(--line)] p-1">
            {categories.map((c) => (
              <button key={c} data-testid={`filter-${c === ALL ? "todas" : c.toLowerCase()}`} onClick={() => setCat(c)} className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${cat === c ? "text-[var(--on-ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                {cat === c && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-[var(--ink)]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{c === ALL ? T.all : c}</span>
              </button>
            ))}
          </div>
        </Reveal>
        <motion.div layout data-testid="reviews-bento-grid" className="grid grid-cols-1 md:grid-cols-4 md:auto-rows-[300px] grid-flow-dense gap-4">
          <AnimatePresence>{list.map((r, i) => <Card key={r.id} r={r} i={i} n={list.length} />)}</AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
