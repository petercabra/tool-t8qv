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

1. **Otvoriť súbor**, alebo ho pretiahnite do okna. Model sa vypočíta hneď.
   Skontrolujte **Šírka × výška × hĺbka** vpravo hore oproti Illustratoru.
2. Na karte **1. Písmeno** nastavte vľavo rez stenou. Model sa po zmene hodnoty prepočíta sám,
   klávesom `Enter` hneď. Kým sa počíta, STL sa nedá stiahnuť, aby ste nestiahli starý model.
3. Karta **2. Podložky a filament** rozloží diely na podložky a ukáže poradie tlače.
4. **Stiahnuť STL** vpravo hore: na karte Písmeno uloží celé logo do jedného súboru, na karte Podložky
   jeden súbor na podložku. **Plexi DXF** uloží obrys plexi na rezanie.

Na vyskúšanie je v prázdnom okne tlačidlo **Ukážkové logo** (10 oblých písmen vysokých 50 cm).

Lišta nad modelom (**Plexi**, **Panel**, **Sieť**, **Celý pohľad**) mení len pohľad, nie výsledok.

---

## 3. Karta Písmeno (ľavý panel)

Hore je rez stenou v skutočnej mierke: líce je hore, zadná strana dole.
Pole a jeho kóta sa zvýrazňujú spolu, klik na kótu skočí do poľa. Predvolené hodnoty v zátvorke.

| Pole | Význam |
|---|---|
| Hĺbka (60) | celková hĺbka písmena, teda výška steny pri tlači. Najviac 80 mm, viac tlačiareň nevytlačí |
| Duté (zapnuté) | vypnutím vznikne plný model bez dutiny |
| Hrúbka steny (1,6) | pri 0,4 mm tryske 4 obvodové čiary |
| Predná hrana: šírka (4) | ako ďaleko trčí hrana dovnútra, na ňu dosadá plexi |
| Predná hrana: hrúbka (1) | hrúbka tejto hrany |
| Plexi: hrúbka (3) | kreslí sa v náhľade a určuje priestor zaň |
| Plexi: vôľa po obvode (0,2) | medzera medzi stenou a plexi, zmenší obrys plexi aj v DXF |
| Zadná hrana: šírka (3) | ako ďaleko trčí zadná hrana dovnútra |
| Zadná hrana: hrúbka (1) | hrúbka zadnej hrany |
| Zadná hrana: od zadnej strany (3) | hĺbka priehlbiny pre panel |
| Zadný panel: hrúbka (3) | len pre náhľad a kontrolu |
| Presnosť (maximálna) | najväčšia odchýlka steny od krivky vo výkrese, pozri nižšie |
| Mierka (1) | nechajte 1. Iná hodnota svieti žlto a je varovanie aj pod modelom |

- **Nábeh 45°** pod zadnou hranou je pevný a je to šikmá plocha, nie schody. Tlačí sa bez podpier.
- **Zaoblenie**: roh v záreze písmena (napríklad v strede N) je zaoblený polomerom rovným hrúbke steny,
  resp. steny s hranou. Rohy otvoru pri vonkajších rohoch písmena ostávajú ostré.

### Presnosť

Počet bodov sa riadi veľkosťou oblúka, takže 50 cm písmeno je rovnako hladké ako 5 cm.

| Voľba | Kedy |
|---|---|
| Maximálna, 0,001 mm | predvolená. Jemnejšie súradnice PrusaSlicer do G-kódu nezapisuje (3 desatinné miesta) |
| Vysoká, 0,005 mm | rovnaká presnosť, akou PrusaSlicer prevádza súbory STEP. Menšie STL, rýchlejšie rezanie |
| Rýchla, 0,02 mm | rýchly odhad pri veľmi veľkých logách |

PrusaSlicer dráhu trysky pri rezaní sám zjednoduší o najviac 0,0125 mm (**G-code resolution** v profile tlače).
Kto chce využiť celú presnosť STL, zníži túto hodnotu.

---

## 4. Karta Podložky a filament

| Pole | Význam |
|---|---|
| Materiál | PLA alebo PETG nastaví hustotu (1,24 / 1,27 g/cm³), hustotu možno prepísať |
| Korekcia hmotnosti (100 %) | doladenie voči sliceru: skutočná hmotnosť ÷ vypočítaná × 100 |
| Nová rolka (1000 g) | koľko je na novej rolke, plán si ich pridá toľko, koľko treba |
| Zvyšky roliek (g) | rozrobené rolky, napríklad `420, 700`, použijú sa prvé |
| Podložka, rozmer (800 × 800) | rozmer podložky tlačiarne |
| Medzera (5) | najmenšia medzera medzi dielmi a od okraja podložky |

