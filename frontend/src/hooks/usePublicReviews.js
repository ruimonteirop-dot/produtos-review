import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { localize, useLang } from "../lib/i18n";

export const usePublicReviews = () => {
  const lang = useLang();
  const [state, setState] = useState({ loading: true, reviews: [] });
  useEffect(() => {
    let alive = true;
    api.get("/reviews")
      .then((res) => alive && setState({ loading: false, reviews: Array.isArray(res.data) ? res.data : [] }))
      .catch(() => alive && setState({ loading: false, reviews: [] }));
    return () => { alive = false; };
  }, []);
  const reviews = state.reviews.map((r) => localize(r, lang));
  const featured = reviews.find((r) => r.featured) || reviews[0] || null;
  const others = reviews.filter((r) => r.id !== featured?.id);
  return { ...state, reviews, featured, others };
};
