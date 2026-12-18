import { NextRequest, NextResponse } from "next/server";

type TargetLang = "hi" | "kn";

const serverCache = new Map<string, string>();

async function translateOne(text: string, target: TargetLang): Promise<string> {
  const key = `${target}::${text}`;
  const cached = serverCache.get(key);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(
      text
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return text;
    const data = (await res.json()) as Array<Array<[string, string]>>;
    const segments = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = segments
      .map((seg) => (Array.isArray(seg) ? seg[0] || "" : ""))
      .join("")
      .trim();

    if (translated) {
      serverCache.set(key, translated);
      return translated;
    }
    return text;
  } catch {
    return text;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      target?: string;
      texts?: unknown;
    };

    const target = body.target === "hi" || body.target === "kn" ? body.target : null;
    if (!target) {
      return NextResponse.json({ translations: {} }, { status: 400 });
    }

    const rawTexts = Array.isArray(body.texts) ? body.texts : [];
    const unique = Array.from(
      new Set(
        rawTexts
          .filter((item): item is string => typeof item === "string")
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length <= 2000)
      )
    ).slice(0, 60);

    const entries = await Promise.all(
      unique.map(async (txt) => [txt, await translateOne(txt, target)] as const)
    );

    return NextResponse.json({
      translations: Object.fromEntries(entries),
    });
  } catch {
    return NextResponse.json({ translations: {} });
  }
}
