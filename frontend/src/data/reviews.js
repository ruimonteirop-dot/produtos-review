export const SITE = {
  name: "Myg Reviews",
  handle: "@mygreviews",
  email: "reviewsmyg@gmail.com",
};

export const FALLBACK_PHOTO = "/products/ap25-hero.jpg";

// Textos da interface (PT/ES): ver src/lib/i18n.js

export const formatScore = (score) =>
  score === null || score === undefined || score === "" ? "–" : Number(score).toFixed(1);
