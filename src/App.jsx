// PENSIOEN PLANNER - src/App.jsx
// fix-25: - tabbladen Prognose en Simulatie samengevoegd tot "Prognose & scenario's" (zelfde mogelijkheden:
//           schuifregelaars, pensioeningang, hoog-laag, details per persoon, tijdlijn, grafiek, tabel, vergelijken)
//         - salaris per persoon (bruto/jr) telt mee zolang die persoon werkt; met arbeidskorting 2026 en
//           zonder Zvw-inhouding op loon (die betaalt de werkgever)
// fix-24: tabellen in Simulatie (pensioenen en banksparen) met dezelfde vaste kolombreedtes, zodat de kolommen onder elkaar staan
// fix-23: schakelaar Bruto | Netto (header, onthouden in de browser). Bij netto staan pensioenen, AOW en producten
//         als netto per maand: elk onderdeel krijgt het netto-percentage van het totale inkomen van die persoon
//         in die maand (schatting). Geldt voor Mijn situatie, Prognose (tijdlijn, grafiek, tabel) en Simulatie.
// fix-22: bij alle (inkomens)bedragen staat nu of het bruto of netto is
// fix-21: Simulatie neemt ook banksparen/beleggingsrechten en koopsommen mee: eigen tabel per persoon
//         (doorwerken vs scenario, start/eind, "laat ingaan bij stoppen"), regel in de vergelijking en in de uitleg;
//         eindsituatie = alles ingegaan én tijdelijke uitkeringen (zoals banksparen) gestopt
// fix-20: Prognose toont per persoon wanneer die stopt met werken (lijn in tijdlijn en grafiek) en waarschuwt
//         voor pensioenen die ingaan terwijl iemand nog werkt; per pensioen "laat ingaan bij stoppen" (p.ingangBijStoppen)
// fix-19: banksparen/koopsom: uitkering kan ingaan "zodra [persoon] stopt met werken" (volgt de stopleeftijd in
//         Prognose en Simulatie); rente met decimalen (2,2%) invoerbaar (step="any")
// fix-18: spaargeld en woning: eigen aantal jaren instelbaar (bijv. € 10.000/jr, 10 jaar, vanaf 68)
// fix-17: scherm vult de hele breedte (geen witte rand), minder marge op smalle schermen
// fix-16: Prognose: spaargeld en woning apart aan/uit te zetten; opname stopt als het totaal op is
// fix-15: installeerbaar als app (manifest in public/, meta in index.html) zodat de adresbalk verdwijnt
// fix-14: duidelijkere namen bij "pensioen laten ingaan" (standaardleeftijd uit polis / bij stoppen met werken / zelf op te geven leeftijd)
// fix-13: alle blokken standaard dichtgeklapt (overzicht); klik om open te klappen
// fix-12: header rustiger: alleen "Importeren" zichtbaar, Demo/Backup/Herstel/Help in een ⋯-menu
// fix-11: demo-modus met realistische (fictieve) voorbeeldgegevens (src/DemoData.js).
//         Keuzescherm bij opstarten (demo of eigen gegevens); in demo wordt niets opgeslagen
//         en blijven je eigen gegevens in IndexedDB ongemoeid. Versienummer ook op het startscherm.
// fix-10: vergelijking uitgelegd in gewone woorden: per scenario een korte uitleg
//         ("Wat betekent dit?") en een uitleg per regel van de tabel
// fix-9: tabblad Simulatie omgebouwd tot "scenario's":
//        - de stop-scenario's per persoon staan nu hier (Mijn situatie toont een samenvatting)
//        - varianten bewaren en naast elkaar vergelijken met "doorwerken tot AOW"
//          (netto per maand na stoppen, laagste maand, eindsituatie, aanvulling uit spaargeld)
//        - grafiek netto per maand per scenario
//        - oude "extra aankoop" wordt automatisch een koopsom bij Pensioenen
// fix-8: gegevens van de 2e persoon verdwenen na herladen — opslaan nu centraal
//        via useEffect met de actuele state (zie bij "opslaan")
// fix-7: scenario "eerder (of later) stoppen met werken" per persoon:
//        - schuifregelaar voor de stopleeftijd (per maand)
//        - pensioenopbouw loopt door tot de stopleeftijd (Opgebouwd → TeBereiken uit het XML)
//        - pensioen laten ingaan: standaard / direct bij stoppen / eigen leeftijd (vanaf 60),
//          met een actuariële vervroegings-/uitstelfactor (schatting)
//        - optie hoog-laag (100:75) tot de AOW-leeftijd
//        - overzicht: per regeling doorwerken vs. scenario, inkomensgat, risico partnerpensioen
//        - AOW gecorrigeerd: opbouw gaat door zolang je in NL woont, ook als je stopt met werken
// fix-6: - verwijderen vraagt eerst om bevestiging (VerwijderKnop i.p.v. rode ✕)
//        - alle blokken inklapbaar (Inklapbaar), met samenvatting als ze dicht zijn
//        - "+ Pensioen" per persoon i.p.v. één knop die altijd bij de oudste toevoegde
// fix-5: banksparen/beleggingsrecht en koopsommen invoeren per persoon.
//        Banksparen: saldo nu (+ evt. verwachte waarde van de aanbieder), inleg en rendement
//        tot de startdatum; daarna een uitkering over een looptijd (annuïteit).
//        Koopsom: bedrag + uitkering uit de offerte (of een schatting). Beide tellen
//        als bruto inkomen in box 1 en gaan dus mee in belasting en Zvw.
// fix-4: Help-, Privacy- en Disclaimerpagina (src/InfoPaginas.jsx), bereikbaar via
//        de ❓ Help-knop, de voettekst en #help / #privacy / #disclaimer in de URL
// fix-3: leefsituatie (samenwonend/alleenstaand) per persoon uit het XML-overzicht
//        (LevensSituatie) en instelbaar; bepaalt AOW-bedrag en alleenstaande-ouderenkorting
// fix-2: - berekening per maand i.p.v. per jaar (geboortemaand uit het XML-overzicht);
//          inkomensmomenten vallen nu op de juiste maand (bv. AOW op 67j3m)
//        - tab "Profiel" hernoemd naar "Mijn situatie"
// fix-1: - netto-berekening bijgewerkt naar 2026-tarieven:
//          * apart tarief voor wie de AOW-leeftijd heeft bereikt (17,85% i.p.v. 35,75% in schijf 1)
//          * geen arbeidskorting meer op pensioen/AOW (die geldt alleen voor loon)
//          * ouderenkorting en Zvw-bijdrage (4,85%) meegenomen
//        - inkomensmomenten op het profiel tonen nu per moment de componenten
//          (AOW, elk pensioen, vermogen) plus ingehouden belasting en Zvw
// v11: AOW automatisch berekend op basis van pensioenleeftijd

import { useState, useMemo, useEffect } from "react";
import { HelpPagina, PrivacyPagina, DisclaimerPagina } from "./InfoPaginas.jsx";
import { maakDemoData } from "./DemoData.js";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

const FIX_NR = "fix-25";

// ─── IndexedDB ────────────────────────────────────────────────────────────────
const DB_NAME = "pensioenPlanner";
const STORE   = "gegevens";
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => e.target.result.createObjectStore(STORE);
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror   = () => reject(req.error);
  });
}
async function dbGet(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}
async function dbSet(key, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror    = () => reject(tx.error);
  });
}

// ─── Belasting box 1 2026 (fix-1) ─────────────────────────────────────────────
// Bronnen: Belastingdienst tarieven 2026. Benadering: pensioen en AOW zijn geen loon,
// dus geen arbeidskorting. Zvw-bijdrage wordt door SVB/pensioenuitvoerder ingehouden.
const BEL = {
  schijf1Grens: 38883, schijf2Grens: 78426,
  tariefJong: [0.3575, 0.3756, 0.495],     // jonger dan AOW-leeftijd
  tariefAOW:  [0.1785, 0.3756, 0.495],     // AOW-gerechtigd, geboren na 1946
  ahkJong: 3115, ahkAOW: 1556, ahkAfbouwGrens: 29736,
  ahkAfbouwJong: 0.06398, ahkAfbouwAOW: 0.03196,
  ouderenMax: 2067, ouderenGrens: 46002, ouderenAfbouw: 0.15,
  alleenstaandeOuderen: 540,
  zvwPct: 0.0485, zvwMax: 79409,
};

// Geeft { netto, belasting, zvw } per jaar
// fix-25: arbeidskorting 2026 (Belastingdienst), aparte tabel als je de AOW-leeftijd hebt
function arbeidskorting(a, aow) {
  if (!(a > 0)) return 0;
  const k = aow
    ? (a <= 11965 ? 0.04156 * a : a <= 25845 ? 498 + 0.15483 * (a - 11965) : a <= 45592 ? 2647 + 0.00974 * (a - 25845) : a <= 132920 ? 2840 - 0.0325 * (a - 45592) : 0)
    : (a <= 11965 ? 0.08324 * a : a <= 25845 ? 996 + 0.31009 * (a - 11965) : a <= 45592 ? 5300 + 0.0195 * (a - 25845) : a <= 132920 ? 5685 - 0.0651 * (a - 45592) : 0);
  return Math.max(0, k);
}
// arbeid = het deel van bruto dat salaris is (fix-25)
function berekenNettoDetail(bruto, aowGerechtigd = false, alleenstaand = false, arbeid = 0) {
  if (bruto <= 0) return { netto: 0, belasting: 0, zvw: 0 };
  const t = aowGerechtigd ? BEL.tariefAOW : BEL.tariefJong;
  const s1 = Math.min(bruto, BEL.schijf1Grens);
  const s2 = Math.max(0, Math.min(bruto, BEL.schijf2Grens) - BEL.schijf1Grens);
  const s3 = Math.max(0, bruto - BEL.schijf2Grens);
  let bel = s1 * t[0] + s2 * t[1] + s3 * t[2];
  const ahkMax = aowGerechtigd ? BEL.ahkAOW : BEL.ahkJong;
  const ahkAfb = aowGerechtigd ? BEL.ahkAfbouwAOW : BEL.ahkAfbouwJong;
  let kortingen = Math.max(0, ahkMax - Math.max(0, bruto - BEL.ahkAfbouwGrens) * ahkAfb);
  if (aowGerechtigd) {
    kortingen += Math.max(0, BEL.ouderenMax - Math.max(0, bruto - BEL.ouderenGrens) * BEL.ouderenAfbouw);
    if (alleenstaand) kortingen += BEL.alleenstaandeOuderen;
  }
  kortingen += arbeidskorting(arbeid, aowGerechtigd);                     // fix-25
  bel = Math.max(0, bel - kortingen);
  // Zvw: over loon betaalt de werkgever de bijdrage; over pensioen/AOW wordt die ingehouden (samen tot het maximum)
  const zvw = Math.min(Math.max(0, bruto - arbeid), Math.max(0, BEL.zvwMax - arbeid)) * BEL.zvwPct;
  return { netto: Math.round(bruto - bel - zvw), belasting: Math.round(bel), zvw: Math.round(zvw) };
}
function berekenNetto(bruto, aowGerechtigd = false, alleenstaand = false) {
  return berekenNettoDetail(bruto, aowGerechtigd, alleenstaand).netto;
}

const AOW_VOLLEDIG_SAMEN  = 14379; // bruto/jr bij 100% opbouw, samenwonend
const AOW_VOLLEDIG_ALLEEN = 20929; // bruto/jr bij 100% opbouw, alleenstaand
const AOW_SAMEN_MND  = 1014;       // fallback maandbedrag als geen MPO data
const AOW_ALLEEN_MND = 1450;
const AOW_MAX_JAREN  = 50;         // 50 jaar opbouw = 100%
const JAAR_NU        = new Date().getFullYear();

// ─── Maand-hulpfuncties (fix-2) ───────────────────────────────────────────────
const MAANDEN = ["jan","feb","mrt","apr","mei","jun","jul","aug","sep","okt","nov","dec"];
const gebAbs   = (p) => p.geboortejaar * 12 + ((p.geboortemaand ?? 1) - 1);    // absolute maand van geboorte
const lftMaanden = (p, abs) => abs - gebAbs(p);                                  // leeftijd in hele maanden
const maandenVan = (lftJaren) => Math.round(lftJaren * 12);
const absNaarLabel = (abs) => `${MAANDEN[((abs % 12) + 12) % 12]} ${Math.floor(abs / 12)}`;
const lftLabel = (mnd) => { const j = Math.floor(mnd / 12), m = mnd % 12; return `${j}j${m > 0 ? `${m}m` : ""}`; };
const datumBijLeeftijd = (p, lftJaren) => absNaarLabel(gebAbs(p) + maandenVan(lftJaren));

// ─── Banksparen & koopsommen (fix-5) ──────────────────────────────────────────
const NU_ABS = JAAR_NU * 12 + new Date().getMonth();
const isProduct = (p) => p.type === "bankspaar" || p.type === "koopsom";

// Jaarlijkse annuïteit: kapitaal gelijkmatig opnemen over n jaar tegen rente r
function annuiteit(kapitaal, rentePct, jaren) {
  if (!kapitaal || !jaren || jaren <= 0) return 0;
  const r = (rentePct ?? 0) / 100;
  return r === 0 ? kapitaal / jaren : (kapitaal * r) / (1 - Math.pow(1 + r, -jaren));
}

// Verwacht kapitaal op de startdatum van de uitkering
function kapitaalBijStart(p, persoon, start) {
  const startAbs = gebAbs(persoon) + maandenVan(start ?? p.startLeeftijd ?? 67);
  const r = (p.rendement ?? 0) / 100;
  const inleg = p.inlegPerJaar ?? 0;
  // Vertrekpunt: verwachte waarde van de aanbieder (als ingevuld), anders huidig saldo
  let basisAbs = NU_ABS, basis = p.saldo ?? 0;
  if (p.verwachteWaarde > 0 && p.verwachtJaar > 0) { basis = p.verwachteWaarde; basisAbs = p.verwachtJaar * 12; }
  const jaren = Math.max(0, (startAbs - basisAbs) / 12);
  const groei = Math.pow(1 + r, jaren);
  const inlegWaarde = r === 0 ? inleg * jaren : inleg * (groei - 1) / r;
  // Inleg tot het peiljaar van de verwachte waarde zit daar al in
  return Math.round(basis * groei + (p.verwachteWaarde > 0 ? 0 : inlegWaarde));
}

// Geeft { bedragJr, kapitaal, totLeeftijd, geschat } voor een product
// fix-19: ingang van een product kan aan het stoppen met werken van een persoon hangen (p.startBij = persoonId),
// zodat de uitkering meebeweegt met de stopleeftijd in Prognose en Simulatie. Geeft de leeftijd van de eigenaar.
function productStart(p, persoon, pers) {
  if (p.startBij) {
    const bron = p.startBij === persoon.id ? persoon : pers?.find(x => x.id === p.startBij);
    if (bron) {
      const stopAbs = gebAbs(bron) + maandenVan(bron.pensioenLeeftijd ?? bron.aowStartLeeftijd ?? 67.25);
      return (stopAbs - gebAbs(persoon)) / 12;
    }
  }
  return p.startLeeftijd ?? 67;
}

// Geeft { bedragJr, kapitaal, totLeeftijd, geschat, start } voor een product
function productUitkering(p, persoon, pers) {
  const start = productStart(p, persoon, pers);
  if (p.type === "bankspaar") {
    const looptijd = p.looptijd ?? 20;
    const kapitaal = kapitaalBijStart(p, persoon, start);
    return { bedragJr: annuiteit(kapitaal, p.rente ?? 2, looptijd), kapitaal, totLeeftijd: start + looptijd, geschat: true, start };
  }
  if (p.type === "koopsom") {
    const looptijd = p.looptijd > 0 ? p.looptijd : null;             // leeg/0 = levenslang
    if (p.uitkeringMnd > 0) return { bedragJr: p.uitkeringMnd * 12, kapitaal: p.koopsom ?? 0, totLeeftijd: looptijd ? start + looptijd : null, geschat: false, start };
    const jaren = looptijd ?? Math.max(5, 90 - start); // levenslang: schatting tot 90
    return { bedragJr: annuiteit(p.koopsom ?? 0, p.rente ?? 2, jaren), kapitaal: p.koopsom ?? 0, totLeeftijd: looptijd ? start + looptijd : null, geschat: true, start };
  }
  return { bedragJr: p.bruto_jaar ?? 0, kapitaal: 0, totLeeftijd: p.totLeeftijd, geschat: false, start: p.startLeeftijd };
}

// Verwachte AOW op de AOW-leeftijd (fix-7)
// AOW bouw je op door in Nederland te WONEN (2% per jaar in de 50 jaar vóór je AOW-leeftijd),
// niet door te werken. Eerder stoppen met werken verandert de AOW dus niet.
// Bron: TeBereiken uit het XML (gaat uit van blijven wonen in NL); anders een schatting.
function berekenAOWBijPensioen(persoon) {
  const { aowSamen, aowAlleen, aowTeBereikenSamen, aowTeBereikenAlleen } = persoon;
  const aowLft = persoon.aowStartLeeftijd ?? 67.25;
  const vol = (samen, alleen) => ({ samen, alleen, pctOpbouw: Math.round(samen / AOW_VOLLEDIG_SAMEN * 100), volledig: samen >= AOW_VOLLEDIG_SAMEN * 0.995 });

  if (aowTeBereikenSamen > 0) return vol(aowTeBereikenSamen, aowTeBereikenAlleen || Math.round(aowTeBereikenSamen * AOW_VOLLEDIG_ALLEEN / AOW_VOLLEDIG_SAMEN));
  if (!aowSamen) return vol(AOW_VOLLEDIG_SAMEN, AOW_VOLLEDIG_ALLEEN);       // geen MPO-data: volledige AOW

  // Schatting: huidige opbouw + 2% per nog te wonen jaar tot de AOW-leeftijd
  const lftNu = lftMaanden(persoon, NU_ABS) / 12;
  let pct = aowSamen / AOW_VOLLEDIG_SAMEN + Math.max(0, aowLft - lftNu) / AOW_MAX_JAREN;
  if (pct > 0.99) pct = 1;                                                  // afrondingsverschillen
  pct = Math.min(1, pct);
  return vol(Math.round(AOW_VOLLEDIG_SAMEN * pct), Math.round(AOW_VOLLEDIG_ALLEEN * pct));
}

// ─── Eerder/later stoppen en pensioeningang (fix-7) ───────────────────────────
// Actuariële schatting met een eenvoudige sterftetafel (Gompertz) en rekenrente.
// Gekalibreerd zodat ingang op 62 i.p.v. 67j3m ≈ 28% lager uitkomt (orde van ABP-factoren).
const ACT = { modaal: 89, spreiding: 9, rente: 0.025 };
const overleving = (x, y) => Math.exp(Math.exp((x - ACT.modaal) / ACT.spreiding) - Math.exp((y - ACT.modaal) / ACT.spreiding));
const pvCache = new Map();
// Contante waarde op leeftijd x van €1/jaar levenslang, vanaf leeftijd s
function pvUitkering(x, s) {
  const key = `${x.toFixed(4)}|${s.toFixed(4)}`;
  if (pvCache.has(key)) return pvCache.get(key);
  let v = 0;
  for (let t = s; t < 110; t += 1 / 12) v += (1 / 12) * Math.pow(1 + ACT.rente, -(t - x)) * overleving(x, t);
  pvCache.set(key, v);
  return v;
}
// Factor waarmee een levenslang pensioen (berekend op rekenleeftijd) wijzigt bij een andere ingang
function ingangsFactor(ingang, rekenLft) {
  if (Math.abs(ingang - rekenLft) < 1e-6) return 1;
  const x = Math.min(ingang, rekenLft);
  return pvUitkering(x, rekenLft) / pvUitkering(x, ingang);
}
const INGANG_TEKST = { standaard: "pensioen op standaardleeftijd uit polis", stoppen: "pensioen bij stoppen met werken", eigen: "pensioen op zelf gekozen leeftijd" };   // fix-9
const MIN_INGANG = 60;      // ABP: vanaf de maand waarin je 60 wordt
const MAX_UITSTEL = 5;      // tot 5 jaar na de AOW-leeftijd
const standAbs = (p) => { const [j, m] = (p.standPer ?? "").split("-").map(Number); return j > 0 ? j * 12 + ((m || 1) - 1) : NU_ABS; };

// Opbouw tot de stopleeftijd, uitgedrukt als jaarbedrag op de rekenleeftijd (lineair tussen
// Opgebouwd op StandPer en TeBereiken; de opbouw loopt hooguit tot rekenleeftijd/AOW-leeftijd)
function opbouwBijStoppen(p, persoon) {
  const opg = p.opgebouwd ?? p.bruto_jaar ?? 0;
  const teb = p.teBereiken ?? opg;
  if (teb <= opg) return opg;
  const g = gebAbs(persoon);
  const eindAbs = g + maandenVan(Math.min(p.startLeeftijd, persoon.aowStartLeeftijd ?? 67.25));
  const stopAbs = g + maandenVan(persoon.pensioenLeeftijd ?? p.startLeeftijd);
  const st = standAbs(p);
  const totaal = eindAbs - st;
  if (totaal <= 0) return teb;
  const gewerkt = Math.max(0, Math.min(stopAbs, eindAbs) - st);
  return opg + (teb - opg) * gewerkt / totaal;
}