Po zmene týchto hodnôt kliknite **Rozložiť znova**, dovtedy sa STL podložiek nedá stiahnuť.

Výsledok vpravo: celková hmotnosť, dĺžka struny 1,75 mm, počet rolky, poradie tlače, obsah podložiek a zostatok na rolke.
Rolka sa nikdy nemení uprostred podložky. V tabuľke dielov je hmotnosť každého dielu.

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
| Späť na logo | karta **1. Písmeno** |

Po každej úprave sa kontroluje, či diel neprečnieva z podložky a či dodržuje medzeru.
Hlásenie sa vypíše žlto nad plánom a do záznamu. Po zmene rezu stenou sa podložky rozložia znova, ručné úpravy sa nezachovajú. Diel pretiahnutý na inú podložku sa na ňu aj priradí.

---

## 6. Export

- **STL po rozložení**: jeden súbor na podložku, `nazov_podlozka1.stl`. Súradnice sú v rámci podložky.
- **STL bez rozloženia**: jeden súbor s celým logom, `nazov_kazeta_60mm.stl`.
- Model je vždy otočený **lícom na podložku**, aby sa 45° nábeh tlačil bez podpier. Nie je zrkadlený.
- **Plexi DXF**: obrys plexi 1:1 v mm vrátane dier, formát DXF R12, ľavý dolný roh v bode 0,0.
  Ten istý obrys má aj zadný panel, len bez vôle.
- Pri viacerých podložkách sa prehliadač raz spýta, či povolí hromadné sťahovanie. Povoľte.

### Otvorenie v PrusaSliceri

Stiahnuté STL otvorte v PrusaSliceri cez File → Import alebo ho pretiahnite do okna.
PrusaSlicer nepozná viac podložiek v jednom projekte (to vie Bambu Studio alebo OrcaSlicer),
preto je každá podložka samostatný súbor a samostatný projekt.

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
| Rozmery sú násobkom skutočných (napríklad 4×) | pole **Mierka** nie je 1 | dajte 1, pole svieti žlto a varuje aj riadok pod modelom |
| „Nenašli sa žiadne uzavreté tvary“ | text nie je na krivky, alebo PDF je obrázok | `Ctrl+Shift+O` v Illustratore, PDF uložte znova z Illustratora |
| Písmeno je plné, bez dutiny | ťah je užší ako dve steny | zväčšite písmo alebo zmenšite **Hrúbku steny** |
| Dve písmená sú jeden objekt | v Illustratore sa dotýkajú alebo sú zlúčené | rozdeľte ich na samostatné cesty |
| STL sa nedá stiahnuť, tlačidlo je sivé | model sa ešte počíta, alebo ste zmenili podložku či rolky | počkajte, na karte Podložky kliknite **Rozložiť znova** |
| Nezaradené diely ležia pod podložkami | nevyšiel filament alebo sú väčšie ako podložka | doplňte **Zvyšky roliek**, zväčšite **Novú rolku**, alebo diel zmenšite |
| „Diel je mimo podložky“ | ručný posun alebo otočenie | posuňte späť, alebo dajte **Rozložiť znova** |
| „Diel je bližšie ako X mm k inému“ | ručný posun alebo zväčšená medzera | posuňte diel, alebo znížte **Medzeru** |
| Výpočet alebo rezanie v sliceri trvá dlho | veľké logo a maximálna presnosť | zvoľte **Presnosť** Vysoká |
| Oblúky sú hranaté aj pri maximálnej presnosti | vo výkrese sú už lomené čiary, nie krivky | exportujte znova ako SVG alebo PDF |
| Stiahol sa len prvý STL | prehliadač blokuje hromadné sťahovanie | v lište prehliadača povoľte sťahovanie viacerých súborov |
| Prázdne okno po otvorení | starý prehliadač | použite Chrome alebo Edge |
| Niečo iné zlyhalo | — | otvorte **Záznam** naspodku pravého panela, sú tam chyby aj upozornenia s časom |

Hodnoty parametrov aj nastavenia filamentu si prehliadač pamätá. Po vymazaní údajov stránky
sa vrátia predvolené.

---

## 9. Pre úpravy nástroja

- `src.html` je zdrojový kód stránky, `geometria.js` výpočet siete, `ukazka.js` ukážkové logo, `vendor/` knižnice (three.js, Manifold).
- `index.html` vznikne príkazom `node build.mjs`, ktorý všetko vloží do jedného súboru. Needitujte ho ručne.
- Lokálny priečinok `test/` so vzorkami na kontrolu po zmenách nie je v repozitári.
