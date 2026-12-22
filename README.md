Neon Bus Jam

Neonová logická hra inspirovaná žánrem Parking Jam / Bus Jam. Hráč posílá vozidla z mřížky na parkovací stání, kde nabírají cestující stejné barvy z horního bufferu. Obsahuje 50 úrovní, garáže, tajná vozidla (?), VIP stání, vyklízení stání a obchod s progresivní cenou.

Generování levelů a fronty cestujících

Level je generovaný deterministicky podle seedu. Generátor připraví až 120 kandidátů, vybere rozložení odpovídající cílové obtížnosti a ověřuje jeho řešitelnost solverem. Záložní postup skládá frontu podle pořadí, v jakém mohou vozidla odjet. Fronta cestujících se skládá po blocích stejné barvy. Běžně jsou to 2 až 3 cestující za sebou, občas 4 (u levelů s méně barvami o něco delší bloky). Barva dalšího bloku nikdy není stejná jako předchozí a barva z bloku před ním má sníženou pravděpodobnost, takže se dvě barvy nestřídají donekonečna. Pořadí, v jakém auta odjíždějí z mřížky, střídá barvy, takže jsou ve frontě naráz až čtyři různé barvy (víc není kvůli čtyřem stáním). Pokud zbývající skladba fronty jiné pořadí neumožňuje (typicky na samém konci), může se barva opakovat nebo střídat.

Ovládání a zkratky

Kliknutí na vozidlo – vyjede po šipce na volné stání (nebo narazí, pokud má zablokovanou cestu).

R – restart aktuální úrovně.

S – promíchání fronty (max. 3× za kolo).

E – režim vyklizení stání (vrátí zvolené vozidlo zpět na mřížku).

H – grafická nápověda (odemkne se po 10. neúspěšném pokusu v daném rozložení).

O – obchod s bonusy.

M – ztlumení / zapnutí zvuku.

F – celá obrazovka.

Historie úprav (Changelog)

[v16 – index_16.html]

Odemčení nápovědy až po 10. pokusu: tlačítko nápovědy zůstává uzamčené (🔒 Nápověda (X/10)), dokud hráč v daném rozložení nedosáhne alespoň 10 pokusů. Při předčasném kliknutí se zobrazí upozornění se zbývajícím počtem pokusů.

Dveře při odjezdu plného vozidla: bílé dveře se při přechodu do stavu leave zavřou a skryjí, takže už nezůstávají trčet do vozovky.

Fyzika návratu vozidla ze stání: trasa návratu vede po komunikacích kolem mřížky až před cílové místo, odkud vozidlo zacouvá (otočený směr jízdy + plynulé zavírání dveří) zpět na mřížku.

Vystupování cestujících zpět do fronty: při vyklizení stání se naložení i právě jdoucí cestující plynule vrátí do bufferu (mode: 'disembark') a zařadí zpět do fronty.

[v15 – index_15.html]

Odstraněn zavádějící fallback nápovědy (puntíky se zobrazují jen pro ověřenou vítěznou sekvenci).

Rozšířen přesný simulátor (simStepExact) a hlubší prohledávání stavů pro složitější úrovně s garážemi.

Přidána jasná zpětná vazba, pokud z aktuálního stavu nevede cesta k výhře.

[v14 – index_14.html]

Trvalá aktivace grafické nápovědy napříč restarty, garážemi a přechody úrovní.

Přepočet sekvence nápovědy z živého stavu hry.

Přidány akce Nové rozložení a Přeskočit level ▶ u zablokovaných stavů.

## Historie verzí

Každá verze odpovídá git tagu v repozitáři.

### [v2.4](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.4)
- Konec hry: po dohrání levelu 50 se zobrazí gratulace se shrnutím (hvězdy celkem, levely na 3 hvězdy, body), ohňostroj a oslavná písnička. Závěr jde zobrazit znovu z menu minihry (**🏆 Závěr hry**).
- Oslavná písnička je vlastní skladba (C dur, asi 16 sekund) zahraná syntezátorem prohlížeče, takže ji vypne tlačítko zvuku. Je v `js/music.js`.
- Nová minihra **🕹 Bus Breakout** (tlačítko v horní liště, odemkne se po dohrání hry): Arkanoid pro jednoho, kde cihly jsou auta a garáže z map hry. Aréna se staví z mapy zvoleného levelu (seed, který jsi hrál). Delší auto vydrží víc zásahů, zničená garáž přidá život. Ovládání: myš, prst nebo šipky/A/D pohybují pálkou, klik nebo mezerník vypustí míček, Esc nebo ✕ vrací do hry. Skóre a rekord se ukládají pro každou z 50 arén.
- Nové testy v `tests/`: písnička (`music.test.js`), závěr hry (`ending.test.js`), napojení minihry (`minigame.test.js`) a fyzika arén (`breakout.test.js`). Běží i na GitHubu.

