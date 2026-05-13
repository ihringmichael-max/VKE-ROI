# VKE ROI Tool - Agent Instructions

## Projektziel

Dieses Repo ist die Codex-Arbeitskopie des VKE ROI Tools. Das Original liegt unter:

`/Users/michael-ihring/Documents/Beruf/VKE/ROI-Tool`

Alle konzeptionellen und technischen Aenderungen erfolgen in dieser Kopie:

`/Users/michael-ihring/Documents/Beruf/VKE/ROI-Tool-Codex`

Das Tool soll zwei Aufgaben erfuellen:

1. Homepage-Leadmagnet: Besucher der VKE-Website sollen schnell erkennen, ob Roboterautomatisierung wirtschaftlich interessant sein kann.
2. Sales-Werkzeug: VKE soll beim Kunden oder im Erstgespraech mit wenigen, nachvollziehbaren Eingaben eine grobe ROI-Orientierung berechnen koennen.

Das Tool ist kein verbindliches Angebot, keine technische Anlagenplanung und kein Ersatz fuer eine individuelle Wirtschaftlichkeitsrechnung. Es muss aber fachlich sauber genug sein, dass Geschaeftsfuehrung, Produktionsleitung oder Controlling die Ergebnisse logisch nachvollziehen koennen.

## Aktueller Stand

- Bestehende Implementierung: Next.js 16, React, TypeScript, Tailwind, Recharts, Framer Motion, jsPDF/html2canvas.
- Hauptpfad: `/roi-calculator`.
- Der aktuelle Stand ist ein funktionsfaehiger Prototyp, aber nicht die finale Produktlogik.
- Das aktuelle Dark-Industrial-Design ist nicht bindend und muss spaeter an das Corporate Design der VKE-Homepage angepasst werden.
- Der Techstack-Wechsel zu statischem HTML/CSS/JavaScript ist offen und wird nach der fachlichen Spezifikation entschieden.

## Zielgruppen

- Inhaber und Geschaeftsfuehrer kleiner bis mittlerer Fertigungsbetriebe.
- Produktionsleiter und technische Entscheider groesserer Betriebe.
- VKE Sales-Team fuer schnelle Berechnungen im Kundentermin.

Fuer diese Zielgruppen zaehlen wenige Eingaben, verstaendliche Ergebnisse, transparente Annahmen und keine Scheingenauigkeit.

## Gewuenschter User Flow

1. Teaser auf der Homepage mit wenigen Eingaben und schneller Orientierung.
2. Optionales Lead-Formular vor Detailanalyse, PDF-Export oder Ergebnisversand.
3. Wizard fuer Ist-Zustand, Werkstuecke und Roboterzelle.
4. Ergebnis-Dashboard mit Ampel, Amortisation, Kapitalwert, Personalentlastung, Qualitaet und Kapazitaet.
5. PDF oder teilbarer Ergebnisstand fuer Sales-Nachbereitung.

## Fachliche Leitplanken

Die ROI-Logik muss konservativ, transparent und erklaerbar sein. Wenn ein Wert angezeigt wird, muss klar sein, aus welchen Eingaben er entsteht.

### Harte monetaere Nutzen

Diese Werte duerfen in Amortisation, Kapitalwert und ROI einfliessen:

- Personalentlastung oder reduzierte Bedienerbindung.
- Direkte Ausschussreduktion ueber Materialkosten.
- Optional: Nacharbeitskosten, Reklamationskosten oder Qualitaetskosten, wenn sie explizit abgefragt werden.
- Optional: Mehrproduktion, aber nur wenn Deckungsbeitrag, Verkaufspreis oder Marge sauber abgefragt wird.

### Weiche oder optionale Nutzen

Diese Werte duerfen prominent gezeigt werden, sollten aber nicht automatisch in ROI einfliessen, solange keine monetaere Annahme abgefragt wird:

- Zusaetzliche Maschinenzeit.
- Kuerzere Lieferzeiten.
- Mehr Flexibilitaet.
- Hoehere Prozessstabilitaet.
- Bessere Audit- oder Kundenfaehigkeit.

Formulierungen muessen diese Trennung respektieren: harte Wirtschaftlichkeit vs. qualitativer Nutzen.

## Bekannte fachliche Schwachstellen im aktuellen Stand

Diese Punkte muessen vor einem finalen Kunden-Release adressiert oder bewusst erklaert werden:

1. Maschinen pro Bediener wird abgefragt, aber wirtschaftlich nicht direkt genutzt.
   Der Parameter erscheint im Soll-Zustand wichtig, beeinflusst aktuell aber nicht die Personalkostenlogik. Entweder muss er in die Formel einfliessen oder aus der Kernlogik entfernt bzw. umbenannt werden.

2. Zykluszeit wird abgefragt, aber nicht verwendet.
   Dadurch fehlt ein Plausibilitaetscheck, ob Jahresvolumen und Maschinenlaufzeit zusammenpassen. Zykluszeit sollte mindestens fuer Kapazitaetspruefung, Gutteile/Jahr oder realistische Mehrproduktion genutzt werden.

3. Zusaetzliche Maschinenzeit wird stark verkauft, aber nicht monetarisiert.
   Das ist als Vertriebsargument gut, darf aber nicht so wirken, als waere der Wert bereits im ROI enthalten.

