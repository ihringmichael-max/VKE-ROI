import { NextRequest, NextResponse } from "next/server";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com","yahoo.com","hotmail.com","outlook.com","aol.com",
  "icloud.com","protonmail.com","proton.me","gmx.de","gmx.net",
  "web.de","t-online.de","freenet.de","live.com","msn.com",
  "yahoo.de","yahoo.co.uk","googlemail.com","me.com","mac.com",
]);

// Interne Domains, die immer Zugang haben
const WHITELIST_DOMAINS = new Set(["vke-solutions.de"]);

// In-memory Domain-Store — für Produktion durch DB ersetzen
const usedDomains = new Map<string, { timestamp: string; firma: string; leadId: string; email: string }>();

function extractDomain(email: string): string {
  return email.split("@")[1]?.toLowerCase() ?? "";
}

function isBusinessEmail(email: string): boolean {
  const domain = extractDomain(email);
  return !!domain && !FREE_EMAIL_DOMAINS.has(domain);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, firma, branche, telefon, wizardData } = body;

    // ── Pflichtfelder ─────────────────────────────────────────────────────────
    if (!name?.trim() || !email?.trim() || !firma?.trim()) {
      return NextResponse.json(
        { success: false, error: "Pflichtfelder fehlen (Name, E-Mail, Firma)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Ungültige E-Mail-Adresse." },
        { status: 400 }
      );
    }

    if (!isBusinessEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Bitte verwenden Sie eine geschäftliche E-Mail-Adresse." },
        { status: 400 }
      );
    }

    const domain = extractDomain(email);

    // ── Whitelist-Check ───────────────────────────────────────────────────────
    const isWhitelisted = WHITELIST_DOMAINS.has(domain);

    // ── Domain-Missbrauchsschutz (überspringen für Whitelist) ─────────────────
    if (!isWhitelisted && usedDomains.has(domain)) {
      const existing = usedDomains.get(domain)!;
      console.warn(`[ABUSE] Duplicate domain: @${domain} (original: ${existing.email})`);
      return NextResponse.json(
        {
          success: false,
          isDuplicate: true,
          error:
            `Für die Domain @${domain} wurde bereits eine vollständige Analyse erstellt. ` +
            `Für weitere Auswertungen wenden Sie sich bitte direkt an unser Team.`,
        },
        { status: 409 }
      );
    }

    // ── Lead erfassen ─────────────────────────────────────────────────────────
    const leadId = `LEAD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    console.log("[CRM] New lead:", JSON.stringify({
      id: leadId, createdAt: new Date().toISOString(),
      contact: { name, email, firma, branche, telefon },
      source: "roi-calculator-v2",
      wizardData,
    }, null, 2));

    if (!isWhitelisted) {
      usedDomains.set(domain, {
        timestamp: new Date().toISOString(),
        firma: firma.trim(), leadId, email: email.toLowerCase(),
      });
    }

    await new Promise((r) => setTimeout(r, 350));

    return NextResponse.json({ success: true, leadId });
  } catch {
    return NextResponse.json(
      { success: false, error: "Interner Fehler. Bitte erneut versuchen." },
      { status: 500 }
    );
  }
}
