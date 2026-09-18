# Kazetové písmená → STL · návod

Nástroj z výkresu loga (DXF, SVG alebo PDF z Illustratora) vyrobí duté kazetové písmená pre 3D tlač,
spočíta filament, rozloží diely na podložky a uloží STL pre slicer.

- Spustenie: dvojklik na `index.html`, alebo online cez odkaz, ktorý dostanete. Nič sa neinštaluje,
  lokálna verzia nepotrebuje internet.
- Prehliadač: Chrome alebo Edge.
- Všetko beží vo vašom počítači, žiadny súbor sa nikam neposiela.

---

## 1. Príprava súboru v Illustratore

1. **Text preveďte na krivky**: `Ctrl+Shift+O`. Neprevedený text nástroj ignoruje.
2. Ak sa písmená dotýkajú a majú byť samostatné diely, **rozdeľte ich na samostatné cesty**.
   Spojené písmená (napríklad A a B s dotykom pätiek) budú jeden diel s jednou spoločnou stenou.
3. Uložte v jednom z formátov:

| Formát | Ako | Poznámka |
|---|---|---|
| DXF | Súbor → Exportovať → Exportovať ako → AutoCAD Interchange File | jednotky **Millimeters**, pomer 1:1 |
| SVG | Súbor → Exportovať → Exportovať ako → SVG | netreba nič nastavovať |
| PDF | Súbor → Uložiť ako → Adobe PDF | berú sa len vyplnené cesty |

Rozmer si v Illustratore zapamätajte (pole W a H). Nástroj musí ukázať to isté.

---

## 2. Postup v nástroji

Hlavička vedie po krokoch, svieti vždy ten, ktorý je na rade.

**1 Otvoriť súbor** → **2 Vygenerovať model** → **3 Rozložiť na podložky** → **4 Stiahnuť STL**

1. **Otvoriť súbor** (alebo súbor pretiahnite do okna). Model sa vygeneruje hneď.
   Skontrolujte **Celok (mm)** vpravo hore oproti Illustratoru.
2. Vľavo nastavte parametre rezu. Náčrt sa prekresľuje živo, model až po kliknutí na **Vygenerovať model**
   (alebo klávesom `Enter` v poli). Dovtedy je sťahovanie zablokované, aby ste nestiahli starý model.
3. **Rozložiť na podložky** rozmiestni diely na podložky podľa skutočného tvaru.
4. **Stiahnuť STL** uloží jeden súbor na podložku. **Plexi DXF** uloží obrys plexi na rezanie.

Dolný riadok hlavičky (**Zobrazenie**) mení len pohľad, nie výsledok: drôtový model, plexi, panel,
mierka, kvalita a návrat z podložiek späť na logo.

---

## 3. Parametre rezu (ľavý panel)

Náčrt je v mierke, hore je líce písmena, dole zadná strana. Predvolené hodnoty v zátvorke.

| Pole | Význam |
|---|---|
| Hĺbka (60) | celková hĺbka písmena |
| Stena (1,6) | hrúbka steny, pri 0,4 mm tryske 4 obvodové čiary |
| Predná hrana – šírka (4) | ako ďaleko trčí hrana dovnútra, na ňu dosadá plexi |
| Predná hrana – hrúbka (1) | hrúbka tejto hrany |
| Plexi (3) | hrúbka plexiskla, kreslí sa v náhľade a určuje priestor zaň |
| Vôľa plexi (0,2) | medzera medzi stenou a plexi, zmenší obrys plexi aj v DXF |
| Zadná hrana – šírka (3) | ako ďaleko trčí zadná hrana dovnútra |
| Zadná hrana – hrúbka (1) | hrúbka zadnej hrany |
| Od zadu (3) | ako ďaleko je zadná hrana od zadnej strany, vznikne priehlbina pre panel |
| Panel (3) | hrúbka zadného panelu, len pre náhľad a kontrolu |
| Duté (zapnuté) | vypnutím vznikne plný model bez dutiny |

Ďalšie:

- **Nábeh 45°** pod zadnou hranou je pevný. Tlačí sa bez podpier.
- **Zaoblenie**: roh v záreze písmena (napríklad v strede N) je zaoblený polomerom rovným hrúbke steny,
  resp. steny s hranou. Rohy otvoru pri vonkajších rohoch písmena ostávajú ostré.