4. OEE ist grundsaetzlich logisch, aber erklaerungsbeduerftig.
   OEE = Verfuegbarkeit x Leistungsgrad x Qualitaet. Die Qualitaet ist aktuell volumenbasiert gewichtet. Bei stark unterschiedlichen Werkstueckwerten oder Zykluszeiten kann das verzerren.

5. Qualitaetseinsparung ist konservativ, aber unvollstaendig.
   Materialkosten sind ein guter Mindestwert. Nacharbeit, Pruefaufwand, Lieferprobleme und Reklamationen fehlen, sollten aber nur optional monetarisiert werden.

## Formellogik - Mindeststandard

Jede Formel muss zentral dokumentiert und testbar sein. Ergebnislabels muessen zu den Formeln passen.

Mindestformeln:

```text
OEE = Verfuegbarkeit x Leistungsgrad x Qualitaet
Personalersparnis = (Personalzeit_Ist - Personalzeit_Soll) x Lohnkosten/Stunde
Qualitaetseinsparung = Summe je Werkstueck aus Delta_Ausschuss x Jahresvolumen x Materialkosten
OpEx = CapEx x OpEx-Prozent
Netto-Jahresvorteil = harte Einsparungen - OpEx
Kapitalwert Jahr n = kumulierter Netto-Vorteil - CapEx
Amortisation = interpolierter Break-even des Kapitalwerts
```

Wenn Lohnkostensteigerung genutzt wird, muss klar sein, dass nur der Personalanteil waechst, nicht automatisch Qualitaet oder sonstige Einsparungen.

## Ergebnisdarstellung

Das Dashboard soll nicht nur Zahlen zeigen, sondern eine nachvollziehbare Entscheidungsgeschichte liefern:

- Lohnt sich die Investition grob?
- Wodurch entsteht der Nutzen?
- Welche Annahmen treiben das Ergebnis?
- Welche Potenziale sind nicht monetarisiert?
- Was sollte VKE im Gespraech als naechstes pruefen?

Die Ampel darf simpel bleiben:

- Gruen: Amortisation bis 5 Jahre.
- Gelb: 5 bis 8 Jahre.
- Rot: ueber 8 Jahre, kein Break-even oder negativer Netto-Jahresvorteil.

Die Ampel muss als Orientierung formuliert werden, nicht als finale Investitionsempfehlung.

## Techstack-Entscheidung

Der Techstack ist noch nicht final. Vor einem Neubau muss entschieden werden, ob die Zielnutzung besser durch statisches HTML/CSS/JavaScript oder durch React/Next.js erfuellt wird.

### HTML/CSS/Vanilla JS spricht dafuer, wenn:

- das Tool direkt und einfach in die bestehende Homepage eingebettet werden soll,
- Hosting ohne Build-Prozess wichtig ist,
- keine komplexe Backend-Integration noetig ist,
- Sales eine leicht portable Version braucht,
- die Anwendung ueberschaubar bleibt.

### React/Next.js spricht dafuer, wenn:

- Lead-Logik, CRM-Anbindung oder Server-API wichtig wird,
- mehrere Varianten, gespeicherte Berechnungen oder Auth geplant sind,
- das Tool langfristig erweitert und komponentenbasiert gepflegt werden soll,
- Charts, PDF, Share-State und Wizard deutlich wachsen.

### Wenn statisches HTML gewaehlt wird

Keinen monolithischen HTML-Klotz bauen. Mindeststruktur:

```text
index.html
assets/styles.css
assets/app.js
assets/roi-formulas.js
assets/charts.js        optional
assets/pdf-export.js    optional
```

Berechnungslogik muss getrennt von UI-Code bleiben.

## Design-Richtung

Das finale Design muss zum Corporate Design der VKE-Homepage passen. Das aktuelle Dark-Industrial-Theme ist nicht bindend.

Designarbeit ist Schritt 3. Bis dahin gilt:

- keine unnoetigen visuellen Experimente,
- klare Lesbarkeit,
- mobile und Desktop beachten,
- Ergebniszahlen duerfen verkaeuferisch wirken, aber nicht unserioes,
- keine ueberzogene Scheingenauigkeit.

## Arbeitsregeln fuer Agenten

- Vor Codeaenderungen zuerst die fachliche Wirkung pruefen.
- Keine neue Formel einbauen, ohne sie in der Ergebnisdarstellung erklaerbar zu machen.
- Keine Eingabe abfragen, die nicht entweder berechnet, erklaert oder bewusst als optional markiert wird.
- Berechnungslogik zentral halten und nicht in UI-Komponenten verstreuen.
- Bei Reviews zuerst fachliche Risiken, dann technische Risiken nennen.
- Bestehende uncommitted Aenderungen nicht ungefragt zuruecksetzen.
- Bei Techstack-Wechsel den Altstand als Referenz behandeln, nicht blind kopieren.

## Naechste sinnvolle Schritte

1. Fachliche Spezifikation der finalen ROI-Logik schreiben.
2. Entscheiden, welche Eingaben fuer Homepage und Sales wirklich noetig sind.
3. Techstack-Entscheidung treffen: statisches HTML oder React/Next.js behalten.
4. Corporate-Design-Richtung aufnehmen und neues UI-Konzept ableiten.
5. Erst danach den finalen Code neu bauen oder refaktorieren.
