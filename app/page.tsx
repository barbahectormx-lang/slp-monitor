/*
SLP MONITOR — V2 lista para copiar y subir a Vercel
Stack: Next.js + TypeScript + Tailwind CSS
Sin dependencias externas. Sin lucide-react. Sin framer-motion.

MONTAJE DESDE CERO
1) Crear proyecto:
   npx create-next-app@latest slp-monitor --typescript --tailwind --eslint --app

2) Entrar al proyecto:
   cd slp-monitor

3) Reemplazar TODO el contenido de app/page.tsx con este archivo.

4) Ejecutar local:
   npm run dev

5) Abrir:
   http://localhost:3000

6) Subir a Vercel:
   - Crea un repositorio en GitHub.
   - Sube el proyecto.
   - Entra a vercel.com.
   - New Project.
   - Importa el repositorio.
   - Deploy.

NOTA
Esta V2 usa datos simulados con estructura preparada para fuentes reales:
RSS, cámaras públicas, feeds sociales abiertos y alertas por municipio.
*/

"use client";

import { useEffect, useMemo, useState } from "react";

type Severity = "bajo" | "medio" | "alto" | "critico";
type Category =
  | "Seguridad"
  | "Tráfico"
  | "Clima"
  | "Gobierno"
  | "Eventos"
  | "Economía"
  | "Redes"
  | "Emergencia";

type IconName =
  | "activity"
  | "alert"
  | "camera"
  | "clock"
  | "cloud"
  | "eye"
  | "flame"
  | "globe"
  | "map"
  | "news"
  | "radio"
  | "refresh"
  | "search"
  | "shield"
  | "trend"
  | "wifi"
  | "bolt"
  | "filter"
  | "city"
  | "play";

type NewsItem = {
  id: number;
  title: string;
  source: string;
  municipality: string;
  category: Category;
  severity: Severity;
  minutesAgo: number;
  summary: string;
};

type CameraItem = {
  id: number;
  name: string;
  municipality: string;
  status: "activa" | "externa" | "caida";
  description: string;
  url: string;
};

type Municipality = {
  name: string;
  x: number;
  y: number;
  activity: Severity;
  mentions: number;
};

const categories: (Category | "Todos")[] = [
  "Todos",
  "Seguridad",
  "Tráfico",
  "Clima",
  "Eventos",
  "Redes",
  "Gobierno",
  "Economía",
  "Emergencia",
];

const municipalities: Municipality[] = [
  { name: "SLP Capital", x: 47, y: 51, activity: "alto", mentions: 128 },
  { name: "Soledad", x: 52, y: 49, activity: "medio", mentions: 84 },
  { name: "Matehuala", x: 58, y: 19, activity: "medio", mentions: 43 },
  { name: "Ciudad Valles", x: 75, y: 48, activity: "alto", mentions: 91 },
  { name: "Rioverde", x: 63, y: 59, activity: "bajo", mentions: 27 },
  { name: "Tamazunchale", x: 83, y: 76, activity: "medio", mentions: 39 },
  { name: "Real de Catorce", x: 50, y: 14, activity: "bajo", mentions: 18 },
  { name: "Xilitla", x: 79, y: 70, activity: "alto", mentions: 66 },
  { name: "Villa de Reyes", x: 42, y: 60, activity: "bajo", mentions: 21 },
  { name: "Santa María del Río", x: 49, y: 65, activity: "medio", mentions: 34 },
  { name: "Tamuín", x: 79, y: 54, activity: "medio", mentions: 31 },
  { name: "Ébano", x: 83, y: 45, activity: "bajo", mentions: 19 },
];