### [v2.3.2](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.3.2)
- Fronta cestujících má pestřejší a kratší bloky: série 2 až 3 tvoří asi 78 %, čtyřka asi 12 % a delší téměř nejsou. Na vyšších levelech je v prvních 30 cestujících v průměru 4,8 různé barvy (dřív 3) a střídání dvou barev (A-B-A) kleslo z asi 44 % na 13 %. Délka bloků závisí na počtu barev v levelu.
- Pořadí odjezdů aut z mřížky střídá barvy a aktivní jsou nejvýš 4 auta, takže fronta vždy vede k řešení.
- Oprava solveru: cestující se přidělovali autům stejné barvy v jedné konkrétní situaci jinak než ve hře (když nastoupení jednoho cestujícího odkrylo dalšího, sebralo ho mladší auto dřív než starší). Solver mohl hlásit řešitelný level, který se podle pravidel hry nedal dohrát. Chyba byla i ve verzích v2.3 a v2.3.1 a projevovala se vzácně.
- Test dlouhých sérií sleduje, jak často se objeví dlouhá série mimo konec fronty (vzácně, když jsou všechna čtyři aktivní auta stejné barvy), a ne každý výskyt zvlášť.
- Stejný seed dává jiný level než ve v2.3.1.

### [v2.3.1](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.3.1)
- Fronta cestujících se skládá po blocích stejné barvy: běžně 3 až 4 za sebou (asi 64 % sérií), vzácněji 2, 5 nebo 6. Střídání dvou barev (A-B-A) kleslo z asi 44 % na 8,5 % a fronta už skoro nikdy nezačíná střídáním dvou barev (1 z 50 levelů, dřív 14).
- Na začátku fronty jsou aktivní aspoň tři různé barvy aut, pokud to pořadí odjezdů dovolí.
- Nahrazuje penalizaci barev z posledních tří pozic z předchozích commitů.
- Stejný seed dává jiný level než ve v2.3, protože se změnilo skládání fronty.

### [v2.3](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.3)
- Obtížnost roste s číslem levelu: každý level má cílovou obtížnost (počet aut, garáže, tajná a největší auta, počet barev) a generátor vybere z 120 kandidátů ten nejbližší cíli a ověří ho solverem.
- Každý 10. level je **👑 BOSS**: větší mřížka, o čtvrtinu víc aut a víc garáží, pravidla stejná. Bonus za dohrání je dvojnásobný.
- Nové tlačítko **📅 Denní**: velká denní výzva se seedem společným pro všechny hráče (podle data v UTC). Hraje se mimo kampaň, nemění postup v levelech. Body se dávají jen za první dohrání dne bez nápovědy, čas a hvězdy se ukládají jako u ostatních seedů.
- Oprava nesplnitelných levelů při hraní podle nápovědy: solver a hra nastupovaly do aut stejné barvy podle různých pravidel, takže řešení nalezené solverem se mohlo při skutečném časování rozpadnout. Cestující teď nastupují do auta, které vyjelo dřív (i když ještě jede do stání). Toto pravidlo nahrazuje dřívější „auto s nejmenším zbytkem kapacity" z v1.1.
- Jasnější barvy: žlutá je citronová a oranžová sytější, aby spolu nesplývaly.
- Nové testy v `tests/`: obtížnost a denní výzva (`progress.test.js`), hra s náhodným časováním (`realplay.test.js`) a skutečný herní kód po snímcích (`engine.test.js`). Běží i na GitHubu.
- Stejný seed dává od této verze jiný level než ve v2.2.1 (změnilo se generování), starší rekordy podle seedů se k novým rozložením nevztahují.