function ingangLeeftijd(p, persoon) {
  if (p.totLeeftijd != null) return p.startLeeftijd;                    // tijdelijke uitkering: niet verschuiven
  const maxIngang = (persoon.aowStartLeeftijd ?? 67.25) + MAX_UITSTEL;
  // fix-20: dit ene pensioen gaat in zodra de eigenaar stopt met werken (gaat vóór de keuze per persoon)
  if (p.ingangBijStoppen) return Math.min(maxIngang, Math.max(MIN_INGANG, persoon.pensioenLeeftijd ?? p.startLeeftijd));
  const modus = persoon.ingangModus ?? "standaard";
  const i = modus === "stoppen" ? persoon.pensioenLeeftijd
          : modus === "eigen"   ? (persoon.ingangLeeftijd ?? p.startLeeftijd)
          : p.startLeeftijd;
  return Math.min((persoon.aowStartLeeftijd ?? 67.25) + MAX_UITSTEL, Math.max(MIN_INGANG, i));
}

// { basis (op rekenleeftijd), ingang, factor, bedrag (levenslang), hoog, laag, aow }
function pensioenDetail(p, persoon) {
  const basis  = opbouwBijStoppen(p, persoon);
  const ingang = ingangLeeftijd(p, persoon);
  const factor = p.totLeeftijd != null ? 1 : ingangsFactor(ingang, p.startLeeftijd);
  const bedrag = basis * factor;
  const aow = persoon.aowStartLeeftijd ?? 67.25;
  let hoog = bedrag, laag = bedrag;
  if (persoon.hoogLaag && p.totLeeftijd == null && ingang < aow - 1e-6) {
    // Hoog tot AOW, daarna 75% daarvan; zelfde contante waarde
    const totaal = pvUitkering(ingang, ingang), naAow = pvUitkering(ingang, aow);
    hoog = bedrag * totaal / (totaal - 0.25 * naAow);
    laag = 0.75 * hoog;
  }
  return { basis, ingang, factor, bedrag, hoog, laag, aow };
}
// Zelfde persoon, maar doorwerken tot de AOW-leeftijd en standaard ingang (referentie)
const doorwerkScenario = (persoon) => ({ ...persoon, pensioenLeeftijd: persoon.aowStartLeeftijd ?? 67.25, ingangModus: "standaard", hoogLaag: false });

// ─── Parsers (ongewijzigd t.o.v. v9) ─────────────────────────────────────────
function parseerJSON(tekst) {
  const data    = JSON.parse(tekst);
  const details = data?.Details?.OuderdomsPensioenDetails?.OuderdomsPensioen ?? [];
  const polisFirstSeen = {}, polisLastSeen = {};
  details.forEach((blok) => {
    const startLft = (blok.Van?.Leeftijd?.Jaren ?? 67) + (blok.Van?.Leeftijd?.Maanden ?? 0) / 12;
    const isLevenslang = !!blok.Tot?.OuderdomsPensioenEvent;
    (blok.IndicatiefPensioen ?? []).forEach((p) => {
      const h = p.HerkenningsNummer; if (!h) return;
      if (!polisFirstSeen[h]) polisFirstSeen[h] = { startLft, naam: p.PensioenUitvoerder, standPer: p.StandPer };
      polisLastSeen[h] = { bedrag: p.Opgebouwd ?? p.TeBereiken ?? 0, opg: p.Opgebouwd ?? null, teb: p.TeBereiken ?? null, isLevenslang, blok };
    });
  });
  const polissen = Object.keys(polisFirstSeen).map(h => ({
    id: `${h}@${polisFirstSeen[h].startLft}`, naam: polisFirstSeen[h].naam, herkenning: h, type: "pensioen",
    bruto_jaar: polisLastSeen[h].bedrag, startLeeftijd: polisFirstSeen[h].startLft,
    opgebouwd: polisLastSeen[h].opg ?? polisLastSeen[h].bedrag, teBereiken: polisLastSeen[h].teb ?? polisLastSeen[h].bedrag,   // fix-7
    totLeeftijd: polisLastSeen[h].isLevenslang ? null : (() => {
      const lb = [...details].reverse().find(b => (b.IndicatiefPensioen ?? []).some(p => p.HerkenningsNummer === h));
      const tot = lb?.Tot?.Leeftijd;
      return tot ? tot.Jaren + (tot.Maanden ?? 0) / 12 : null;
    })(),
    standPer: polisFirstSeen[h].standPer,
  }));
  let aowSamen = 0, aowAlleen = 0, aowStart = 67.25;
  details.forEach((blok) => {
    const a = blok.AOW?.AOWDetailsOpbouw;
    if (a && a.OpgebouwdSamenwonend > aowSamen) {
      aowSamen = a.OpgebouwdSamenwonend; aowAlleen = a.OpgebouwdAlleenstaand;
      aowStart = (blok.Van?.Leeftijd?.Jaren ?? 67) + (blok.Van?.Leeftijd?.Maanden ?? 0) / 12;
    }
  });
  return { pensioenen: polissen, aow: { samen: aowSamen, alleen: aowAlleen, startLeeftijd: aowStart }, naam: null, geboortejaar: null };
}

function parseerXML(tekst) {
  const doc = new DOMParser().parseFromString(tekst, "application/xml");
  const g = (el, tag) => el.getElementsByTagName(tag);
  const t = (el, tag) => el.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
  const naam = t(doc, "Naam") || null;
  const gbStr = t(doc, "Geboortedatum");
  const geboortejaar = gbStr ? parseInt(gbStr.split("-")[0]) : null;
  const geboortemaand = gbStr ? parseInt(gbStr.split("-")[1]) || null : null;
  const levensSituatie = t(doc, "LevensSituatie");
  const samenwonend = levensSituatie ? !/alleen/i.test(levensSituatie) : null;
  const polisFirstSeen = {}, polisLastSeen = {};
  let aowSamen = 0, aowAlleen = 0, aowStart = 67.25, aowTebSamen = 0, aowTebAlleen = 0;
  const blokken = g(doc, "OuderdomsPensioen");
  for (let b = 0; b < blokken.length; b++) {
    const blok = blokken[b];
    const vanEl = g(blok, "Van")[0];
    const startLft = parseInt(vanEl ? t(vanEl, "Jaren") || "67" : "67") + parseInt(vanEl ? t(vanEl, "Maanden") || "0" : "0") / 12;
    const totEl = g(blok, "Tot")[0];
    const isLevenslang = totEl && t(totEl, "Jaren") === "";
    const totLftNum = totEl && t(totEl, "Jaren") !== "" ? parseInt(t(totEl, "Jaren") || "0") + parseInt(t(totEl, "Maanden") || "0") / 12 : null;
    const aowEl = g(blok, "AOWDetailsOpbouw")[0];
    if (aowEl) { const s = parseInt(t(aowEl, "OpgebouwdSamenwonend") || "0"); if (s > aowSamen) { aowSamen = s; aowAlleen = parseInt(t(aowEl, "OpgebouwdAlleenstaand") || "0"); aowStart = startLft; aowTebSamen = parseInt(t(aowEl, "TeBereikenSamenwonend") || "0"); aowTebAlleen = parseInt(t(aowEl, "TeBereikenAlleenstaand") || "0"); } }
    let polissen = g(blok, "IndicatiefPensioen");
    if (polissen.length === 0) polissen = g(blok, "Pensioen");
    for (let p = 0; p < polissen.length; p++) {
      const pEl = polissen[p]; const h = t(pEl, "HerkenningsNummer"); if (!h) continue;
      const opg = parseInt(t(pEl, "Opgebouwd") || "0"), teb = parseInt(t(pEl, "TeBereiken") || "0");
      const bedrag = opg || teb;
      if (!polisFirstSeen[h]) polisFirstSeen[h] = { startLft, naam: t(pEl, "PensioenUitvoerder") || "Onbekend", standPer: t(pEl, "StandPer") };
      polisLastSeen[h] = { bedrag, opg: opg || teb, teb: Math.max(teb, opg), isLevenslang, totLftNum };
    }
  }
  const polissen = Object.keys(polisFirstSeen).map(h => ({
    id: `${h}@${polisFirstSeen[h].startLft}`, naam: polisFirstSeen[h].naam, herkenning: h, type: "pensioen",
    bruto_jaar: polisLastSeen[h].bedrag, startLeeftijd: polisFirstSeen[h].startLft,
    opgebouwd: polisLastSeen[h].opg, teBereiken: polisLastSeen[h].teb,                                // fix-7
    totLeeftijd: polisLastSeen[h].isLevenslang ? null : polisLastSeen[h].totLftNum,
    standPer: polisFirstSeen[h].standPer,
  }));
  // fix-7: partnerpensioen (vóór pensioeningang) — verzekerd (incl. risicodekking) vs. opgebouwd
  const partner = { verzekerd: 0, opgebouwd: 0 };
  const ppTot = g(doc, "PartnerPensioenTotaal")[0];
  if (ppTot) for (const el of Array.from(ppTot.children)) {
    if (el.localName !== "Pensioen" && el.localName !== "IndicatiefPensioen") continue;
    partner.verzekerd += parseInt(t(el, "VerzekerdBedrag") || "0");
    partner.opgebouwd += parseInt(t(el, "OpgebouwdBedrag") || "0");
  }
  return { pensioenen: polissen, aow: { samen: aowSamen, alleen: aowAlleen, startLeeftijd: aowStart, teBereikenSamen: aowTebSamen, teBereikenAlleen: aowTebAlleen }, partner, naam, geboortejaar, geboortemaand, samenwonend };
}

function parseerBestand(inhoud, naam) {
  const lower = naam.toLowerCase();
  if (lower.endsWith(".json")) return parseerJSON(inhoud);
  if (lower.endsWith(".xml"))  return parseerXML(inhoud);
  throw new Error("Gebruik .json of .xml van mijnpensioenoverzicht.nl");
}

const DEFAULT = {
  personen: [], pensioenen: [],
  vermogen: { spaargeld: 0, spaargeldGebruikVanaf: 67, spaargeldPerJaar: 0, woningWaarde: 0, woningGebruikVanaf: 75, woningPerJaar: 0 },
  simulatie: { scenarios: [] },                                   // fix-9
};
// fix-9: oude simulatie (extra aankoop) omzetten naar een koopsom; simulatie = bewaarde scenario's
function normaliseer(d) {
  let pensioenen = d.pensioenen ?? [];
  const oud = d.simulatie ?? {};
  if (oud.aankoopJaar > 0 && d.personen?.length) {
    const oudste = [...d.personen].sort((a, b) => gebAbs(a) - gebAbs(b))[0];
    pensioenen = [...pensioenen, { id: `koopsom_migr_${Date.now()}`, naam: "Extra aankoop (uit oude simulatie)", type: "koopsom", eigenaarId: oudste.id,
      koopsom: oud.aankoopBedrag ?? 0, uitkeringMnd: oud.aankoopUitkering ?? 0, startLeeftijd: (oudste.pensioenLeeftijd ?? 67.25) + oud.aankoopJaar, looptijd: 0, rente: 2 }];
  }
  return { ...d, pensioenen, simulatie: { scenarios: Array.isArray(oud.scenarios) ? oud.scenarios : [] } };
}
// fix-17: "€ 10.000/jr vanaf 68, 10 jaar" / "…, tot het op is (± 12 jr)" / "…, onbeperkt"
const vermogenTekst = (perJaar, vanaf, totaal, jaren) =>
  `€ ${perJaar.toLocaleString("nl-NL")}/jr netto vanaf ${vanaf}` + (jaren > 0 ? `, ${jaren} jaar` : totaal > 0 ? `, tot het op is (± ${Math.round(totaal / perJaar)} jr)` : ", onbeperkt");
const KLEUREN = ["#c9a84c", "#a084c9", "#4caf8a", "#5b9bd5", "#e07b54"];