- **Kvalita (8)**: počet úsekov na krivku a jemnosť schodov nábehu. 8 zodpovedá vrstve 0,2 mm.
  Vyššia hodnota je hladšia a väčšia, nižšia rýchlejšia.
- **Mierka (1)**: nechajte 1. Iná hodnota svieti žlto a je varovanie aj v info riadku.

---

## 4. Filament a plán tlače (pravý panel)

| Pole | Význam |
|---|---|
| PLA / PETG | nastaví hustotu (1,24 / 1,27 g/cm³), hustotu možno prepísať |
| Korekcia (100 %) | doladenie voči sliceru: skutočná hmotnosť ÷ vypočítaná × 100 |
| Plná rolka (1000 g) | koľko je na novej rolke, plán si ich pridá toľko, koľko treba |
| Zvyšky (g) | rozrobené rolky, napríklad `420, 700`, použijú sa prvé |
| Podložka (800 × 800) | rozmer podložky tlačiarne |
| Medzera (5) | najmenšia medzera medzi dielmi a od okraja podložky |

Výsledok: celková hmotnosť, dĺžka struny 1,75 mm, počet rolky, poradie tlače, obsah podložiek a zostatok na rolke.
Rolka sa nikdy nemení uprostred podložky. V tabuľke objektov je hmotnosť každého dielu.

**Kalibrácia korekcie:** vytlačte jeden diel, porovnajte hmotnosť so slicerom a hodnotu prepíšte.
Odhad vychádza z objemu modelu, nie zo skutočnej dráhy trysky.

---

## 5. Rozloženie na podložky a ručné úpravy

- Rozmiestňuje podľa **skutočného tvaru**, nie obdĺžnika, takže diely do seba zapadnú.
- Skúša **štyri otočenia** po 90°.
- Dodržiava **Medzeru** a rozloženie **vycentruje** na podložku ako PrusaSlicer.
- Neprekročí rolku: diely jednej podložky vždy vyjdú z jednej rolky.

Ručné úpravy v pohľade na podložky:

| Akcia | Ovládanie |
|---|---|
| Posun dielu | ťahanie myšou kdekoľvek v obryse, krok 1 mm |
| Otočenie o 15° | `R`, späť `Shift+R` |
| Plynulé otáčanie | `Alt` a ťahanie |
| Zrušenie výberu | kliknutie mimo dielu |
| Späť na logo | tlačidlo **Späť na logo** |

Po každej úprave sa kontroluje, či diel neprečnieva z podložky a či dodržuje medzeru.
Hlásenie sa vypíše žlto pod plánom a zapíše do logu. Diel pretiahnutý na inú podložku sa na ňu aj priradí.

---

## 6. Export

- **STL po rozložení**: jeden súbor na podložku, `nazov_podlozka1.stl`. Súradnice sú v rámci podložky.
- **STL bez rozloženia**: jeden súbor s celým logom, `nazov_kazeta_60mm.stl`.
- Model je vždy otočený **lícom na podložku**, aby sa 45° nábeh tlačil bez podpier. Nie je zrkadlený.
- **Plexi DXF**: obrys plexi 1:1 v mm vrátane dier, formát DXF R12, ľavý dolný roh v bode 0,0.
  Ten istý obrys má aj zadný panel, len bez vôle.
- Pri viacerých podložkách sa prehliadač raz spýta, či povolí hromadné sťahovanie. Povoľte.

### Otvoriť v PrusaSliceri

PrusaSlicer nepozná viac podložiek v jednom projekte, to vie Bambu Studio alebo OrcaSlicer.
Každá podložka je preto samostatný súbor a otvára sa vždy jedna, vybraná v zozname vedľa tlačidla.

1. Nástroj spustite cez **spustit.bat** (namiesto dvojkliku na `index.html`). Potrebuje Node.js.
   Otvorí sa prehliadač na adrese `http://127.0.0.1:7777`.
2. Po rozložení vyberte podložku a kliknite **Otvoriť v PrusaSliceri**.
3. STL sa uloží do priečinka `out/` v projekte a rovno sa otvorí v PrusaSliceri.

Keď nástroj otvoríte obyčajným dvojklikom, tlačidlo je vypnuté, lebo prehliadač sám nesmie spúšťať programy.
Vtedy použite **Stiahnuť STL** a súbor otvorte ručne.
Ak máte PrusaSlicer inde ako v `C:\Program Files\Prusa3D`, nastavte cestu premennou `PRUSASLICER`.