### [v2.2.1](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.2.1)
- Cestující ve frontě se víc střídají: stejná barva hned po sobě má nižší pravděpodobnost, série jsou nejvýš 2 a jen výjimečně 3. Samostatný cestující tvoří asi 86 % sérií (dřív 65 %).
- Největší autobusy odjíždějí dřív a barvy se střídají, takže na konci fronty nezůstávají dlouhé série stejné barvy. Na samém konci fronty se kvůli posledním autům výjimečně vyskytnou série 10 až 13.
- Stejný seed dává od této verze jiný level než ve v2.2. Dříve uložené rekordy podle seedů se na nová rozložení nevztahují.
- Nový skript `tests/runs.js` vypíše rozdělení délek sérií stejné barvy ve frontách.

### [v2.2](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.2)
- Měří se čas levelu (`⏱` v horní liště). Čas stojí, když je otevřené okno nebo je hra zablokovaná.
- Hodnocení hvězdami: 3 hvězdy za dohrání bez nárazů do limitu (25 s + 4 s na každé vozidlo), 2 hvězdy za nejvýš dva nárazy, 1 hvězda za jakékoli dohrání. S nápovědou je maximum 1 hvězda.
- Lokální rekordy pro jednotlivé seedy (nejlepší čas, hvězdy, počet pokusů). Zobrazují se po výhře a v okně **🔢 Seed**. Levely s nápovědou se do rekordů nezapisují. V seznamu úrovní jsou u levelů hvězdy.
- Nové tlačítko **👁 Barvy**: režim pro barvoslepé, symboly u cestujících i aut. Volba se pamatuje.
- Nový soubor `js/scoring.js` a test `tests/scoring.test.js`, který běží i na GitHubu.

### [v2.1](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.1)
- Level je určený seedem: stejný level a stejný seed dají vždy stejné rozložení. Seed je vidět v horní liště.
- Nové tlačítko **🔢 Seed**: zobrazí seed levelu a umožní zadat vlastní (0 až 999999), například od kamaráda. Po výhře je tlačítko **Znovu tento seed**.
- Generování a ověřování levelů běží ve Web Workeru (`js/worker.js`), takže hra při načítání nezamrzá. Když Worker nejde spustit (otevření ze souboru), generuje se v hlavním vlákně.
- Sdílený kód pro hru i Worker je v novém souboru `js/shared.js`.
- Nové automatické testy `tests/seed.test.js`: opakovatelnost seedů a shoda Workeru s hlavním vláknem. Běží i na GitHubu.
- Starší uložená rozložení nemají seed, v liště se u nich zobrazí `–`.

### [v2.0](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v2.0)
- Kód je rozdělený na samostatné soubory: `index.html`, `css/style.css` a skripty ve složce `js/` (jádro, zvuk, solver, generátor, nápověda, rozložení, stav hry, obchod, vozidla, pravidla, aktualizace, vykreslování, ovládání). Hra se chová stejně, vygenerované levely 1 až 50 jsou shodné s verzí v1.4.
- Kód je přeformátovaný, takže v historii na GitHubu jsou změny čitelné.
- Automatický test na GitHubu (`.github/workflows/test.yml`): po každém pushi se vygeneruje a ověří solverem všech 50 levelů. Test jde spustit i lokálně příkazem `node tests/levels.test.js`.

### [v1.4](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v1.4)
- Série stejné barvy cestujících za sebou jsou nejvýš 3, výjimečně 4. Delší série zůstávají jen na samém konci fronty.
- Auta vyjíždějící z garáže se při animaci ořezávají, takže nevyčnívají pod garáží a za ní.

### [v1.3](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v1.3)
- Za levely dohrané s nápovědou se nepočítají body ani rekord. Příznak se ukládá spolu s rozložením levelu.
- Nové tlačítko **🎲 Nový seed** (klávesa N) vytvoří nové rozložení aktuálního levelu.

### [v1.2](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v1.2)
- Fronta cestujících se skládá z několika aut najednou, takže už nejdou desítky stejné barvy za sebou (série nejvýš 6).
- Záložní generátor levelů ověřuje fronty solverem.

### [v1.1](https://github.com/emesh-emesh-cyber/neon-bus-jam/releases/tag/v1.1)
- Oprava nesplnitelných levelů: solver už nemá limit 50 tahů, takže ověřuje i velké levely.
- Simulace a hra nabírají cestující stejným pravidlem (nejdřív auto s nejmenším zbytkem kapacity).
- Nápověda už nehlásí „nevede cesta" u velkých levelů.
- Staré uložené rozložení levelů z dřívějších verzí se při prvním načtení zahodí. Postup, body a rekordy zůstávají.
