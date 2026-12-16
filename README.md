# ✻ Claude Usage Widget

En widget for iPhone og iPad som viser hvor mye av Claude-kvoten du har brukt. Den ligger på Hjem-skjermen og Låseskjermen, og er bygget for [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). Du trenger verken Xcode eller en Mac.

![Forhåndsvisning](docs/preview.png)

## Hva den viser

| | |
|---|---|
| **5-timers økt** | Hvor mye av økt-vinduet på claude.ai som er brukt, og når det nullstilles |
| **Ukegrense** | Den ukentlige grensen, og når den nullstilles |
| **Modeller · uke** | Egne ukegrenser per modell (f.eks. Opus og Sonnet) når abonnementet har det |
| **Økt · siste 24 t** | En graf over økt-bruken. Widgeten lagrer et punkt hver gang den oppdateres |
| **API-forbruk** *(valgfritt)* | Kostnad hittil denne måneden, i går og per dag de siste 14 dagene, tokens de siste 7 dagene og et budsjett |

Ringene skifter farge etter hvor mye som er brukt: oransje/lilla til vanlig, gul fra 75 % og rød fra 90 %.
Får ikke widgeten kontakt, viser den siste kjente verdier med merket **⚠︎ frakoblet**.

### Størrelser

- **Hjem-skjerm:** liten, medium og stor
- **Låseskjerm:** sirkel, rektangel og linje

Du velger hva en widget viser med **Parameter** (hold inne widgeten → *Rediger widget*):

| Parameter | Viser |
|---|---|
| *(tom)* | 5-timers økt som hovedring (standard) |
| `uke` / `week` | Ukegrensen som hovedring |
| `api` | API-kostnader i stedet for abonnementet |

## Installasjon

1. Installer **Scriptable** fra App Store.
2. Opprett et nytt skript i Scriptable (trykk **+**) og kall det for eksempel `Claude Usage`.
3. Lim inn hele innholdet i [`claude-usage-widget.js`](claude-usage-widget.js).
4. Kjør skriptet med ▶︎. Da åpnes oppsettmenyen:
   - **claude.ai-innlogging (sessionKey)** gir deg abonnementsgrensene (se under).
   - **Admin API-nøkkel** gir deg API-kostnader. Dette er valgfritt.
   - **Månedlig API-budsjett** er også valgfritt.
   - Under **Forhåndsvis** ser du hvordan hver størrelse blir.
5. Gå til Hjem-skjermen, hold inne og trykk **+**. Velg **Scriptable** og ønsket størrelse. Hold så inne widgeten, trykk *Rediger widget* og velg skriptet under **Script**.

Er ingen nøkler lagt inn, viser widgeten demodata med merket **DEMO**. Trykk på den for å åpne oppsettet.

### Hente `sessionKey` (abonnement: Pro/Max/Team)

1. Logg inn på [claude.ai](https://claude.ai) i Chrome, Safari eller Firefox på en datamaskin.
2. Åpne utviklerverktøyene. I Chrome går du til *Application → Cookies → https://claude.ai*.
3. Kopier verdien til cookien **`sessionKey`**. Den starter med `sk-ant-sid…`.
4. Kjør skriptet i Scriptable, velg *claude.ai-innlogging* og lim inn verdien. Skriptet tester tilkoblingen med en gang.

> ⚠️ `sessionKey` gir full tilgang til claude.ai-kontoen din. Nøkkelen lagres bare i iOS-nøkkelringen på enheten. Den sendes kun til `claude.ai`. Ikke del den med noen.
> Nøkkelen slutter å virke når du logger ut av claude.ai. Da må du legge inn en ny.

### Admin API-nøkkel (API-kostnader)

For deg som bruker Claude API via [Claude Console](https://platform.claude.com):
Opprett en **Admin API-nøkkel** (`sk-ant-admin…`) under *Settings → Admin keys* og legg den inn i menyen.
Widgeten henter kostnader og tokens fra [Usage and Cost Analytics API](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api) (`/v1/organizations/analytics/cost` og `/usage`).

Anthropic oppdaterer disse tallene vanligvis innen 4 timer, men det kan ta opptil 24 timer. Derfor viser widgeten «i går» og ikke «i dag», og den store widgeten viser når dataene sist ble oppdatert («per 02:47»).

## Slik fungerer det

- **Abonnement:** Skriptet kaller det samme endepunktet som siden *Settings → Usage* på claude.ai bruker: `GET https://claude.ai/api/organizations/{org}/usage`. Svaret inneholder `five_hour`, `seven_day` og `seven_day_<modell>`, hver med `utilization` (0–100) og `resets_at`.
  Dette endepunktet er **ikke offisielt dokumentert** og kan endres uten varsel.
- **API:** Skriptet bruker det offisielle Admin-API-et med headerne `anthropic-version: 2026-10-21` og `anthropic-beta: analytics-usage-cost-2026-08-24`.
- **Oppdatering:** Widgeten ber om ny oppdatering etter 10 minutter, men det er iOS som bestemmer når den faktisk skjer (ofte hvert 15.–30. minutt).
- **Lagring:** Nøklene ligger i iOS-nøkkelringen. Cache og historikk ligger i `Scriptable/claude-usage-widget/` (lokalt på enheten).
- **Trykk på widgeten** for å åpne `claude.ai/settings/usage`.

## Tilpasning

Øverst i skriptet finner du `SETTINGS` og `THEME`:

```js
const SETTINGS = {
  language: "auto",      // "auto" | "no" | "en"
  refreshMinutes: 10,
  historyHours: 24,
  apiChartDays: 14,
  tapUrl: "https://claude.ai/settings/usage",
};
```

Fargene på ringer, stolper og bakgrunn endrer du i `THEME`.

## Forhåndsvise på datamaskinen

Mappen [`dev/`](dev) har en liten simulator av Scriptable-API-et. Den rendrer widgetene i Chromium med Playwright, slik at du kan se endringer uten å gå via telefonen:

```bash
cd dev
npm install
npm run render     # alle størrelser og scenarier → dev/out/*.png
npm run showcase   # oppdaterer docs/preview.png
```

Simulatoren bruker flexbox for å etterligne SwiftUI-stablene i Scriptable. Den er nær, men ikke piksel-lik. Den endelige sjekken må du gjøre på telefonen.

## Feilsøking

| Melding | Løsning |
|---|---|
| `claude.ai: HTTP 401/403` | `sessionKey` er utløpt. Hent en ny og legg den inn på nytt |
| `HTTP … – Cloudflare` | claude.ai blokkerte forespørselen midlertidig. Det går ofte over av seg selv |
| `API: HTTP 401` | Admin-nøkkelen er feil eller trukket tilbake |
| `API: HTTP 404` | Organisasjonen har ikke tilgang til Usage and Cost Analytics API |
| Grafen viser «Samler data …» | Widgeten trenger noen oppdateringer før det er nok punkter |
