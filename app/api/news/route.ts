import { NextResponse } from "next/server";

type Severity = "bajo" | "medio" | "alto" | "critico";

const RSS_URL =
  "https://news.google.com/rss/search?q=San+Luis+Potosi&hl=es-419&gl=MX&ceid=MX:es-419";

function cleanText(text: string) {
  return text
    .replace(/<!\[CDATA\[/g, "")
    .replace(/\]\]>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function getTag(block: string, tag: string) {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return cleanText(match?.[1] || "");
}

function detectCategory(text: string) {
  const t = text.toLowerCase();

  if (t.includes("accidente") || t.includes("tráfico") || t.includes("trafico") || t.includes("vial")) {
    return "Tráfico";
  }

  if (t.includes("polic") || t.includes("deten") || t.includes("fiscal") || t.includes("seguridad")) {
    return "Seguridad";
  }

  if (t.includes("lluvia") || t.includes("clima") || t.includes("calor") || t.includes("frío")) {
    return "Clima";
  }

  if (t.includes("evento") || t.includes("festival") || t.includes("feria") || t.includes("concierto")) {
    return "Eventos";
  }

  if (t.includes("gobierno") || t.includes("ayuntamiento") || t.includes("congreso")) {
    return "Gobierno";
  }

  if (t.includes("empresa") || t.includes("empleo") || t.includes("inversión") || t.includes("economía")) {
    return "Economía";
  }

  return "Redes";
}

function detectSeverity(text: string): Severity {
  const t = text.toLowerCase();

  if (
    t.includes("muere") ||
    t.includes("fallece") ||
    t.includes("incendio") ||
    t.includes("bloqueo") ||
    t.includes("emergencia")
  ) {
    return "critico";
  }

  if (t.includes("accidente") || t.includes("detenido") || t.includes("seguridad")) {
    return "alto";
  }

  if (t.includes("alerta") || t.includes("tráfico") || t.includes("clima")) {
    return "medio";
  }

  return "bajo";
}

function detectMunicipality(text: string) {
  const t = text.toLowerCase();

  if (t.includes("soledad")) return "Soledad";
  if (t.includes("matehuala")) return "Matehuala";
  if (t.includes("ciudad valles") || t.includes("valles")) return "Ciudad Valles";
  if (t.includes("rioverde")) return "Rioverde";
  if (t.includes("tamazunchale")) return "Tamazunchale";
  if (t.includes("xilitla")) return "Xilitla";
  if (t.includes("real de catorce")) return "Real de Catorce";

  return "SLP Capital";
}

function minutesAgo(pubDate: string) {
  const time = new Date(pubDate).getTime();

  if (Number.isNaN(time)) {
    return 1;
  }

  const diff = Math.floor((Date.now() - time) / 60000);
  return Math.max(1, Math.min(diff, 999));
}

export async function GET() {
  try {
    const response = await fetch(RSS_URL, {
      next: { revalidate: 180 },
      headers: {
        "User-Agent": "SLP-Monitor/1.0",
      },
    });

    if (!response.ok) {
      throw new Error("No se pudo obtener Google News RSS");
    }

    const xml = await response.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];

    const news = items.slice(0, 12).map((item, index) => {
      const title = getTag(item, "title") || "Noticia sin título";
      const link = getTag(item, "link");
      const source = getTag(item, "source") || "Google News";
      const pubDate = getTag(item, "pubDate");
      const description = getTag(item, "description");

      const fullText = `${title} ${description}`;

      return {
        id: index + 1,
        title,
        source,
        municipality: detectMunicipality(fullText),
        category: detectCategory(fullText),
        severity: detectSeverity(fullText),
        minutesAgo: minutesAgo(pubDate),
        summary: description || title,
        link,
      };
    });

    return NextResponse.json({
      ok: true,
      mode: "real-rss",
      updatedAt: new Date().toISOString(),
      news,
    });
  } catch {
    return NextResponse.json({
      ok: false,
      mode: "fallback",
      updatedAt: new Date().toISOString(),
      news: [],
    });
  }
}