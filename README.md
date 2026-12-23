# Náš Kvíz

Kvízová hra pro celou partu. Administrátor hru vytvoří a ovládá, hráči se připojí z mobilu nebo počítače
napsáním čtyřmístného kódu nebo naskenováním QR kódu. Nepotřebuje žádné účty ani instalaci na mobilech.

## Spuštění doma (všichni na stejné Wi-Fi)

1. Na počítači nainstaluj **Node.js** (verze LTS) z https://nodejs.org. Stačí jednou.
2. Rozbal složku `nas-kviz` a spusť:
   - **Windows:** dvojklik na `start-windows.bat` (když se Windows zeptá na bránu firewall, klikni na **Povolit přístup**),
   - **Mac:** dvojklik na `start-mac.command` (poprvé případně pravým tlačítkem → Otevřít),
   - **cokoli jiného:** v terminálu ve složce `node server.js`.
3. Otevře se prohlížeč s adresou `http://localhost:3000`. Klikni na **Vytvořit novou hru**.
4. Hráči naskenují QR kód z obrazovky (nebo otevřou adresu, kterou ukazuje okno serveru, např. `http://192.168.1.20:3000`) a zadají kód.

Server běží, dokud okno nezavřeš (nebo nezmáčkneš Ctrl+C). Rozehrané hry se ukládají do složky `data`, takže přežijí i restart. Staré hry se po 48 hodinách samy smažou.

## Spuštění na internetu (hráči kdekoli)

Aplikace nemá žádné závislosti, takže ji jde nasadit na libovolný hosting s Node.js, např. zdarma na **Render.com**:
nahraj složku do repozitáře na GitHubu → na Render „New → Web Service“ → vyber repozitář → Start command `node server.js`.
Port si aplikace vezme z proměnné `PORT` sama. (Na bezplatném tarifu se server po čase nečinnosti uspí a první načtení trvá déle.)

## Jak se hraje

**Administrátor**
- Vytvoří hru: název, kdo vymyslí otázky (admin, nebo **společný kvíz**), čas na odpověď, u společného kvízu kolik otázek smí přidat jeden hráč (1–10), bonus za rychlost.
- V čekárně vidí kód, QR kód, připojené hráče a všechny otázky. Otázky může přidávat, upravovat, mazat a řadit.
- Spouští hru, ukazuje správnou odpověď, přidává čas (+10 s), přepíná na další otázku a může hru kdykoli ukončit.
- Během hry i po ní může upravit otázku, odpovědi i správnou odpověď (body se automaticky přepočítají) a změnit nastavení.
- Na konci může spustit nové kolo se stejnými hráči a otázkami.

**Hráč**
- Připojí se kódem nebo QR kódem, napíše jméno a vybere si zvířátko.
- Ve společném kvízu vymyslí své otázky. Vybírá z 5 typů společenských otázek (Moje nej…, Pravda, nebo lež?, Co bych radši?, Kdo z nás…?, Hádej číslo) nebo napíše vlastní. Ke každé může přiložit fotku.
- Otázky všech hráčů se promíchají. Na své vlastní otázky hráč neodpovídá, jen se dívá, jak je hádají ostatní.
- Za správnou odpověď je 100 bodů, s bonusem za rychlost až 150.

Tlačítko **Hlavní stránka** je vždy nahoře. Z hlavní stránky se jde do rozehrané hry vrátit přes **Rozehrané hry → Pokračovat**.

## Firemní kvíz

Při vytváření hry zvol **Pro koho je kvíz? → Firemní kvíz**. Hra funguje stejně (otázky od admina i společný kvíz), jen nabízí firemní typy otázek: **Z mého pracoviště**, **Moje nej…** (s pracovními nápady), **Znáš naši firmu?** a vlastní otázku.

**Jména předem:** při vytváření hry (nebo v čekárně tlačítkem **Jména předem**) napiš jména hráčů. Hráči si po připojení jen klepnou na své jméno (nebo zvolí Jiné jméno…) a výhry do kola jim můžeš napsat ještě předtím, než se připojí. Seznam si prohlížeč pamatuje pro příští hru.

**Kolo štěstí (firemní i dětský kvíz):** zapneš ho při vytváření hry zaškrtnutím **🎡 Na konci kolo štěstí s odměnami** (u firemního je zapnuté samo), později v Nastavení. V čekárně i na konci je karta 🎡 Kolo štěstí → **Nastavit výhry**: rámečky **Odměny pro všechny** a pod nimi rámečky pro jednotlivé hráče (4 rámečky, tlačítkem „+ další políčko“ až 12). Vedle každé odměny vybereš šanci (běžná, 2×, 3×, 5×, 10× větší, nikdy nepadne); hráči ji nevidí. Každý hráč standardně točí 1×. V „Nastavit výhry“ to změníš pro všechny (1×, 2×, 3×, 5× nebo podle umístění: 1. místo 3×, 2. a 3. místo 2×, ostatní 1×) i pro jednotlivé hráče. Po konci hry klikni na **Spustit kolo štěstí**, hráči si zatočí na svých telefonech. Výsledky vidíš u jmen. Tlačítkem **Stáhnout výhry (Excel)** si je uložíš jako tabulku (jméno, umístění, body, výhra, čas a prázdný sloupec Vydáno), nebo je zkopíruješ tlačítkem **Kopírovat přehled výher**. Stáhni si je hned po hře: hra se po 48 hodinách nebo při restartu serveru smaže.

## Soubory

- `server.js` – herní server (čisté Node.js, bez knihoven)
- `public/` – webová aplikace (HTML, CSS, JS) a knihovna pro QR kódy (`qrcode.js`, MIT licence, Kazuhiko Arase)
- `data/` – uložené hry a fotky (vytvoří se samo)
