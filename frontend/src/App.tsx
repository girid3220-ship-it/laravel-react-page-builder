import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Globe,
  Layout,
  LogOut,
  Monitor,
  Save,
  Sparkles,
  Star,
} from "lucide-react";

interface FeatureCard {
  title: string;
  desc: string;
}

interface ReviewCard {
  author: string;
  role: string;
  quote: string;
}

interface PageSection {
  id: string;
  type: "hero" | "features" | "promo" | "testimonials";
  label: string;
  visible: boolean;
  heading?: string;
  subtext?: string;
  code?: string;
  items?: (FeatureCard | ReviewCard)[];
}

interface StorefrontConfig {
  id: number;
  slug: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_cta_url: string;
  hero_accent: string;
  sections: PageSection[];
  updated_at: string;
}

const TOKEN_KEY = "pagecraft_token";
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

const DEMO_PAGE: StorefrontConfig = {
  id: 1,
  slug: "home",
  seo_title: "Wentocart — Enterprise Laravel & React E-Commerce Engine",
  seo_description: "Configure banners, section ordering, and SEO tags dynamically through Laravel JSON Config API.",
  seo_keywords: "laravel cms, react storefront, prestashop connector, ecommerce",
  hero_badge: "SUMMER RELEASE 2026",
  hero_title: "Launch High-Converting Storefronts in Seconds",
  hero_subtitle: "Dynamically adjust banners, promo strips, block sequence, and SEO metadata without redeploying frontend code.",
  hero_cta_text: "Explore Modules",
  hero_cta_url: "https://wentocart.com",
  hero_accent: "#10b981",
  updated_at: new Date().toISOString(),
  sections: [
    { id: "hero", type: "hero", label: "Hero Banner", visible: true },
    {
      id: "promo",
      type: "promo",
      label: "Promo Banner Strip",
      visible: true,
      heading: "Flat 25% Off PrestaShop + Odoo Integration Bundle",
      subtext: "Valid through this Friday on annual developer licenses.",
      code: "WENTO25",
    },
    {
      id: "features",
      type: "features",
      label: "Feature Highlights",
      visible: true,
      items: [
        { title: "JSON Schema Driven", desc: "Every section reads cleanly from Laravel JSON config APIs." },
        { title: "Zero-Downtime Edits", desc: "Reorder blocks or toggle seasonal promos immediately." },
        { title: "Dynamic SEO Tags", desc: "Publish meta titles, descriptions, and OG fields in one click." },
      ],
    },
    {
      id: "testimonials",
      type: "testimonials",
      label: "Customer Reviews",
      visible: true,
      items: [
        { author: "Aarav Mehta", role: "VP Commerce", quote: "Our marketing team updates launch banners in 30 seconds now." },
        { author: "Sofia Lind", role: "Store Owner", quote: "Cleanest Laravel + React headless storefront builder we tried." },
      ],
    },
  ],
};