export default function PensioenApp() {
  const [tab, setTab]                   = useState("profiel");
  const [geladen, setGeladen]           = useState(false);
  const [opgeslagen, setOpgeslagen]     = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const [prognoseView, setPrognoseView] = useState("tijdlijn");
  // fix-11: null = nog kiezen (startscherm) · "eigen" = eigen gegevens (opgeslagen) · "demo" = voorbeeld (niet opgeslagen)
  const [modus, setModus] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);                      // fix-12: ⋯-menu in de header

  // Info-pagina's (fix-4): gekoppeld aan #help / #privacy / #disclaimer
  const INFO = ["help", "privacy", "disclaimer"];
  const leesHash = () => { const h = window.location.hash.replace("#", ""); return INFO.includes(h) ? h : null; };
  const [infoPagina, setInfoPagina] = useState(leesHash);
  useEffect(() => {
    const onHash = () => setInfoPagina(leesHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  function naarInfo(pagina) {
    if (pagina) window.location.hash = pagina;
    else history.replaceState(null, "", window.location.pathname + window.location.search);
    setInfoPagina(pagina);
    window.scrollTo(0, 0);
  }

  // fix-23: bedragen bruto of netto tonen (voorkeur in de browser)
  const [weergave, setWeergaveRaw] = useState(() => { try { return localStorage.getItem("pp_weergave") === "netto" ? "netto" : "bruto"; } catch { return "bruto"; } });
  const setWeergave = (v) => { setWeergaveRaw(v); try { localStorage.setItem("pp_weergave", v); } catch { /* geen opslag */ } };
  const toonNetto = weergave === "netto";
  // fix-23: netto-factor voor een persoon in een maand (scenario pers), voor tabellen in Simulatie
  const nettoFactor = (persId, abs, pers) => berekenMaand(abs, pers ?? personen).perPersoon[persId]?.factor ?? 1;
  const [personen,   setPersonenRaw]   = useState(DEFAULT.personen);
  const [pensioenen, setPensioenenRaw] = useState(DEFAULT.pensioenen);
  const [vermogen,   setVermogenRaw]   = useState(DEFAULT.vermogen);
  const [simulatie,  setSimulatieRaw]  = useState(DEFAULT.simulatie);

  useEffect(() => {
    (async () => {
      try {
        const raw = await dbGet("state");
        const saved = raw ? normaliseer(raw) : null;                  // fix-9
        if (saved) {
          if (saved.personen)   setPersonenRaw(saved.personen);
          if (saved.pensioenen) setPensioenenRaw(saved.pensioenen);
          if (saved.vermogen)   setVermogenRaw(saved.vermogen);
          if (saved.simulatie)  setSimulatieRaw(saved.simulatie);
          if (saved.personen?.length) setModus("eigen");               // fix-11: eigen gegevens aanwezig → direct openen
        }
      } catch (e) { console.warn(e); }
      setGeladen(true);
    })();
  }, []);

  // fix-11: demo starten (in het geheugen, zonder iets op te slaan) en weer verlaten
  function startDemo() {
    const d = maakDemoData();
    setPersonenRaw(d.personen); setPensioenenRaw(d.pensioenen); setVermogenRaw(d.vermogen); setSimulatieRaw(d.simulatie);
    setImportStatus(null); setTab("profiel"); setModus("demo");
    window.scrollTo(0, 0);
  }
  async function stopDemo() {
    let saved = null;
    try { const raw = await dbGet("state"); saved = raw ? normaliseer(raw) : null; } catch (e) { console.warn(e); }
    setPersonenRaw(saved?.personen ?? DEFAULT.personen);
    setPensioenenRaw(saved?.pensioenen ?? DEFAULT.pensioenen);
    setVermogenRaw(saved?.vermogen ?? DEFAULT.vermogen);
    setSimulatieRaw(saved?.simulatie ?? DEFAULT.simulatie);
    setImportStatus(null); setTab("profiel");
    setModus(saved?.personen?.length ? "eigen" : null);               // geen eigen gegevens → terug naar het startscherm
  }

  // fix-8: opslaan gebeurt nu op één plek, ná elke wijziging, met de actuele state.
  // Voorheen sloeg elke setter direct op met de (verouderde) waarden van de andere
  // onderdelen. Bij import (setPersonen + setPensioenen) overschreef de tweede opslag
  // daardoor de nieuwe persoon weer, en was die na herladen verdwenen.
  const setPersonen   = setPersonenRaw;
  const setPensioenen = setPensioenenRaw;
  const setVermogen   = setVermogenRaw;
  const setSimulatie  = setSimulatieRaw;
  useEffect(() => {
    if (!geladen || modus !== "eigen") return;  // niet overschrijven tijdens laden; in demo/startscherm nooit opslaan (fix-11)
    dbSet("state", { personen, pensioenen, vermogen, simulatie })
      .then(() => setOpgeslagen(new Date()))
      .catch(e => console.warn(e));
  }, [geladen, modus, personen, pensioenen, vermogen, simulatie]);

  function importeerBestand(e) {
    const file = e.target.files[0]; if (!file) return; e.target.value = "";
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const result = parseerBestand(ev.target.result, file.name);
        if (!result.pensioenen?.length) { setImportStatus({ ok: false, tekst: "❌ Geen pensioenregelingen gevonden." }); return; }
        let eigenaarId, nieuwePersonen = [...personen];
        // fix-7: AOW te bereiken + partnerpensioen (alleen als het overzicht ze bevat)
        const extra = {
          ...(result.aow.teBereikenSamen > 0 ? { aowTeBereikenSamen: result.aow.teBereikenSamen, aowTeBereikenAlleen: result.aow.teBereikenAlleen } : {}),
          ...(result.partner && result.partner.verzekerd + result.partner.opgebouwd > 0 ? { partnerVerzekerd: result.partner.verzekerd, partnerOpgebouwd: result.partner.opgebouwd } : {}),
        };
        if (result.naam) {
          const bestaand = personen.find(p => p.naam === result.naam);
          if (bestaand) {
            eigenaarId = bestaand.id;
            nieuwePersonen = nieuwePersonen.map(p => p.id === eigenaarId ? { ...p, ...extra, geboortejaar: result.geboortejaar ?? p.geboortejaar, geboortemaand: result.geboortemaand ?? p.geboortemaand, samenwonend: result.samenwonend ?? p.samenwonend, aowSamen: result.aow.samen || p.aowSamen, aowAlleen: result.aow.alleen || p.aowAlleen, aowStartLeeftijd: result.aow.startLeeftijd ?? p.aowStartLeeftijd } : p);
          } else {
            eigenaarId = `persoon_${Date.now()}`;
            nieuwePersonen = [...personen, { id: eigenaarId, naam: result.naam, ...extra, geboortejaar: result.geboortejaar ?? 1970, geboortemaand: result.geboortemaand ?? 1, samenwonend: result.samenwonend ?? undefined, pensioenLeeftijd: result.aow.startLeeftijd ?? 67.25, aowSamen: result.aow.samen, aowAlleen: result.aow.alleen, aowStartLeeftijd: result.aow.startLeeftijd ?? 67.25 }];
          }
        } else {
          if (personen.length === 0) {
            eigenaarId = `persoon_${Date.now()}`;
            nieuwePersonen = [{ id: eigenaarId, naam: "Ik", geboortejaar: 1970, pensioenLeeftijd: result.aow.startLeeftijd ?? 67.25, aowSamen: result.aow.samen, aowAlleen: result.aow.alleen, aowStartLeeftijd: result.aow.startLeeftijd ?? 67.25 }];
          } else {
            const zonder = personen.find(p => !pensioenen.some(x => x.eigenaarId === p.id));
            eigenaarId = zonder?.id ?? personen[0].id;
            nieuwePersonen = nieuwePersonen.map(p => p.id === eigenaarId ? { ...p, aowSamen: result.aow.samen || p.aowSamen, aowAlleen: result.aow.alleen || p.aowAlleen, aowStartLeeftijd: result.aow.startLeeftijd ?? p.aowStartLeeftijd } : p);
          }
        }
        // fix-8: ook pensioenen zonder (bestaande) eigenaar opruimen — achtergebleven door de oude opslagfout
        const bestaandePens = pensioenen.filter(p => p.eigenaarId !== eigenaarId && nieuwePersonen.some(x => x.id === p.eigenaarId));
        const nieuwePens = result.pensioenen.map((p, i) => ({ ...p, id: `${eigenaarId}_${p.herkenning ?? i}_${p.startLeeftijd}`, eigenaarId }));
        setPersonen(nieuwePersonen);
        setPensioenen([...bestaandePens, ...nieuwePens]);
        const naam = nieuwePersonen.find(p => p.id === eigenaarId)?.naam ?? "onbekend";
        setImportStatus({ ok: true, tekst: `✅ ${nieuwePens.length} regelingen ingeladen voor ${naam}${result.aow.samen > 0 ? ` · AOW € ${result.aow.samen.toLocaleString("nl-NL")}/jr bruto` : ""}` });
        setTab("pensioenen");
      } catch (err) { console.error(err); setImportStatus({ ok: false, tekst: `❌ ${err.message}` }); }
    };
    reader.onerror = () => setImportStatus({ ok: false, tekst: "❌ Kon bestand niet lezen" });
    reader.readAsText(file);
  }

  function exporteer() {
    const blob = new Blob([JSON.stringify({ personen, pensioenen, vermogen, simulatie }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `pensioen-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
  }
  function importeerBackup(e) {
    const file = e.target.files[0]; if (!file) return; e.target.value = "";
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const d = normaliseer(JSON.parse(ev.target.result));          // fix-9
        if (d.personen)   setPersonen(d.personen);
        if (d.pensioenen) setPensioenen(d.pensioenen);
        if (d.vermogen)   setVermogen(d.vermogen);
        if (d.simulatie)  setSimulatie(d.simulatie);
        setImportStatus({ ok: true, tekst: "✅ Backup hersteld" });
      } catch { setImportStatus({ ok: false, tekst: "❌ Ongeldig backup bestand" }); }
    };
    reader.readAsText(file);
  }

  const personenGesorteerd = useMemo(() => [...personen].sort((a, b) => gebAbs(a) - gebAbs(b)), [personen]);

  // Leefsituatie (fix-3): expliciet ingesteld, anders: samen als er >1 persoon is
  const isSamenwonend = (persoon) => persoon.samenwonend ?? (personen.length > 1);

  // ─── Rekenkern per maand (fix-2) ──────────────────────────────────────────────
  // Alle bedragen blijven jaarbedragen (bedragJr); een moment start in de maand
  // waarin de leeftijd bereikt wordt.
  // fix-9: pers = personen met evt. scenario-instellingen (standaard de huidige)
  function berekenMaand(abs, pers = personen) {
    const items = [];
    let totPensioenBruto = 0, totAowBruto = 0, totNetto = 0, totBelasting = 0, totZvw = 0;
    const perPersoon = {};

    let totPensioenNetto = 0, totAowNetto = 0, totSalaris = 0, totSalarisNetto = 0;   // fix-25: salaris
    pers.forEach((persoon) => {
      const isSamen = isSamenwonend(persoon);
      const lftM = lftMaanden(persoon, abs);
      const eersteItem = items.length;                                     // fix-23
      const eigenaarIdx = personenGesorteerd.findIndex(x => x.id === persoon.id);
      let persoonPensioenBruto = 0;

      pensioenen.filter(p => p.eigenaarId === persoon.id).forEach((p) => {
        let gestart, gestopt, bedrag;
        if (isProduct(p)) {
          const pu = productUitkering(p, persoon, pers);                  // fix-5/19
          gestart = lftM >= maandenVan(pu.start);
          gestopt = pu.totLeeftijd != null && lftM >= maandenVan(pu.totLeeftijd);
          bedrag = pu.bedragJr;
        } else {
          const d = pensioenDetail(p, persoon);                           // fix-7
          gestart = lftM >= maandenVan(d.ingang);
          gestopt = p.totLeeftijd != null && lftM >= maandenVan(p.totLeeftijd);
          bedrag = lftM < maandenVan(d.aow) ? d.hoog : d.laag;
        }
        if (gestart && !gestopt) {
          persoonPensioenBruto += bedrag;
          items.push({ type: "pensioen", naam: p.naam, bedragJr: Math.round(bedrag), eigenaar: persoon.naam, eigenaarIdx, isNetto: false });
        }
      });

      // fix-25: salaris zolang deze persoon nog werkt (niet in het verleden)
      let persoonSalaris = 0;
      if (persoon.salarisJr > 0 && abs >= NU_ABS && lftM < maandenVan(persoon.pensioenLeeftijd ?? persoon.aowStartLeeftijd ?? 67.25)) {
        persoonSalaris = persoon.salarisJr;
        items.push({ type: "salaris", naam: "Salaris", bedragJr: Math.round(persoonSalaris), eigenaar: persoon.naam, eigenaarIdx, isNetto: false });
      }
      const aowStartM = maandenVan(persoon.aowStartLeeftijd ?? 67.25);
      const aowGerechtigd = lftM >= aowStartM;
      let persoonAowBruto = 0;
      if (aowGerechtigd) {
        const aowBerekend = berekenAOWBijPensioen(persoon);
        persoonAowBruto = isSamen ? aowBerekend.samen : aowBerekend.alleen;
        items.push({ type: "aow", naam: "AOW", bedragJr: Math.round(persoonAowBruto), eigenaar: persoon.naam, eigenaarIdx, isNetto: false, aowVolledig: aowBerekend.volledig, aowPct: aowBerekend.pctOpbouw });
        totAowBruto += persoonAowBruto;
      }

      totPensioenBruto += persoonPensioenBruto;
      const nd = berekenNettoDetail(Math.round(persoonPensioenBruto) + Math.round(persoonAowBruto) + Math.round(persoonSalaris), aowGerechtigd, !isSamen, Math.round(persoonSalaris));
      totSalaris += persoonSalaris;
      totNetto += nd.netto; totBelasting += nd.belasting; totZvw += nd.zvw;
      // fix-23: netto per onderdeel = bruto × (netto / bruto) van deze persoon in deze maand
      const persBruto = Math.round(persoonPensioenBruto) + Math.round(persoonAowBruto) + Math.round(persoonSalaris);
      const factor = persBruto > 0 ? nd.netto / persBruto : 1;
      for (let ii = eersteItem; ii < items.length; ii++) items[ii].nettoJr = Math.round(items[ii].bedragJr * factor);
      totPensioenNetto += persoonPensioenBruto * factor; totAowNetto += persoonAowBruto * factor; totSalarisNetto += persoonSalaris * factor;
      perPersoon[persoon.id] = { lftM, pensioenBruto: persoonPensioenBruto, aowBruto: persoonAowBruto, factor, netto: nd.netto };
    });

    // Vermogen: netto — geen belasting
    const lftOudsteM = personenGesorteerd[0] ? lftMaanden(personenGesorteerd[0], abs) : 0;
    // fix-16: per bron aan/uit te zetten (Prognose) en de bron loopt op als het totaal is opgenomen
    // fix-17: eigen aantal jaren instelbaar (bijv. 10.000 per jaar, 10 jaar, vanaf 68); leeg/0 = tot het totaal op is
    const vermogenBedrag = (mee, vanaf, perJaar, totaal, jaren) => {
      if (mee === false || !(perJaar > 0)) return 0;
      const start = maandenVan(vanaf);
      if (lftOudsteM < start) return 0;
      if (jaren > 0) return lftOudsteM < start + Math.round(jaren * 12) ? perJaar : 0;
      if (totaal > 0 && lftOudsteM >= start + Math.round(totaal / perJaar * 12)) return 0;   // totaal 0 = onbeperkt
      return perJaar;
    };
    const spaargeld = vermogenBedrag(vermogen.spaargeldMee, vermogen.spaargeldGebruikVanaf, vermogen.spaargeldPerJaar, vermogen.spaargeld, vermogen.spaargeldJaren);
    const woning    = vermogenBedrag(vermogen.woningMee,    vermogen.woningGebruikVanaf,    vermogen.woningPerJaar,    vermogen.woningWaarde, vermogen.woningJaren);
    if (spaargeld > 0) { items.push({ type: "vermogen", naam: "Spaargeld inzetten", bedragJr: spaargeld, nettoJr: spaargeld, eigenaar: "", eigenaarIdx: -1, isNetto: true }); totNetto += spaargeld; }
    if (woning > 0)    { items.push({ type: "vermogen", naam: "Woning (hypotheek/verkoop)", bedragJr: woning, nettoJr: woning, eigenaar: "", eigenaarIdx: -1, isNetto: true }); totNetto += woning; }

    return {
      totBrutoMnd: Math.round((totPensioenBruto + totAowBruto + totSalaris) / 12),
      totNettoMnd: Math.round(totNetto / 12),
      belastingMnd: Math.round(totBelasting / 12), zvwMnd: Math.round(totZvw / 12),
      totNettoMndZonderVermogen: Math.round((totNetto - spaargeld - woning) / 12),
      spaargeld, woning, items,
      // jaarbedragen voor grafiek/tabel
      pensioenBrutoJr: totPensioenBruto, aowBrutoJr: totAowBruto, nettoJr: totNetto, perPersoon,
      pensioenNettoJr: totPensioenNetto, aowNettoJr: totAowNetto,                          // fix-23
      salarisBrutoJr: totSalaris, salarisNettoJr: totSalarisNetto,                         // fix-25
    };
  }

  // Eerste maand: vroegste inkomen van wie dan ook (fix-7: ingang kan verschoven zijn)
  const startMaand = useMemo(() => {
    if (personenGesorteerd.length === 0) return JAAR_NU * 12;
    const starts = [];
    personen.forEach(persoon => {
      pensioenen.filter(p => p.eigenaarId === persoon.id).forEach(p =>
        starts.push(gebAbs(persoon) + maandenVan(isProduct(p) ? productStart(p, persoon, personen) : ingangLeeftijd(p, persoon))));
    });
    const oudste = personenGesorteerd[0];
    return starts.length > 0 ? Math.min(...starts) : gebAbs(oudste) + maandenVan(oudste.pensioenLeeftijd);
  }, [personen, personenGesorteerd, pensioenen]);
  const startJaar = Math.floor(startMaand / 12);

  // ─── fix-9: kerncijfers van een scenario ──────────────────────────────────────
  // Het salaris zit niet in de app; daarom kijken we vanaf het moment dat jullie
  // ALLEBEI gestopt zijn tot de eindsituatie (alle AOW en pensioenen ingegaan,
  // fix-21: en tijdelijke uitkeringen zoals banksparen weer gestopt).
  function kerncijfers(pers) {
    if (pers.length === 0) return null;
    const stopAbs = pers.map(p => gebAbs(p) + maandenVan(p.pensioenLeeftijd ?? p.aowStartLeeftijd ?? 67.25));
    const beginAbs = Math.max(...stopAbs);
    let eindAbs = beginAbs;
    pers.forEach(p => {
      eindAbs = Math.max(eindAbs, gebAbs(p) + maandenVan(p.aowStartLeeftijd ?? 67.25));
      pensioenen.filter(x => x.eigenaarId === p.id).forEach(x => {
        eindAbs = Math.max(eindAbs, gebAbs(p) + maandenVan(isProduct(x) ? productStart(x, p, pers) : ingangLeeftijd(x, p)));
        // fix-21: tijdelijke uitkering (banksparen, tijdelijk pensioen) telt niet mee in de vaste eindsituatie
        const tot = isProduct(x) ? productUitkering(x, p, pers).totLeeftijd : x.totLeeftijd;
        if (tot != null) eindAbs = Math.max(eindAbs, gebAbs(p) + maandenVan(tot));
      });
    });
    eindAbs = Math.min(eindAbs, beginAbs + 20 * 12);
    // fix-21: banksparen / koopsommen in dit scenario
    const producten = pers.flatMap(p => pensioenen.filter(x => x.eigenaarId === p.id && isProduct(x)).map(x => {
      const pu = productUitkering(x, p, pers);
      const sAbs = gebAbs(p) + maandenVan(pu.start);
      const fac = berekenMaand(sAbs, pers).perPersoon[p.id]?.factor ?? 1;                       // fix-23
      return { id: x.id, naam: x.naam, eigenaar: p.naam.split(" ")[0], bedragJr: pu.bedragJr, nettoMnd: pu.bedragJr * fac / 12, kapitaal: pu.kapitaal,
        startAbs: gebAbs(p) + maandenVan(pu.start), eindAbs: pu.totLeeftijd != null ? gebAbs(p) + maandenVan(pu.totLeeftijd) : null };
    })).filter(x => x.bedragJr > 0);
    const netto = (abs) => berekenMaand(abs, pers).totNettoMndZonderVermogen;
    const eind = netto(eindAbs);
    // fix-25: is het salaris ingevuld van iedereen die later stopt dan de eerste? Dan telt die tussenperiode mee.
    const eersteStop = Math.min(...stopAbs);
    const salarisBekend = pers.every((p, i) => stopAbs[i] === eersteStop || p.salarisJr > 0);
    const vanafAbs = salarisBekend ? eersteStop : beginAbs;
    let laagste = eind, laagsteAbs = eindAbs, aanvulling = 0;
    for (let a = vanafAbs; a < eindAbs; a++) {
      const n = netto(a);
      if (n < laagste) { laagste = n; laagsteAbs = a; }
      aanvulling += Math.max(0, eind - n);
    }
    const pensioenJr = pers.reduce((s, p) => s + pensioenen
      .filter(x => x.eigenaarId === p.id && !isProduct(x) && x.totLeeftijd == null)
      .reduce((t, x) => t + pensioenDetail(x, p).laag, 0), 0);
    // fix-10: per persoon voor de uitleg in gewone woorden
    const info = pers.map((p, i) => {
      const aowAbs = gebAbs(p) + maandenVan(p.aowStartLeeftijd ?? 67.25);
      const eigen = pensioenen.filter(x => x.eigenaarId === p.id);
      const ingangen = eigen.map(x => gebAbs(p) + maandenVan(isProduct(x) ? productStart(x, p, pers) : ingangLeeftijd(x, p)));
      const pensIngang = eigen.filter(x => !isProduct(x) && x.totLeeftijd == null).map(x => ingangLeeftijd(x, p));
      return { id: p.id, naam: p.naam.split(" ")[0], stopAbs: stopAbs[i], stopLft: p.pensioenLeeftijd ?? p.aowStartLeeftijd ?? 67.25,
        aowAbs, eersteInkomen: Math.min(aowAbs, ...ingangen), modus: p.ingangModus ?? "standaard",
        ingangLft: pensIngang.length ? Math.min(...pensIngang) : null, ingangAbs: pensIngang.length ? gebAbs(p) + maandenVan(Math.min(...pensIngang)) : null,
        laatsteLft: pensIngang.length ? Math.max(...pensIngang) : null, laatsteAbs: pensIngang.length ? gebAbs(p) + maandenVan(Math.max(...pensIngang)) : null,
        hoogLaag: !!p.hoogLaag, salarisJr: p.salarisJr > 0 ? p.salarisJr : 0 };
    });
    // fix-23: levenslang pensioen netto per maand in de eindsituatie (zelfde verhouding als de rest)
    const eindMaand = berekenMaand(eindAbs, pers);
    const pensioenNettoMnd = pers.reduce((t, p) => t + pensioenen
      .filter(x => x.eigenaarId === p.id && !isProduct(x) && x.totLeeftijd == null)
      .reduce((u, x) => u + pensioenDetail(x, p).laag, 0) * (eindMaand.perPersoon[p.id]?.factor ?? 1) / 12, 0);
    return { stopAbs, beginAbs, eindAbs, vanafAbs, salarisBekend, nettoTussen: eersteStop < beginAbs ? netto(eersteStop) : null, nettoBegin: netto(beginAbs), laagste, laagsteAbs, eind, aanvulling: Math.round(aanvulling), pensioenJr, pensioenNettoMnd, info, producten };
  }
  const SCEN_VELDEN = ["pensioenLeeftijd", "ingangModus", "ingangLeeftijd", "hoogLaag"];
  const metInstellingen = (inst) => personen.map(p => ({ ...p, ...(inst?.[p.id] ?? {}) }));
  const huidigeInstellingen = () => Object.fromEntries(personen.map(p => [p.id, Object.fromEntries(SCEN_VELDEN.map(k => [k, p[k]]))]));

  // ─── Tijdlijn momenten (per maand) ────────────────────────────────────────────
  const tijdlijnData = useMemo(() => {
    if (personen.length === 0) return [];
    const momenten = [];
    let vorigeHash = null;
    for (let i = 0; i < 35 * 12; i++) {
      const abs = startMaand + i;
      const data = berekenMaand(abs);
      const hash = data.items.map(x => `${x.naam}:${x.eigenaar}:${x.bedragJr}`).join("|");
      if (hash !== vorigeHash) {
        const leeftijdsLabels = personenGesorteerd.map(p => `${p.naam.split(" ")[0]} ${lftLabel(lftMaanden(p, abs))}`).join(" · ");
        momenten.push({ abs, jaar: Math.floor(abs / 12), datumLabel: absNaarLabel(abs), leeftijdsLabels, data });   // fix-20: abs
        vorigeHash = hash;
      }
    }
    return momenten;
  }, [personen, personenGesorteerd, pensioenen, vermogen, simulatie, startMaand]);

  // ─── Chartdata: jaartotalen = som van 12 maanden ─────────────────────────────
  const pensioenmomenten = useMemo(() => personenGesorteerd.map((p, pi) => ({
    jaar: Math.floor((gebAbs(p) + maandenVan(p.pensioenLeeftijd)) / 12), naam: p.naam.split(" ")[0], kleur: KLEUREN[pi % KLEUREN.length],
    abs: gebAbs(p) + maandenVan(p.pensioenLeeftijd), persoon: p, pi,                       // fix-20
  })), [personenGesorteerd]);

  const chartData = useMemo(() => {
    if (personen.length === 0) return [];
    return Array.from({ length: 30 }, (_, i) => {
      const jaar = startJaar + i;
      let pens = 0, aow = 0, netto = 0, spaar = 0, won = 0, pensN = 0, aowN = 0, sal = 0, salN = 0;
      const penPP = {};
      for (let m = 0; m < 12; m++) {
        const d = berekenMaand(jaar * 12 + m);
        pens += d.pensioenBrutoJr / 12; aow += d.aowBrutoJr / 12; netto += d.nettoJr / 12;
        spaar += d.spaargeld / 12; won += d.woning / 12;
        pensN += d.pensioenNettoJr / 12; aowN += d.aowNettoJr / 12;                                    // fix-23
        sal += d.salarisBrutoJr / 12; salN += d.salarisNettoJr / 12;                                    // fix-25
        personen.forEach(p => { penPP[p.id] = (penPP[p.id] ?? 0) + d.perPersoon[p.id].pensioenBruto / 12; });
      }
      const totalBruto = Math.round(pens + aow + sal + spaar + won);
      const rij = { jaar, pensioenBruto: Math.round(pens), aowBruto: Math.round(aow), spaargeld: Math.round(spaar), woning: Math.round(won), totalBruto, totalNetto: Math.round(netto), totalNettoMaand: Math.round(netto / 12), totalBrutoMaand: Math.round(totalBruto / 12),
        salarisBruto: Math.round(sal), salarisNettoMaand: Math.round(salN / 12),             // fix-25
        pensioenNettoMaand: Math.round(pensN / 12), aowNettoMaand: Math.round(aowN / 12), spaarMaand: Math.round(spaar / 12), woningMaand: Math.round(won / 12) };   // fix-23
      personen.forEach(p => {
        const lftDec = lftMaanden(p, jaar * 12 + 11); // leeftijd in december
        rij[`pen_${p.id}`] = Math.round(penPP[p.id] ?? 0);
        rij[`lft_${p.id}`] = lftLabel(lftDec);
        rij[`lftNum_${p.id}`] = lftDec / 12;
      });
      return rij;
    });
  }, [personen, personenGesorteerd, pensioenen, vermogen, simulatie, startJaar]);

  // fix-9: kolommen voor de vergelijking (alleen berekend op het tabblad Simulatie)
  const vergelijking = useMemo(() => {
    if (tab !== "prognose" || prognoseView !== "vergelijk" || personen.length === 0) return null;   // fix-25
    const kolommen = [
      { id: "door", naam: "Doorwerken tot AOW", pers: personen.map(doorwerkScenario), kleur: "#7a9bb0" },
      { id: "huidig", naam: "Huidige instelling", pers: personen, kleur: "#c9a84c" },
      ...(simulatie.scenarios ?? []).map((sc, i) => ({ id: sc.id, naam: sc.naam, inst: sc.instellingen, pers: metInstellingen(sc.instellingen), kleur: KLEUREN[(i + 1) % KLEUREN.length] })),
    ];
    kolommen.forEach(k => { k.kc = kerncijfers(k.pers); });
    const van = Math.floor(Math.min(...kolommen.map(k => Math.min(...k.kc.stopAbs))) / 12);
    const grafiek = Array.from({ length: 22 }, (_, i) => {
      const jaar = van + i, rij = { jaar };
      kolommen.forEach(k => { let t = 0; for (let m = 0; m < 12; m++) t += berekenMaand(jaar * 12 + m, k.pers).totNettoMndZonderVermogen; rij[k.id] = Math.round(t / 12); });
      return rij;
    });
    return { kolommen, grafiek };
  }, [tab, prognoseView, personen, pensioenen, simulatie, vermogen]);

  if (!geladen) return <div style={{ background: "#0f1923", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#c9a84c", fontFamily: "Georgia,serif", fontSize: 18 }}>Gegevens laden...</div>;

  // fix-11: startscherm — kies demo of begin met eigen gegevens
  if (modus === null) return (
    <div style={{ fontFamily: "'Georgia',serif", background: "#0f1923", minHeight: "100vh", color: "#e8dcc8", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ maxWidth: 560, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 44, marginBottom: 8 }}>🏦</div>
        <h1 style={{ margin: 0, fontSize: 28, color: "#c9a84c" }}>Pensioen Planner <span style={{ fontSize: 12, color: "#555", fontWeight: 400 }}>{FIX_NR}</span></h1>
        <p style={{ color: "#7a9bb0", fontSize: 14, margin: "10px 0 28px" }}>Zie wat je netto inkomen wordt na je pensioen — en wat eerder stoppen met werken doet. Alle gegevens blijven op jouw apparaat.</p>
        <div style={{ display: "grid", gap: 14 }}>
          <button onClick={startDemo} style={{ padding: "18px 20px", background: "#1a2d3d", border: "1px solid #c9a84c", borderRadius: 12, color: "#e8dcc8", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#c9a84c" }}>🎭 Demo bekijken</div>
            <div style={{ fontSize: 12, color: "#7a9bb0", marginTop: 4 }}>Voorbeeldgegevens van een fictief stel met pensioen bij meerdere uitvoerders, banksparen, spaargeld en een bewaard scenario. Er wordt niets opgeslagen.</div>
          </button>
          <button onClick={() => setModus("eigen")} style={{ padding: "18px 20px", background: "#1a2d3d", border: "1px solid #2a4a5e", borderRadius: 12, color: "#e8dcc8", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#5b9bd5" }}>📥 Geen demo — met mijn eigen gegevens beginnen</div>
            <div style={{ fontSize: 12, color: "#7a9bb0", marginTop: 4 }}>Importeer je overzicht van mijnpensioenoverzicht.nl (JSON of XML). Opgeslagen in je eigen browser.</div>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily: "'Georgia',serif", background: "#0f1923", minHeight: "100vh", color: "#e8dcc8" }}>
      {modus === "demo" && (
        <div style={{ background: "#3d3317", borderBottom: "1px solid #c9a84c88", padding: "8px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ color: "#c9a84c", fontSize: 13 }}>🎭 <strong>Demo</strong> — fictieve voorbeeldgegevens. Wijzigingen worden niet opgeslagen; je eigen gegevens blijven ongemoeid.</span>
          <button onClick={stopDemo} style={btn("#c9a84c")}>Demo afsluiten</button>
        </div>
      )}
      <div style={{ background: "linear-gradient(135deg,#1a2d3d,#0f1923)", borderBottom: "1px solid #2a4a5e", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#c9a84c" }}>🏦 Pensioen Planner <span style={{ fontSize: 11, color: "#555", fontWeight: 400 }}>{FIX_NR}</span></h1>
          <p style={{ margin: "2px 0 0", color: "#7a9bb0", fontSize: 11 }}>Data blijft alleen op jouw apparaat</p>
        </div>
        {/* fix-12: rustiger — alleen Importeren zichtbaar, de rest in een ⋯-menu (inputs blijven gemount i.v.m. bestandskeuze) */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", position: "relative" }}>
          {opgeslagen && <span title="Opgeslagen op dit apparaat" style={{ fontSize: 11, color: "#4caf8a" }}>✓ {opgeslagen.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })}</span>}
          <WeergaveSchakelaar waarde={weergave} onChange={setWeergave} />
          <label style={{ ...btn("#5b9bd5"), cursor: "pointer" }}>📥 Importeren<input type="file" accept=".json,.xml" onChange={importeerBestand} style={{ display: "none" }} /></label>
          <button onClick={() => setMenuOpen(o => !o)} aria-label="Meer opties" style={{ ...btn("#7a9bb0"), padding: "6px 11px", fontSize: 16, lineHeight: 1 }}>⋯</button>
          {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 20 }} />}
          <div style={{ display: menuOpen ? "block" : "none", position: "absolute", right: 0, top: "calc(100% + 8px)", zIndex: 21, minWidth: 190, background: "#1a2d3d", border: "1px solid #2a4a5e", borderRadius: 10, padding: 6, boxShadow: "0 8px 24px #0008" }}>
            {(() => {
              const item = { display: "block", width: "100%", boxSizing: "border-box", textAlign: "left", background: "transparent", border: "none", color: "#e8dcc8", padding: "10px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontFamily: "inherit" };
              return <>
                {modus === "eigen" && <button style={item} onClick={() => { setMenuOpen(false); startDemo(); }}>🎭 Demo bekijken</button>}
                <button style={item} onClick={() => { setMenuOpen(false); exporteer(); }}>⬇ Backup maken</button>
                <label style={item} onClick={() => setMenuOpen(false)}>⬆ Backup herstellen<input type="file" accept=".json" onChange={(e) => { setMenuOpen(false); importeerBackup(e); }} style={{ display: "none" }} /></label>
                <button style={item} onClick={() => { setMenuOpen(false); naarInfo("help"); }}>❓ Help</button>
              </>;
            })()}
          </div>
        </div>
      </div>

      {importStatus && (
        <div style={{ background: importStatus.ok ? "#1a3d2d" : "#3d1a1a", borderBottom: `1px solid ${importStatus.ok ? "#4caf8a" : "#e74c3c"}55`, padding: "10px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: importStatus.ok ? "#4caf8a" : "#e74c3c", fontSize: 13 }}>{importStatus.tekst}</span>
          <button onClick={() => setImportStatus(null)} style={{ background: "transparent", border: "none", color: "#7a9bb0", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
      )}

      <div style={{ display: "flex", background: "#111d26", borderBottom: "1px solid #2a4a5e", overflowX: "auto" }}>
        {[["profiel","👤 Mijn situatie"],["pensioenen","📄 Pensioenen"],["vermogen","🏠 Vermogen"],["prognose","📈 Prognose & scenario's"]].map(([key, label]) => (
          <button key={key} onClick={() => { setTab(key); if (infoPagina) naarInfo(null); }} style={{ padding: "12px 20px", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", background: !infoPagina && tab === key ? "#1a2d3d" : "transparent", color: !infoPagina && tab === key ? "#c9a84c" : "#7a9bb0", borderBottom: !infoPagina && tab === key ? "2px solid #c9a84c" : "2px solid transparent" }}>{label}</button>
        ))}
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "clamp(14px, 4vw, 28px) clamp(12px, 4vw, 20px)" }}>

        {/* INFO-PAGINA'S (fix-4) */}
        {infoPagina && (
          <div>
            <button onClick={() => naarInfo(null)} style={{ ...btn("#7a9bb0"), marginBottom: 24 }}>← Terug naar de app</button>
            {infoPagina === "help"       && <HelpPagina naar={naarInfo} />}
            {infoPagina === "privacy"    && <PrivacyPagina />}
            {infoPagina === "disclaimer" && <DisclaimerPagina />}
          </div>
        )}

        {!infoPagina && <>
        {/* PROFIEL */}
        {tab === "profiel" && <Section title="Mijn situatie">
          {personen.length === 0 && (
            <div style={{ padding: 24, background: "#1a2d3d", borderRadius: 12, border: "1px solid #2a4a5e", textAlign: "center", marginBottom: 24 }}>
              <p style={{ color: "#7a9bb0", margin: "0 0 12px" }}>Importeer je pensioenoverzicht om te beginnen.</p>
              <label style={{ ...btn("#5b9bd5"), cursor: "pointer" }}>📥 Importeren<input type="file" accept=".json,.xml" onChange={importeerBestand} style={{ display: "none" }} /></label>
            </div>
          )}
          {personenGesorteerd.map((persoon, pi) => (
            <Inklapbaar key={persoon.id} kleur={KLEUREN[pi % KLEUREN.length]}
              titel={<>{pi === 0 ? "👤 " : "👥 "}{persoon.naam}{pi === 0 && <span style={{ fontSize: 11, color: "#555", marginLeft: 8, fontWeight: 400 }}>· oudste</span>}</>}
              samenvatting={`geb. ${MAANDEN[(persoon.geboortemaand ?? 1) - 1]} ${persoon.geboortejaar} · stopt ${datumBijLeeftijd(persoon, persoon.pensioenLeeftijd)} · ${isSamenwonend(persoon) ? "samenwonend" : "alleenstaand"}`}>
              <Grid>
                <Field label="Naam" value={persoon.naam} onChange={v => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, naam: v } : p))} />
                <Field label="Geboortejaar" value={persoon.geboortejaar} onChange={v => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, geboortejaar: +v } : p))} type="number" />
                <div>
                  <label style={lbl}>Geboortemaand</label>
                  <select value={persoon.geboortemaand ?? 1} onChange={e => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, geboortemaand: +e.target.value } : p))} style={inp}>
                    {MAANDEN.map((m, mi) => <option key={m} value={mi + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Leefsituatie</label>
                  <select value={isSamenwonend(persoon) ? "samen" : "alleen"} onChange={e => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, samenwonend: e.target.value === "samen" } : p))} style={inp}>
                    <option value="samen">Gehuwd / samenwonend</option>
                    <option value="alleen">Alleenstaand</option>
                  </select>
                </div>
                <Field label="AOW vanaf leeftijd" value={persoon.aowStartLeeftijd ?? 67.25} onChange={v => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, aowStartLeeftijd: +v } : p))} type="number" />
                <Field label="Salaris tot stoppen — bruto/jr (€)" value={persoon.salarisJr ?? ""} onChange={v => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, salarisJr: v === "" ? 0 : +v } : p))} type="number" />   {/* fix-25 */}
              </Grid>
              {/* fix-7: AOW hangt af van wonen in NL, niet van werken */}
              {persoon.aowSamen > 0 && (() => {
                const aow = berekenAOWBijPensioen(persoon);
                const kleur = KLEUREN[pi % KLEUREN.length];
                return (
                  <div style={{ marginTop: 10, marginBottom: 14 }}>
                    <div style={{ fontSize: 11, color: "#7a9bb0", marginBottom: 6 }}>
                      AOW (uit mijnpensioenoverzicht) · ingang {datumBijLeeftijd(persoon, persoon.aowStartLeeftijd ?? 67.25)}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(185px,1fr))", gap: 8 }}>
                      <KPI label="Nu opgebouwd — samen" value={`€ ${persoon.aowSamen.toLocaleString("nl-NL")}/jr bruto`} kleur="#4a6a7e" />
                      <KPI label="Verwacht op AOW-leeftijd — samen" value={`€ ${aow.samen.toLocaleString("nl-NL")}/jr bruto`} kleur={aow.volledig ? "#4caf8a" : kleur} />
                      <KPI label="Verwacht op AOW-leeftijd — alleen" value={`€ ${aow.alleen.toLocaleString("nl-NL")}/jr bruto`} kleur={aow.volledig ? "#4caf8a" : kleur} />
                    </div>
                    <div style={{ fontSize: 11, color: aow.volledig ? "#4a6a7e" : "#e07b54", marginTop: 6 }}>
                      {aow.volledig ? "✓ Volledige AOW (100%). " : `⚠ ${aow.pctOpbouw}% — er zitten jaren buiten Nederland in je woonperiode. `}
                      AOW bouw je op door in Nederland te wonen, niet door te werken: eerder stoppen verandert je AOW niet.
                    </div>
                  </div>
                );
              })()}
              {/* fix-9: het scenario zelf staat op het tabblad Simulatie */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", background: "#111d26", border: `1px solid ${KLEUREN[pi % KLEUREN.length]}33`, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#b8c8d4" }}>
                <span>🎮 Stopt met werken op <strong style={{ color: KLEUREN[pi % KLEUREN.length] }}>{lftLabel(maandenVan(persoon.pensioenLeeftijd ?? 67.25))}</strong> ({datumBijLeeftijd(persoon, persoon.pensioenLeeftijd ?? 67.25)}) · {INGANG_TEKST[persoon.ingangModus ?? "standaard"]}{persoon.hoogLaag ? " · hoog-laag" : ""}</span>
                <button onClick={() => setTab("prognose")} style={btn(KLEUREN[pi % KLEUREN.length])}>Aanpassen in Prognose →</button>
              </div>
              <VerwijderKnop wat={`${persoon.naam} en alle pensioenen van deze persoon`} onVerwijder={() => { setPersonen(personen.filter(p => p.id !== persoon.id)); setPensioenen(pensioenen.filter(p => p.eigenaarId !== persoon.id)); }} />
            </Inklapbaar>
          ))}
          {tijdlijnData.length > 0 && (
            <Inklapbaar titel="📊 Inkomensmomenten" samenvatting={`${tijdlijnData.length} momenten · vanaf ${tijdlijnData[0].datumLabel} € ${tijdlijnData[0].data.totNettoMnd.toLocaleString("nl-NL")} netto/mnd`}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {tijdlijnData.map((m, i) => (
                  <div key={i} style={{ background: "#111d26", border: `1px solid ${KLEUREN[i % KLEUREN.length]}44`, borderRadius: 10, padding: "12px 16px", minWidth: 210 }}>
                    <div style={{ color: KLEUREN[i % KLEUREN.length], fontSize: 12, fontWeight: 600, marginBottom: 2 }}>📍 {m.datumLabel}</div>
                    <div style={{ color: "#7a9bb0", fontSize: 11, marginBottom: 8 }}>{m.leeftijdsLabels}</div>
                    {/* fix-1: componenten per inkomensmoment */}
                    <div style={{ borderTop: "1px solid #2a4a5e", paddingTop: 6, marginBottom: 6 }}>
                      {m.data.items.map((it, ii) => (
                        <div key={ii} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 11, color: "#b8c8d4", lineHeight: 1.6 }}>
                          <span>{it.naam}{personen.length > 1 && it.eigenaar ? <span style={{ color: "#4a6a7e" }}> · {it.eigenaar.split(" ")[0]}</span> : null}</span>
                          <span style={{ whiteSpace: "nowrap" }}>€ {Math.round((toonNetto ? it.nettoJr : it.bedragJr) / 12).toLocaleString("nl-NL")} <span style={{ color: "#4a6a7e" }}>{toonNetto || it.isNetto ? "netto" : "bruto"}</span></span>
                        </div>
                      ))}
                    </div>
                    {toonNetto ? <>
                      {/* fix-23: netto voorop; bruto en inhoudingen klein eronder */}
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#4caf8a", fontSize: 16, fontWeight: 700 }}><span>Netto te besteden</span><span>€ {m.data.totNettoMnd.toLocaleString("nl-NL")}/mnd</span></div>
                      <div style={{ fontSize: 10, color: "#4a6a7e", marginTop: 2 }}>= € {m.data.totBrutoMnd.toLocaleString("nl-NL")} bruto − € {m.data.belastingMnd.toLocaleString("nl-NL")} loonheffing − € {m.data.zvwMnd.toLocaleString("nl-NL")} Zvw{m.data.spaargeld + m.data.woning > 0 ? ` + € ${Math.round((m.data.spaargeld + m.data.woning) / 12).toLocaleString("nl-NL")} vermogen` : ""} per maand</div>
                    </> : <>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#c9a84c", fontSize: 12 }}><span>Bruto</span><span>€ {m.data.totBrutoMnd.toLocaleString("nl-NL")}/mnd</span></div>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#e07b54", fontSize: 11 }}><span>− Loonheffing</span><span>€ {m.data.belastingMnd.toLocaleString("nl-NL")}/mnd</span></div>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#e07b54", fontSize: 11, marginBottom: 4 }}><span>− Zvw-bijdrage</span><span>€ {m.data.zvwMnd.toLocaleString("nl-NL")}/mnd</span></div>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#4caf8a", fontSize: 16, fontWeight: 700 }}><span>Netto</span><span>€ {m.data.totNettoMnd.toLocaleString("nl-NL")}/mnd</span></div>
                    </>}
                  </div>
                ))}
              </div>
            </Inklapbaar>
          )}
        </Section>}

        {/* PENSIOENEN */}
        {tab === "pensioenen" && <Section title="Pensioenen & producten">
          {personenGesorteerd.map((persoon, pi) => {
            const eigenPens = pensioenen.filter(p => p.eigenaarId === persoon.id && !isProduct(p));
            const eigenProd = pensioenen.filter(p => p.eigenaarId === persoon.id && isProduct(p));
            const kleur = KLEUREN[pi % KLEUREN.length];
            const nieuw = (type) => setPensioenen([...pensioenen, type === "bankspaar"
              ? { id: `bankspaar_${Date.now()}`, naam: "Banksparen", type, eigenaarId: persoon.id, saldo: 0, inlegPerJaar: 0, rendement: 2, verwachteWaarde: 0, verwachtJaar: 0, startLeeftijd: persoon.aowStartLeeftijd ?? 67, looptijd: 20, rente: 2 }
              : { id: `koopsom_${Date.now()}`, naam: "Koopsom", type, eigenaarId: persoon.id, koopsom: 0, uitkeringMnd: 0, startLeeftijd: persoon.aowStartLeeftijd ?? 67, looptijd: 0, rente: 2 }]);
            const knop = { background: `${kleur}22`, border: `1px solid ${kleur}44`, color: kleur, padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12 };
            return (
              <Inklapbaar key={persoon.id} kleur={kleur}
                titel={<>{pi === 0 ? "👤" : "👥"} {persoon.naam} <span style={{ fontSize: 11, color: "#7a9bb0", fontWeight: 400 }}>· geb. {MAANDEN[(persoon.geboortemaand ?? 1) - 1]} {persoon.geboortejaar}</span></>}
                samenvatting={`${eigenPens.length} pensioen${eigenPens.length === 1 ? "" : "en"} · ${eigenProd.length} bankspaar/koopsom`}>
                {eigenPens.length === 0 ? <div style={{ padding: 16, color: "#4a6a7e", fontSize: 13, textAlign: "center" }}>Geen pensioenen</div>
                  : eigenPens.map(p => <PensioenRij key={p.id} p={p} persoon={persoon} alle={pensioenen} setPensioenen={setPensioenen} kleur={kleur} />)}
                {/* fix-5: banksparen & koopsommen */}
                <div style={{ color: "#7a9bb0", fontSize: 12, fontWeight: 600, margin: "18px 0 10px" }}>🏦 Banksparen, beleggingsrechten & koopsommen</div>
                {eigenProd.map(p => <ProductRij key={p.id} p={p} persoon={persoon} personen={personenGesorteerd} alle={pensioenen} setPensioenen={setPensioenen} kleur={kleur} />)}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                  <button onClick={() => setPensioenen([...pensioenen, { id: `handmatig_${Date.now()}`, naam: "Nieuw pensioen", type: "pensioen", eigenaarId: persoon.id, bruto_jaar: 0, startLeeftijd: persoon.aowStartLeeftijd ?? 67.25, totLeeftijd: null }])} style={knop}>+ Pensioen</button>
                  <button onClick={() => nieuw("bankspaar")} style={knop}>+ Banksparen / beleggen</button>
                  <button onClick={() => nieuw("koopsom")} style={knop}>+ Koopsom</button>
                </div>
              </Inklapbaar>
            );
          })}
        </Section>}

        {/* VERMOGEN */}
        {tab === "vermogen" && <Section title="Spaargeld & Woning">
          <div style={{ padding: 12, background: "#1a3d2d", borderRadius: 10, border: "1px solid #4caf8a33", marginBottom: 20 }}>
            <p style={{ margin: 0, color: "#4caf8a", fontSize: 13 }}>
              💡 Deze bedragen zijn <strong>netto</strong> — er wordt geen belasting over berekend. Ze worden direct opgeteld bij het netto inkomen.
            </p>
          </div>
          <Inklapbaar titel="💰 Spaargeld inzetten als inkomen" samenvatting={vermogen.spaargeldPerJaar > 0 ? vermogenTekst(vermogen.spaargeldPerJaar, vermogen.spaargeldGebruikVanaf, vermogen.spaargeld, vermogen.spaargeldJaren) : "niet ingezet"}>
          <Grid>
            <Field label="Totaal spaargeld (€)" value={vermogen.spaargeld} onChange={v=>setVermogen({...vermogen,spaargeld:+v})} type="number" />
            <Field label="Gebruik vanaf leeftijd oudste" value={vermogen.spaargeldGebruikVanaf} onChange={v=>setVermogen({...vermogen,spaargeldGebruikVanaf:+v})} type="number" />
            <Field label="Per jaar opnemen — netto (€)" value={vermogen.spaargeldPerJaar} onChange={v=>setVermogen({...vermogen,spaargeldPerJaar:+v})} type="number" />
            <Field label="Aantal jaar (leeg = tot het op is)" value={vermogen.spaargeldJaren ?? 0} onChange={v=>setVermogen({...vermogen,spaargeldJaren:+v})} type="number" />
          </Grid>
          {vermogen.spaargeldJaren > 0 && vermogen.spaargeldPerJaar > 0 && vermogen.spaargeld > 0 && vermogen.spaargeldPerJaar * vermogen.spaargeldJaren > vermogen.spaargeld && (
            <p style={{ color: "#e07b54", fontSize: 12, marginTop: 8 }}>⚠ {vermogen.spaargeldJaren} jaar × € {vermogen.spaargeldPerJaar.toLocaleString("nl-NL")} netto = € {(vermogen.spaargeldJaren * vermogen.spaargeldPerJaar).toLocaleString("nl-NL")} netto, dat is meer dan de spaargeld aanwezig (€ {vermogen.spaargeld.toLocaleString("nl-NL")}).</p>
          )}
          </Inklapbaar>
          <Inklapbaar titel="🏠 Woning inzetten als inkomen" samenvatting={vermogen.woningPerJaar > 0 ? vermogenTekst(vermogen.woningPerJaar, vermogen.woningGebruikVanaf, vermogen.woningWaarde, vermogen.woningJaren) : "niet ingezet"}>
          <p style={{ color: "#7a9bb0", fontSize: 12, marginBottom: 12 }}>Bijv. verzilverhypotheek of verkoop + terughuur. Vul het netto bedrag in dat vrijkomt.</p>
          <Grid>
            <Field label="Woningwaarde (€)" value={vermogen.woningWaarde} onChange={v=>setVermogen({...vermogen,woningWaarde:+v})} type="number" />
            <Field label="Gebruik vanaf leeftijd oudste" value={vermogen.woningGebruikVanaf} onChange={v=>setVermogen({...vermogen,woningGebruikVanaf:+v})} type="number" />
            <Field label="Per jaar vrijmaken — netto (€)" value={vermogen.woningPerJaar} onChange={v=>setVermogen({...vermogen,woningPerJaar:+v})} type="number" />
            <Field label="Aantal jaar (leeg = tot het op is)" value={vermogen.woningJaren ?? 0} onChange={v=>setVermogen({...vermogen,woningJaren:+v})} type="number" />
          </Grid>
          {vermogen.woningJaren > 0 && vermogen.woningPerJaar > 0 && vermogen.woningWaarde > 0 && vermogen.woningPerJaar * vermogen.woningJaren > vermogen.woningWaarde && (
            <p style={{ color: "#e07b54", fontSize: 12, marginTop: 8 }}>⚠ {vermogen.woningJaren} jaar × € {vermogen.woningPerJaar.toLocaleString("nl-NL")} netto = € {(vermogen.woningJaren * vermogen.woningPerJaar).toLocaleString("nl-NL")} netto, dat is meer dan de woningwaarde (€ {vermogen.woningWaarde.toLocaleString("nl-NL")}).</p>
          )}
          </Inklapbaar>
        </Section>}

        {/* PROGNOSE */}
        {tab === "prognose" && <Section title="Prognose & scenario's">
          {personen.length === 0 ? <p style={{ color: "#7a9bb0" }}>Importeer eerst je pensioenoverzicht.</p> : <>
          {/* fix-25: Prognose en Simulatie samengevoegd */}
          <div style={{ padding: 12, background: "#1a2d3d", borderRadius: 10, border: "1px solid #2a4a5e", marginBottom: 16, fontSize: 13, color: "#b8c8d4", lineHeight: 1.6 }}>
            Schuif <strong>wanneer ieder van jullie stopt met werken</strong>. Per persoon kies je daaronder wanneer het pensioen ingaat, hoog-laag en het <strong>salaris</strong> zolang je werkt.
            Alles hieronder rekent direct mee: de tijdlijn, de grafiek en tabel, en bij <strong>Vergelijken</strong> bewaar je plannen en zet je ze naast elkaar.
          </div>
          <ScenarioBalk personenGesorteerd={personenGesorteerd} personen={personen} setPersonen={setPersonen} />
          {personenGesorteerd.map((persoon, pi) => (
            <StopScenario key={persoon.id} sub={false} zonderSchuif persoon={persoon} kleur={KLEUREN[pi % KLEUREN.length]}
              titel={<>⚙️ {persoon.naam.split(" ")[0]}: pensioeningang, salaris en details</>}
              pensioenen={pensioenen.filter(p => p.eigenaarId === persoon.id && !isProduct(p))}
              producten={pensioenen.filter(p => p.eigenaarId === persoon.id && isProduct(p))} allePersonen={personen}
              updateProduct={(id, velden) => setPensioenen(pensioenen.map(x => x.id === id ? { ...x, ...velden } : x))}
              naarPensioenen={() => setTab("pensioenen")} toonNetto={toonNetto} nettoFactor={nettoFactor}
              partnerNaam={personen.find(p => p.id !== persoon.id)?.naam?.split(" ")[0]}
              update={(velden) => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, ...velden } : p))} />
          ))}
          <VroegePensioenen personenGesorteerd={personenGesorteerd} personen={personen} pensioenen={pensioenen} setPensioenen={setPensioenen} />
          {/* fix-16: spaargeld en woning optioneel meenemen in de prognose */}
          <div style={{ background: "#1a2d3d", border: "1px solid #2a4a5e", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13 }}>
            <div style={{ fontSize: 11, color: "#7a9bb0", marginBottom: 6 }}>Meenemen in de prognose (bedragen netto, instellen bij tabblad Vermogen)</div>
            {vermogen.spaargeldPerJaar > 0 || vermogen.woningPerJaar > 0 ? (
              <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                {vermogen.spaargeldPerJaar > 0 && (
                  <label style={{ cursor: "pointer", color: "#e8dcc8" }}>
                    <input type="checkbox" checked={vermogen.spaargeldMee !== false} onChange={e => setVermogen({ ...vermogen, spaargeldMee: e.target.checked })} style={{ accentColor: "#4caf8a", marginRight: 6 }} />
                    💰 Spaargeld <span style={{ color: "#7a9bb0" }}>{vermogenTekst(vermogen.spaargeldPerJaar, vermogen.spaargeldGebruikVanaf, vermogen.spaargeld, vermogen.spaargeldJaren)}</span>
                  </label>
                )}
                {vermogen.woningPerJaar > 0 && (
                  <label style={{ cursor: "pointer", color: "#e8dcc8" }}>
                    <input type="checkbox" checked={vermogen.woningMee !== false} onChange={e => setVermogen({ ...vermogen, woningMee: e.target.checked })} style={{ accentColor: "#4caf8a", marginRight: 6 }} />
                    🏠 Woning <span style={{ color: "#7a9bb0" }}>{vermogenTekst(vermogen.woningPerJaar, vermogen.woningGebruikVanaf, vermogen.woningWaarde, vermogen.woningJaren)}</span>
                  </label>
                )}
              </div>
            ) : (
              <span style={{ color: "#7a9bb0" }}>Nog niets ingevuld. Vul bij <a href="#" onClick={e => { e.preventDefault(); setTab("vermogen"); }} style={{ color: "#c9a84c" }}>Vermogen</a> in hoeveel je per jaar uit spaargeld of woning wilt inzetten.</span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            <button onClick={() => setPrognoseView("tijdlijn")} style={{ ...btn(prognoseView === "tijdlijn" ? "#c9a84c" : "#3a5a6e"), fontWeight: prognoseView === "tijdlijn" ? 700 : 400 }}>📋 Tijdlijn</button>
            <button onClick={() => setPrognoseView("grafiek")}  style={{ ...btn(prognoseView === "grafiek"  ? "#c9a84c" : "#3a5a6e"), fontWeight: prognoseView === "grafiek"  ? 700 : 400 }}>📈 Grafiek & tabel</button>
            <button onClick={() => setPrognoseView("vergelijk")} style={{ ...btn(prognoseView === "vergelijk" ? "#c9a84c" : "#3a5a6e"), fontWeight: prognoseView === "vergelijk" ? 700 : 400 }}>⚖️ Vergelijken</button>
          </div>

          {prognoseView === "tijdlijn" && (
            <div>
              <div style={{ position: "relative", paddingLeft: 24 }}>
                <div style={{ position: "absolute", left: 8, top: 12, bottom: 12, width: 2, background: "#2a4a5e", borderRadius: 1 }} />
                {/* fix-20: stopmomenten per persoon op de juiste plek tussen de inkomensmomenten */}
                {[...tijdlijnData.map((moment, mi) => ({ soort: "moment", abs: moment.abs, moment, mi })),
                  ...pensioenmomenten.map(m => ({ soort: "stop", abs: m.abs, m }))]
                  .sort((a, b) => a.abs - b.abs || (a.soort === "stop" ? -1 : 1))
                  .map((x, i) => x.soort === "stop"
                    ? <StopMarkering key={`stop-${x.m.persoon.id}`} m={x.m} />
                    : <TijdlijnMoment key={`${x.moment.datumLabel}-${x.mi}`} moment={x.moment} mi={x.mi} personenGesorteerd={personenGesorteerd} KLEUREN={KLEUREN} toonNetto={toonNetto} />)}
              </div>
            </div>
          )}

          {prognoseView === "grafiek" && (
            <>
              <Inklapbaar titel="📈 Grafiek" samenvatting={toonNetto ? "netto per maand: totaal, pensioen en AOW" : "bruto, netto en AOW per jaar"}>
                <div style={{ fontSize: 11, color: "#7a9bb0", marginBottom: 6 }}>
                  De gestippelde lijnen 🏁 tonen het jaar waarin {pensioenmomenten.map(m => m.naam).join(" en ")} stopt met werken.
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a4a5e" />
                    <XAxis dataKey="jaar" stroke="#7a9bb0" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#7a9bb0" tick={{ fontSize: 11 }} tickFormatter={v => toonNetto ? `€${(v/1000).toFixed(1)}k` : `€${(v/1000).toFixed(0)}k`} />
                    <Tooltip formatter={v=>[`€ ${Number(v).toLocaleString("nl-NL")}${toonNetto ? "/mnd netto" : "/jr"}`]} contentStyle={{ background: "#0f1923", border: "1px solid #2a4a5e", borderRadius: 8, fontSize: 12 }} />
                    <Legend />
                    {pensioenmomenten.map((m, i) => <ReferenceLine key={i} x={m.jaar} stroke={m.kleur} strokeWidth={2} strokeDasharray="6 3" label={{ value: `🏁 ${m.naam} stopt ${lftLabel(maandenVan(m.persoon.pensioenLeeftijd))}`, position: i % 2 === 0 ? "insideTopLeft" : "insideBottomLeft", fill: m.kleur, fontSize: 11 }} />)}
                    {toonNetto ? [
                      <Line key="n" type="monotone" dataKey="totalNettoMaand" name="Netto te besteden (per maand)" stroke="#4caf8a" strokeWidth={2.5} dot={false} />,
                      <Line key="p" type="monotone" dataKey="pensioenNettoMaand" name="Pensioen netto/mnd" stroke="#c9a84c" strokeWidth={1.5} dot={false} />,
                      ...(chartData.some(r => r.salarisBruto > 0) ? [<Line key="s" type="stepAfter" dataKey="salarisNettoMaand" name="Salaris netto/mnd" stroke="#e0a07b" strokeWidth={1.5} dot={false} />] : []),
                      <Line key="a" type="monotone" dataKey="aowNettoMaand" name="AOW netto/mnd" stroke="#5b9bd5" strokeWidth={1} dot={false} strokeDasharray="4 2" />,
                    ] : [
                      <Line key="b" type="monotone" dataKey="totalBruto" name="Bruto (per jaar)" stroke="#c9a84c" strokeWidth={2} dot={false} />,
                      <Line key="n" type="monotone" dataKey="totalNetto" name="Netto (per jaar)" stroke="#4caf8a" strokeWidth={2} dot={false} />,
                      <Line key="a" type="monotone" dataKey="aowBruto"   name="AOW bruto"   stroke="#5b9bd5" strokeWidth={1} dot={false} strokeDasharray="4 2" />,
                    ]}
                  </LineChart>
                </ResponsiveContainer>
              </Inklapbaar>
              <Inklapbaar titel="📋 Tabel per jaar" samenvatting={`${chartData.length} jaar`}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: "#1a2d3d" }}>
                      <th style={th}>Jaar</th>
                      {personenGesorteerd.map((p, pi) => <th key={p.id} style={{ ...th, color: KLEUREN[pi % KLEUREN.length] }}>{p.naam.split(" ")[0]} lft</th>)}
                      {toonNetto ? <>
                        {chartData.some(r => r.salarisBruto > 0) && <th style={th}>Salaris netto/mnd</th>}
                        <th style={th}>Pensioen netto/mnd</th><th style={th}>AOW netto/mnd</th>
                        <th style={{ ...th, color: "#4caf8a" }}>Spaar netto/mnd</th>
                        <th style={{ ...th, color: "#4caf8a" }}>Woning netto/mnd</th>
                        <th style={th}>Netto te besteden/mnd</th>
                      </> : <>
                      {chartData.some(r => r.salarisBruto > 0) && <th style={th}>Salaris bruto/jr</th>}
                      <th style={th}>Pensioen bruto/jr</th><th style={th}>AOW bruto/jr</th>
                      <th style={{ ...th, color: "#4caf8a" }}>Spaar netto/jr</th>
                      <th style={{ ...th, color: "#4caf8a" }}>Woning netto/jr</th>
                      <th style={th}>Bruto/mnd</th><th style={th}>Netto/mnd</th>
                      </>}
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((r, i) => {
                      const isMoment = pensioenmomenten.some(m => m.jaar === r.jaar);
                      return (
                        <tr key={i} style={{ background: isMoment ? "#1a2d1a" : i % 2 === 0 ? "#111d26" : "#0f1923", borderTop: isMoment ? "2px solid #4caf8a44" : undefined }}>
                          <td style={{ ...cel, color: isMoment ? "#4caf8a" : "#e8dcc8", fontWeight: isMoment ? 700 : 400 }}>{r.jaar}{isMoment ? " 📍" : ""}</td>
                          {personenGesorteerd.map((p, pi) => <td key={p.id} style={{ ...cel, color: r[`lftNum_${p.id}`] >= p.pensioenLeeftijd ? KLEUREN[pi % KLEUREN.length] : "#4a6a7e" }}>{r[`lft_${p.id}`]}</td>)}
                          {toonNetto ? <>
                            {chartData.some(x => x.salarisBruto > 0) && <td style={{ ...cel, color: r.salarisNettoMaand > 0 ? "#e0a07b" : "#4a6a7e" }}>{r.salarisNettoMaand > 0 ? `€ ${r.salarisNettoMaand.toLocaleString("nl-NL")}` : "—"}</td>}
                            <td style={cel}>€ {r.pensioenNettoMaand.toLocaleString("nl-NL")}</td>
                            <td style={cel}>€ {r.aowNettoMaand.toLocaleString("nl-NL")}</td>
                            <td style={{ ...cel, color: r.spaarMaand > 0 ? "#4caf8a" : "#4a6a7e" }}>{r.spaarMaand > 0 ? `€ ${r.spaarMaand.toLocaleString("nl-NL")}` : "—"}</td>
                            <td style={{ ...cel, color: r.woningMaand > 0 ? "#4caf8a" : "#4a6a7e" }}>{r.woningMaand > 0 ? `€ ${r.woningMaand.toLocaleString("nl-NL")}` : "—"}</td>
                            <td style={{ ...cel, color: "#4caf8a", fontWeight: 700 }}>€ {r.totalNettoMaand.toLocaleString("nl-NL")}</td>
                          </> : <>
                          {chartData.some(x => x.salarisBruto > 0) && <td style={{ ...cel, color: r.salarisBruto > 0 ? "#e0a07b" : "#4a6a7e" }}>{r.salarisBruto > 0 ? `€ ${r.salarisBruto.toLocaleString("nl-NL")}` : "—"}</td>}
                          <td style={cel}>€ {r.pensioenBruto.toLocaleString("nl-NL")}</td>
                          <td style={cel}>€ {r.aowBruto.toLocaleString("nl-NL")}</td>
                          <td style={{ ...cel, color: r.spaargeld > 0 ? "#4caf8a" : "#4a6a7e" }}>{r.spaargeld > 0 ? `€ ${r.spaargeld.toLocaleString("nl-NL")}` : "—"}</td>
                          <td style={{ ...cel, color: r.woning > 0 ? "#4caf8a" : "#4a6a7e" }}>{r.woning > 0 ? `€ ${r.woning.toLocaleString("nl-NL")}` : "—"}</td>
                          <td style={{ ...cel, color: "#c9a84c" }}>€ {r.totalBrutoMaand.toLocaleString("nl-NL")}</td>
                          <td style={{ ...cel, color: "#4caf8a", fontWeight: 600 }}>€ {r.totalNettoMaand.toLocaleString("nl-NL")}</td>
                          </>}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              </Inklapbaar>
            </>
          )}
          {prognoseView === "vergelijk" && <>
          {vergelijking && <>
            <Inklapbaar titel="⚖️ Plannen vergelijken" standaardOpen samenvatting={`${vergelijking.kolommen.length - 2} bewaard`}>
              <BewaarScenario standaardNaam={personenGesorteerd.map(p => `${p.naam.split(" ")[0]} ${lftLabel(maandenVan(p.pensioenLeeftijd ?? 67.25))}`).join(" · ")}
                onBewaar={naam => setSimulatie({ ...simulatie, scenarios: [...(simulatie.scenarios ?? []), { id: `sc_${Date.now()}`, naam, instellingen: huidigeInstellingen() }] })} />
              <ScenarioVergelijking kolommen={vergelijking.kolommen} personenGesorteerd={personenGesorteerd} toonNetto={toonNetto}
                onToepassen={inst => setPersonen(metInstellingen(inst))}
                onVerwijder={id => setSimulatie({ ...simulatie, scenarios: simulatie.scenarios.filter(x => x.id !== id) })} />
            </Inklapbaar>
            <Inklapbaar titel="📈 Netto per maand per scenario" samenvatting="gemiddeld per jaar">
              <div style={{ fontSize: 11, color: "#4a6a7e", marginBottom: 8 }}>Pensioen, AOW en ingevuld salaris na belasting, zonder spaargeld/woning.</div>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={vergelijking.grafiek}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a4a5e" />
                  <XAxis dataKey="jaar" stroke="#7a9bb0" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#7a9bb0" tick={{ fontSize: 11 }} tickFormatter={v => `€${(v / 1000).toFixed(1)}k`} />
                  <Tooltip formatter={v => [`€ ${Number(v).toLocaleString("nl-NL")}/mnd netto`]} contentStyle={{ background: "#0f1923", border: "1px solid #2a4a5e", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {vergelijking.kolommen.map(k => <Line key={k.id} type="stepAfter" dataKey={k.id} name={k.naam} stroke={k.kleur} strokeWidth={k.id === "huidig" ? 2.5 : 1.5} strokeDasharray={k.id === "door" ? "5 3" : undefined} dot={false} />)}
                </LineChart>
              </ResponsiveContainer>
            </Inklapbaar>
          </>}
          </>}
          <div style={{ fontSize: 12, color: "#7a9bb0", marginTop: 4 }}>
            💶 Extra pensioen kopen (bijv. met spaargeld)? Voeg bij <a href="#" onClick={e => { e.preventDefault(); setTab("pensioenen"); }} style={{ color: "#c9a84c" }}>Pensioenen</a> een <strong>koopsom</strong> toe; die telt dan mee in alle scenario's.
          </div>
          </>}
        </Section>}
        </>}
      </div>

      {/* Voettekst (fix-4) */}
      <footer style={{ borderTop: "1px solid #2a4a5e", padding: "18px 20px 28px", textAlign: "center", fontSize: 12, color: "#4a6a7e" }}>
        {[["help", "Help"], ["privacy", "Privacy"], ["disclaimer", "Disclaimer"]].map(([k, l], i) => (
          <span key={k}>{i > 0 && " · "}<a href={`#${k}`} onClick={e => { e.preventDefault(); naarInfo(k); }} style={{ color: "#7a9bb0" }}>{l}</a></span>
        ))}
        <div style={{ marginTop: 6 }}>Indicatieve berekening — aan de uitkomsten kunnen geen rechten worden ontleend.</div>
      </footer>
    </div>
  );
}

