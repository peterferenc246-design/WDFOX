# Slnečné lúče

Samostatný prototyp s ôsmimi ukážkovými činnosťami. Slnko sa otáča automaticky. Po výbere lúča ho zarovná nad opis činnosti a po piatich sekundách pokračuje v otáčaní. Pri zapnutej systémovej predvoľbe obmedzeného pohybu je automatické otáčanie pri otvorení vypnuté.

Otvorte súbor `index.html` v prehliadači. HTML, štýly a skript sú v jednom súbore, takže na spustenie ukážky stačí samotný súbor.

## Testy

V tomto priečinku spustite:

```sh
npm ci
npx playwright install chromium
npm test
```

Ak už máte nainštalované Chromium, jeho cestu môžete nastaviť premennou `CHROMIUM_EXECUTABLE_PATH`. Testy overujú automatické otáčanie, kliknutie a zarovnanie lúča, zobrazenie správneho opisu, obnovenie otáčania, ovládanie klávesnicou a dotykom, obmedzený pohyb a rozloženie pri šírke 320 px.
