# VKE ROI Tool - Scope fuer Homepage und Sales

## Zweck

Das ROI Tool soll Interessenten schnell in ein wirtschaftliches Gespraech bringen. Es muss nicht jede technische Sonderlogik einer Roboterzelle abbilden, sondern die wichtigsten Nutzenhebel nachvollziehbar und konservativ zeigen.

Es gibt zwei Nutzungssituationen:

1. Homepage: Der Nutzer rechnet selbst eine erste Orientierung und wird zum Kontakt motiviert.
2. Sales: VKE rechnet im Kundengespraech schnell eine plausible Grobbetrachtung durch.

## Erfolgskriterium

Ein guter Ergebnisbildschirm beantwortet in unter einer Minute:

- Lohnt sich Automatisierung grob?
- Wie schnell amortisiert sich die Investition?
- Woher kommt der Nutzen: Personal, Qualitaet, Kapazitaet?
- Welche Annahmen treiben das Ergebnis?
- Was sollte VKE im naechsten Gespraech pruefen?

## Eingaben - Homepage-Modus

Homepage muss kurz bleiben. Maximal sinnvolle Eingaben:

- Schichten pro Tag.
- Stunden pro Schicht oder Produktionsstunden pro Tag.
- Bedienerbindung heute in Prozent oder Stunden.
- Lohnkosten pro Stunde.
- Grobe Investitionssumme.
- Optional: aktuelle Ausschussrate und Materialkosten pro Teil.

Homepage-Ergebnis:

- grobe Personalentlastung pro Jahr,
- grobe Amortisation,
- Hinweis auf nicht monetarisierte Zusatznutzen,
- CTA zur Detailanalyse oder Kontaktaufnahme.

## Eingaben - Sales-/Detailmodus

Der Detailmodus darf mehr fragen, muss aber jede Eingabe nutzen oder bewusst als Kontext markieren.

Pflicht:

- Arbeitstage/Jahr.
- Schichten und Stunden/Schicht.
- Bedienerzeit Ist.
- Lohnkosten/Stunde.
- Investition.
- OpEx-Prozent.
- Soll-Betriebszeit der Roboterzelle.
- Soll-Bedienerzeit oder Maschinen-pro-Bediener-Logik.

Werkstueckbezogen:

- Jahresvolumen.
- Zykluszeit.
- Materialkosten.
- Ausschuss Ist.
- Ausschuss Soll.

Optional:

- Nacharbeitskosten pro fehlerhaftem Teil.
- Deckungsbeitrag pro Gutteil fuer Mehrproduktion.
- Reklamations-/Qualitaetskosten.

## Ergebnislogik

### Muss monetarisiert werden

- Personalentlastung.
- Direkte Ausschussreduktion ueber Materialkosten.
- OpEx als jaehrlicher Abzug.
- CapEx als Anfangsinvestition.

### Darf nur optional monetarisiert werden

- Mehrproduktion durch zusaetzliche Maschinenzeit.
- Nacharbeit.
- Reklamationen.
- Lieferzeitvorteile.

Ohne explizite monetare Eingabe werden diese Punkte als Potenzial angezeigt, nicht in ROI oder Amortisation eingerechnet.

## Kritische Formelentscheidung

Die aktuelle Frage "Maschinen pro Bediener" muss in eine klare Kostenlogik ueberfuehrt werden.

Moegliche Varianten:

1. Bedienerzeit Soll direkt abfragen.
   Vorteil: einfach, transparent, wenig Missverstaendnisse.

2. Maschinen pro Bediener nutzen.
   Formelidee: Personalzeit_Soll_fuer_diese_Zelle = Laufzeit_Soll / Maschinen_pro_Bediener, ggf. multipliziert mit Bedienerquote.
   Risiko: Kunden verstehen eventuell nicht, ob damit Vollzeitbetreuung, Nebenzeit oder geteilte Verantwortung gemeint ist.

Empfehlung fuer Sales und Homepage: Bedienerzeit oder Anwesenheitsquote direkt abfragen, Maschinen-pro-Bediener nur als erklaerender Kontext anzeigen.

## Zykluszeit nutzen

Zykluszeit sollte mindestens fuer Plausibilitaet genutzt werden:

```text
benoetigte Maschinenstunden = Jahresvolumen x Zykluszeit_min / 60
Kapazitaetsdeckung = verfuegbare effektive Laufzeit / benoetigte Maschinenstunden
```

Wenn Soll-Laufzeit groesser ist als benoetigte Zeit, entsteht Kapazitaetspotenzial. Dieses Potenzial darf erst monetarisiert werden, wenn Deckungsbeitrag oder Marge eingegeben wird.

## Empfohlene Ergebnisstruktur

1. Ampel und Amortisation.
2. Harte Wirtschaftlichkeit: CapEx, OpEx, Netto-Jahresvorteil, Kapitalwert.
3. Nutzenaufteilung: Personal vs. Qualitaet.
4. Kapazitaet: zusaetzliche Stunden und moegliche Gutteile, aber klar als Potenzial.
5. Plausibilitaetscheck: Reichen die Laufzeiten fuer die angegebenen Volumina?
6. Annahmenbox: Was wurde gerechnet und was nicht?
7. CTA: "Detaillierte Automatisierungspruefung anfragen" oder Sales-Next-Step.

## Techstack-Ausblick

Fuer die Homepage spricht viel fuer eine statische, leicht einbettbare Version. Fuer langfristige CRM-, Lead- und PDF-Funktionen spricht React/Next.js.

Die Entscheidung soll erst nach der finalen Eingabe- und Ergebnislogik fallen.
