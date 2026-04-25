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
  | "play"
  | "link"
  | "spark"
  | "cluster";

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