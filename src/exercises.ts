import type { Workout } from './logic';

export type Lang = 'it' | 'sq';
type L = Record<Lang, string>;
interface HowTo { setup: string; steps: string[]; mistake: string }

export interface Item {
  id: string; // also the drawing id
  name: L;
  dose: L; // "3 serie × 10–12 ripetizioni" or "5 minuti"
  search?: string; // YouTube search query (videos only, so the language does not matter)
  howTo: Record<Lang, HowTo>;
}

const sets = (min: number, max: number): L => ({ it: `3 serie × ${min}–${max} ripetizioni`, sq: `3 seri × ${min}–${max} përsëritje` });

export const WARMUP: Item = {
  id: 'warmup',
  name: { it: 'Riscaldamento sull’ellittica', sq: 'Ngrohje në eliptik' },
  dose: { it: '5 minuti', sq: '5 minuta' },
  howTo: {
    it: { setup: 'Resistenza bassa.', steps: ['Inizia a un ritmo facile.', 'Accelera piano piano.', 'Alla fine devi sentirti caldo, non stanco.'], mistake: 'Partire troppo forte.' },
    sq: { setup: 'Rezistencë e ulët.', steps: ['Fillo me ritëm të lehtë.', 'Shpejto pak nga pak.', 'Në fund duhet të ndihesh i ngrohur, jo i lodhur.'], mistake: 'Fillimi shumë i fortë.' },
  },
};

export const CARDIO: Item = {
  id: 'cardio',
  name: { it: 'Camminata sul tapis roulant', sq: 'Ecje në tapetin e vrapimit' },
  dose: { it: '30 minuti', sq: '30 minuta' },
  howTo: {
    it: { setup: 'Velocità circa 5 km/h, pendenza 1–3%.', steps: ['Passo costante e moderato.', 'Respiri più forte, ma riesci a dire frasi brevi: puoi parlare, ma non cantare.', 'Battito indicativo: 105–125 battiti al minuto.', 'Quando diventa facile, alza un po’ la pendenza.'], mistake: 'Tenersi forte ai manubri del tapis roulant.' },
    sq: { setup: 'Shpejtësia rreth 5 km/orë, pjerrësia 1–3%.', steps: ['Hap i qëndrueshëm dhe i moderuar.', 'Merr frymë më shpejt, por mund të thuash fjali të shkurtra: mund të flasësh, por jo të këndosh.', 'Rrahjet e zemrës rreth 105–125 në minutë.', 'Kur bëhet e lehtë, rrit pak pjerrësinë.'], mistake: 'Mbajtja fort pas dorezave të tapetit.' },
  },
};

