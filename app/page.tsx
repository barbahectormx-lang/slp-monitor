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

type LayerName = "noticias" | "trafico" | "riesgo" | "camaras";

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
  | "play"
  | "link"
  | "spark"
  | "cluster"
  | "traffic";

type NewsItem = {
  id: number;
  title: string;
  source: string;
  municipality: string;
  category: Category;
  severity: Severity;
  minutesAgo: number;
  summary: string;
  link?: string;
};

type ApiNewsResponse = {
  ok: boolean;
  mode?: "real-rss" | "fallback";
  updatedAt?: string;
  news?: NewsItem[];
};

type CameraItem = {
  id: number;
  name: string;
  municipality: string;
  status: "activa" | "externa" | "caida";
  description: string;
  url: string;
  x: number;
  y: number;
};

type Municipality = {
  name: string;
  x: number;
  y: number;
  activity: Severity;
  mentions: number;
};

type SignalCluster = {
  id: string;
  keyword: string;
  title: string;
  category: Category;
  severity: Severity;
  municipality: string;
  count: number;
  latestMinutesAgo: number;
  sources: string[];
  items: NewsItem[];
};

type ZoneSignal = {
  id: string;
  name: string;
  description: string;
  type: "trafico" | "riesgo" | "noticias";
  severity: Severity;
  x: number;
  y: number;
  radius: number;
  score: number;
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

const layerOptions: { id: LayerName; label: string; icon: IconName }[] = [
  { id: "noticias", label: "Noticias", icon: "news" },
  { id: "trafico", label: "Tráfico estimado", icon: "traffic" },
  { id: "riesgo", label: "Riesgo / conflicto", icon: "shield" },
  { id: "camaras", label: "Cámaras", icon: "camera" },
];

const municipalities: Municipality[] = [
  { name: "SLP Capital", x: 47, y: 51, activity: "alto", mentions: 128 },
  { name: "Soledad", x: 58, y: 43, activity: "medio", mentions: 84 },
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

const fallbackNews: NewsItem[] = [
  {
    id: 9001,
    title: "Modo respaldo activo: esperando noticias reales",
    source: "SLP Monitor",
    municipality: "SLP Capital",
    category: "Redes",
    severity: "medio",
    minutesAgo: 1,
    summary:
      "La plataforma está lista. Si el RSS tarda o falla, esta vista conserva la experiencia visual de monitoreo.",
  },
  {
    id: 9002,
    title: "Alta actividad visual en zona metropolitana",
    source: "Demo local",
    municipality: "Soledad",
    category: "Tráfico",
    severity: "alto",
    minutesAgo: 4,
    summary: "Señal simulada para mantener activo el tracker mientras se recupera la fuente real.",
  },
  {
    id: 9003,
    title: "Conversación turística detectada en la Huasteca",
    source: "Demo local",
    municipality: "Ciudad Valles",
    category: "Eventos",
    severity: "medio",
    minutesAgo: 9,
    summary: "Ejemplo visual de clasificación por municipio, categoría y nivel de relevancia.",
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
    x: 49,
    y: 48,
  },
  {
    id: 2,
    name: "San Luis Potosí — Webcams México",
    municipality: "SLP Capital",
    status: "externa",
    description: "Directorio público de cámaras disponibles.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
    x: 52,
    y: 51,
  },
  {
    id: 3,
    name: "Real de Catorce",
    municipality: "Real de Catorce",
    status: "externa",
    description: "Referencia turística / cámara pública cuando esté disponible.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
    x: 45,
    y: 18,
  },
  {
    id: 4,
    name: "Zona Huasteca",
    municipality: "Ciudad Valles",
    status: "externa",
    description: "Espacio preparado para cámara pública o enlace turístico regional.",
    url: "https://webcamsdemexico.com/webcams/en/san-luis-potosi/",
    x: 75,
    y: 48,
  },
];

const baseZoneSignals: ZoneSignal[] = [
  {
    id: "zona-centro",
    name: "Centro Histórico",
    description: "Alta densidad de menciones, actividad comercial y movilidad peatonal.",
    type: "noticias",
    severity: "medio",
    x: 49,
    y: 48,
    radius: 28,
    score: 68,
  },
  {
    id: "zona-industrial",
    name: "Zona Industrial / Carretera 57",
    description: "Corredor con alta movilidad, carga vehicular y potencial de incidentes viales.",
    type: "trafico",
    severity: "alto",
    x: 54,
    y: 61,
    radius: 34,
    score: 82,
  },
  {
    id: "salvador-nava",
    name: "Salvador Nava / Poniente",
    description: "Zona de flujo constante; vigilar reportes de tráfico y accidentes.",
    type: "trafico",
    severity: "medio",
    x: 43,
    y: 52,
    radius: 26,
    score: 61,
  },
  {
    id: "soledad",
    name: "Soledad de Graciano Sánchez",
    description: "Zona metropolitana con actividad vecinal, movilidad y reportes públicos.",
    type: "riesgo",
    severity: "medio",
    x: 59,
    y: 43,
    radius: 30,
    score: 64,
  },
  {
    id: "carretera-57-norte",
    name: "Carretera 57 Norte",
    description: "Corredor carretero; útil para señales de accidentes, bloqueos y carga vehicular.",
    type: "trafico",
    severity: "alto",
    x: 57,
    y: 35,
    radius: 24,
    score: 76,
  },
  {
    id: "tangamanga",
    name: "Tangamanga / Zona Universitaria",
    description: "Movilidad social, eventos, reportes de tránsito y alta concentración de personas.",
    type: "noticias",
    severity: "bajo",
    x: 43,
    y: 46,
    radius: 24,
    score: 44,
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

const keywordMap = [
  { key: "incendio", label: "Incendio" },
  { key: "accidente", label: "Accidente" },
  { key: "tráfico", label: "Tráfico" },
  { key: "trafico", label: "Tráfico" },
  { key: "bloqueo", label: "Bloqueo" },
  { key: "seguridad", label: "Seguridad" },
  { key: "detenido", label: "Detención" },
  { key: "polic", label: "Seguridad" },
  { key: "lluvia", label: "Clima" },
  { key: "clima", label: "Clima" },
  { key: "calor", label: "Clima" },
  { key: "feria", label: "Evento" },
  { key: "festival", label: "Evento" },
  { key: "gobierno", label: "Gobierno" },
  { key: "ayuntamiento", label: "Gobierno" },
  { key: "empleo", label: "Economía" },
  { key: "empresa", label: "Economía" },
  { key: "industria", label: "Industria" },
];

function normalizeCategory(value: string): Category {
  const valid: Category[] = [
    "Seguridad",
    "Tráfico",
    "Clima",
    "Gobierno",
    "Eventos",
    "Economía",
    "Redes",
    "Emergencia",
  ];
  return valid.includes(value as Category) ? (value as Category) : "Redes";
}

function normalizeSeverity(value: string): Severity {
  const valid: Severity[] = ["bajo", "medio", "alto", "critico"];
  return valid.includes(value as Severity) ? (value as Severity) : "bajo";
}

function severityRank(severity: Severity) {
  const rank: Record<Severity, number> = {
    bajo: 1,
    medio: 2,
    alto: 3,
    critico: 4,
  };
  return rank[severity];
}

function topSeverity(items: NewsItem[]): Severity {
  return items.reduce<Severity>((current, item) => {
    return severityRank(item.severity) > severityRank(current) ? item.severity : current;
  }, "bajo");
}

function sanitizeNews(items: NewsItem[]) {
  return items.map((item, index) => ({
    id: item.id || index + 1,
    title: item.title || "Señal sin título",
    source: item.source || "Fuente abierta",
    municipality: item.municipality || "SLP Capital",
    category: normalizeCategory(String(item.category || "Redes")),
    severity: normalizeSeverity(String(item.severity || "bajo")),
    minutesAgo: Number.isFinite(item.minutesAgo) ? item.minutesAgo : 1,
    summary:
      item.summary ||
      "Señal detectada en fuente abierta. Verifica el enlace original antes de publicar como confirmado.",
    link: item.link,
  }));
}

function getKeyword(item: NewsItem) {
  const text = `${item.title} ${item.summary}`.toLowerCase();
  const match = keywordMap.find((keyword) => text.includes(keyword.key));
  return match?.label || item.category;
}

function buildClusters(items: NewsItem[]): SignalCluster[] {
  const groups = new Map<string, NewsItem[]>();

  items.forEach((item) => {
    const keyword = getKeyword(item);
    const key = `${item.municipality}-${keyword}`;
    const current = groups.get(key) || [];
    groups.set(key, [...current, item]);
  });

  return Array.from(groups.entries())
    .map(([key, group]) => {
      const first = group[0];
      const severity = topSeverity(group);
      const latestMinutesAgo = Math.min(...group.map((item) => item.minutesAgo));
      const sources = Array.from(new Set(group.map((item) => item.source))).slice(0, 4);
      const keyword = getKeyword(first);

      return {
        id: key,
        keyword,
        title: group.length > 1 ? `${keyword} en ${first.municipality}` : first.title,
        category: first.category,
        severity,
        municipality: first.municipality,
        count: group.length,
        latestMinutesAgo,
        sources,
        items: group,
      };
    })
    .sort((a, b) => {
      const scoreA = severityRank(a.severity) * 10 + a.count * 3 - Math.min(a.latestMinutesAgo, 60) / 20;
      const scoreB = severityRank(b.severity) * 10 + b.count * 3 - Math.min(b.latestMinutesAgo, 60) / 20;
      return scoreB - scoreA;
    });
}

function hasActiveSpike(clusters: SignalCluster[]) {
  return clusters.some((cluster) => cluster.count >= 2 || cluster.severity === "critico");
}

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

function heatColor(severity: Severity) {
  switch (severity) {
    case "critico":
      return "bg-red-500/35 border-red-300/30";
    case "alto":
      return "bg-orange-500/30 border-orange-300/25";
    case "medio":
      return "bg-yellow-500/25 border-yellow-300/25";
    default:
      return "bg-emerald-500/20 border-emerald-300/20";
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

function zoneIcon(type: ZoneSignal["type"]): IconName {
  if (type === "trafico") return "traffic";
  if (type === "riesgo") return "shield";
  return "news";
}

function getSystemStatus(total: number, dataMode: string, spike: boolean) {
  if (dataMode === "fallback") {
    return {
      label: "MODO RESPALDO",
      tone: "border-blue-400/35 bg-blue-500/15 text-blue-100",
      dot: "bg-blue-300",
      glow: "bg-blue-500/20",
    };
  }

  if (spike) {
    return {
      label: "ALERTA ACTIVA",
      tone: "border-red-400/35 bg-red-500/15 text-red-100",
      dot: "bg-red-400",
      glow: "bg-red-500/20",
    };
  }

  if (total >= 12) {
    return {
      label: "PICO DE ACTIVIDAD",
      tone: "border-orange-400/35 bg-orange-500/15 text-orange-100",
      dot: "bg-orange-400",
      glow: "bg-orange-500/20",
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
  const categoryResult = categories.every((value) => value === "Todos" || categoryIcon(value).length > 0);
  const clusters = buildClusters(fallbackNews);
  const clusterResult = clusters.length > 0 && clusters[0].items.length > 0;
  const heatResult = baseZoneSignals.every((zone) => heatColor(zone.severity).length > 0 && zoneIcon(zone.type).length > 0);

  if (!severityResult || !dotResult || !categoryResult || !clusterResult || !heatResult) {
    console.error("SLP Monitor V6 smoke tests failed", {
      severityResult,
      dotResult,
      categoryResult,
      clusterResult,
      heatResult,
    });
  }
}

export default function Page() {
  const [lastUpdate, setLastUpdate] = useState(6);
  const [selectedMunicipality, setSelectedMunicipality] = useState("Todos");
  const [selectedCategory, setSelectedCategory] = useState<Category | "Todos">("Todos");
  const [query, setQuery] = useState("");
  const [news, setNews] = useState<NewsItem[]>(fallbackNews);
  const [pulse, setPulse] = useState(false);
  const [dataMode, setDataMode] = useState<"real-rss" | "fallback" | "loading">("loading");
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [activeLayers, setActiveLayers] = useState<Record<LayerName, boolean>>({
    noticias: true,
    trafico: true,
    riesgo: true,
    camaras: true,
  });
  const [selectedZone, setSelectedZone] = useState<ZoneSignal | null>(baseZoneSignals[0]);

  async function loadNews() {
    try {
      const response = await fetch("/api/news", { cache: "no-store" });
      const data = (await response.json()) as ApiNewsResponse;

      if (Array.isArray(data.news) && data.news.length > 0) {
        setNews(sanitizeNews(data.news));
        setDataMode(data.mode || "real-rss");
        setUpdatedAt(data.updatedAt || new Date().toISOString());
      } else {
        setNews(fallbackNews);
        setDataMode("fallback");
        setUpdatedAt(new Date().toISOString());
      }
    } catch {
      setNews(fallbackNews);
      setDataMode("fallback");
      setUpdatedAt(new Date().toISOString());
    } finally {
      setLastUpdate(1);
    }
  }

  useEffect(() => {
    runSmokeTests();
    loadNews();

    const tick = window.setInterval(() => {
      setLastUpdate((prev) => (prev >= 59 ? 1 : prev + 1));
      setPulse((prev) => !prev);
    }, 1000);

    const live = window.setInterval(() => {
      loadNews();
    }, 180000);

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
        item.category.toLowerCase().includes(query.toLowerCase()) ||
        item.source.toLowerCase().includes(query.toLowerCase());
      return municipalityMatch && categoryMatch && queryMatch;
    });
  }, [news, selectedMunicipality, selectedCategory, query]);

  const clusters = useMemo(() => buildClusters(news), [news]);

  const dynamicZoneSignals = useMemo(() => {
    const clusterZones: ZoneSignal[] = clusters.slice(0, 5).map((cluster, index) => {
      const municipalMatch = municipalities.find((municipality) => municipality.name === cluster.municipality);
      const fallback = baseZoneSignals[index % baseZoneSignals.length];
      const x = municipalMatch?.x || fallback.x;
      const y = municipalMatch?.y || fallback.y;

      return {
        id: `cluster-${cluster.id}`,
        name: cluster.title,
        description: `${cluster.count} señal${cluster.count > 1 ? "es" : ""} detectada${cluster.count > 1 ? "s" : ""}. Fuentes: ${cluster.sources.join(", ")}`,
        type: cluster.category === "Tráfico" ? "trafico" : cluster.category === "Seguridad" || cluster.category === "Emergencia" ? "riesgo" : "noticias",
        severity: cluster.severity,
        x,
        y,
        radius: 22 + Math.min(cluster.count * 8, 34),
        score: Math.min(100, severityRank(cluster.severity) * 20 + cluster.count * 12),
      };
    });

    return [...clusterZones, ...baseZoneSignals];
  }, [clusters]);

  const visibleZones = dynamicZoneSignals.filter((zone) => {
    if (zone.type === "trafico") return activeLayers.trafico;
    if (zone.type === "riesgo") return activeLayers.riesgo;
    return activeLayers.noticias;
  });

  const activeSpike = hasActiveSpike(clusters);
  const activeMunicipalities = municipalities.filter((m) => m.activity === "alto" || m.activity === "critico").length;
  const systemStatus = getSystemStatus(news.length, dataMode, activeSpike);
  const topMunicipality = [...municipalities].sort((a, b) => b.mentions - a.mentions)[0];
  const topCluster = clusters[0];
  const highSignal = news.find((item) => item.severity === "alto" || item.severity === "critico") || news[0];
  const tickerItems = clusters.slice(0, 8).map((cluster) => `${cluster.category} · ${cluster.municipality}: ${cluster.title} (${cluster.count} señal${cluster.count > 1 ? "es" : ""})`);
  const tickerText = tickerItems.length > 0 ? tickerItems.join("   •   ") : "Sin señales en este filtro";
  const readableUpdate = updatedAt ? new Date(updatedAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) : "cargando";

  function toggleLayer(layer: LayerName) {
    setActiveLayers((current) => ({
      ...current,
      [layer]: !current[layer],
    }));
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#06070b] text-white">
      <div className="pointer-events-none fixed inset-0 opacity-70">
        <div className={`absolute left-[-10%] top-[-10%] h-[540px] w-[540px] rounded-full ${systemStatus.glow} blur-[150px]`} />
        <div className="absolute bottom-[-15%] right-[-10%] h-[640px] w-[640px] rounded-full bg-blue-500/10 blur-[160px]" />
        <div className="absolute left-[32%] top-[20%] h-[460px] w-[460px] rounded-full bg-fuchsia-500/10 blur-[170px]" />
      </div>

      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1720px] flex-col gap-4 p-4 lg:p-6">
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
                Mapa: OSM sin API key
              </span>
              <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs text-white/45">
                Corte: {readableUpdate}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">SLP Monitor V6</h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-white/60 md:text-base">
                  Mapa real de San Luis Potosí con capas de noticias, tráfico estimado, cámaras y señales recientes de riesgo. Sin API key y listo para evolucionar a tráfico real.
                </p>
              </div>
              <button
                onClick={loadNews}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15"
              >
                <Icon name="refresh" className="h-4 w-4" />
                Actualizar ahora
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-2">
            <Stat icon="map" label="Zonas visibles" value={visibleZones.length.toString()} />
            <Stat icon="news" label="Señales" value={news.length.toString()} />
            <Stat icon="cluster" label="Clusters" value={clusters.length.toString()} />
            <Stat icon="traffic" label="Tráfico estimado" value={activeLayers.trafico ? "ON" : "OFF"} />
          </div>
        </header>

        <section className="grid gap-4 lg:grid-cols-4">
          <InsightCard icon="flame" title="Mayor actividad" value={topMunicipality.name} note={`${topMunicipality.mentions} menciones base`} />
          <InsightCard icon="cluster" title="Cluster principal" value={topCluster?.keyword || "Sin cluster"} note={topCluster ? `${topCluster.count} señal(es) · ${topCluster.municipality}` : "Esperando datos"} />
          <InsightCard icon="alert" title="Señal relevante" value={highSignal?.category || "Redes"} note={highSignal?.municipality || "SLP Capital"} />
          <InsightCard icon="shield" title="Lenguaje responsable" value="Señales" note="No etiquetar zonas como peligrosas" />
        </section>

        <section className="grid flex-1 gap-4 xl:grid-cols-[360px_1fr_430px]">
          <aside className="space-y-4 xl:order-1">
            <Panel title="Capas del mapa" icon="map">
              <div className="grid gap-2">
                {layerOptions.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => toggleLayer(layer.id)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition ${
                      activeLayers[layer.id]
                        ? "border-white/20 bg-white/[0.09] text-white"
                        : "border-white/10 bg-black/25 text-white/40 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon name={layer.icon} className="h-4 w-4" />
                      {layer.label}
                    </span>
                    <span className="text-xs">{activeLayers[layer.id] ? "ON" : "OFF"}</span>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="Zona seleccionada" icon="shield">
              {selectedZone ? (
                <article className={`rounded-3xl border border-l-4 border-white/10 bg-black/25 p-4 ${sideLineClass(selectedZone.type === "riesgo" ? "Seguridad" : selectedZone.type === "trafico" ? "Tráfico" : "Redes")}`}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${severityClass(selectedZone.severity)}`}>
                      <Icon name={zoneIcon(selectedZone.type)} className="h-4 w-4" />
                      {selectedZone.type === "riesgo" ? "Riesgo / conflicto" : selectedZone.type === "trafico" ? "Tráfico estimado" : "Noticias"}
                    </span>
                    <span className="text-xs text-white/40">score {selectedZone.score}</span>
                  </div>
                  <h3 className="text-sm font-semibold leading-5">{selectedZone.name}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/55">{selectedZone.description}</p>
                </article>
              ) : (
                <p className="text-sm text-white/45">Selecciona una zona del mapa.</p>
              )}
            </Panel>

            <Panel title="Alertas activas" icon="alert">
              <div className="space-y-3">
                {clusters.slice(0, 3).map((cluster) => (
                  <article key={cluster.id} className={`rounded-3xl border border-l-4 border-white/10 bg-black/25 p-4 ${sideLineClass(cluster.category)}`}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${severityClass(cluster.severity)}`}>
                        <Icon name={cluster.count > 1 ? "cluster" : categoryIcon(cluster.category)} className="h-4 w-4" />
                        {cluster.count > 1 ? "Cluster" : cluster.category}
                      </span>
                      <span className="text-xs text-white/40">hace {cluster.latestMinutesAgo} min</span>
                    </div>
                    <h3 className="text-sm font-semibold leading-5">{cluster.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-white/50">
                      {cluster.count} señal{cluster.count > 1 ? "es" : ""} · {cluster.sources.join(", ")}
                    </p>
                  </article>
                ))}
              </div>
            </Panel>
          </aside>

          <section className="relative min-h-[690px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-4 shadow-2xl backdrop-blur-xl xl:order-2">
            <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Mapa real + inteligencia local</h2>
                <p className="text-xs text-white/50">OpenStreetMap como base visual. Tráfico y riesgo son capas propias estimadas desde señales.</p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/55">
                <Icon name="globe" className="h-4 w-4" />
                SLP Capital / Zona Metropolitana
              </div>
            </div>

            <div className="relative z-10 h-[610px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#0c111d]">
              <iframe
                title="Mapa real de San Luis Potosí"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-101.0600%2C22.0800%2C-100.8500%2C22.2300&layer=mapnik&marker=22.1565%2C-100.9855"
                className="absolute inset-0 h-full w-full scale-[1.02] opacity-70 grayscale invert-[.88] hue-rotate-180 saturate-[.8]"
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,.10),transparent_30%),linear-gradient(180deg,rgba(6,7,11,.15),rgba(6,7,11,.65))]" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.055)_1px,transparent_1px)] bg-[size:42px_42px] opacity-25" />

              {visibleZones.map((zone) => (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-left"
                  style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                >
                  <span
                    className={`absolute left-1/2 top-1/2 rounded-full border blur-[1px] ${heatColor(zone.severity)}`}
                    style={{
                      width: `${zone.radius * 2}px`,
                      height: `${zone.radius * 2}px`,
                      transform: "translate(-50%, -50%)",
                    }}
                  />
                  <span className={`relative flex h-5 w-5 items-center justify-center rounded-full shadow-lg ${dotClass(zone.severity)}`}>
                    {(zone.severity === "alto" || zone.severity === "critico" || pulse) && (
                      <span className={`absolute inset-0 animate-ping rounded-full ${dotClass(zone.severity)} opacity-60`} />
                    )}
                  </span>
                  <span className="relative mt-2 block max-w-[180px] rounded-xl border border-white/10 bg-black/65 px-2.5 py-1.5 text-[11px] leading-4 text-white/80 backdrop-blur-md">
                    {zone.name}
                  </span>
                </button>
              ))}

              {activeLayers.camaras &&
                cameras.map((cam) => (
                  <a
                    key={cam.id}
                    href={cam.url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-300/30 bg-blue-500/20 p-2 text-blue-100 shadow-lg backdrop-blur-md transition hover:scale-110"
                    style={{ left: `${cam.x}%`, top: `${cam.y}%` }}
                    title={cam.name}
                  >
                    <Icon name="camera" className="h-4 w-4" />
                  </a>
                ))}

              {activeLayers.noticias &&
                municipalities.map((m) => {
                  const municipalClusters = clusters.filter((cluster) => cluster.municipality === m.name);
                  const severity = municipalClusters[0]?.severity || m.activity;
                  const clusterCount = municipalClusters.reduce((sum, cluster) => sum + cluster.count, 0);

                  return (
                    <button
                      key={m.name}
                      onClick={() => setSelectedMunicipality(m.name)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 text-left transition duration-300 hover:scale-110"
                      style={{ left: `${m.x}%`, top: `${m.y}%` }}
                    >
                      <span className={`relative flex h-3.5 w-3.5 rounded-full shadow-lg ${dotClass(severity)}`}>
                        {(severity === "alto" || severity === "critico" || pulse) && <span className={`absolute inset-0 animate-ping rounded-full ${dotClass(severity)} opacity-60`} />}
                      </span>
                      <span className="mt-2 block whitespace-nowrap rounded-xl border border-white/10 bg-black/60 px-2.5 py-1.5 text-[10px] text-white/75 backdrop-blur-md">
                        {m.name} · {clusterCount || m.mentions}
                      </span>
                    </button>
                  );
                })}

              <div className="absolute bottom-4 left-4 right-4 grid gap-3 md:grid-cols-3">
                <MiniSignal title="Actividad general" value={systemStatus.label} icon="flame" />
                <MiniSignal title="Zonas activas" value={visibleZones.length.toString()} icon="map" />
                <MiniSignal title="Modo gratis" value="OSM" icon="globe" />
              </div>
            </div>
          </section>

          <aside className="space-y-4 xl:order-3">
            <Panel title="Señales detectadas" icon="news">
              <div className="mb-3 grid gap-2 md:grid-cols-[1fr_auto]">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2">
                  <Icon name="search" className="h-4 w-4 text-white/35" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar señal..." className="w-full bg-transparent text-sm outline-none placeholder:text-white/30" />
                </div>
                <select value={selectedMunicipality} onChange={(e) => setSelectedMunicipality(e.target.value)} className="rounded-2xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none">
                  <option>Todos</option>
                  {municipalities.map((m) => (
                    <option key={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((category) => (
                  <button key={category} onClick={() => setSelectedCategory(category)} className={`shrink-0 rounded-full border px-3 py-2 text-xs transition ${selectedCategory === category ? "border-white/25 bg-white/15 text-white" : "border-white/10 bg-black/20 text-white/50 hover:bg-white/10"}`}>
                    {category}
                  </button>
                ))}
              </div>

              <div className="max-h-[690px] space-y-3 overflow-y-auto pr-1">
                {filteredNews.map((item) => {
                  const content = (
                    <article className={`rounded-3xl border border-l-4 border-white/10 bg-black/25 p-4 transition duration-300 hover:bg-white/[0.06] ${sideLineClass(item.category)}`}>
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
                      <p className="mt-2 line-clamp-3 text-xs leading-5 text-white/55">{item.summary}</p>
                      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-white/35">
                        <span>{item.source}</span>
                        <span className="inline-flex items-center gap-1">
                          {item.link ? <Icon name="link" className="h-3 w-3" /> : null}
                          {item.municipality}
                        </span>
                      </div>
                    </article>
                  );

                  if (item.link) {
                    return (
                      <a key={item.id} href={item.link} target="_blank" rel="noreferrer" className="block">
                        {content}
                      </a>
                    );
                  }

                  return <div key={item.id}>{content}</div>;
                })}
              </div>
            </Panel>
          </aside>
        </section>

        <footer className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.055] px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-xs font-medium text-red-100">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
              INTELIGENCIA LOCAL
            </span>
            <div className="relative flex-1 overflow-hidden whitespace-nowrap text-sm text-white/65">
              <div className="inline-block min-w-full animate-[ticker_46s_linear_infinite]">{tickerText}</div>
            </div>
          </div>
        </footer>

        <style jsx global>{`
          @keyframes ticker {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
        `}</style>
      </section>
    </main>
  );
}

function Panel({ title, icon, children }: { title: string; icon: IconName; children: React.ReactNode }) {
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
    case "activity": return <svg {...common}><path d="M22 12h-4l-3 8L9 4l-3 8H2" /></svg>;
    case "alert": return <svg {...common}><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>;
    case "camera": return <svg {...common}><path d="M14.5 4 16 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.5-3h5Z" /><circle cx="12" cy="13" r="3" /></svg>;
    case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "cloud": return <svg {...common}><path d="M12 3v2" /><path d="M5.6 5.6 7 7" /><path d="M3 12h2" /><path d="M19 12h2" /><path d="M17 7l1.4-1.4" /><path d="M8 16a4 4 0 1 1 7.5-2A3.5 3.5 0 1 1 16 21H8a3 3 0 1 1 0-6Z" /></svg>;
    case "eye": return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
    case "flame": return <svg {...common}><path d="M8.5 14.5A4.5 4.5 0 0 0 13 22a6 6 0 0 0 6-6c0-4-3-6-4-9-2 2-3 4-3 6-2-1-3-3-3-6-2 2-4 4.5-4 8a6 6 0 0 0 6 6" /></svg>;
    case "globe": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" /></svg>;
    case "map": return <svg {...common}><path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></svg>;
    case "news": return <svg {...common}><path d="M4 5h13a3 3 0 0 1 3 3v11H6a2 2 0 0 1-2-2V5Z" /><path d="M8 9h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>;
    case "radio": return <svg {...common}><path d="M5 19h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2Z" /><path d="M8 8 16 3" /><circle cx="8" cy="14" r="2" /><path d="M14 12h4" /><path d="M14 16h4" /></svg>;
    case "refresh": return <svg {...common}><path d="M21 12a9 9 0 0 1-15.5 6.3" /><path d="M3 12A9 9 0 0 1 18.5 5.7" /><path d="M18 3v4h4" /><path d="M6 21v-4H2" /></svg>;
    case "search": return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
    case "shield": return <svg {...common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>;
    case "trend": return <svg {...common}><path d="m3 17 6-6 4 4 7-7" /><path d="M14 8h6v6" /></svg>;
    case "wifi": return <svg {...common}><path d="M5 13a10 10 0 0 1 14 0" /><path d="M8.5 16.5a5 5 0 0 1 7 0" /><path d="M12 20h.01" /></svg>;
    case "bolt": return <svg {...common}><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z" /></svg>;
    case "play": return <svg {...common}><path d="M8 5v14l11-7L8 5Z" /></svg>;
    case "link": return <svg {...common}><path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" /><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.15-1.15" /></svg>;
    case "spark": return <svg {...common}><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg>;
    case "cluster": return <svg {...common}><circle cx="7" cy="7" r="3" /><circle cx="17" cy="7" r="3" /><circle cx="12" cy="17" r="3" /><path d="M9.5 9.2 11 14" /><path d="M14.5 9.2 13 14" /><path d="M10 7h4" /></svg>;
    case "traffic": return <svg {...common}><path d="M7 2h10" /><path d="M9 2 8 8" /><path d="M15 2l1 6" /><rect x="6" y="8" width="12" height="14" rx="3" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="16" r="1" /><circle cx="12" cy="20" r="1" /></svg>;
    default: return null;
  }
}
