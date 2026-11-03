# 07 – Kennzahlen

## Nordstern je Phase

| Phase | Nordstern-Kennzahl | Warum |
|---|---|---|
| Validierung (Woche 1–8) | Gespräche mit Signal ≥ 2 pro Woche | Misst Lernen, nicht Aktivität |
| Erste Kunden (Woche 8–13) | Zahlende Kunden / Vorbestellungen | Einziger echter Beweis |
| Wachstum | Wiederkehrender Monatsumsatz (MRR) bzw. Deckungsbeitrag pro Monat | Tragfähigkeit |

## Unit Economics – Formeln

**Physisches Produkt (pro Stück):**
```
Netto-Verkaufspreis            P
− Herstellkosten               H
− Verpackung                   V
− Versand + Fulfillment        F
− Zahlungsgebühren             Z   (Prozentsatz × P + Fixbetrag – laut deinem Zahlungsanbieter)
− Retouren-/Schwundquote       R   (erwartete Quote × Warenwert)
= Deckungsbeitrag 1            DB1
```

**Abo / SaaS (pro Kunde):**
```
Kundenwert (LTV) ≈ (monatlicher Umsatz × Bruttomarge) ÷ monatliche Kündigungsquote
Maximal vertretbare Akquisekosten (CAC) ≈ LTV ÷ 3      (gängige Faustregel, keine Garantie)
Amortisation CAC in Monaten = CAC ÷ (monatlicher Umsatz × Bruttomarge)
```

Mit `/unit-economics` rechnet Claude das mit deinen echten Zahlen durch und zeigt,
an welcher Stellschraube es kippt.

## Wochen-Dashboard (in `logs/wochen-review.md`)

| KW | Gespräche | davon Signal ≥ 2 | Anfragen/Leads | Piloten/Vorbestellungen | Umsatz (€) | Std. investiert | Wichtigstes Learning |
|---|---|---|---|---|---|---|---|