export const PROGRAM: Record<Workout, Item[]> = {
  A: [
    {
      id: 'chest_press', dose: sets(10, 12), search: 'machine chest press form',
      name: { it: 'Spinta per il petto alla macchina', sq: 'Shtytje gjoksi në makinë' },
      howTo: {
        it: { setup: "Regola il sedile: maniglie all'altezza del petto. Schiena e testa appoggiate.", steps: ['Spingi le maniglie in avanti espirando.', 'Non bloccare del tutto i gomiti.', 'Torna indietro lentamente (2 secondi).', 'Spalle basse, lontane dalle orecchie.'], mistake: 'Staccare la schiena dallo schienale per spingere di più.' },
        sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e gjoksit. Shpina dhe koka të mbështetura.', steps: ['Shty dorezat përpara duke nxjerrë frymën.', 'Mos i drejto plotësisht bërrylat.', 'Kthehu ngadalë (2 sekonda).', 'Shpatullat poshtë, larg veshëve.'], mistake: 'Ngritja e shpinës nga mbështetësja për të shtyrë më shumë.' },
      },
    },
    {
      id: 'shoulder_press', dose: sets(10, 12), search: 'machine shoulder press form',
      name: { it: 'Spinta per le spalle alla macchina', sq: 'Shtytje supesh në makinë' },
      howTo: {
        it: { setup: "Regola il sedile: maniglie all'altezza delle spalle.", steps: ['Spingi in alto espirando.', 'Non bloccare i gomiti in cima.', "Scendi lentamente fino all'altezza delle spalle.", 'Schiena appoggiata, addome contratto.'], mistake: 'Inarcare la schiena per alzare il peso.' },
        sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e shpatullave.', steps: ['Shty lart duke nxjerrë frymën.', 'Mos i blloko bërrylat lart.', 'Ul ngadalë deri në lartësinë e shpatullave.', 'Shpina e mbështetur, barku i shtrënguar.'], mistake: 'Harkimi i shpinës për të ngritur peshën.' },
      },
    },
    {
      id: 'pec_deck', dose: sets(12, 15), search: 'pec deck machine fly form',
      name: { it: 'Chiusura delle braccia alla macchina (petto)', sq: 'Mbyllje krahësh në makinë (gjoks)' },
      howTo: {
        it: { setup: "Regola il sedile: maniglie all'altezza del petto. Schiena appoggiata.", steps: ['Gomiti leggermente piegati.', 'Chiudi le braccia davanti al petto come in un abbraccio.', 'Stringi il petto 1 secondo.', 'Apri lentamente senza andare troppo indietro.'], mistake: 'Aprire troppo le braccia e forzare le spalle.' },
        sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e gjoksit. Shpina e mbështetur.', steps: ['Bërrylat pak të përkulur.', 'Mbyll krahët para gjoksit si në një përqafim.', 'Shtrëngo gjoksin 1 sekondë.', 'Hap ngadalë pa shkuar shumë mbrapa.'], mistake: 'Hapja shumë e krahëve dhe sforcimi i shpatullave.' },
      },
    },
    {
      id: 'db_lateral_raise', dose: sets(12, 15), search: 'seated dumbbell lateral raise form',
      name: { it: 'Alzate laterali da seduto con manubri', sq: 'Ngritje anësore ulur me pesha dore' },
      howTo: {
        it: { setup: 'Seduto sulla panca, schiena dritta, manubri lungo i fianchi.', steps: ["Alza le braccia di lato fino all'altezza delle spalle.", 'Gomiti leggermente piegati.', 'Scendi lentamente in 2 secondi.', 'Spalle basse, collo rilassato.'], mistake: 'Dondolare il corpo per alzare il peso.' },
        sq: { setup: 'Ulur në stol, shpina drejt, peshat anash trupit.', steps: ['Ngri krahët anash deri në lartësinë e shpatullave.', 'Bërrylat pak të përkulur.', 'Ul ngadalë për 2 sekonda.', 'Shpatullat poshtë, qafa e qetë.'], mistake: 'Lëkundja e trupit për të ngritur peshën.' },
      },
    },
    {
      id: 'triceps_pushdown', dose: sets(12, 15), search: 'cable rope triceps pushdown form',
      name: { it: 'Spinta in basso al cavo con corda (tricipiti)', sq: 'Shtytje poshtë me litar në kabllo (triceps)' },
      howTo: {
        it: { setup: 'Corda attaccata in alto. In piedi, gomiti stretti ai fianchi.', steps: ['Spingi la corda in basso fino a braccia tese.', 'Apri un po’ la corda in fondo.', 'Risali lentamente fino a gomiti a 90°.', 'I gomiti non si muovono.'], mistake: 'Muovere i gomiti avanti e indietro o usare il peso del corpo.' },
        sq: { setup: 'Litari i lidhur lart. Në këmbë, bërrylat ngjitur me trupin.', steps: ['Shty litarin poshtë derisa krahët të drejtohen.', 'Hape pak litarin në fund.', 'Ngjitu ngadalë deri te bërrylat 90°.', 'Bërrylat nuk lëvizin.'], mistake: 'Lëvizja e bërrylave para-mbrapa ose përdorimi i peshës së trupit.' },
      },
    },
  ],
  B: [
    {
      id: 'lat_pulldown', dose: sets(10, 12), search: 'lat pulldown form',
      name: { it: 'Tirata verso il petto alla macchina', sq: 'Tërheqje drejt gjoksit në makinë' },
      howTo: {
        it: { setup: 'Regola il cuscinetto sulle cosce. Presa un po’ più larga delle spalle.', steps: ['Petto in fuori, leggermente inclinato indietro.', 'Tira la barra verso la parte alta del petto.', 'Porta i gomiti verso i fianchi.', 'Risali lentamente a braccia tese.'], mistake: 'Tirare la barra dietro la testa o dondolare con il corpo.' },
        sq: { setup: 'Rregullo mbështetësen mbi kofshë. Kapja pak më e gjerë se shpatullat.', steps: ['Gjoksi përpara, pak i anuar mbrapa.', 'Tërhiq shufrën drejt pjesës së sipërme të gjoksit.', 'Çoji bërrylat drejt ijeve.', 'Ngjitu ngadalë me krahë të drejtë.'], mistake: 'Tërheqja e shufrës pas kokës ose lëkundja e trupit.' },
      },
    },
    {
      id: 'seated_row', dose: sets(10, 12), search: 'seated cable row form',
      name: { it: 'Rematore da seduto al cavo', sq: 'Tërheqje ulur me kabllo' },
      howTo: {
        it: { setup: 'Piedi sulle pedane, ginocchia leggermente piegate, schiena dritta.', steps: ['Tira la maniglia verso la pancia.', 'Stringi le scapole 1 secondo.', 'Torna avanti lentamente a braccia tese.', 'Il busto resta fermo.'], mistake: 'Dondolare avanti e indietro con la schiena.' },
        sq: { setup: 'Këmbët mbi mbështetëse, gjunjët pak të përkulur, shpina drejt.', steps: ['Tërhiq dorezën drejt barkut.', 'Shtrëngo shpatullat pas 1 sekondë.', 'Kthehu ngadalë përpara me krahë të drejtë.', 'Trupi qëndron i palëvizur.'], mistake: 'Lëkundja para-mbrapa me shpinë.' },
      },
    },
    {
      id: 'face_pull', dose: sets(12, 15), search: 'cable face pull form',
      name: { it: 'Tirata della corda verso il viso', sq: 'Tërheqje e litarit drejt fytyrës' },
      howTo: {
        it: { setup: "Corda all'altezza del viso. Pollici verso di te, un passo indietro.", steps: ['Tira la corda verso il viso.', 'Apri le mani ai lati della testa.', 'Gomiti alti.', 'Torna lentamente.'], mistake: 'Usare troppo peso e tirare con la schiena.' },
        sq: { setup: 'Litari në lartësinë e fytyrës. Gishtat e mëdhenj nga ti, një hap mbrapa.', steps: ['Tërhiq litarin drejt fytyrës.', 'Hap duart anash kokës.', 'Bërrylat lart.', 'Kthehu ngadalë.'], mistake: 'Shumë peshë dhe tërheqje me shpinë.' },
      },
    },
    {
      id: 'cable_curl', dose: sets(10, 12), search: 'cable biceps curl form',
      name: { it: 'Piegamento delle braccia al cavo (bicipiti)', sq: 'Përkulje krahësh me kabllo (biceps)' },
      howTo: {
        it: { setup: 'Barra attaccata in basso. In piedi, palmi in su, gomiti ai fianchi.', steps: ['Piega i gomiti e porta la barra verso le spalle.', 'Stringi 1 secondo in alto.', 'Scendi lentamente.', 'I gomiti non si muovono.'], mistake: 'Dondolare con il corpo per alzare il peso.' },
        sq: { setup: 'Shufra e lidhur poshtë. Në këmbë, pëllëmbët lart, bërrylat te trupi.', steps: ['Përkul bërrylat dhe sill shufrën drejt shpatullave.', 'Shtrëngo 1 sekondë lart.', 'Ul ngadalë.', 'Bërrylat nuk lëvizin.'], mistake: 'Lëkundja e trupit për të ngritur peshën.' },
      },
    },
    {
      id: 'back_extension', dose: sets(10, 12), search: 'machine back extension form',
      name: { it: 'Estensione della schiena alla macchina', sq: 'Shtrirje shpine në makinë' },
      howTo: {
        it: { setup: 'Schiena contro il cuscinetto, piedi ben appoggiati, braccia incrociate sul petto.', steps: ['Spingi indietro con la schiena, lentamente.', 'Fermati quando il corpo è dritto.', 'Torna avanti lentamente.', 'Movimento piccolo e controllato.'], mistake: 'Andare troppo indietro inarcando la schiena.' },
        sq: { setup: 'Shpina pas mbështetëses, këmbët fort, krahët të kryqëzuar mbi gjoks.', steps: ['Shty mbrapa me shpinë, ngadalë.', 'Ndalo kur trupi është drejt.', 'Kthehu përpara ngadalë.', 'Lëvizje e vogël dhe e kontrolluar.'], mistake: 'Shkuarja shumë mbrapa duke harkuar shpinën.' },
      },
    },
  ],
  C: [
    {
      id: 'leg_press', dose: sets(10, 12), search: 'leg press form',
      name: { it: 'Spinta delle gambe alla macchina (pressa)', sq: 'Shtytje këmbësh në makinë' },
      howTo: {
        it: { setup: 'Schiena e testa appoggiate. Piedi sulla pedana alla larghezza delle spalle.', steps: ['Sblocca le maniglie di sicurezza.', 'Scendi lentamente fino a ginocchia a 90°.', 'Spingi con i talloni espirando.', 'Non bloccare le ginocchia in cima.'], mistake: 'Scendere troppo e staccare il bacino dal sedile.' },
        sq: { setup: 'Shpina dhe koka të mbështetura. Këmbët mbi platformë sa gjerësia e shpatullave.', steps: ['Hiq bllokuesit e sigurisë.', 'Ul ngadalë deri te gjunjët 90°.', 'Shty me thembra duke nxjerrë frymën.', 'Mos i blloko gjunjët lart.'], mistake: 'Ulja shumë poshtë dhe ngritja e legenit nga sedilja.' },
      },
    },
    {
      id: 'seated_leg_curl', dose: sets(12, 15), search: 'seated leg curl form',
      name: { it: 'Piegamento delle gambe da seduto', sq: 'Përkulje këmbësh ulur' },
      howTo: {
        it: { setup: 'Ginocchia allineate al perno della macchina, cuscinetto sopra le caviglie, cosce bloccate.', steps: ['Piega le ginocchia portando il cuscinetto sotto la sedia.', 'Stringi 1 secondo.', 'Torna lentamente.', 'Schiena appoggiata.'], mistake: 'Lasciar tornare il peso di colpo.' },
        sq: { setup: 'Gjunjët në linjë me boshtin e makinës, mbështetësja mbi kyçet e këmbëve, kofshët të bllokuara.', steps: ['Përkul gjunjët duke e çuar mbështetësen poshtë sediljes.', 'Shtrëngo 1 sekondë.', 'Kthehu ngadalë.', 'Shpina e mbështetur.'], mistake: 'Lënia e peshës të kthehet menjëherë.' },
      },
    },
    {
      id: 'leg_extension', dose: sets(12, 15), search: 'leg extension machine form',
      name: { it: 'Estensione delle gambe alla macchina', sq: 'Shtrirje këmbësh në makinë' },
      howTo: {
        it: { setup: 'Ginocchia allineate al perno della macchina, cuscinetto sopra le caviglie.', steps: ['Stendi le gambe espirando.', 'Stringi le cosce 1 secondo in alto.', 'Scendi lentamente.', 'Tieni le maniglie, schiena appoggiata.'], mistake: 'Calciare il peso con uno slancio.' },
        sq: { setup: 'Gjunjët në linjë me boshtin e makinës, mbështetësja mbi kyçet e këmbëve.', steps: ['Drejto këmbët duke nxjerrë frymën.', 'Shtrëngo kofshët 1 sekondë lart.', 'Ul ngadalë.', 'Mbaj dorezat, shpina e mbështetur.'], mistake: 'Goditja e peshës me hov.' },
      },
    },
    {
      id: 'box_squat', dose: sets(8, 12), search: 'bodyweight box squat to bench form',
      name: { it: 'Seduto e in piedi dalla panca (senza pesi)', sq: 'Ulu dhe ngrihu nga stoli (pa pesha)' },
      howTo: {
        it: { setup: 'Davanti a una panca, piedi alla larghezza delle spalle, braccia in avanti.', steps: ['Siediti lentamente sulla panca portando indietro i fianchi.', 'Tocca la panca senza lasciarti cadere.', 'Rialzati spingendo con i talloni.', 'Petto alto, ginocchia verso le punte dei piedi.'], mistake: 'Lasciarsi cadere sulla panca.' },
        sq: { setup: 'Para një stoli, këmbët sa gjerësia e shpatullave, krahët përpara.', steps: ['Ulu ngadalë mbi stol duke i çuar ijet mbrapa.', 'Prek stolin pa u lëshuar.', 'Ngrihu duke shtyrë me thembra.', 'Gjoksi lart, gjunjët drejt majave të këmbëve.'], mistake: 'Lëshimi i trupit mbi stol.' },
      },
    },
    {
      id: 'dead_bug', dose: { it: '3 serie × 8 per lato', sq: '3 seri × 8 për çdo anë' }, search: 'dead bug exercise form',
      name: { it: 'Addome a terra: braccio e gamba opposti', sq: 'Bark në dysheme: krah dhe këmbë e kundërt' },
      howTo: {
        it: { setup: 'Sdraiato sulla schiena, braccia verso il soffitto, ginocchia piegate a 90° in alto.', steps: ['Schiaccia la parte bassa della schiena contro il pavimento.', 'Abbassa lentamente un braccio e la gamba opposta.', 'Torna al centro e cambia lato.', 'Espira mentre abbassi.'], mistake: 'Staccare la schiena dal pavimento.' },
        sq: { setup: 'Shtrirë në shpinë, krahët drejt tavanit, gjunjët të përkulur 90° lart.', steps: ['Shtyp pjesën e poshtme të shpinës pas dyshemesë.', 'Ul ngadalë një krah dhe këmbën e kundërt.', 'Kthehu në qendër dhe ndërro anën.', 'Nxirr frymën kur ul.'], mistake: 'Ngritja e shpinës nga dyshemeja.' },
      },
    },
  ],
};

/** Everything on today's list, in order. */
export const todayItems = (w: Workout) => [WARMUP, ...PROGRAM[w], CARDIO];
export const videoUrl = (search: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`;