// ─── TijdlijnMoment ───────────────────────────────────────────────────────────
function TijdlijnMoment({ moment, mi, personenGesorteerd, KLEUREN, toonNetto = false }) {
  const [open, setOpen] = useState(false);
  const kleur = KLEUREN[mi % KLEUREN.length];
  const { data } = moment;

  // Groepeer pensioen+aow per eigenaar, vermogen apart
  const perEigenaar = {};
  data.items.filter(x => x.type !== "vermogen").forEach(item => {
    const key = item.eigenaar || "Algemeen";
    if (!perEigenaar[key]) perEigenaar[key] = { items: [], eigenaarIdx: item.eigenaarIdx };
    perEigenaar[key].items.push(item);
  });
  const vermogenItems = data.items.filter(x => x.type === "vermogen");

  return (
    <div style={{ marginBottom: 12, position: "relative" }}>
      <div style={{ position: "absolute", left: -20, top: 18, width: 12, height: 12, borderRadius: "50%", background: open ? kleur : "#2a4a5e", border: `2px solid ${kleur}`, transition: "background 0.2s" }} />

      <button onClick={() => setOpen(!open)} style={{
        width: "100%", textAlign: "left", background: open ? "#1a2d3d" : "#111d26",
        border: `1px solid ${open ? kleur + "66" : "#2a4a5e"}`,
        borderRadius: open ? "10px 10px 0 0" : 10,
        padding: "14px 18px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center",
        transition: "all 0.2s",
      }}>
        <div>
          <div style={{ color: kleur, fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{open ? "▼ " : "▶ "}Vanaf {moment.datumLabel}</div>
          <div style={{ color: "#7a9bb0", fontSize: 12 }}>{moment.leeftijdsLabels}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "#4caf8a", fontSize: 20, fontWeight: 700 }}>€ {data.totNettoMnd.toLocaleString("nl-NL")}</div>
          <div style={{ color: "#7a9bb0", fontSize: 11 }}>netto per maand</div>
        </div>
      </button>

      {open && (
        <div style={{ background: "#1a2d3d", border: `1px solid ${kleur}44`, borderTop: "none", borderRadius: "0 0 10px 10px", padding: "0 18px 18px" }}>

          {/* Per persoon: AOW + pensioenen */}
          {Object.entries(perEigenaar).map(([eigenaar, groep]) => {
            const pi = groep.eigenaarIdx;
            const ec = pi >= 0 ? KLEUREN[pi % KLEUREN.length] : "#7a9bb0";
            const aowItems      = groep.items.filter(x => x.type === "aow");
            const salarisItems  = groep.items.filter(x => x.type === "salaris");       // fix-25
            const pensioenItems = groep.items.filter(x => x.type === "pensioen");
            const subtotaal     = groep.items.reduce((s, x) => s + x.bedragJr, 0);
            return (
              <div key={eigenaar} style={{ marginTop: 16 }}>
                <div style={{ color: ec, fontSize: 12, fontWeight: 600, marginBottom: 10, paddingBottom: 6, borderBottom: `1px solid ${ec}22` }}>
                  {pi === 0 ? "👤" : "👥"} {eigenaar}
                </div>
                {salarisItems.map((item, i) => (
                  <RegelItem key={`sal${i}`} label="Salaris" sublabel="zolang je nog werkt" bedrag={item.bedragJr} netto={toonNetto ? item.nettoJr : null} kleur="#e0a07b" tag="bruto" />
                ))}
                {aowItems.map((item, i) => (
                  <RegelItem key={`aow${i}`} label="AOW" sublabel={item.aowVolledig ? "Sociale Verzekeringsbank · volledig opgebouwd" : `Sociale Verzekeringsbank · ${item.aowPct}% opgebouwd`} bedrag={item.bedragJr} netto={toonNetto ? item.nettoJr : null} kleur={item.aowVolledig ? "#5b9bd5" : "#e07b54"} tag="bruto" />
                ))}
                {pensioenItems.length > 0 && (
                  <div style={{ color: "#7a9bb0", fontSize: 11, margin: "8px 0 4px" }}>{pensioenItems.length} pensioen{pensioenItems.length > 1 ? "en" : ""}</div>
                )}
                {pensioenItems.map((item, i) => (
                  <RegelItem key={`pen${i}`} label={item.naam} bedrag={item.bedragJr} netto={toonNetto ? item.nettoJr : null} kleur="#e8dcc8" tag="bruto" />
                ))}
              </div>
            );
          })}

          {/* Vermogen — apart blok, duidelijk netto gelabeld */}
          {vermogenItems.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ color: "#4caf8a", fontSize: 12, fontWeight: 600, marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid #4caf8a22" }}>
                💰 Vermogen inzetten
              </div>
              {vermogenItems.map((item, i) => (
                <RegelItem key={`verm${i}`} label={item.naam} sublabel="Netto — geen belasting over berekend" bedrag={item.bedragJr} netto={toonNetto ? item.nettoJr : null} kleur="#4caf8a" tag="netto" />
              ))}
            </div>
          )}

          {/* Totaalregel */}
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${kleur}33` }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ color: "#c9a84c", fontSize: 13 }}>Totaal {data.items.some(x => x.type === "salaris") ? "salaris + " : ""}pensioen + AOW</span>
              <span style={{ color: "#c9a84c", fontSize: 13 }}>{toonNetto ? `€ ${data.totNettoMndZonderVermogen.toLocaleString("nl-NL")} netto/mnd` : `€ ${data.totBrutoMnd.toLocaleString("nl-NL")} bruto/mnd`}</span>
            </div>
            {(data.spaargeld > 0 || data.woning > 0) && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "#4caf8a", fontSize: 13 }}>Vermogen (netto)</span>
                <span style={{ color: "#4caf8a", fontSize: 13 }}>+ € {Math.round((data.spaargeld + data.woning) / 12).toLocaleString("nl-NL")}/mnd</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, paddingTop: 8, borderTop: `1px solid ${kleur}22` }}>
              <div>
                <div style={{ color: "#7a9bb0", fontSize: 11 }}>{toonNetto ? "Netto te besteden:" : "Dit is omgerekend:"}</div>
                {toonNetto && <div style={{ color: "#4a6a7e", fontSize: 10 }}>bruto € {data.totBrutoMnd.toLocaleString("nl-NL")} − loonheffing € {data.belastingMnd.toLocaleString("nl-NL")} − Zvw € {data.zvwMnd.toLocaleString("nl-NL")}</div>}
                {(data.spaargeld > 0 || data.woning > 0) && (
                  <div style={{ color: "#7a9bb0", fontSize: 10 }}>Zonder vermogen: € {data.totNettoMndZonderVermogen.toLocaleString("nl-NL")} netto/mnd</div>
                )}
              </div>
              <div style={{ color: "#4caf8a", fontSize: 20, fontWeight: 700 }}>€ {data.totNettoMnd.toLocaleString("nl-NL")} netto/mnd</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// fix-23: met netto (jaarbedrag) toont de regel netto per maand, met het bruto jaarbedrag klein eronder
function RegelItem({ label, sublabel, bedrag, kleur, tag, netto = null }) {
  if (netto != null) return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #2a4a5e22" }}>
      <div>
        <div style={{ color: kleur, fontSize: 13 }}>{label}</div>
        {sublabel && <div style={{ color: "#4a6a7e", fontSize: 11 }}>{sublabel}</div>}
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: "#4caf8a", fontSize: 13 }}>€ {Math.round(netto / 12).toLocaleString("nl-NL")}</div>
        <div style={{ color: "#4a6a7e", fontSize: 11 }}>netto per maand{tag === "bruto" ? ` · € ${bedrag.toLocaleString("nl-NL")} bruto/jr` : ""}</div>
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #2a4a5e22" }}>
      <div>
        <div style={{ color: kleur, fontSize: 13 }}>{label}</div>
        {sublabel && <div style={{ color: "#4a6a7e", fontSize: 11 }}>{sublabel}</div>}
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: "#e8dcc8", fontSize: 13 }}>€ {bedrag.toLocaleString("nl-NL")}</div>
        <div style={{ color: "#4a6a7e", fontSize: 11 }}>{tag} per jaar</div>
      </div>
    </div>
  );
}

// ─── fix-9: huidig scenario bewaren onder een naam ────────────────────────────
function BewaarScenario({ standaardNaam, onBewaar }) {
  const [naam, setNaam] = useState("");
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
      <input value={naam} placeholder={standaardNaam} onChange={e => setNaam(e.target.value)} style={{ ...inp, flex: "1 1 200px", width: "auto" }} aria-label="Naam van het scenario" />
      <button onClick={() => { onBewaar(naam.trim() || standaardNaam); setNaam(""); }} style={btn("#4caf8a")}>💾 Huidige instelling bewaren</button>
    </div>
  );
}

// ─── fix-9: scenario's naast elkaar ───────────────────────────────────────────
function ScenarioVergelijking({ kolommen, personenGesorteerd, onToepassen, onVerwijder, toonNetto = false }) {
  const euro = (v) => `€ ${Math.round(v).toLocaleString("nl-NL")}`;
  const ref = kolommen[0].kc;
  const delta = (v, r) => { const d = Math.round(v - r); return d === 0 ? null : <div style={{ fontSize: 10, color: d < 0 ? "#e07b54" : "#4caf8a" }}>{d < 0 ? "−" : "+"}{euro(Math.abs(d))}</div>; };
  const rijen = [
    ...personenGesorteerd.map((p) => ({ label: `${p.naam.split(" ")[0]} stopt`, cel: (k) => {
      const q = k.pers.find(x => x.id === p.id);
      return <>{lftLabel(maandenVan(q.pensioenLeeftijd ?? 67.25))}<div style={{ fontSize: 10, color: "#4a6a7e" }}>{datumBijLeeftijd(q, q.pensioenLeeftijd ?? 67.25)}{q.hoogLaag ? " · hoog-laag" : ""}</div><div style={{ fontSize: 10, color: "#4a6a7e" }}>{INGANG_TEKST[q.ingangModus ?? "standaard"].replace("pensioen ", "")}</div></>;
    } })),
    { label: "Allebei gestopt", cel: (k) => absNaarLabel(k.kc.beginAbs) },
    { label: "Netto/mnd direct daarna", cel: (k) => <>{euro(k.kc.nettoBegin)}{k.id !== "door" && delta(k.kc.nettoBegin, ref.nettoBegin)}</> },
    { label: "Laagste netto/mnd", cel: (k) => <>{euro(k.kc.laagste)}<div style={{ fontSize: 10, color: "#4a6a7e" }}>{absNaarLabel(k.kc.laagsteAbs)}</div></> },
    { label: "Netto/mnd eindsituatie", sub: "alles ingegaan, tijdelijke uitkeringen gestopt", cel: (k) => <>{euro(k.kc.eind)}<div style={{ fontSize: 10, color: "#4a6a7e" }}>vanaf {absNaarLabel(k.kc.eindAbs)}</div>{k.id !== "door" && delta(k.kc.eind, ref.eind)}</> },
    { label: "Aanvulling nodig", sub: "netto, totaal: om tot de eindsituatie al op dat niveau te leven", cel: (k) => <span style={{ color: k.kc.aanvulling > 0 ? "#e07b54" : undefined }}>{euro(k.kc.aanvulling)}</span> },
    { label: "Banksparen & koopsom", sub: toonNetto ? "netto per maand (geschat) en periode" : "bruto per jaar en periode", cel: (k) => k.kc.producten.length === 0 ? <span style={{ color: "#4a6a7e" }}>—</span>
        : <>{k.kc.producten.map(x => <div key={x.id} style={{ marginBottom: 2 }}>€ {Math.round(toonNetto ? x.nettoMnd : x.bedragJr).toLocaleString("nl-NL")}<div style={{ fontSize: 10, color: "#4a6a7e" }}>{x.eigenaar} · {absNaarLabel(x.startAbs)}–{x.eindAbs != null ? absNaarLabel(x.eindAbs) : "levenslang"}</div></div>)}</> },
    toonNetto
      ? { label: "Levenslang pensioen", sub: "netto per maand (geschat), zonder AOW", cel: (k) => <>{euro(k.kc.pensioenNettoMnd)}{k.id !== "door" && delta(k.kc.pensioenNettoMnd, ref.pensioenNettoMnd)}</> }
      : { label: "Levenslang pensioen", sub: "bruto per jaar, vanaf AOW", cel: (k) => <>{euro(k.kc.pensioenJr)}{k.id !== "door" && delta(k.kc.pensioenJr, ref.pensioenJr)}</> },
  ];
  const volgorde = (k) => personenGesorteerd.map(p => k.kc.info.find(x => x.id === p.id)).filter(Boolean);
  return (
    <div>
      {/* fix-10: eerst in gewone woorden, daarna de cijfers op een rij */}
      <div style={{ fontSize: 13, color: "#b8c8d4", lineHeight: 1.6, marginBottom: 12 }}>
        Hieronder staat per plan in gewone woorden wat het betekent. Elk plan wordt vergeleken met
        <strong> doorwerken tot de AOW-leeftijd</strong> (allebei werken tot de AOW, pensioenen op de gewone leeftijd).
      </div>
      {kolommen.filter(k => k.id !== "door").map((k, i) => (
        <Inklapbaar key={k.id} sub kleur={k.kleur} titel={<>📖 {k.naam}</>} samenvatting={`€ ${Math.round(k.kc.eind).toLocaleString("nl-NL")} netto/mnd als alles is ingegaan`}>
          <UitlegScenario k={k} ref_={kolommen[0]} personen={volgorde(k)} toonNetto={toonNetto} />
        </Inklapbaar>
      ))}
      <div style={{ color: "#7a9bb0", fontSize: 12, fontWeight: 600, margin: "18px 0 8px" }}>📊 De cijfers op een rij</div>
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", fontSize: 12, minWidth: "100%" }}>
        <thead><tr>
          <th style={{ ...thK, textAlign: "left", position: "sticky", left: 0, background: "#1a2d3d" }}></th>
          {kolommen.map(k => (
            <th key={k.id} style={{ ...thK, color: k.kleur, minWidth: 108, verticalAlign: "top" }}>
              {k.naam}
              {k.inst && <div style={{ display: "flex", gap: 4, justifyContent: "flex-end", marginTop: 6, flexWrap: "wrap" }}>
                <button onClick={() => onToepassen(k.inst)} style={{ ...btn(k.kleur), padding: "3px 8px", fontSize: 11 }}>Toepassen</button>
                <VerwijderKnop compact wat={`"${k.naam}"`} onVerwijder={() => onVerwijder(k.id)} />
              </div>}
            </th>
          ))}
        </tr></thead>
        <tbody>
          {rijen.map((r, ri) => (
            <tr key={ri} style={{ borderTop: "1px solid #2a4a5e55" }}>
              <td style={{ ...celK, textAlign: "left", color: "#b8c8d4", position: "sticky", left: 0, background: "#1a2d3d", minWidth: 110 }}>{r.label}{r.sub && <div style={{ fontSize: 10, color: "#4a6a7e" }}>{r.sub}</div>}</td>
              {kolommen.map(k => <td key={k.id} style={{ ...celK, color: k.id === "huidig" ? "#e8dcc8" : "#a0b8c8" }}>{r.cel(k)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
      <div style={{ fontSize: 11, color: "#4a6a7e", marginTop: 8 }}>
        Bedragen: pensioen, AOW en (ingevuld) salaris na belasting, voor jullie samen, zonder spaargeld en woning. Verschillen (rood/groen) zijn t.o.v. doorwerken tot de AOW-leeftijd.
        Salaris telt mee zolang iemand werkt, als het is ingevuld; anders begint de vergelijking pas als jullie allebei gestopt zijn.
      </div>
      <Inklapbaar sub kleur="#7a9bb0" standaardOpen={false} titel="❓ Hoe lees je de tabel?">
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "#b8c8d4", lineHeight: 1.7 }}>
          <li><strong>… stopt</strong> — wanneer iemand stopt met werken, en wanneer het pensioen ingaat.</li>
          <li><strong>Allebei gestopt</strong> — de maand waarin de laatste van jullie stopt. Vanaf dan is er geen salaris meer. Is het salaris ingevuld, dan tellen de krapste maand en de aanvulling al vanaf het moment dat de eerste stopt.</li>
          <li><strong>Netto/mnd direct daarna</strong> — wat jullie samen per maand overhouden in die eerste maand zonder salaris.</li>
          <li><strong>Laagste netto/mnd</strong> — de krapste maand na het stoppen, en wanneer die is.</li>
          <li><strong>Netto/mnd eindsituatie</strong> — wat jullie per maand hebben als alle AOW en pensioenen zijn ingegaan. Dit bedrag blijft daarna (ongeveer) zo.</li>
          <li><strong>Aanvulling nodig</strong> — hoeveel spaargeld je in totaal nodig hebt om in de tussentijd al van het eindbedrag te leven. Bij doorwerken is dat € 0, want dan gaat alles meteen in.</li>
          <li><strong>Levenslang pensioen</strong> — jullie pensioenen samen per jaar, bruto, zonder AOW. Eerder stoppen of eerder laten ingaan maakt dit bedrag voor de rest van je leven lager.</li>
          <li><strong>Rood/groen getal</strong> — hoeveel minder (rood) of meer (groen) dan bij doorwerken tot de AOW-leeftijd.</li>
        </ul>
      </Inklapbaar>
    </div>
  );
}

// ─── fix-10: één scenario uitgelegd in gewone woorden ────────────────────────
function UitlegScenario({ k, ref_, personen, toonNetto = false }) {
  const kc = k.kc, rk = ref_.kc;
  const euro = (v) => `€ ${Math.round(v).toLocaleString("nl-NL")}`;
  const ongeveer = (v) => euro(v >= 10000 ? Math.round(v / 1000) * 1000 : Math.round(v / 100) * 100);
  const duur = (m) => m >= 12 ? `${Math.floor(m / 12)} jaar${m % 12 ? ` en ${m % 12} maanden` : ""}` : `${m} maand${m === 1 ? "" : "en"}`;
  const zin = { marginBottom: 8 };
  const stop = (p) => `${p.naam} stopt in ${absNaarLabel(p.stopAbs)} (${lftLabel(maandenVan(p.stopLft))})`;
  const ingang = (p) => p.ingangAbs == null ? null
    : p.modus === "stoppen" ? <>Het pensioen van {p.naam} gaat <strong>direct bij het stoppen</strong> in.</>
    : maandenVan(p.laatsteLft) > maandenVan(p.ingangLft)
      ? <>Het eerste pensioen van {p.naam} gaat in op {lftLabel(maandenVan(p.ingangLft))} ({absNaarLabel(p.ingangAbs)}), het laatste op {lftLabel(maandenVan(p.laatsteLft))} ({absNaarLabel(p.laatsteAbs)}).</>
      : <>Het pensioen van {p.naam} gaat in op {lftLabel(maandenVan(p.ingangLft))} ({absNaarLabel(p.ingangAbs)}).</>;
  const prodSleutel = (c) => c.producten.map(x => `${x.id}:${Math.round(x.bedragJr)}:${x.startAbs}`).join("|");
  const zelfde = Math.round(kc.eind) === Math.round(rk.eind) && kc.beginAbs === rk.beginAbs && Math.round(kc.pensioenJr) === Math.round(rk.pensioenJr) && prodSleutel(kc) === prodSleutel(rk);
  if (zelfde) return <div style={{ fontSize: 13, color: "#b8c8d4" }}>Dit plan is hetzelfde als doorwerken tot de AOW-leeftijd. Vanaf {absNaarLabel(kc.eindAbs)} is alles ingegaan en hebben jullie samen <strong>{euro(kc.eind)} netto per maand</strong>.</div>;

  const verschil = Math.round(kc.eind - rk.eind);
  const pensVerschil = Math.round(kc.pensioenJr - rk.pensioenJr);
  const eerste = personen.reduce((a, b) => (b.stopAbs < a.stopAbs ? b : a));
  const laatste = personen.reduce((a, b) => (b.stopAbs > a.stopAbs ? b : a));
  const hoogLaag = personen.filter(p => p.hoogLaag);
  return (
    <div style={{ fontSize: 13, color: "#d4dde4", lineHeight: 1.6 }}>
      <p style={zin}>
        <strong>Wanneer:</strong> {personen.map(stop).join(", ")}.{" "}
        {personen.map(p => <span key={p.id}>{ingang(p)} </span>)}
      </p>
      {personen.filter(p => p.eersteInkomen > p.stopAbs).map(p => (
        <p key={p.id} style={{ ...zin, color: "#e0a07b" }}>
          ⚠ {p.naam} heeft na het stoppen <strong>{duur(p.eersteInkomen - p.stopAbs)} géén eigen inkomen</strong>: nog geen pensioen en nog geen AOW (tot {absNaarLabel(p.eersteInkomen)}).
        </p>
      ))}
      {eerste.stopAbs < laatste.stopAbs && (
        kc.salarisBekend
          ? <p style={zin}>
              <strong>Terwijl {laatste.naam} nog werkt</strong> (van {absNaarLabel(eerste.stopAbs)} tot {absNaarLabel(laatste.stopAbs)}) telt het salaris van {laatste.naam} mee
              ({euro(laatste.salarisJr)} bruto per jaar). Jullie hebben dan samen <strong>{euro(kc.nettoTussen)} netto per maand</strong>.
            </p>
          : <p style={{ ...zin, color: "#7a9bb0" }}>
              Van {absNaarLabel(eerste.stopAbs)} tot {absNaarLabel(laatste.stopAbs)} werkt alleen {laatste.naam} nog. Dat salaris is niet ingevuld, dus die periode telt hier niet mee.
              Vul het salaris in bij het blok van {laatste.naam} om het mee te nemen.
            </p>
      )}
      <p style={zin}>
        <strong>Zodra jullie allebei gestopt zijn</strong> ({absNaarLabel(kc.beginAbs)}), hebben jullie samen <strong>{euro(kc.nettoBegin)} netto per maand</strong>.
        {kc.laagste < kc.nettoBegin - 1 && <> Het krapst is het in {absNaarLabel(kc.laagsteAbs)}: {euro(kc.laagste)} per maand.</>}
      </p>
      <p style={zin}>
        <strong>Vanaf {absNaarLabel(kc.eindAbs)} is alles ingegaan</strong> (AOW en alle pensioenen){kc.producten.some(x => x.eindAbs != null) ? <> en zijn tijdelijke uitkeringen zoals banksparen gestopt</> : null}. Dan hebben jullie <strong>{euro(kc.eind)} netto per maand</strong>.{" "}
        {verschil === 0 ? <>Dat is evenveel als bij doorwerken tot de AOW-leeftijd.</>
          : <>Dat is <strong style={{ color: verschil < 0 ? "#e07b54" : "#4caf8a" }}>{euro(Math.abs(verschil))} netto per maand {verschil < 0 ? "minder" : "meer"}</strong> dan bij doorwerken tot de AOW-leeftijd ({euro(rk.eind)} netto), en dat verschil blijft de rest van jullie leven.</>}
      </p>
      {kc.producten.length > 0 && (
        <p style={zin}>
          <strong>Banksparen & koopsom:</strong>{" "}
          {kc.producten.map((x, i) => <span key={x.id}>{i > 0 && " "}{x.naam} van {x.eigenaar} keert {toonNetto ? <><strong>ongeveer {euro(x.nettoMnd)} netto per maand</strong> uit ({euro(x.bedragJr)} bruto per jaar)</> : <><strong>{euro(x.bedragJr)} bruto per jaar</strong> uit ({euro(x.bedragJr / 12)} bruto per maand)</>}, {x.eindAbs != null ? <>van {absNaarLabel(x.startAbs)} tot {absNaarLabel(x.eindAbs)}</> : <>levenslang vanaf {absNaarLabel(x.startAbs)}</>}.</span>)}
          {" "}Dit zit al in de bedragen hierboven.
        </p>
      )}
      {kc.aanvulling > 0 && (
        <p style={zin}>
          <strong>Spaargeld:</strong> willen jullie tussen {absNaarLabel(kc.vanafAbs)} en {absNaarLabel(kc.eindAbs)} al van {euro(kc.eind)} netto per maand leven?
          Dan hebben jullie daarvoor in totaal <strong style={{ color: "#e07b54" }}>ongeveer {ongeveer(kc.aanvulling)}</strong> spaargeld nodig.
        </p>
      )}
      {hoogLaag.length > 0 && (
        <p style={zin}>
          <strong>Hoog-laag</strong> ({hoogLaag.map(p => p.naam).join(" en ")}): tot de AOW-leeftijd een hoger pensioen, daarna 75% daarvan.
          Daardoor is de tussenperiode minder krap, maar is het pensioen daarna lager.
        </p>
      )}
      {pensVerschil !== 0 && (
        <p style={{ ...zin, marginBottom: 0, color: "#7a9bb0" }}>
          {toonNetto
            ? <>Het pensioen zelf (zonder AOW) is levenslang ongeveer {euro(Math.abs(kc.pensioenNettoMnd - rk.pensioenNettoMnd))} netto per maand {pensVerschil < 0 ? "lager" : "hoger"} dan bij doorwerken ({euro(Math.abs(pensVerschil))} bruto per jaar).</>
            : <>Het pensioen zelf (zonder AOW) is levenslang {euro(Math.abs(pensVerschil))} per jaar bruto {pensVerschil < 0 ? "lager" : "hoger"} dan bij doorwerken.</>}
        </p>
      )}
    </div>
  );
}

// ─── fix-23: schakelaar Bruto | Netto ────────────────────────────────────────
function WeergaveSchakelaar({ waarde, onChange }) {
  const deel = (v, label) => (
    <button onClick={() => onChange(v)} aria-pressed={waarde === v}
      style={{ border: "none", padding: "6px 11px", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit",
        background: waarde === v ? (v === "netto" ? "#4caf8a" : "#c9a84c") : "transparent",
        color: waarde === v ? "#0f1923" : "#7a9bb0" }}>{label}</button>
  );
  return (
    <div role="group" aria-label="Bedragen tonen als" title="Bedragen tonen als bruto of netto"
      style={{ display: "inline-flex", border: "1px solid #2a4a5e", borderRadius: 7, overflow: "hidden" }}>
      {deel("bruto", "Bruto")}{deel("netto", "Netto")}
    </div>
  );
}

// ─── fix-20: markering "stopt met werken" in de tijdlijn ──────────────────────
function StopMarkering({ m }) {
  const p = m.persoon;
  return (
    <div style={{ position: "relative", margin: "4px 0 14px", padding: "8px 14px", borderRadius: 8, border: `1px dashed ${m.kleur}`, background: `${m.kleur}14`, color: m.kleur, fontSize: 13, fontWeight: 700 }}>
      <div style={{ position: "absolute", left: -21, top: "50%", marginTop: -7, width: 14, height: 14, borderRadius: 3, background: m.kleur, transform: "rotate(45deg)" }} />
      🏁 {p.naam} stopt met werken · {lftLabel(maandenVan(p.pensioenLeeftijd))} ({absNaarLabel(m.abs)})
    </div>
  );
}

// ─── fix-20: pensioenen die ingaan terwijl iemand nog werkt ──────────────────
function VroegePensioenen({ personenGesorteerd, personen, pensioenen, setPensioenen }) {
  const euro = (v) => `€ ${Math.round(v).toLocaleString("nl-NL")}`;
  const duur = (m) => m >= 12 ? `${Math.floor(m / 12)} jaar${m % 12 ? ` en ${m % 12} mnd` : ""}` : `${m} mnd`;
  const zet = (id, velden) => setPensioenen(pensioenen.map(x => x.id === id ? { ...x, ...velden } : x));
  const rijen = [];
  personenGesorteerd.forEach((persoon, pi) => {
    const stopM = maandenVan(persoon.pensioenLeeftijd ?? persoon.aowStartLeeftijd ?? 67.25);
    pensioenen.filter(x => x.eigenaarId === persoon.id).forEach(x => {
      const product = isProduct(x);
      const ingang = product ? productStart(x, persoon, personen) : ingangLeeftijd(x, persoon);
      const vroeg = stopM - maandenVan(ingang);
      const verschoven = !product && x.ingangBijStoppen;
      if (vroeg <= 0 && !verschoven) return;
      const nu = product ? productUitkering(x, persoon, personen).bedragJr : pensioenDetail(x, persoon).bedrag;
      const naStop = product ? productUitkering({ ...x, startBij: persoon.id }, persoon, personen).bedragJr : pensioenDetail({ ...x, ingangBijStoppen: true }, persoon).bedrag;
      const polis = !product && verschoven ? pensioenDetail({ ...x, ingangBijStoppen: false }, persoon) : null;
      rijen.push({ x, persoon, pi, product, ingang, vroeg, verschoven, nu, naStop, polis, tijdelijk: !product && x.totLeeftijd != null });
    });
  });
  if (rijen.length === 0) return null;
  const teVroeg = rijen.filter(r => r.vroeg > 0);
  return (
    <div style={{ padding: "12px 14px", background: teVroeg.length ? "#2d1a0e" : "#111d26", borderRadius: 10, border: `1px solid ${teVroeg.length ? "#e07b5455" : "#2a4a5e"}`, marginBottom: 20 }}>
      {teVroeg.length > 0 && <div style={{ color: "#e0a07b", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>⚠ {teVroeg.length === 1 ? "Eén pensioen gaat" : `${teVroeg.length} pensioenen gaan`} in terwijl je nog werkt</div>}
      {teVroeg.length > 0 && <div style={{ color: "#b8c8d4", fontSize: 12, marginBottom: 10 }}>
        Over een pensioen naast je salaris betaal je vaak meer belasting. Laat je het later ingaan, dan wordt het levenslang hoger (schatting).
      </div>}
      {rijen.map(({ x, persoon, pi, product, ingang, vroeg, verschoven, nu, naStop, polis, tijdelijk }) => {
        const kleur = KLEUREN[pi % KLEUREN.length];
        const naam = persoon.naam.split(" ")[0];
        return (
          <div key={x.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 0", borderTop: "1px solid #2a4a5e55", fontSize: 12, color: "#d4dde4" }}>
            <div style={{ flex: "1 1 220px" }}>
              <strong style={{ color: kleur }}>{naam}</strong> · {x.naam}
              <div style={{ color: "#7a9bb0", fontSize: 11 }}>
                {verschoven
                  ? <>✓ gaat nu in bij stoppen ({lftLabel(maandenVan(ingang))}): {euro(nu)}/jr bruto · volgens polis {lftLabel(maandenVan(polis.ingang))}: {euro(polis.bedrag)}/jr bruto</>
                  : <>gaat in op {lftLabel(maandenVan(ingang))} ({datumBijLeeftijd(persoon, ingang)}), <span style={{ color: "#e0a07b" }}>{duur(vroeg)} vóór {naam} stopt</span> · {euro(nu)}/jr bruto</>}
              </div>
            </div>
            {tijdelijk ? <span style={{ fontSize: 11, color: "#4a6a7e" }}>tijdelijke uitkering, niet te verschuiven</span>
              : verschoven ? <button onClick={() => zet(x.id, { ingangBijStoppen: false })} style={btn("#7a9bb0")}>↩ Terug naar polisleeftijd</button>
              : <button onClick={() => zet(x.id, product ? { startBij: persoon.id } : { ingangBijStoppen: true })} style={btn(kleur)}>
                  Laat ingaan bij stoppen{!product && Math.round(naStop) !== Math.round(nu) ? ` → ${euro(naStop)}/jr bruto` : ""}
                </button>}
          </div>
        );
      })}
    </div>
  );
}

// ─── fix-7: balk op Prognose om per persoon met de stopleeftijd te spelen ─────
function ScenarioBalk({ personenGesorteerd, personen, setPersonen }) {
  if (personenGesorteerd.length === 0) return null;
  const tekst = INGANG_TEKST;
  return (
    <div style={{ padding: "12px 14px 4px", background: "#1a2d3d", borderRadius: 10, border: "1px solid #2a4a5e", marginBottom: 20 }}>
      <div style={{ color: "#7a9bb0", fontSize: 12, marginBottom: 8 }}>🎮 Stoppen met werken — schuif en zie direct het effect <span style={{ color: "#4a6a7e" }}>(pensioeningang, salaris en details per persoon staan hieronder)</span></div>
      {personenGesorteerd.map((persoon, pi) => {
        const kleur = KLEUREN[pi % KLEUREN.length];
        const aowLft = persoon.aowStartLeeftijd ?? 67.25;
        return (
          <LeeftijdSchuif key={persoon.id} persoon={persoon} kleur={kleur} min={55} max={aowLft + MAX_UITSTEL}
            label={`${persoon.naam.split(" ")[0]} · ${tekst[persoon.ingangModus ?? "standaard"]}${persoon.hoogLaag ? " · hoog-laag" : ""}`}
            waarde={persoon.pensioenLeeftijd ?? aowLft}
            onChange={v => setPersonen(personen.map(p => p.id === persoon.id ? { ...p, pensioenLeeftijd: v } : p))} />
        );
      })}
    </div>
  );
}

// ─── fix-7: schuifregelaar voor een leeftijd (per maand) ─────────────────────
function LeeftijdSchuif({ label, persoon, waarde, min, max, onChange, kleur = "#c9a84c" }) {
  const zet = (v) => onChange(Math.min(max, Math.max(min, Math.round(v * 12) / 12)));
  const stap = { background: "#111d26", border: `1px solid ${kleur}55`, color: kleur, borderRadius: 6, width: 28, height: 28, cursor: "pointer", fontSize: 15, lineHeight: 1, flexShrink: 0 };
  return (
    <div style={{ marginBottom: 10 }}>
      {label && <label style={lbl}>{label}</label>}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button onClick={() => zet(waarde - 1 / 12)} style={stap} aria-label="Een maand eerder">−</button>
        <input type="range" min={min} max={max} step={1 / 12} value={waarde} onChange={e => zet(+e.target.value)}
          style={{ flex: "1 1 140px", accentColor: kleur, minWidth: 120 }} aria-label={label} />
        <button onClick={() => zet(waarde + 1 / 12)} style={stap} aria-label="Een maand later">+</button>
        <span style={{ minWidth: 130, color: kleur, fontSize: 14, fontWeight: 700 }}>
          {lftLabel(maandenVan(waarde))} <span style={{ color: "#7a9bb0", fontWeight: 400, fontSize: 12 }}>· {datumBijLeeftijd(persoon, waarde)}</span>
        </span>
      </div>
    </div>
  );
}

// ─── fix-7: scenario stoppen met werken ──────────────────────────────────────
function StopScenario({ persoon, pensioenen, kleur, partnerNaam, update, titel, sub = true, producten = [], allePersonen, updateProduct, naarPensioenen, toonNetto = false, nettoFactor, zonderSchuif = false }) {
  const aowLft = persoon.aowStartLeeftijd ?? 67.25;
  const stop   = persoon.pensioenLeeftijd ?? aowLft;
  const modus  = persoon.ingangModus ?? "standaard";
  const ref    = doorwerkScenario(persoon);
  const euro   = (v) => `€ ${Math.round(v).toLocaleString("nl-NL")}`;
  const metTeken = (v) => `${v < 0 ? "−" : "+"}${euro(Math.abs(v))}`;

  const rijen = pensioenen.map(p => ({ p, nu: pensioenDetail(p, persoon), basis: pensioenDetail(p, ref) }));
  const levenslang = rijen.filter(r => r.p.totLeeftijd == null);
  const totRef = levenslang.reduce((s, r) => s + r.basis.bedrag, 0);
  const totNa  = levenslang.reduce((s, r) => s + r.nu.laag, 0);       // vanaf AOW-leeftijd
  const totVoor = levenslang.reduce((s, r) => s + r.nu.hoog, 0);      // vóór AOW-leeftijd (bij hoog-laag hoger)
  const verschil = totNa - totRef;
  const heeftHoogLaag = persoon.hoogLaag && levenslang.some(r => r.nu.ingang < aowLft - 1e-6);
  const kanHoogLaag = levenslang.some(r => r.nu.ingang < aowLft - 1e-6);
  // fix-9: hoog-laag uitzetten als het niet (meer) kan, zodat samenvattingen kloppen
  useEffect(() => { if (persoon.hoogLaag && !kanHoogLaag) update({ hoogLaag: false }); }, [persoon.hoogLaag, kanHoogLaag]);

  // fix-21: banksparen / koopsommen, nu en bij doorwerken (alle personen tot AOW)
  const pers    = allePersonen ?? [persoon];
  const refPers = pers.map(doorwerkScenario);
  const prodRijen = producten.map(p => ({ p, nu: productUitkering(p, persoon, pers), basis: productUitkering(p, ref, refPers) }));
  const eersteIngang = Math.min(aowLft, ...rijen.map(r => r.nu.ingang), ...prodRijen.filter(r => r.nu.bedragJr > 0).map(r => r.nu.start));
  // fix-23: netto per maand (geschat) — bruto × netto-verhouding van deze persoon in een kenmerkende maand
  const nt = toonNetto && nettoFactor;
  const fac = (lft, p) => nettoFactor(persoon.id, gebAbs(persoon) + maandenVan(lft), p);
  const nPens = (d, p, tijdelijk, fase = "laag") => !nt ? null
    : fase === "hoog" ? d.hoog * fac(d.ingang, p) / 12
    : (tijdelijk ? d.bedrag * fac(d.ingang, p) : d.laag * fac(Math.max(d.ingang, aowLft), p)) / 12;
  const nProd = (pu, p) => !nt ? null : pu.bedragJr * fac(pu.start, p) / 12;
  const totRefN = nt ? levenslang.reduce((t, r) => t + nPens(r.basis, refPers, false), 0) : 0;
  const totNaN  = nt ? levenslang.reduce((t, r) => t + nPens(r.nu, pers, false), 0) : 0;
  const kop = nt ? <>€/mnd<br />netto*</> : <>€/jr bruto</>;
  const bedr = (bruto, netto) => nt ? euro(netto).slice(2) : euro(bruto).slice(2);
  const mndZonderAow = Math.max(0, maandenVan(aowLft) - maandenVan(stop));
  const mndZonderIets = Math.max(0, maandenVan(Math.min(eersteIngang, aowLft)) - maandenVan(stop));
  const zonderOpbouwData = pensioenen.some(p => p.teBereiken == null);
  const partnerGat = stop < aowLft && persoon.partnerVerzekerd > (persoon.partnerOpgebouwd ?? 0);
  const duur = (m) => m >= 12 ? `${Math.floor(m / 12)} jaar${m % 12 ? ` en ${m % 12} mnd` : ""}` : `${m} mnd`;

  const knop = (actief) => ({ background: actief ? `${kleur}33` : "transparent", border: `1px solid ${actief ? kleur : "#2a4a5e"}`, color: actief ? kleur : "#7a9bb0", padding: "6px 12px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontFamily: "inherit" });
  const melding = (k) => ({ fontSize: 12, padding: "8px 12px", borderRadius: 8, marginTop: 6, background: k === "let" ? "#2d1a0e" : "#111d26", border: `1px solid ${k === "let" ? "#e07b5433" : "#2a4a5e"}`, color: k === "let" ? "#e0a07b" : "#b8c8d4" });

  return (
    <Inklapbaar sub={sub} kleur={kleur} titel={titel ?? "🎮 Scenario: stoppen met werken"}
      samenvatting={nt
        ? `stopt ${lftLabel(maandenVan(stop))} · pensioen ± ${euro(totNaN)}/mnd netto${Math.round(totNaN - totRefN) !== 0 ? ` (${metTeken(totNaN - totRefN)})` : ""}`
        : `stopt ${lftLabel(maandenVan(stop))} · pensioen ${euro(totNa / 12)}/mnd bruto${Math.round(verschil) !== 0 ? ` (${metTeken(verschil / 12)})` : ""}`}>
      {!zonderSchuif && <LeeftijdSchuif label="Stopt met werken op" persoon={persoon} waarde={stop} min={55} max={aowLft + MAX_UITSTEL} kleur={kleur}
        onChange={v => update({ pensioenLeeftijd: v })} />}
      {/* fix-25: salaris zolang deze persoon werkt */}
      <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap", marginBottom: 12 }}>
        <div style={{ flex: "0 1 220px" }}>
          <label style={lbl}>Salaris tot stoppen — bruto per jaar (€)</label>
          <input type="number" min="0" step="any" value={persoon.salarisJr ?? ""} placeholder="bijv. 55000"
            onChange={e => update({ salarisJr: e.target.value === "" ? 0 : +e.target.value })} style={inp} />
        </div>
        <div style={{ fontSize: 11, color: "#4a6a7e", flex: "1 1 220px", paddingBottom: 6 }}>
          {persoon.salarisJr > 0
            ? <>Telt mee tot {datumBijLeeftijd(persoon, stop)} (incl. vakantiegeld invullen). Met arbeidskorting; Zvw over loon betaalt de werkgever.</>
            : <>Leeg = niet meetellen. Vul in als {persoon.naam.split(" ")[0]} doorwerkt terwijl de ander al gestopt is.</>}
        </div>
      </div>

      <label style={lbl}>Pensioen laten ingaan</label>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        <button style={knop(modus === "standaard")} onClick={() => update({ ingangModus: "standaard" })}>Standaardleeftijd uit polis</button>
        <button style={knop(modus === "stoppen")}   onClick={() => update({ ingangModus: "stoppen" })}>Bij stoppen met werken (pensioendatum)</button>
        <button style={knop(modus === "eigen")}     onClick={() => update({ ingangModus: "eigen", ingangLeeftijd: persoon.ingangLeeftijd ?? Math.max(MIN_INGANG, stop) })}>Op zelf op te geven leeftijd</button>
      </div>
      {modus === "eigen" && (
        <LeeftijdSchuif label="Pensioen gaat in op" persoon={persoon} waarde={persoon.ingangLeeftijd ?? Math.max(MIN_INGANG, stop)} min={MIN_INGANG} max={aowLft + MAX_UITSTEL} kleur={kleur}
          onChange={v => update({ ingangLeeftijd: v })} />
      )}
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: kanHoogLaag ? "#b8c8d4" : "#4a6a7e", marginBottom: 12, cursor: kanHoogLaag ? "pointer" : "default" }}>
        <input type="checkbox" checked={!!persoon.hoogLaag} disabled={!kanHoogLaag} onChange={e => update({ hoogLaag: e.target.checked })} style={{ accentColor: kleur }} />
        Hoog-laag: tot de AOW-leeftijd een hoger pensioen, daarna 75% daarvan
        {!kanHoogLaag && <span style={{ color: "#4a6a7e" }}>(alleen bij ingang vóór de AOW-leeftijd)</span>}
      </label>

      {rijen.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={SCEN_TABEL}>{SCEN_KOLOMMEN}
            <thead><tr>
              <th style={{ ...thK, textAlign: "left" }}>Regeling</th>
              <th style={thK}>Ingang</th>
              <th style={thK}>Doorwerken<br />{kop}</th>
              <th style={thK}>Scenario<br />{kop}</th>
            </tr></thead>
            <tbody>
              {rijen.map(({ p, nu, basis }) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #2a4a5e33" }}>
                  <td style={{ ...celK, textAlign: "left", color: "#e8dcc8" }}>{p.naam}{p.totLeeftijd != null && <span style={{ color: "#4a6a7e" }}> (tijdelijk)</span>}</td>
                  <td style={celK}>{lftLabel(maandenVan(nu.ingang))}{nu.factor !== 1 && <div style={{ fontSize: 10, color: nu.factor < 1 ? "#e07b54" : "#4caf8a" }}>{nu.factor < 1 ? "−" : "+"}{Math.abs(Math.round((nu.factor - 1) * 100))}% {nu.factor < 1 ? "vervroeging" : "uitstel"}</div>}</td>
                  <td style={celK}>{bedr(basis.bedrag, nPens(basis, refPers, p.totLeeftijd != null))}</td>
                  <td style={{ ...celK, color: kleur }}>{nu.hoog !== nu.laag
                    ? <>{bedr(nu.hoog, nPens(nu, pers, false, "hoog"))}<br />→ {bedr(nu.laag, nPens(nu, pers, false))}</>
                    : bedr(nu.bedrag, nPens(nu, pers, p.totLeeftijd != null))}</td>
                </tr>
              ))}
              {levenslang.length > 0 && (
                <tr>
                  <td style={{ ...celK, textAlign: "left", color: "#c9a84c", fontWeight: 700 }}>Totaal vanaf AOW</td>
                  <td style={celK}></td>
                  <td style={{ ...celK, fontWeight: 700 }}>{bedr(totRef, totRefN)}</td>
                  <td style={{ ...celK, fontWeight: 700, color: kleur }}>{bedr(totNa, totNaN)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {/* fix-21: banksparen, beleggingsrechten en koopsommen */}
      {prodRijen.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ color: "#7a9bb0", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>🏦 Banksparen, beleggingsrechten & koopsommen</div>
          <div style={{ overflowX: "auto" }}>
            <table style={SCEN_TABEL}>{SCEN_KOLOMMEN}
              <thead><tr>
                <th style={{ ...thK, textAlign: "left" }}>Product</th>
                <th style={thK}>Periode</th>
                <th style={thK}>Doorwerken<br />{kop}</th>
                <th style={thK}>Scenario<br />{kop}</th>
              </tr></thead>
              <tbody>
                {prodRijen.map(({ p, nu, basis }) => {
                  const volgt = p.startBij === persoon.id;
                  const naamBron = p.startBij && !volgt ? pers.find(x => x.id === p.startBij)?.naam?.split(" ")[0] : null;
                  return (
                    <tr key={p.id} style={{ borderBottom: "1px solid #2a4a5e33" }}>
                      <td style={{ ...celK, textAlign: "left", color: "#e8dcc8" }}>
                        {p.type === "bankspaar" ? "🏦" : "💶"} {p.naam}
                        {p.type === "bankspaar" && nu.kapitaal > 0 && <div style={{ fontSize: 10, color: "#4a6a7e" }}>kapitaal € {Math.round(nu.kapitaal).toLocaleString("nl-NL")}</div>}
                        <div style={{ fontSize: 10, color: "#4a6a7e" }}>{volgt ? "gaat in bij stoppen" : naamBron ? `gaat in als ${naamBron} stopt` : "vaste startleeftijd"}</div>
                      </td>
                      <td style={celK}>
                        {lftLabel(maandenVan(nu.start))}{nu.totLeeftijd != null ? `–${lftLabel(maandenVan(nu.totLeeftijd))}` : "+"}
                        <div style={{ fontSize: 10, color: "#4a6a7e" }}>{datumBijLeeftijd(persoon, nu.start)}{nu.totLeeftijd != null ? `–${datumBijLeeftijd(persoon, nu.totLeeftijd)}` : " · levenslang"}</div>
                      </td>
                      <td style={celK}>{bedr(basis.bedragJr, nProd(basis, refPers))}</td>
                      <td style={{ ...celK, color: kleur }}>{bedr(nu.bedragJr, nProd(nu, pers))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {prodRijen.filter(r => r.p.startBij !== persoon.id && maandenVan(r.nu.start) !== maandenVan(stop)).map(({ p, nu }) => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12, color: "#b8c8d4", marginTop: 6 }}>
              <span>{p.naam} start op {lftLabel(maandenVan(nu.start))}{maandenVan(nu.start) < maandenVan(stop) ? <span style={{ color: "#e0a07b" }}> — terwijl je nog werkt</span> : <span style={{ color: "#7a9bb0" }}> — {duur(maandenVan(nu.start) - maandenVan(stop))} na het stoppen</span>}</span>
              {updateProduct && <button onClick={() => updateProduct(p.id, { startBij: persoon.id })} style={btn(kleur)}>Laat ingaan bij stoppen</button>}
            </div>
          ))}
          {prodRijen.filter(r => r.p.startBij === persoon.id).length > 0 && updateProduct && (
            <div style={{ fontSize: 11, color: "#4a6a7e", marginTop: 6 }}>
              Producten die "bij stoppen" ingaan schuiven mee met de schuifregelaar.
              {prodRijen.filter(r => r.p.startBij === persoon.id).map(({ p }) => <button key={p.id} onClick={() => updateProduct(p.id, { startBij: null })} style={{ ...btn("#7a9bb0"), padding: "2px 8px", fontSize: 11, marginLeft: 6 }}>↩ {p.naam}: vaste leeftijd</button>)}
            </div>
          )}
          {naarPensioenen && <div style={{ fontSize: 11, color: "#4a6a7e", marginTop: 4 }}>Bedragen, rente en looptijd pas je aan bij <a href="#" onClick={e => { e.preventDefault(); naarPensioenen(); }} style={{ color: "#c9a84c" }}>Pensioenen</a>. Dit telt als bruto inkomen (box 1).</div>}
        </div>
      )}
      {levenslang.length > 0 && Math.round(verschil) !== 0 && (
        <div style={{ ...melding(verschil < 0 ? "let" : "info"), fontSize: 13 }}>
          {nt && <>Levenslang ongeveer <strong>{metTeken(totNaN - totRefN)}/mnd netto</strong> ({metTeken(verschil)}/jr bruto) t.o.v. doorwerken tot de AOW-leeftijd. </>}
          {!nt && <>Levenslang <strong>{metTeken(verschil)}/jr bruto</strong> ({metTeken(verschil / 12)}/mnd bruto{totRef > 0 ? `, ${verschil < 0 ? "−" : "+"}${Math.abs(Math.round(verschil / totRef * 100))}%` : ""}) t.o.v. doorwerken tot de AOW-leeftijd.</>}
          {heeftHoogLaag && <> Tot de AOW-leeftijd {euro(totVoor)}/jr bruto.</>}
        </div>
      )}

      {mndZonderAow > 0 && <div style={melding("info")}>Van {datumBijLeeftijd(persoon, stop)} tot {datumBijLeeftijd(persoon, aowLft)}: <strong>{duur(mndZonderAow)}</strong> nog geen AOW. Onder de AOW-leeftijd betaal je ook meer belasting; de Prognose rekent daarmee.</div>}
      {mndZonderIets > 0 && <div style={melding("let")}>⚠ <strong>{duur(mndZonderIets)}</strong> zonder pensioen én AOW (tot {datumBijLeeftijd(persoon, Math.min(eersteIngang, aowLft))}) — dat moet uit spaargeld of ander inkomen komen.</div>}
      {modus === "stoppen" && stop < MIN_INGANG && <div style={melding("info")}>Pensioen kan op z'n vroegst ingaan op {MIN_INGANG} jaar.</div>}
      {partnerGat && (
        <div style={melding("let")}>
          ⚠ <strong>Partnerpensioen{partnerNaam ? ` voor ${partnerNaam}` : ""}</strong>: nu verzekerd {euro(persoon.partnerVerzekerd)}/jr bruto, waarvan {euro(persoon.partnerOpgebouwd ?? 0)}/jr bruto opgebouwd.
          De rest is een risicodekking die na stoppen nog ca. 3 maanden doorloopt. Overlijden daarna (vóór pensioeningang) levert dan ongeveer {euro(persoon.partnerOpgebouwd ?? 0)}/jr bruto op.
          Vraag je fonds naar het (deels) voortzetten of uitruilen.
        </div>
      )}
      {zonderOpbouwData && <div style={melding("info")}>Importeer het XML-overzicht opnieuw: dan rekent de app ook de opbouw tot je stopleeftijd mee (Opgebouwd → Te bereiken).</div>}
      <div style={{ fontSize: 11, color: "#4a6a7e", marginTop: 8 }}>
        {nt && <>* Netto per maand is geschat: elk bedrag krijgt het netto-percentage van het totale inkomen van {persoon.naam.split(" ")[0]} in die periode. </>}
        Eerder/later laten ingaan is een schatting (sterftetafel + rekenrente). De exacte factoren van je fonds zie je in MijnABP of bij je uitvoerder.
      </div>
    </Inklapbaar>
  );
}

// ─── PensioenRij ──────────────────────────────────────────────────────────────
function PensioenRij({ p, persoon, alle, setPensioenen, kleur }) {
  const update = (veld, waarde) => setPensioenen(alle.map(x => x.id === p.id ? { ...x, [veld]: waarde } : x));
  const d = persoon ? pensioenDetail(p, persoon) : { ingang: p.startLeeftijd, bedrag: p.bruto_jaar ?? 0 };   // fix-7
  const heeftOpbouw = p.teBereiken != null;
  return (
    <Inklapbaar sub kleur={kleur} standaardOpen={!(p.bruto_jaar > 0)}
      titel={<>{p.type === "lijfrente" ? "📋" : "🏛️"} {p.naam}</>}
      samenvatting={`€ ${Math.round(d.bedrag / 12).toLocaleString("nl-NL")}/mnd bruto · vanaf ${lftLabel(maandenVan(d.ingang))}${p.totLeeftijd ? ` tot ${p.totLeeftijd}` : ""}`}>
      <div style={{ marginBottom: 8 }}>
        <label style={lbl}>Naam</label>
        <input value={p.naam} onChange={e => update("naam", e.target.value)} style={{ ...inp, maxWidth: 360 }} />
        <div style={{ fontSize: 11, color: "#4a6a7e", marginTop: 4 }}>
          {p.herkenning && `#${p.herkenning} · `}start lft {p.startLeeftijd}{p.totLeeftijd ? ` · stopt lft ${p.totLeeftijd}` : " · levenslang"}{p.standPer ? ` · ${p.standPer}` : ""}
        </div>
      </div>
      <Grid>
        <div><label style={lbl}>Type</label>
          <select value={p.type} onChange={e => update("type", e.target.value)} style={inp}>
            <option value="pensioen">Pensioenfonds</option>
            <option value="lijfrente">Lijfrente</option>
          </select>
        </div>
        <Field label="Startleeftijd" value={p.startLeeftijd} onChange={v => update("startLeeftijd", +v)} type="number" />
        <Field label="Stopt leeftijd (leeg=levenslang)" value={p.totLeeftijd ?? ""} onChange={v => update("totLeeftijd", v === "" ? null : +v)} type="number" />
        {heeftOpbouw ? <>
          {/* fix-7: opgebouwd nu vs. te bereiken bij doorwerken; bruto_jaar blijft gelijk aan opgebouwd */}
          <Field label="Opgebouwd — bruto/jr (€)" value={p.opgebouwd ?? 0} onChange={v => setPensioenen(alle.map(x => x.id === p.id ? { ...x, opgebouwd: +v, bruto_jaar: +v } : x))} type="number" />
          <Field label="Te bereiken bij doorwerken — bruto/jr (€)" value={p.teBereiken ?? 0} onChange={v => update("teBereiken", +v)} type="number" />
        </> : <Field label="Bruto/jr (€)" value={p.bruto_jaar??0} onChange={v => update("bruto_jaar", +v)} type="number" />}
      </Grid>
      {persoon && p.totLeeftijd == null && (
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#b8c8d4", marginBottom: 8, cursor: "pointer" }}>
          <input type="checkbox" checked={!!p.ingangBijStoppen} onChange={e => update("ingangBijStoppen", e.target.checked)} style={{ accentColor: kleur }} />
          Laat dit pensioen ingaan zodra {persoon.naam.split(" ")[0]} stopt met werken ({lftLabel(maandenVan(persoon.pensioenLeeftijd ?? p.startLeeftijd))})   {/* fix-20 */}
        </label>
      )}
      {persoon && heeftOpbouw && (
        <div style={{ fontSize: 12, color: "#b8c8d4", background: "#1a2d3d", borderRadius: 8, padding: "8px 12px" }}>
          Bij stoppen op {lftLabel(maandenVan(persoon.pensioenLeeftijd ?? p.startLeeftijd))}: <strong style={{ color: kleur }}>€ {Math.round(d.basis).toLocaleString("nl-NL")}/jr bruto</strong> op {lftLabel(maandenVan(p.startLeeftijd))}
          {d.ingang !== p.startLeeftijd && <> → ingang {lftLabel(maandenVan(d.ingang))}: <strong style={{ color: "#c9a84c" }}>€ {Math.round(d.bedrag).toLocaleString("nl-NL")}/jr bruto</strong></>}
          <span style={{ color: "#4a6a7e" }}> · instellen via Prognose &amp; scenario's</span>
        </div>
      )}
      <VerwijderKnop wat={p.naam} onVerwijder={() => setPensioenen(alle.filter(x => x.id !== p.id))} />
    </Inklapbaar>
  );
}

// ─── fix-5: invoer banksparen / koopsom ───────────────────────────────────────
function ProductRij({ p, persoon, personen, alle, setPensioenen, kleur }) {
  const update = (veld, waarde) => setPensioenen(alle.map(x => x.id === p.id ? { ...x, [veld]: waarde } : x));
  const num = (v) => (v === "" ? 0 : +v);
  const pu = productUitkering(p, persoon, personen);
  const start = pu.start;
  const isBank = p.type === "bankspaar";
  const eind = pu.totLeeftijd != null ? `tot ${datumBijLeeftijd(persoon, pu.totLeeftijd)}` : "levenslang";
  return (
    <Inklapbaar sub kleur={kleur} standaardOpen={!(pu.bedragJr > 0)}
      titel={<>{isBank ? "🏦" : "💶"} {p.naam}</>}
      samenvatting={`€ ${Math.round(pu.bedragJr / 12).toLocaleString("nl-NL")}/mnd bruto vanaf ${datumBijLeeftijd(persoon, start)}`}>
      <div style={{ marginBottom: 8 }}>
        <label style={lbl}>Naam</label>
        <input value={p.naam} onChange={e => update("naam", e.target.value)} style={{ ...inp, maxWidth: 360 }} />
      </div>
      <Grid>
        <div><label style={lbl}>Soort</label>
          <select value={p.type} onChange={e => update("type", e.target.value)} style={inp}>
            <option value="bankspaar">Banksparen / beleggingsrecht</option>
            <option value="koopsom">Koopsom (lijfrente-uitkering)</option>
          </select>
        </div>
        {isBank ? <>
          <Field label="Saldo nu (€)" value={p.saldo ?? 0} onChange={v => update("saldo", num(v))} type="number" />
          <Field label="Inleg per jaar (€)" value={p.inlegPerJaar ?? 0} onChange={v => update("inlegPerJaar", num(v))} type="number" />
          <Field label="Verwacht rendement (%/jr)" value={p.rendement ?? 0} onChange={v => update("rendement", num(v))} type="number" />
          <Field label="Verwachte waarde aanbieder (€)" value={p.verwachteWaarde ?? 0} onChange={v => update("verwachteWaarde", num(v))} type="number" />
          <Field label="…in jaar" value={p.verwachtJaar ?? 0} onChange={v => update("verwachtJaar", num(v))} type="number" />
        </> : <>
          <Field label="Koopsom (€)" value={p.koopsom ?? 0} onChange={v => update("koopsom", num(v))} type="number" />
          <Field label="Uitkering uit offerte (€/mnd bruto)" value={p.uitkeringMnd ?? 0} onChange={v => update("uitkeringMnd", num(v))} type="number" />
        </>}
        <div><label style={lbl}>Uitkering gaat in</label>
          <select value={p.startBij ?? ""} onChange={e => update("startBij", e.target.value || null)} style={inp}>
            <option value="">Op een vaste leeftijd</option>
            {personen.map(x => <option key={x.id} value={x.id}>Zodra {x.naam.split(" ")[0]} stopt met werken</option>)}
          </select>
        </div>
        {p.startBij
          ? <div><label style={lbl}>Uitkering vanaf leeftijd</label><div style={{ ...inp, color: "#7a9bb0" }}>{lftLabel(maandenVan(start))} (volgt de stopleeftijd)</div></div>
          : <Field label="Uitkering vanaf leeftijd" value={p.startLeeftijd} onChange={v => update("startLeeftijd", num(v))} type="number" />}
        <Field label={isBank ? "Looptijd uitkering (jaren)" : "Looptijd (jaren, 0 = levenslang)"} value={p.looptijd ?? (isBank ? 20 : 0)} onChange={v => update("looptijd", num(v))} type="number" />
        {(isBank || !(p.uitkeringMnd > 0)) && <Field label="Rente tijdens uitkering (%)" value={p.rente ?? 2} onChange={v => update("rente", num(v))} type="number" />}
      </Grid>
      <div style={{ fontSize: 12, color: "#b8c8d4", background: "#1a2d3d", borderRadius: 8, padding: "8px 12px" }}>
        {isBank && <>Verwacht kapitaal op {datumBijLeeftijd(persoon, start)}: <strong style={{ color: kleur }}>€ {pu.kapitaal.toLocaleString("nl-NL")}</strong> → </>}
        uitkering <strong style={{ color: "#c9a84c" }}>€ {Math.round(pu.bedragJr / 12).toLocaleString("nl-NL")}/mnd bruto</strong> vanaf {datumBijLeeftijd(persoon, start)}, {eind}
        {pu.geschat && <span style={{ color: "#4a6a7e" }}> · schatting{!isBank && pu.totLeeftijd == null ? " (levenslang gerekend tot 90 jaar)" : ""}</span>}
        <div style={{ color: "#4a6a7e", fontSize: 11, marginTop: 2 }}>Telt als bruto inkomen (box 1): belasting en Zvw worden ingehouden.</div>
      </div>
      <VerwijderKnop wat={p.naam} onVerwijder={() => setPensioenen(alle.filter(x => x.id !== p.id))} />
    </Inklapbaar>
  );
}

// ─── fix-6: inklapbaar blok ───────────────────────────────────────────────────
// sub = kleiner blok binnen een ander blok (pensioenregeling, product)
function Inklapbaar({ titel, samenvatting, kleur = "#c9a84c", standaardOpen = false, sub = false, children }) {
  const [open, setOpen] = useState(standaardOpen);
  return (
    <div style={{ background: sub ? "#111d26" : "#1a2d3d", border: `1px solid ${kleur}${sub ? "33" : "44"}`, borderRadius: sub ? 10 : 12, padding: sub ? "0 14px" : "0 18px", marginBottom: sub ? 10 : 16 }}>
      <button onClick={() => setOpen(!open)} aria-expanded={open}
        style={{ width: "100%", display: "grid", gridTemplateColumns: "14px 1fr", alignItems: "baseline", columnGap: 8, background: "transparent", border: "none", padding: sub ? "11px 0" : "14px 0", cursor: "pointer", textAlign: "left", color: kleur, fontFamily: "inherit" }}>
        <span style={{ fontSize: 11, color: "#7a9bb0" }}>{open ? "▼" : "▶"}</span>
        <span style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: 12, rowGap: 2, minWidth: 0 }}>
          <span style={{ fontSize: sub ? 13 : 15, fontWeight: 700, minWidth: 0 }}>{titel}</span>
          {!open && samenvatting && <span style={{ fontSize: 12, color: "#7a9bb0", marginLeft: "auto" }}>{samenvatting}</span>}
        </span>
      </button>
      {open && <div style={{ paddingBottom: sub ? 12 : 18 }}>{children}</div>}
    </div>
  );
}

