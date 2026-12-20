Neon Bus Jam

Neonová logická hra inspirovaná žánrem Parking Jam / Bus Jam. Hráč posílá vozidla z mřížky na parkovací stání, kde nabírají cestující stejné barvy z horního bufferu. Obsahuje 50 úrovní, garáže, tajná vozidla (?), VIP stání, vyklízení stání a obchod s progresivní cenou.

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

### v1.5 (2026-12-20)
- Auta vyjíždějící z garáže se při animaci ořezávají, takže nevyčnívají pod garáží a za ní.

### v1.4 (2026-12-20)
- Fronta cestujících se skládá znovu podle zbývajících barev. Série stejné barvy za sebou jsou nejvýš 3, výjimečně 4. Delší série zůstávají jen na samém konci fronty.

### v1.3 (2026-12-20)
- Za levely dohrané s nápovědou se nepočítají body ani rekord. Příznak se ukládá spolu s rozložením levelu.
- Nové tlačítko **🎲 Nový seed** (klávesa N) vytvoří nové rozložení aktuálního levelu.

### v1.2 (2026-12-20)
- Cestující se míchají mezi několika auty najednou, takže už nejdou desítky stejné barvy za sebou.

### v1.1 (2026-12-20)
- Oprava nesplnitelných levelů: solver už nemá limit 50 tahů, takže ověřuje i velké levely.
- Simulace a hra nabírají cestující stejným pravidlem (nejdřív auto s nejmenším zbytkem kapacity).
- Záložní generátor ověřuje fronty solverem a jako poslední možnost použije frontu řešitelnou z konstrukce.
- Staré uložené rozložení levelů z dřívějších verzí se při prvním načtení zahodí. Postup, body a rekordy zůstávají.
- Nápověda už nehlásí „nevede cesta" u velkých levelů.
