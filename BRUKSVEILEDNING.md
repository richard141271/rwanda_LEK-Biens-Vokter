# Bruksveiledning – LEK-Biens Vokter (Rwanda-utgaven)

Skrevet for deg som ikke er tekniker. Ta det steg for steg.

---

## 1. Hva er dette?

Dette er en kopi av den norske appen «LEK-Biens Vokter», tilpasset Rwanda og
internasjonalt bruk. Forskjellen fra den norske:

- **Språk:** Norsk, Kinyarwanda og Engelsk.
- **Region:** Rwanda eller Norge (styrer myndigheter, sesonger, bier og valuta).
- **Skjulte sider:** Butikk, aksjer, wallet, oppdrag, franchise og lignende er
  slått av. Bare birøkt-funksjonene vises.

Alt som gjaldt birøkt i den norske appen fungerer som før.

---

## 2. Starte appen på din egen maskin

Åpne Terminal og skriv disse to kommandoene (én om gangen):

```bash
cd "/Users/jornsmackbookpro/Documents/trae_projects/rwanda_LEK-Biens Vokter"
```

```bash
npm run build && npx next start -p 3211
```

- `npm run build` = bygger appen på nytt.
- `npx next start -p 3211` = starter appen.

Når det står «Ready», åpne nettleseren og gå til:
**http://localhost:3211**

For å stoppe: trykk `Ctrl + C` i Terminal-vinduet.

> Tips: Under utvikling kan du bruke `npm run dev` i stedet. Da oppdateres
> appen automatisk når koden endres.

---

## 3. Bytte språk og region

1. Logg inn.
2. Gå til **Innstillinger** (tannhjulet i menyen).
3. Finn kortet **«Språk & Region»**.
4. Velg **Region** (🇳🇴 Norge / 🇷🇼 Rwanda) og **Språk**.
5. Valget huskes til neste gang du åpner appen (lagres i nettleseren).

Standardspråket bestemmes av innstillingen `NEXT_PUBLIC_APP_REGION` i
`.env.local` (nå satt til `RW` = Rwanda).

---

## 4. Admin-panel (brukere og tilbakemeldinger)

Gå til: **http://localhost:3211/dashboard/admin**

Der finner du to faner:

- **Brukere** – endre rolle (birøkter / admin) og aktivere/deaktivere kontoer.
- **Tilbakemeldinger** – se meldinger brukere har sendt inn, side ved side med
  norsk oversettelse (oversettes automatisk).

> Merk: Du må være innlogget med rollen `admin` for å komme inn.

---

## 5. Vanlige oppgaver i appen

- **Ny bigård:** Bigårder → «Ny bigård». Bigården merkes automatisk med region.
- **Ny kube:** Bikuber → «Ny». Kuben arver regionen fra bigården sin.
- **Ny inspeksjon:** Åpne en kube → «Ny inspeksjon».
- **VarroaScan:** Skann → ta bilde → få telling og risikonivå.
- **Samle inspeksjon på flere kuber:** velg flere kuber → massehandling.
- **Tilbakemelding:** Innstillinger → lenken «Send tilbakemelding», eller gå til
  **http://localhost:3211/feedback**.

---

## 6. Hva er skjult i denne utgaven?

Disse sidene finnes i koden, men sender deg automatisk til oversikten hvis du
prøver å åpne dem:

- Butikk (`/shop`) og administrasjon av butikk
- Wallet (`/wallet`)
- Honningbørs (`/honey-exchange`)
- Lei en kube (`/lei-en-kube`)
- Oppdrag (`/missions`)
- Franchise (`/franchise`)
- Nettverk (`/network`)
- Kids beekeeper (`/kids-beekeeper`)
- Mattilsynet-siden (`/mattilsynet`)

---

## 7. Viktige begreper (kort forklart)

- **Bigård (apiary):** Stedet der kubene står. Alt annet «henger under» bigården.
- **Kube (hive):** Den enkelte bikuben.
- **Inspeksjon:** En sjekk av en kube (dronning, egg, fôr, temperament …).
- **Region-kode:** `NO` (Norge) eller `RW` (Rwanda). Sikrer at data fra de to
  landene aldri blandes, selv om de ligger i samme database.
- **`.env.local`:** Den hemmelige innstillingsfilen (nøkler og adresser). Skal
  aldri deles eller legges ut på nett.

---

## 8. Gjenstår før appen er «live»

1. **Kjøre database-endringen** (SQL-filen `src/db/migrations/26_...sql`) mot
   databasen – legger til region-kode, språkvalg og tilbakemeldings-tabell.
2. **Publisere på Vercel** – slik at appen får sin egen nettadresse.
3. Fylle inn nøkler for auto-oversettelse (DeepL) hvis du vil ha det.

Disse trenger tilgangene dine (Supabase og Vercel). Spør assistenten om hjelp
steg for steg når du er klar.