// ─── fix-6: veilig verwijderen (eerst bevestigen) ─────────────────────────────
function VerwijderKnop({ wat, onVerwijder, compact = false }) {
  const [bevestig, setBevestig] = useState(false);
  useEffect(() => {
    if (!bevestig) return;
    const t = setTimeout(() => setBevestig(false), 6000);   // vanzelf annuleren
    return () => clearTimeout(t);
  }, [bevestig]);
  const basis = { borderRadius: 6, cursor: "pointer", fontSize: 12, padding: "5px 12px", fontFamily: "inherit" };
  return (
    <div style={compact ? { display: "inline-flex", alignItems: "center", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" } : { display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 10, paddingTop: 10, borderTop: "1px solid #2a4a5e" }}>
      {!bevestig
        ? <button onClick={() => setBevestig(true)} aria-label={`${wat} verwijderen`} style={{ ...basis, background: "transparent", border: "1px solid #2a4a5e", color: "#7a9bb0", ...(compact ? { padding: "3px 7px", fontSize: 11 } : {}) }}>{compact ? "🗑" : "🗑 Verwijderen"}</button>
        : <>
            <span style={{ fontSize: 12, color: "#e07b54" }}>{wat} verwijderen?</span>
            <button onClick={() => setBevestig(false)} style={{ ...basis, background: "transparent", border: "1px solid #3a5a6e", color: "#b8c8d4" }}>Annuleren</button>
            <button onClick={() => { setBevestig(false); onVerwijder(); }} style={{ ...basis, background: "#c0392b", border: "1px solid #c0392b", color: "#fff", fontWeight: 600 }}>Ja, verwijderen</button>
          </>}
    </div>
  );
}

function Section({ title, children }) { return <div><h2 style={{ color: "#c9a84c", fontSize: 18, marginBottom: 20, paddingBottom: 10, borderBottom: "1px solid #2a4a5e" }}>{title}</h2>{children}</div>; }
function Grid({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(185px,1fr))", gap: 12, marginBottom: 12 }}>{children}</div>; }
function Field({ label, value, onChange, type = "text" }) { return <div><label style={lbl}>{label}</label><input type={type} step={type === "number" ? "any" : undefined} value={value} onChange={e => onChange(e.target.value)} style={inp} /></div>; }
function KPI({ label, value, kleur }) {
  return (
    <div style={{ background: "#0f1923", borderRadius: 8, padding: "10px 14px", border: `1px solid ${kleur}44` }}>
      <div style={{ fontSize: 11, color: "#7a9bb0", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: kleur }}>{value}</div>
    </div>
  );
}

const inp = { width: "100%", padding: "7px 10px", background: "#111d26", border: "1px solid #2a4a5e", borderRadius: 7, color: "#e8dcc8", fontSize: 13, boxSizing: "border-box" };
const lbl = { display: "block", fontSize: 11, color: "#7a9bb0", marginBottom: 4 };
const cel = { padding: "7px 10px", textAlign: "right", color: "#a0b8c8" };
const celK = { padding: "6px 5px", textAlign: "right", color: "#a0b8c8", verticalAlign: "top", fontVariantNumeric: "tabular-nums" };   // fix-7: compact (mobiel); fix-24: cijfers even breed
// fix-24: beide scenario-tabellen dezelfde vaste kolommen (naam | ingang/periode | doorwerken | scenario)
const SCEN_TABEL = { width: "100%", borderCollapse: "collapse", fontSize: 12, tableLayout: "fixed", overflowWrap: "anywhere" };
const SCEN_KOLOMMEN = <colgroup><col style={{ width: "34%" }} /><col style={{ width: "18%" }} /><col style={{ width: "24%" }} /><col style={{ width: "24%" }} /></colgroup>;
const thK  = { padding: "6px 5px", textAlign: "right", color: "#c9a84c", borderBottom: "1px solid #2a4a5e", fontSize: 11, verticalAlign: "bottom", overflowWrap: "normal" };   // fix-24: koppen niet midden in een woord afbreken
const th  = { padding: "8px 10px", textAlign: "right", color: "#c9a84c", borderBottom: "1px solid #2a4a5e", whiteSpace: "nowrap" };
const btn = (color) => ({ background: `${color}22`, border: `1px solid ${color}44`, color, padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 });