const baseNews: NewsItem[] = [
  {
    id: 1,
    title: "Alta actividad vial al poniente de la capital",
    source: "Monitor local",
    municipality: "SLP Capital",
    category: "Tráfico",
    severity: "medio",
    minutesAgo: 3,
    summary: "Usuarios reportan carga vehicular en avenidas principales. Revisar rutas alternas.",
  },
  {
    id: 2,
    title: "Tendencia en redes por evento en Centro Histórico",
    source: "Redes públicas",
    municipality: "SLP Capital",
    category: "Redes",
    severity: "alto",
    minutesAgo: 8,
    summary: "Aumentan menciones sobre concentración de personas y actividad comercial en el centro.",
  },
  {
    id: 3,
    title: "Clima variable en zona Huasteca",
    source: "Clima abierto",
    municipality: "Ciudad Valles",
    category: "Clima",
    severity: "medio",
    minutesAgo: 14,
    summary: "Condiciones cambiantes durante la tarde. Posible incremento de humedad y nubosidad.",
  },
  {
    id: 4,
    title: "Movimiento turístico detectado en Xilitla",
    source: "Tracker turismo",
    municipality: "Xilitla",
    category: "Eventos",
    severity: "alto",
    minutesAgo: 21,
    summary: "Mayor conversación social relacionada con turismo, hospedaje y visitantes de fin de semana.",
  },
  {
    id: 5,
    title: "Actividad moderada en Soledad de Graciano Sánchez",
    source: "Monitor social",
    municipality: "Soledad",
    category: "Seguridad",
    severity: "medio",
    minutesAgo: 25,
    summary: "Se detectan menciones públicas relacionadas con movilidad y reportes vecinales.",
  },
  {
    id: 6,
    title: "Conversación económica por actividad comercial local",
    source: "Pulso social",
    municipality: "SLP Capital",
    category: "Economía",
    severity: "bajo",
    minutesAgo: 31,
    summary: "Señales de conversación sobre consumo, comercios y promociones en zona metropolitana.",
  },
];

const cameras: CameraItem[] = [
  {
    id: 1,
    name: "Centro Histórico SLP",
    municipality: "SLP Capital",
    status: "externa",
    description: "Webcam pública / enlace externo verificable.",
    url: "https://www.skylinewebcams.com/es/webcam/mexico/san-luis-potosi/san-luis-potosi/san-luis-potosi.html",
  },
  {
    id: 2,
    name: "San Luis Potosí — Webcams México",
    municipality: "SLP Capital",
    status: "externa",
    description: "Directorio público de cámaras disponibles.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
  },
  {
    id: 3,
    name: "Real de Catorce",
    municipality: "Real de Catorce",
    status: "externa",
    description: "Referencia turística / cámara pública cuando esté disponible.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
  },
  {
    id: 4,
    name: "Zona Huasteca",
    municipality: "Ciudad Valles",
    status: "externa",
    description: "Espacio preparado para cámara pública o enlace turístico regional.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
  },
];

const trendTerms = [
  "#SanLuisPotosí",
  "#SLP",
  "Centro Histórico",
  "Soledad",
  "Ciudad Valles",
  "Huasteca Potosina",
  "Xilitla",
  "Tráfico SLP",
  "Última Hora SLP",
  "Matehuala",
];

function severityClass(severity: Severity) {
  switch (severity) {
    case "critico":
      return "bg-red-500/20 text-red-200 border-red-400/30";
    case "alto":
      return "bg-orange-500/20 text-orange-200 border-orange-400/30";
    case "medio":
      return "bg-yellow-500/20 text-yellow-100 border-yellow-400/30";
    default:
      return "bg-emerald-500/15 text-emerald-100 border-emerald-400/25";
  }
}

function dotClass(severity: Severity) {
  switch (severity) {
    case "critico":
      return "bg-red-500 shadow-red-500/60";
    case "alto":
      return "bg-orange-400 shadow-orange-500/60";
    case "medio":
      return "bg-yellow-300 shadow-yellow-400/50";
    default:
      return "bg-emerald-400 shadow-emerald-400/50";
  }
}

function sideLineClass(category: Category) {
  switch (category) {
    case "Seguridad":
    case "Emergencia":
      return "border-l-red-400";
    case "Tráfico":
      return "border-l-yellow-300";
    case "Clima":
      return "border-l-sky-300";
    case "Eventos":
      return "border-l-fuchsia-300";
    case "Redes":
      return "border-l-emerald-300";
    default:
      return "border-l-white/25";
  }
}

function categoryIcon(category: Category): IconName {
  if (category === "Seguridad") return "shield";
  if (category === "Tráfico") return "activity";
  if (category === "Clima") return "cloud";
  if (category === "Redes") return "trend";
  if (category === "Emergencia") return "alert";
  if (category === "Eventos") return "bolt";
  return "news";
}