async function apiJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
  return data as T;
}

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    DEMO_MODE ? "demo-admin-session" : localStorage.getItem(TOKEN_KEY)
  );
  const [email, setEmail] = useState("admin@pagecraft.dev");
  const [password, setPassword] = useState("password123");
  const [viewMode, setViewMode] = useState<"studio" | "storefront">("studio");
  const [page, setPage] = useState<StorefrontConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  const notify = useCallback((ok: boolean, text: string) => setToast({ ok, text }), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadStorefront = useCallback(async () => {
    if (DEMO_MODE) {
      const saved = localStorage.getItem("pagecraft_demo_page");
      setPage(saved ? (JSON.parse(saved) as StorefrontConfig) : DEMO_PAGE);
      return;
    }
    const res = await apiJson<{ page: StorefrontConfig }>("/storefront");
    setPage(res.page);
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiJson<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      notify(true, "CMS Admin authenticated.");
    } catch (err) {
      notify(false, err instanceof Error ? err.message : "Login failed.");
    }
  };

  const quickDemoLogin = async () => {
    try {
      const res = await apiJson<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "admin@pagecraft.dev", password: "password123" }),
      });
      localStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      notify(true, "Signed in as CMS Admin.");
    } catch (err) {
      notify(false, err instanceof Error ? err.message : "Demo login failed.");
    }
  };

  const handleLogout = async () => {
    if (token) await apiJson("/auth/logout", { method: "POST" }, token).catch(() => undefined);
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    if (!page) return;
    const target = index + delta;
    if (target < 0 || target >= page.sections.length) return;
    const next = [...page.sections];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setPage({ ...page, sections: next });
  };

  const toggleSection = (index: number) => {
    if (!page) return;
    const next = page.sections.map((sec, idx) =>
      idx === index ? { ...sec, visible: !sec.visible } : sec
    );
    setPage({ ...page, sections: next });
  };

  const handleSave = async () => {
    if (!page || !token) return;
    setSaving(true);
    try {
      if (DEMO_MODE) {
        const updated = { ...page, updated_at: new Date().toISOString() };
        localStorage.setItem("pagecraft_demo_page", JSON.stringify(updated));
        setPage(updated);
        notify(true, "Storefront banner, section order, and SEO meta saved in live preview.");
        return;
      }
      const res = await apiJson<{ page: StorefrontConfig; message: string }>(
        "/admin/storefront",
        { method: "PUT", body: JSON.stringify(page) },
        token
      );
      setPage(res.page);
      notify(true, res.message);
    } catch (err) {
      notify(false, err instanceof Error ? err.message : "Failed to save configuration.");
    } finally {
      setSaving(false);
    }
  };

  if (!page) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">
        Loading PageCraft Storefront JSON...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <Layout className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-semibold text-sm">PageCraft Dynamic Banner &amp; Landing CMS</h1>
            <p className="text-[11px] text-slate-400">
              Laravel JSON Config API &bull; Instant Storefront Renderer &bull; SEO Meta Controls
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("studio")}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                viewMode === "studio" ? "bg-emerald-500 text-slate-950 font-semibold" : "text-slate-400"
              }`}
            >
              Split Editor
            </button>
            <button
              type="button"
              onClick={() => setViewMode("storefront")}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                viewMode === "storefront"
                  ? "bg-emerald-500 text-slate-950 font-semibold"
                  : "text-slate-400"
              }`}
            >
              Public Preview
            </button>
          </div>

          {token && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1.5 text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Publish Live"}
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </header>

      {toast && (
        <div
          className={`mx-5 mt-3 rounded-xl px-4 py-2 text-xs border ${
            toast.ok
              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
              : "bg-rose-500/10 text-rose-300 border-rose-500/30"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {viewMode === "studio" && (
          <aside className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/40 p-5 space-y-6 overflow-y-auto">
            {!token ? (
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 space-y-4">
                <h2 className="text-sm font-semibold">Admin CMS Login</h2>
                <form onSubmit={handleLogin} className="space-y-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-emerald-500 text-slate-950 font-semibold py-2 text-xs cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => void quickDemoLogin()}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 cursor-pointer"
                    >
                      1-Click Admin
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* Hero Banner Controls */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    1. Hero Banner Settings
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Badge Pill</label>
                      <input
                        type="text"
                        value={page.hero_badge}
                        onChange={(e) => setPage({ ...page, hero_badge: e.target.value })}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Accent Color</label>
                      <input
                        type="color"
                        value={page.hero_accent}
                        onChange={(e) => setPage({ ...page, hero_accent: e.target.value })}
                        className="w-full h-8 rounded-lg bg-slate-950 border border-slate-800 px-1 py-0.5 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={page.hero_title}
                      onChange={(e) => setPage({ ...page, hero_title: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Hero Subtitle</label>
                    <textarea
                      rows={2}
                      value={page.hero_subtitle}
                      onChange={(e) => setPage({ ...page, hero_subtitle: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CTA Button Text</label>
                    <input
                      type="text"
                      value={page.hero_cta_text}
                      onChange={(e) => setPage({ ...page, hero_cta_text: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* Section Order & Visibility */}
                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    2. Section Order &amp; Visibility
                  </h2>
                  <div className="space-y-2">
                    {page.sections.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-slate-500">0{idx + 1}</span>
                          <span className="text-xs font-medium">{sec.label}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === page.sections.length - 1}
                            className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSection(idx)}
                            className={`p-1 rounded cursor-pointer ${
                              sec.visible ? "text-emerald-400" : "text-slate-600"
                            }`}
                          >
                            {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SEO Meta Configuration */}
                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> 3. SEO Meta Config
                  </h2>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Meta Title</label>
                    <input
                      type="text"
                      value={page.seo_title}
                      onChange={(e) => setPage({ ...page, seo_title: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Meta Description</label>
                    <textarea
                      rows={2}
                      value={page.seo_description}
                      onChange={(e) => setPage({ ...page, seo_description: e.target.value })}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </>
            )}
          </aside>
        )}

        {/* Right: Instant Dynamic React Storefront Renderer */}
        <main
          className={`${
            viewMode === "studio" ? "lg:col-span-7" : "lg:col-span-12"
          } bg-slate-950 p-6 overflow-y-auto`}
        >
          <div className="max-w-4xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden shadow-2xl">
            {/* Browser Preview Bar showing live SEO Title */}
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <Monitor className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-mono truncate max-w-md">{page.seo_title}</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-emerald-400">
                Instant Preview
              </span>
            </div>

            <div className="p-6 space-y-8">
              {page.sections
                .filter((s) => s.visible)
                .map((sec) => {
                  if (sec.type === "hero") {
                    return (
                      <section
                        key={sec.id}
                        className="rounded-2xl p-8 border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-center space-y-4"
                      >
                        <span
                          style={{ borderColor: page.hero_accent, color: page.hero_accent }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium bg-slate-950/60"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> {page.hero_badge}
                        </span>
                        <h2 className="text-3xl font-bold text-white tracking-tight">
                          {page.hero_title}
                        </h2>
                        <p className="text-sm text-slate-300 max-w-xl mx-auto">
                          {page.hero_subtitle}
                        </p>
                        <div className="pt-2">
                          <a
                            href={page.hero_cta_url || "#"}
                            onClick={(e) => e.preventDefault()}
                            style={{ backgroundColor: page.hero_accent }}
                            className="inline-block rounded-xl text-slate-950 font-semibold px-6 py-2.5 text-sm"
                          >
                            {page.hero_cta_text}
                          </a>
                        </div>
                      </section>
                    );
                  }

                  if (sec.type === "features") {
                    const items = (sec.items ?? []) as FeatureCard[];
                    return (
                      <section key={sec.id} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1.5"
                          >
                            <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                            <p className="text-xs text-slate-400">{item.desc}</p>
                          </div>
                        ))}
                      </section>
                    );
                  }

                  if (sec.type === "promo") {
                    return (
                      <section
                        key={sec.id}
                        className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-emerald-300">{sec.heading}</p>
                          <p className="text-xs text-slate-300">{sec.subtext}</p>
                        </div>
                        {sec.code && (
                          <span className="font-mono text-xs px-3 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-emerald-300">
                            CODE: {sec.code}
                          </span>
                        )}
                      </section>
                    );
                  }

                  const reviews = (sec.items ?? []) as ReviewCard[];
                  return (
                    <section key={sec.id} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reviews.map((rev, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2"
                        >
                          <div className="flex gap-1 text-amber-400">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                          </div>
                          <p className="text-xs text-slate-300 italic">&ldquo;{rev.quote}&rdquo;</p>
                          <p className="text-[11px] font-semibold text-white">
                            {rev.author} <span className="text-slate-500">&bull; {rev.role}</span>
                          </p>
                        </div>
                      ))}
                    </section>
                  );
                })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
