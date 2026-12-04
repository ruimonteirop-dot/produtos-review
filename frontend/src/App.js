import "@/App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import Landing from "./pages/Landing";
import AdminLogin from "./pages/AdminLogin";
import AdminPanel from "./pages/AdminPanel";
import ReviewPage from "./pages/ReviewPage";
import { AuthProvider, RequireAdmin } from "./context/AuthContext";
import { langFromPath, preferredLang, stripLang, withLang } from "./lib/i18n";

// Mantém <html lang> certo e, na primeira página, leva o visitante para a língua preferida
// (escolha guardada ou língua do navegador). O Google não guarda preferências, por isso vê sempre cada URL tal como é.
function LangSync() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const lang = langFromPath(pathname);
  useEffect(() => { document.documentElement.lang = lang === "es" ? "es" : "pt-PT"; }, [lang]);
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const pref = preferredLang();
    if (pref && pref !== lang) navigate(withLang(stripLang(pathname), pref) + search + hash, { replace: true });
    // só na primeira página carregada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="bottom-center" richColors />
        <LangSync />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/reviews/:slug" element={<ReviewPage />} />
          <Route path="/es" element={<Landing />} />
          <Route path="/es/reviews/:slug" element={<ReviewPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<RequireAdmin><AdminPanel /></RequireAdmin>} />
        </Routes>
      </BrowserRouter>
      {/* Vercel Web Analytics: sem cookies; não conta as visitas ao painel /admin */}
      <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith("/admin") ? null : e)} />
    </AuthProvider>
  );
}

export default App;