function getSystemStatus(total: number) {
  if (total >= 12) {
    return {
      label: "PICO DE ACTIVIDAD",
      tone: "border-red-400/35 bg-red-500/15 text-red-100",
      dot: "bg-red-400",
      glow: "bg-red-500/20",
    };
  }
  if (total >= 7) {
    return {
      label: "ACTIVIDAD MEDIA",
      tone: "border-yellow-400/35 bg-yellow-500/15 text-yellow-100",
      dot: "bg-yellow-300",
      glow: "bg-yellow-500/20",
    };
  }
  return {
    label: "EN VIVO",
    tone: "border-emerald-400/35 bg-emerald-500/15 text-emerald-100",
    dot: "bg-emerald-300",
    glow: "bg-emerald-500/20",
  };
}

function runSmokeTests() {
  const severityValues: Severity[] = ["bajo", "medio", "alto", "critico"];
  const severityResult = severityValues.every((value) => severityClass(value).length > 0);
  const dotResult = severityValues.every((value) => dotClass(value).length > 0);
  const categoryResult = ([
    "Seguridad",
    "Tráfico",
    "Clima",
    "Gobierno",
    "Eventos",
    "Economía",
    "Redes",
    "Emergencia",
  ] as Category[]).every((value) => categoryIcon(value).length > 0);
  const statusResult = [3, 8, 13].every((count) => getSystemStatus(count).label.length > 0);

  if (!severityResult || !dotResult || !categoryResult || !statusResult) {
    console.error("SLP Monitor V2 smoke tests failed", {
      severityResult,
      dotResult,
      categoryResult,
      statusResult,
    });
  }
}