---

## 7. Čo sa dá a čo nie

**Dá sa**

- DXF, SVG aj PDF z Illustratora, všetko v milimetroch.
- Duté aj plné písmená, diery v písmenách (A, B, P) majú steny tiež.
- Hmotnosť a dĺžka filamentu, plán rolky a podložiek, poradie tlače.
- True shape nesting so 4 otočeniami, ručné úpravy, kontrola medzier.
- STL po podložkách a DXF plexi.

**Nedá sa**

- Text, ktorý nie je prevedený na krivky. Ignoruje sa.
- Obrysové čiary bez výplne. Berie sa geometria cesty, hrúbka čiary nie.
  V Illustratore použite Object → Path → Outline Stroke.
- PDF, ktoré je len naskenovaný obrázok. Musí obsahovať vektory.
- Vkladanie menších dielov do dier väčších pri rozkladaní (napríklad dovnútra O).
- Iný nábeh ako 45° a iné zaoblenie, než aké dáva hrúbka steny.
- Delenie veľkých dielov na časti. Diel väčší ako podložka sa vypíše ako nezaraditeľný.
- Plexi väčšie ako otvor zadnej hrany sa nedá vložiť zozadu. Buď ho vkladajte pred osadením panelu,
  alebo zadnú hranu zúžte.
- STEP a 3MF. Slicer STL prečíta rovnako.

---

## 8. Riešenie problémov

| Príznak | Príčina | Riešenie |
|---|---|---|
| Rozmery sú násobkom skutočných (napríklad 4×) | pole **Mierka** nie je 1 | dajte 1, pole svieti žlto a varuje aj info riadok |
| „Nenašli sa žiadne uzavreté tvary“ | text nie je na krivky, alebo PDF je obrázok | `Ctrl+Shift+O` v Illustratore, PDF uložte znova z Illustratora |
| Písmeno je plné, bez dutiny | ťah je užší ako dve steny | zväčšite písmo alebo zmenšite **Stena** |
| Dve písmená sú jeden objekt | v Illustratore sa dotýkajú alebo sú zlúčené | rozdeľte ich na samostatné cesty |
| Model sa nedá stiahnuť, tlačidlo je vypnuté | zmenili ste parameter | kliknite **Vygenerovať model** |
| Nezaradené diely ležia pod podložkami | nevyšiel filament alebo sú väčšie ako podložka | doplňte **Zvyšky**, zväčšite **Plnú rolku**, alebo diel zmenšite |
| „Diel je mimo podložky“ | ručný posun alebo otočenie | posuňte späť, alebo dajte **Rozložiť znova** |
| „Diel je bližšie ako X mm k inému“ | ručný posun alebo zväčšená medzera | posuňte diel, alebo znížte **Medzeru** |
| Generovanie trvá dlho | veľké logo a vysoká kvalita | znížte **Kvalitu**, priebeh vidíte na lište |
| Stiahol sa len prvý STL | prehliadač blokuje hromadné sťahovanie | v lište prehliadača povoľte sťahovanie viacerých súborov |
| Tlačidlo **Otvoriť v PrusaSliceri** je vypnuté | nástroj nebeží cez pomocníka | spustite ho cez `spustit.bat` |
| „PrusaSlicer sa nenašiel“ | je nainštalovaný inde | nastavte premennú `PRUSASLICER` na cestu k `prusa-slicer.exe` |
| Prázdne okno po otvorení | starý prehliadač | použite Chrome alebo Edge |
| Niečo iné zlyhalo | — | otvorte **Log** naspodku pravého panela, sú tam chyby aj upozornenia s časom |

Hodnoty parametrov aj nastavenia filamentu si prehliadač pamätá. Po vymazaní údajov stránky
sa vrátia predvolené.

---

## 9. Pre úpravy nástroja

- `src.html` je zdrojový kód, `vendor/` sú knižnice (three.js, Manifold).
- `index.html` vznikne príkazom `node build.mjs`, ktorý knižnice vloží dovnútra. Needitujte ho ručne.
- Lokálny priečinok `test/` so vzorkami na kontrolu po zmenách nie je v repozitári.
- `server.mjs` je voliteľný pomocník: servíruje nástroj na `127.0.0.1:7777` a otvára STL v PrusaSliceri.
  Spúšťa ho `spustit.bat`. Hotové súbory ukladá do `out/`.