export default function Page() {
  const [lastUpdate, setLastUpdate] = useState(6);
  const [selectedMunicipality, setSelectedMunicipality] = useState("Todos");
  const [selectedCategory, setSelectedCategory] = useState<Category | "Todos">("Todos");
  const [query, setQuery] = useState("");
  const [news, setNews] = useState<NewsItem[]>(baseNews);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    runSmokeTests();

    const tick = window.setInterval(() => {
      setLastUpdate((prev) => (prev >= 29 ? 1 : prev + 1));
      setPulse((prev) => !prev);
    }, 1000);

    const live = window.setInterval(() => {
      setNews((prev) => {
        const generated: NewsItem = {
          id: Date.now(),
          title: [
            "Nueva señal detectada en redes locales",
            "Actualización de actividad municipal",
            "Movimiento inusual de conversación pública",
            "Pico de menciones en zona metropolitana",
            "Nueva alerta visual generada por el sistema",
          ][Math.floor(Math.random() * 5)],
          source: "Tracker automático",
          municipality: ["SLP Capital", "Soledad", "Ciudad Valles", "Rioverde", "Xilitla", "Matehuala"][
            Math.floor(Math.random() * 6)
          ],
          category: ["Redes", "Tráfico", "Eventos", "Clima", "Seguridad"][
            Math.floor(Math.random() * 5)
          ] as Category,
          severity: ["bajo", "medio", "alto"][Math.floor(Math.random() * 3)] as Severity,
          minutesAgo: 1,
          summary: "El sistema detectó actividad reciente. Verificar fuente pública antes de publicar como confirmado.",
        };
        return [generated, ...prev.slice(0, 11)];
      });
      setLastUpdate(1);
    }, 16000);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(live);
    };
  }, []);

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const municipalityMatch = selectedMunicipality === "Todos" || item.municipality === selectedMunicipality;
      const categoryMatch = selectedCategory === "Todos" || item.category === selectedCategory;
      const queryMatch =
        !query ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.summary.toLowerCase().includes(query.toLowerCase()) ||
        item.municipality.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase());
      return municipalityMatch && categoryMatch && queryMatch;
    });
  }, [news, selectedMunicipality, selectedCategory, query]);

  const activeMunicipalities = municipalities.filter((m) => m.activity === "alto" || m.activity === "critico").length;
  const systemStatus = getSystemStatus(news.length);
  const topMunicipality = [...municipalities].sort((a, b) => b.mentions - a.mentions)[0];
  const highSignal = news.find((item) => item.severity === "alto" || item.severity === "critico") || news[0];
  const tickerItems = filteredNews.slice(0, 8).map((item) => `${item.category} · ${item.municipality}: ${item.title}`);
  const tickerText = tickerItems.length > 0 ? tickerItems.join("   •   ") : "Sin señales en este filtro";

  return (
    <main className="min-h-screen overflow-hidden bg-[#06070b] text-white">
      <div className="pointer-events-none fixed inset-0 opacity-70">
        <div className={`absolute left-[-10%] top-[-10%] h-[540px] w-[540px] rounded-full ${systemStatus.glow} blur-[150px]`} />
        <div className="absolute bottom-[-15%] right-[-10%] h-[640px] w-[640px] rounded-full bg-blue-500/10 blur-[160px]" />
        <div className="absolute left-[32%] top-[20%] h-[460px] w-[460px] rounded-full bg-fuchsia-500/10 blur-[170px]" />
      </div>

      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1680px] flex-col gap-4 p-4 lg:p-6">
        <header className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${systemStatus.tone}`}>
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${systemStatus.dot} opacity-75`} />
                  <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${systemStatus.dot}`} />
                </span>
                {systemStatus.label}
              </span>
              <span className="text-sm text-white/55">Última actualización hace {lastUpdate}s</span>
              <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs text-white/45">
                Fase de prueba visual
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">SLP Monitor</h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-white/60 md:text-base">
                  Experiencia visual en vivo para monitorear noticias, cámaras públicas, actividad social y señales municipales de San Luis Potosí.
                </p>
              </div>
              <button
                onClick={() => setLastUpdate(1)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15"
              >
                <Icon name="refresh" className="h-4 w-4" />
                Actualizar ahora
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-2">
            <Stat icon="map" label="Municipios activos" value={activeMunicipalities.toString()} />
            <Stat icon="news" label="Señales hoy" value={news.length.toString()} />
            <Stat icon="camera" label="Cámaras" value={cameras.length.toString()} />
            <Stat icon="radio" label="Tendencias" value={trendTerms.length.toString()} />
          </div>
        </header>

        <section className="grid gap-4 lg:grid-cols-4">
          <InsightCard icon="flame" title="Mayor actividad" value={topMunicipality.name} note={`${topMunicipality.mentions} menciones simuladas`} />
          <InsightCard icon="trend" title="Tendencia visible" value="Centro Histórico" note="Tema con mayor conversación" />
          <InsightCard icon="alert" title="Señal relevante" value={highSignal.category} note={highSignal.municipality} />
          <InsightCard icon="cloud" title="Lectura general" value="Variable" note="Clima y movilidad en revisión" />
        </section>

        <section className="grid flex-1 gap-4 xl:grid-cols-[350px_1fr_430px]">
          <aside className="space-y-4 xl:order-1">
            <Panel title="Cámaras públicas" icon="camera">
              <div className="space-y-3">
                {cameras.map((cam) => (
                  <a
                    key={cam.id}
                    href={cam.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group block overflow-hidden rounded-3xl border border-white/10 bg-black/25 transition hover:border-white/25 hover:bg-white/[0.07]"
                  >
                    <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.16),transparent_34%),linear-gradient(120deg,rgba(16,185,129,.18),rgba(59,130,246,.12),rgba(0,0,0,.35))] transition duration-500 group-hover:scale-110" />
                      <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-red-500/20 px-2.5 py-1 text-[10px] font-semibold text-red-100 ring-1 ring-red-300/25">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-300" />
                        LIVE
                      </div>
                      <div className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] uppercase text-white/65 ring-1 ring-white/10">
                        {cam.status}
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-black/35 backdrop-blur-md transition group-hover:scale-110">
                          <Icon name="play" className="h-6 w-6 text-white/75" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold">{cam.name}</h3>
                          <p className="mt-1 text-xs text-white/50">{cam.municipality}</p>
                        </div>
                        <Icon name="eye" className="h-4 w-4 text-white/40" />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-white/45">{cam.description}</p>
                    </div>
                  </a>
                ))}
              </div>
            </Panel>

            <Panel title="Conversación en redes" icon="trend">
              <div className="flex flex-wrap gap-2">
                {trendTerms.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term.replace("#", ""))}
                    className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/70 transition hover:bg-white/10"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </Panel>
          </aside>

          <section className="relative min-h-[640px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-4 shadow-2xl backdrop-blur-xl xl:order-2">
            <div className="absolute inset-0 opacity-30">
              <div className="h-full w-full bg-[linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:48px_48px]" />
            </div>

            <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Actividad en tiempo real</h2>
                <p className="text-xs text-white/50">Mapa visual preparado para conectar geodatos reales</p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/55">
                <Icon name="globe" className="h-4 w-4" />
                San Luis Potosí, MX
              </div>
            </div>

            <div className="relative z-10 h-[560px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#0c111d]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_48%_50%,rgba(34,197,94,.14),transparent_25%),radial-gradient(circle_at_75%_48%,rgba(249,115,22,.14),transparent_18%),radial-gradient(circle_at_55%_18%,rgba(234,179,8,.12),transparent_14%)]" />
              <div className="absolute left-[16%] top-[8%] h-[80%] w-[72%] rounded-[45%] border border-white/10 bg-white/[0.025]" />
              <div className="absolute left-[25%] top-[16%] h-[62%] w-[56%] rounded-[43%] border border-white/10" />
              <div className="absolute left-[33%] top-[26%] h-[42%] w-[40%] rounded-[44%] border border-white/10" />

              <svg className="absolute left-[12%] top-[4%] h-[88%] w-[78%] opacity-30" viewBox="0 0 600 520" fill="none">
                <path
                  d="M222 42L318 20L421 82L493 162L560 267L504 371L383 488L246 474L122 407L58 293L93 169L222 42Z"
                  stroke="rgba(255,255,255,.6)"
                  strokeWidth="2"
                  fill="rgba(255,255,255,.04)"
                />
                <path
                  d="M236 117L341 96L430 154L468 246L404 331L296 359L206 315L164 218L236 117Z"
                  stroke="rgba(255,255,255,.28)"
                  strokeWidth="1"
                />
              </svg>

              {municipalities.map((m) => (
                <button
                  key={m.name}
                  onClick={() => setSelectedMunicipality(m.name)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-left transition duration-300 hover:scale-110"
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                >
                  <span className={`relative flex h-4 w-4 rounded-full shadow-lg ${dotClass(m.activity)}`}>
                    {(m.activity === "alto" || pulse) && (
                      <span className={`absolute inset-0 animate-ping rounded-full ${dotClass(m.activity)} opacity-60`} />
                    )}
                  </span>
                  <span className="mt-2 block whitespace-nowrap rounded-xl border border-white/10 bg-black/60 px-2.5 py-1.5 text-[11px] text-white/75 backdrop-blur-md">
                    {m.name} · {m.mentions}
                  </span>
                </button>
              ))}

              <div className="absolute bottom-4 left-4 right-4 grid gap-3 md:grid-cols-3">
                <MiniSignal title="Actividad general" value={systemStatus.label} icon="flame" />
                <MiniSignal title="Verificación" value="Pendiente" icon="shield" />
                <MiniSignal title="Latencia visual" value={`${lastUpdate}s`} icon="wifi" />
              </div>
            </div>
          </section>

          <aside className="space-y-4 xl:order-3">
            <Panel title="Señales detectadas" icon="news">
              <div className="mb-3 grid gap-2 md:grid-cols-[1fr_auto]">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2">
                  <Icon name="search" className="h-4 w-4 text-white/35" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar señal..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                  />
                </div>
                <select
                  value={selectedMunicipality}
                  onChange={(e) => setSelectedMunicipality(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none"
                >
                  <option>Todos</option>
                  {municipalities.map((m) => (
                    <option key={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 rounded-full border px-3 py-2 text-xs transition ${
                      selectedCategory === category
                        ? "border-white/25 bg-white/15 text-white"
                        : "border-white/10 bg-black/20 text-white/50 hover:bg-white/10"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="max-h-[640px] space-y-3 overflow-y-auto pr-1">
                {filteredNews.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-3xl border border-l-4 border-white/10 bg-black/25 p-4 transition duration-300 hover:bg-white/[0.06] ${sideLineClass(item.category)}`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${severityClass(item.severity)}`}>
                        <Icon name={categoryIcon(item.category)} className="h-4 w-4" />
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-white/40">
                        <Icon name="clock" className="h-3.5 w-3.5" /> hace {item.minutesAgo} min
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold leading-5">{item.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-white/55">{item.summary}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-white/35">
                      <span>{item.source}</span>
                      <span>{item.municipality}</span>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          </aside>
        </section>

        <footer className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.055] px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-xs font-medium text-red-100">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
              ÚLTIMA HORA
            </span>
            <div className="relative flex-1 overflow-hidden whitespace-nowrap text-sm text-white/65">
              <div className="inline-block min-w-full animate-[ticker_42s_linear_infinite]">
                {tickerText}
              </div>
            </div>
          </div>
        </footer>

        <style jsx global>{`
          @keyframes ticker {
            0% {
              transform: translateX(100%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
        `}</style>
      </section>
    </main>
  );
}

function Panel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: IconName;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-4 shadow-2xl backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-white/90">
          <Icon name={icon} className="h-4 w-4" />
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function Stat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.055] p-4 shadow-xl backdrop-blur-xl">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-white/75">
        <Icon name={icon} className="h-5 w-5" />
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/45">{label}</p>
    </div>
  );
}

function InsightCard({ icon, title, value, note }: { icon: IconName; title: string; value: string; note: string }) {
  return (
    <div className="rounded-[1.6rem] border border-white/10 bg-white/[0.05] p-4 shadow-xl backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white/80">
          <Icon name={icon} className="h-5 w-5" />
        </div>
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
      </div>
      <p className="text-xs text-white/40">{title}</p>
      <p className="mt-1 text-lg font-semibold text-white/90">{value}</p>
      <p className="mt-1 text-xs text-white/45">{note}</p>
    </div>
  );
}

function MiniSignal({ title, value, icon }: { title: string; value: string; icon: IconName }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-3 backdrop-blur-md">
      <div className="mb-2 flex items-center gap-2 text-white/45">
        <Icon name={icon} className="h-4 w-4" />
      </div>
      <p className="text-xs text-white/40">{title}</p>
      <p className="text-sm font-semibold text-white/85">{value}</p>
    </div>
  );
}

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "activity":
      return <svg {...common}><path d="M22 12h-4l-3 8L9 4l-3 8H2" /></svg>;
    case "alert":
      return <svg {...common}><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>;
    case "camera":
      return <svg {...common}><path d="M14.5 4 16 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.5-3h5Z" /><circle cx="12" cy="13" r="3" /></svg>;
    case "clock":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "cloud":
      return <svg {...common}><path d="M12 3v2" /><path d="M5.6 5.6 7 7" /><path d="M3 12h2" /><path d="M19 12h2" /><path d="M17 7l1.4-1.4" /><path d="M8 16a4 4 0 1 1 7.5-2A3.5 3.5 0 1 1 16 21H8a3 3 0 1 1 0-6Z" /></svg>;
    case "eye":
      return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
    case "flame":
      return <svg {...common}><path d="M8.5 14.5A4.5 4.5 0 0 0 13 22a6 6 0 0 0 6-6c0-4-3-6-4-9-2 2-3 4-3 6-2-1-3-3-3-6-2 2-4 4.5-4 8a6 6 0 0 0 6 6" /></svg>;
    case "globe":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" /></svg>;
    case "map":
      return <svg {...common}><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></svg>;
    case "news":
      return <svg {...common}><path d="M4 5h13a3 3 0 0 1 3 3v11H6a2 2 0 0 1-2-2V5Z" /><path d="M8 9h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>;
    case "radio":
      return <svg {...common}><path d="M5 19h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2Z" /><path d="M8 8 16 3" /><circle cx="8" cy="14" r="2" /><path d="M14 12h4" /><path d="M14 16h4" /></svg>;
    case "refresh":
      return <svg {...common}><path d="M21 12a9 9 0 0 1-15.5 6.3" /><path d="M3 12A9 9 0 0 1 18.5 5.7" /><path d="M18 3v4h4" /><path d="M6 21v-4H2" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
    case "shield":
      return <svg {...common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>;
    case "trend":
      return <svg {...common}><path d="m3 17 6-6 4 4 7-7" /><path d="M14 8h6v6" /></svg>;
    case "wifi":
      return <svg {...common}><path d="M5 13a10 10 0 0 1 14 0" /><path d="M8.5 16.5a5 5 0 0 1 7 0" /><path d="M12 20h.01" /></svg>;
    case "bolt":
      return <svg {...common}><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z" /></svg>;
    case "filter":
      return <svg {...common}><path d="M4 5h16" /><path d="M7 12h10" /><path d="M10 19h4" /></svg>;
    case "city":
      return <svg {...common}><path d="M4 21V9l5-4 5 4v12" /><path d="M14 21V7l6 4v10" /><path d="M8 13h.01" /><path d="M8 17h.01" /><path d="M17 15h.01" /><path d="M17 19h.01" /></svg>;
    case "play":
      return <svg {...common}><path d="M8 5v14l11-7L8 5Z" /></svg>;
    default:
      return null;
  }
}
