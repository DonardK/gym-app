import type { ExRule, Workout } from './logic';

export type Lang = 'it' | 'sq';
type L = Record<Lang, string>;
interface HowTo { setup: string; steps: string[]; mistake: string }

export interface ExerciseDef extends ExRule {
  workout: Workout;
  order: number; // slot 1–5 in the workout
  primary: boolean;
  name: L;
  defaultIncrement: number;
  startWeight: number; // pre-filled in setup mode the very first time
  perSide?: boolean;
  alternativeId: string;
  search: string; // YouTube search query
  howTo: Record<Lang, HowTo>;
}

type Def = Omit<ExerciseDef, 'sets' | 'workout' | 'order' | 'primary' | 'alternativeId'>;

const W = (repMin: number, repMax: number, defaultIncrement: number, startWeight: number) =>
  ({ repMin, repMax, type: 'weighted' as const, defaultIncrement, startWeight });
const BW = (repMin: number, repMax: number) =>
  ({ repMin, repMax, type: 'bodyweight' as const, defaultIncrement: 0, startWeight: 0 });

// [primary, alternative] per slot, in order.
const PROGRAM: Record<Workout, [Def, Def][]> = {
  A: [
    [
      {
        id: 'chest_press', ...W(10, 12, 2.5, 20), search: 'machine chest press form',
        name: { it: 'Chest press alla macchina', sq: 'Shtytje gjoksi në makinë' },
        howTo: {
          it: { setup: "Regola il sedile: maniglie all'altezza del petto. Schiena e testa appoggiate.", steps: ['Spingi le maniglie in avanti espirando.', 'Non bloccare del tutto i gomiti.', 'Torna indietro lentamente (2 secondi).', 'Spalle basse, lontane dalle orecchie.'], mistake: 'Staccare la schiena dallo schienale per spingere di più.' },
          sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e gjoksit. Shpina dhe koka të mbështetura.', steps: ['Shty dorezat përpara duke nxjerrë frymën.', 'Mos i drejto plotësisht bërrylat.', 'Kthehu ngadalë (2 sekonda).', 'Shpatullat poshtë, larg veshëve.'], mistake: 'Ngritja e shpinës nga mbështetësja për të shtyrë më shumë.' },
        },
      },
      {
        id: 'db_bench', ...W(10, 12, 2, 8), search: 'dumbbell bench press form',
        name: { it: 'Panca piana con manubri', sq: 'Shtytje në stol me shtangë dore' },
        howTo: {
          it: { setup: 'Sdraiati sulla panca con un manubrio per mano, piedi ben appoggiati a terra.', steps: ['Parti con i manubri sopra il petto, braccia quasi tese.', 'Scendi lentamente finché i gomiti sono poco sotto la panca.', 'Spingi in su espirando.', 'Gomiti a circa 45° dal corpo.'], mistake: 'Far rimbalzare i manubri sul petto o aprire troppo i gomiti.' },
          sq: { setup: 'Shtrihu në stol me një shtangë dore në secilën dorë, këmbët fort në tokë.', steps: ['Fillo me peshat mbi gjoks, krahët gati të drejtë.', 'Ul ngadalë derisa bërrylat të jenë pak poshtë stolit.', 'Shty lart duke nxjerrë frymën.', 'Bërrylat rreth 45° nga trupi.'], mistake: 'Përplasja e peshave në gjoks ose hapja shumë e bërrylave.' },
        },
      },
    ],
    [
      {
        id: 'shoulder_press', ...W(10, 12, 2.5, 15), search: 'machine shoulder press form',
        name: { it: 'Shoulder press alla macchina', sq: 'Shtytje supesh në makinë' },
        howTo: {
          it: { setup: "Regola il sedile: maniglie all'altezza delle spalle.", steps: ['Spingi in alto espirando.', 'Non bloccare i gomiti in cima.', "Scendi lentamente fino all'altezza delle spalle.", 'Schiena appoggiata, addome contratto.'], mistake: 'Inarcare la schiena per alzare il peso.' },
          sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e shpatullave.', steps: ['Shty lart duke nxjerrë frymën.', 'Mos i blloko bërrylat lart.', 'Ul ngadalë deri në lartësinë e shpatullave.', 'Shpina e mbështetur, barku i shtrënguar.'], mistake: 'Harkimi i shpinës për të ngritur peshën.' },
        },
      },
      {
        id: 'db_shoulder_press', ...W(10, 12, 2, 6), search: 'seated dumbbell shoulder press form',
        name: { it: 'Lento avanti seduto con manubri', sq: 'Shtytje supesh ulur me shtangë dore' },
        howTo: {
          it: { setup: "Panca con schienale verticale. Manubri all'altezza delle spalle, palmi in avanti.", steps: ['Spingi i manubri in alto espirando.', 'Avvicinali in cima senza farli sbattere.', 'Scendi lentamente alle spalle.', 'Schiena sempre appoggiata.'], mistake: 'Usare manubri troppo pesanti e inarcare la schiena.' },
          sq: { setup: 'Stol me mbështetëse vertikale. Peshat në lartësinë e shpatullave, pëllëmbët përpara.', steps: ['Shty peshat lart duke nxjerrë frymën.', 'Afroji lart pa i përplasur.', 'Ul ngadalë te shpatullat.', 'Shpina gjithmonë e mbështetur.'], mistake: 'Përdorimi i peshave shumë të rënda dhe harkimi i shpinës.' },
        },
      },
    ],
    [
      {
        id: 'pec_deck', ...W(12, 15, 2.5, 15), search: 'pec deck machine fly form',
        name: { it: 'Pec deck (macchina pettorali)', sq: 'Pec deck (makinë për gjoksin)' },
        howTo: {
          it: { setup: "Regola il sedile: maniglie all'altezza del petto. Schiena appoggiata.", steps: ['Gomiti leggermente piegati.', 'Chiudi le braccia davanti al petto come in un abbraccio.', 'Stringi il petto 1 secondo.', 'Apri lentamente senza andare troppo indietro.'], mistake: 'Aprire troppo le braccia e forzare le spalle.' },
          sq: { setup: 'Rregullo sediljen: dorezat në lartësinë e gjoksit. Shpina e mbështetur.', steps: ['Bërrylat pak të përkulur.', 'Mbyll krahët para gjoksit si në një përqafim.', 'Shtrëngo gjoksin 1 sekondë.', 'Hap ngadalë pa shkuar shumë mbrapa.'], mistake: 'Hapja shumë e krahëve dhe sforcimi i shpatullave.' },
        },
      },
      {
        id: 'cable_fly', ...W(12, 15, 2.5, 5), search: 'cable fly form',
        name: { it: 'Croci ai cavi', sq: 'Hapje krahësh me kabllo' },
        howTo: {
          it: { setup: "Carrucole all'altezza delle spalle. Un passo avanti, un piede davanti all'altro.", steps: ['Gomiti leggermente piegati e fermi.', 'Porta le mani insieme davanti al petto.', 'Stringi il petto 1 secondo.', 'Torna indietro lentamente.'], mistake: 'Piegare e stendere i gomiti, trasformandolo in una spinta.' },
          sq: { setup: 'Kabllot në lartësinë e shpatullave. Një hap përpara, një këmbë para tjetrës.', steps: ['Bërrylat pak të përkulur dhe të palëvizur.', 'Bashko duart para gjoksit.', 'Shtrëngo gjoksin 1 sekondë.', 'Kthehu ngadalë.'], mistake: 'Përkulja dhe drejtimi i bërrylave, duke e kthyer në shtytje.' },
        },
      },
    ],
    [
      {
        id: 'db_lateral_raise', ...W(12, 15, 1, 3), search: 'seated dumbbell lateral raise form',
        name: { it: 'Alzate laterali seduto con manubri', sq: 'Ngritje anësore ulur me shtangë dore' },
        howTo: {
          it: { setup: 'Seduto sulla panca, schiena dritta, manubri lungo i fianchi.', steps: ["Alza le braccia di lato fino all'altezza delle spalle.", 'Gomiti leggermente piegati.', 'Scendi lentamente in 2 secondi.', 'Spalle basse, collo rilassato.'], mistake: 'Dondolare il corpo per alzare il peso.' },
          sq: { setup: 'Ulur në stol, shpina drejt, peshat anash trupit.', steps: ['Ngri krahët anash deri në lartësinë e shpatullave.', 'Bërrylat pak të përkulur.', 'Ul ngadalë për 2 sekonda.', 'Shpatullat poshtë, qafa e qetë.'], mistake: 'Lëkundja e trupit për të ngritur peshën.' },
        },
      },
      {
        id: 'cable_lateral_raise', ...W(12, 15, 2.5, 2.5), search: 'cable lateral raise form', perSide: true,
        name: { it: 'Alzata laterale al cavo', sq: 'Ngritje anësore me kabllo' },
        howTo: {
          it: { setup: 'Carrucola in basso. Mettiti di fianco e prendi la maniglia con la mano più lontana.', steps: ["Alza il braccio di lato fino all'altezza della spalla.", 'Gomito leggermente piegato.', 'Scendi lentamente.', 'Fai tutte le ripetizioni, poi cambia lato.'], mistake: 'Alzare il braccio sopra la spalla.' },
          sq: { setup: 'Kabllo poshtë. Qëndro anash dhe kap dorezën me dorën më të largët.', steps: ['Ngri krahun anash deri në lartësinë e shpatullës.', 'Bërryli pak i përkulur.', 'Ul ngadalë.', 'Bëj të gjitha përsëritjet, pastaj ndërro anën.'], mistake: 'Ngritja e krahut mbi shpatull.' },
        },
      },
    ],
    [
      {
        id: 'triceps_pushdown', ...W(12, 15, 2.5, 10), search: 'cable rope triceps pushdown form',
        name: { it: 'Push down ai cavi con corda', sq: 'Shtytje tricepsi me litar' },
        howTo: {
          it: { setup: 'Corda attaccata in alto. In piedi, gomiti stretti ai fianchi.', steps: ['Spingi la corda in basso fino a braccia tese.', 'Apri un po’ la corda in fondo.', 'Risali lentamente fino a gomiti a 90°.', 'I gomiti non si muovono.'], mistake: 'Muovere i gomiti avanti e indietro o usare il peso del corpo.' },
          sq: { setup: 'Litari i lidhur lart. Në këmbë, bërrylat ngjitur me trupin.', steps: ['Shty litarin poshtë derisa krahët të drejtohen.', 'Hape pak litarin në fund.', 'Ngjitu ngadalë deri te bërrylat 90°.', 'Bërrylat nuk lëvizin.'], mistake: 'Lëvizja e bërrylave para-mbrapa ose përdorimi i peshës së trupit.' },
        },
      },
      {
        id: 'overhead_triceps', ...W(12, 15, 2.5, 7.5), search: 'overhead cable triceps extension form',
        name: { it: 'Estensioni tricipiti sopra la testa al cavo', sq: 'Shtrirje tricepsi mbi kokë me kabllo' },
        howTo: {
          it: { setup: 'Corda in basso. Girati di spalle al cavo, corda dietro la testa, un piede avanti.', steps: ['Gomiti vicino alla testa, rivolti in avanti.', "Stendi le braccia verso l'alto e in avanti.", 'Torna lentamente dietro la testa.', 'Addome contratto.'], mistake: "Aprire i gomiti verso l'esterno." },
          sq: { setup: 'Litari poshtë. Ktheju me shpinë kabllos, litari pas kokës, një këmbë përpara.', steps: ['Bërrylat afër kokës, drejt përpara.', 'Drejto krahët lart dhe përpara.', 'Kthehu ngadalë pas kokës.', 'Barku i shtrënguar.'], mistake: 'Hapja e bërrylave nga jashtë.' },
        },
      },
    ],
  ],
  B: [
    [
      {
        id: 'lat_pulldown', ...W(10, 12, 2.5, 25), search: 'lat pulldown form',
        name: { it: 'Lat machine', sq: 'Tërheqje lart (lat pulldown)' },
        howTo: {
          it: { setup: 'Regola il cuscinetto sulle cosce. Presa un po’ più larga delle spalle.', steps: ['Petto in fuori, leggermente inclinato indietro.', 'Tira la barra verso la parte alta del petto.', 'Porta i gomiti verso i fianchi.', 'Risali lentamente a braccia tese.'], mistake: 'Tirare la barra dietro la testa o dondolare con il corpo.' },
          sq: { setup: 'Rregullo mbështetësen mbi kofshë. Kapja pak më e gjerë se shpatullat.', steps: ['Gjoksi përpara, pak i anuar mbrapa.', 'Tërhiq shufrën drejt pjesës së sipërme të gjoksit.', 'Çoji bërrylat drejt ijeve.', 'Ngjitu ngadalë me krahë të drejtë.'], mistake: 'Tërheqja e shufrës pas kokës ose lëkundja e trupit.' },
        },
      },
      {
        id: 'assisted_pullup', ...W(10, 12, 5, 50), inverse: true, search: 'assisted pull up machine form',
        name: { it: 'Trazioni assistite alla macchina', sq: 'Tërheqje me ndihmë në makinë' },
        howTo: {
          it: { setup: 'Attenzione: qui il peso è l’aiuto. Più peso = più facile. Ginocchia sul cuscinetto, presa larga.', steps: ['Parti a braccia tese.', 'Tira il petto verso la barra.', 'Porta i gomiti verso i fianchi.', 'Scendi lentamente.'], mistake: 'Scendere di colpo senza controllo.' },
          sq: { setup: 'Kujdes: këtu pesha është ndihma. Më shumë peshë = më lehtë. Gjunjët mbi mbështetëse, kapje e gjerë.', steps: ['Fillo me krahë të drejtë.', 'Tërhiq gjoksin drejt shufrës.', 'Çoji bërrylat drejt ijeve.', 'Ul ngadalë.'], mistake: 'Rënia menjëherë pa kontroll.' },
        },
      },
    ],
    [
      {
        id: 'seated_row', ...W(10, 12, 2.5, 25), search: 'seated cable row form',
        name: { it: 'Pulley basso (rematore al cavo)', sq: 'Tërheqje ulur me kabllo' },
        howTo: {
          it: { setup: 'Piedi sulle pedane, ginocchia leggermente piegate, schiena dritta.', steps: ['Tira la maniglia verso la pancia.', 'Stringi le scapole 1 secondo.', 'Torna avanti lentamente a braccia tese.', 'Il busto resta fermo.'], mistake: 'Dondolare avanti e indietro con la schiena.' },
          sq: { setup: 'Këmbët mbi mbështetëse, gjunjët pak të përkulur, shpina drejt.', steps: ['Tërhiq dorezën drejt barkut.', 'Shtrëngo shpatullat pas 1 sekondë.', 'Kthehu ngadalë përpara me krahë të drejtë.', 'Trupi qëndron i palëvizur.'], mistake: 'Lëkundja para-mbrapa me shpinë.' },
        },
      },
      {
        id: 'chest_supported_row', ...W(10, 12, 2.5, 20), search: 'chest supported row machine form',
        name: { it: 'Rematore alla macchina con appoggio', sq: 'Tërheqje në makinë me mbështetje gjoksi' },
        howTo: {
          it: { setup: 'Regola il sedile: petto contro il cuscinetto, maniglie raggiungibili a braccia tese.', steps: ['Tira le maniglie verso di te.', 'Stringi le scapole 1 secondo.', 'Torna lentamente.', 'Il petto resta sul cuscinetto.'], mistake: 'Staccare il petto dal cuscinetto.' },
          sq: { setup: 'Rregullo sediljen: gjoksi pas mbështetëses, dorezat të arritshme me krahë të drejtë.', steps: ['Tërhiq dorezat drejt vetes.', 'Shtrëngo shpatullat pas 1 sekondë.', 'Kthehu ngadalë.', 'Gjoksi qëndron te mbështetësja.'], mistake: 'Largimi i gjoksit nga mbështetësja.' },
        },
      },
    ],
    [
      {
        id: 'face_pull', ...W(12, 15, 2.5, 10), search: 'cable face pull form',
        name: { it: 'Face pull al cavo', sq: 'Tërheqje drejt fytyrës me kabllo' },
        howTo: {
          it: { setup: "Corda all'altezza del viso. Pollici verso di te, un passo indietro.", steps: ['Tira la corda verso il viso.', 'Apri le mani ai lati della testa.', 'Gomiti alti.', 'Torna lentamente.'], mistake: 'Usare troppo peso e tirare con la schiena.' },
          sq: { setup: 'Litari në lartësinë e fytyrës. Gishtat e mëdhenj nga ti, një hap mbrapa.', steps: ['Tërhiq litarin drejt fytyrës.', 'Hap duart anash kokës.', 'Bërrylat lart.', 'Kthehu ngadalë.'], mistake: 'Shumë peshë dhe tërheqje me shpinë.' },
        },
      },
      {
        id: 'reverse_pec_deck', ...W(12, 15, 2.5, 10), search: 'reverse pec deck form',
        name: { it: 'Pec deck inverso', sq: 'Pec deck i kundërt' },
        howTo: {
          it: { setup: "Siediti rivolto verso la macchina, petto sul cuscinetto, maniglie all'altezza delle spalle.", steps: ['Braccia quasi tese.', "Apri le braccia all'indietro.", 'Stringi le scapole 1 secondo.', 'Torna lentamente.'], mistake: 'Alzare le spalle verso le orecchie.' },
          sq: { setup: 'Ulu me fytyrë nga makina, gjoksi te mbështetësja, dorezat në lartësinë e shpatullave.', steps: ['Krahët gati të drejtë.', 'Hap krahët mbrapa.', 'Shtrëngo shpatullat 1 sekondë.', 'Kthehu ngadalë.'], mistake: 'Ngritja e shpatullave drejt veshëve.' },
        },
      },
    ],
    [
      {
        id: 'cable_curl', ...W(10, 12, 2.5, 10), search: 'cable biceps curl form',
        name: { it: 'Curl bicipiti al cavo', sq: 'Përkulje bicepsi me kabllo' },
        howTo: {
          it: { setup: 'Barra attaccata in basso. In piedi, palmi in su, gomiti ai fianchi.', steps: ['Piega i gomiti e porta la barra verso le spalle.', 'Stringi 1 secondo in alto.', 'Scendi lentamente.', 'I gomiti non si muovono.'], mistake: 'Dondolare con il corpo per alzare il peso.' },
          sq: { setup: 'Shufra e lidhur poshtë. Në këmbë, pëllëmbët lart, bërrylat te trupi.', steps: ['Përkul bërrylat dhe sill shufrën drejt shpatullave.', 'Shtrëngo 1 sekondë lart.', 'Ul ngadalë.', 'Bërrylat nuk lëvizin.'], mistake: 'Lëkundja e trupit për të ngritur peshën.' },
        },
      },
      {
        id: 'machine_curl', ...W(10, 12, 2.5, 10), search: 'machine biceps curl form',
        name: { it: 'Curl bicipiti alla macchina', sq: 'Përkulje bicepsi në makinë' },
        howTo: {
          it: { setup: 'Regola il sedile: ascelle appoggiate al bordo del cuscinetto.', steps: ['Piega i gomiti portando le maniglie verso le spalle.', 'Stringi 1 secondo.', 'Scendi lentamente quasi a braccia tese.', 'Schiena ferma.'], mistake: 'Sollevare i gomiti dal cuscinetto.' },
          sq: { setup: 'Rregullo sediljen: sqetullat të mbështetura në buzë të mbështetëses.', steps: ['Përkul bërrylat duke sjellë dorezat drejt shpatullave.', 'Shtrëngo 1 sekondë.', 'Ul ngadalë deri gati me krahë të drejtë.', 'Shpina e palëvizur.'], mistake: 'Ngritja e bërrylave nga mbështetësja.' },
        },
      },
    ],
    [
      {
        id: 'back_extension', ...W(10, 12, 5, 20), search: 'machine back extension form',
        name: { it: 'Back extension alla macchina', sq: 'Shtrirje shpine në makinë' },
        howTo: {
          it: { setup: 'Schiena contro il cuscinetto, piedi ben appoggiati, braccia incrociate sul petto.', steps: ['Spingi indietro con la schiena, lentamente.', 'Fermati quando il corpo è dritto.', 'Torna avanti lentamente.', 'Movimento piccolo e controllato.'], mistake: 'Andare troppo indietro inarcando la schiena.' },
          sq: { setup: 'Shpina pas mbështetëses, këmbët fort, krahët të kryqëzuar mbi gjoks.', steps: ['Shty mbrapa me shpinë, ngadalë.', 'Ndalo kur trupi është drejt.', 'Kthehu përpara ngadalë.', 'Lëvizje e vogël dhe e kontrolluar.'], mistake: 'Shkuarja shumë mbrapa duke harkuar shpinën.' },
        },
      },
      {
        id: 'glute_bridge', ...BW(10, 12), search: 'glute bridge form',
        name: { it: 'Ponte glutei (a terra)', sq: 'Urë gluteale (në dysheme)' },
        howTo: {
          it: { setup: 'Sdraiato sulla schiena su un tappetino, ginocchia piegate, piedi a terra.', steps: ['Spingi con i talloni e alza i fianchi.', 'Spalle, fianchi e ginocchia in linea.', 'Stringi i glutei 2 secondi.', 'Scendi lentamente.'], mistake: 'Inarcare la schiena invece di usare i glutei.' },
          sq: { setup: 'Shtrirë në shpinë mbi një tapet, gjunjët të përkulur, këmbët në tokë.', steps: ['Shty me thembra dhe ngri ijet.', 'Shpatullat, ijet dhe gjunjët në një vijë.', 'Shtrëngo gluteat 2 sekonda.', 'Ul ngadalë.'], mistake: 'Harkimi i shpinës në vend të përdorimit të gluteve.' },
        },
      },
    ],
  ],
  C: [
    [
      {
        id: 'leg_press', ...W(10, 12, 5, 40), search: 'leg press form',
        name: { it: 'Leg press', sq: 'Shtytje këmbësh (leg press)' },
        howTo: {
          it: { setup: 'Schiena e testa appoggiate. Piedi sulla pedana alla larghezza delle spalle.', steps: ['Sblocca le maniglie di sicurezza.', 'Scendi lentamente fino a ginocchia a 90°.', 'Spingi con i talloni espirando.', 'Non bloccare le ginocchia in cima.'], mistake: 'Scendere troppo e staccare il bacino dal sedile.' },
          sq: { setup: 'Shpina dhe koka të mbështetura. Këmbët mbi platformë sa gjerësia e shpatullave.', steps: ['Hiq bllokuesit e sigurisë.', 'Ul ngadalë deri te gjunjët 90°.', 'Shty me thembra duke nxjerrë frymën.', 'Mos i blloko gjunjët lart.'], mistake: 'Ulja shumë poshtë dhe ngritja e legenit nga sedilja.' },
        },
      },
      {
        id: 'hack_squat', ...W(10, 12, 5, 20), search: 'hack squat machine form',
        name: { it: 'Hack squat alla macchina', sq: 'Hack squat në makinë' },
        howTo: {
          it: { setup: 'Schiena e spalle contro i cuscinetti, piedi sulla pedana alla larghezza delle spalle.', steps: ['Sblocca la sicura.', 'Scendi lentamente fino a ginocchia a 90°.', 'Spingi con i talloni.', 'Ginocchia nella direzione delle punte dei piedi.'], mistake: "Ginocchia che cadono verso l'interno." },
          sq: { setup: 'Shpina dhe shpatullat pas mbështetëseve, këmbët mbi platformë sa gjerësia e shpatullave.', steps: ['Hiq bllokuesin.', 'Ul ngadalë deri te gjunjët 90°.', 'Shty me thembra.', 'Gjunjët në drejtim të majave të këmbëve.'], mistake: 'Gjunjët që bien nga brenda.' },
        },
      },
    ],
    [
      {
        id: 'seated_leg_curl', ...W(12, 15, 5, 20), search: 'seated leg curl form',
        name: { it: 'Leg curl seduto', sq: 'Përkulje këmbësh ulur' },
        howTo: {
          it: { setup: 'Ginocchia allineate al perno della macchina, cuscinetto sopra le caviglie, cosce bloccate.', steps: ['Piega le ginocchia portando il cuscinetto sotto la sedia.', 'Stringi 1 secondo.', 'Torna lentamente.', 'Schiena appoggiata.'], mistake: 'Lasciar tornare il peso di colpo.' },
          sq: { setup: 'Gjunjët në linjë me boshtin e makinës, mbështetësja mbi kyçet e këmbëve, kofshët të bllokuara.', steps: ['Përkul gjunjët duke e çuar mbështetësen poshtë sediljes.', 'Shtrëngo 1 sekondë.', 'Kthehu ngadalë.', 'Shpina e mbështetur.'], mistake: 'Lënia e peshës të kthehet menjëherë.' },
        },
      },
      {
        id: 'lying_leg_curl', ...W(12, 15, 5, 15), search: 'lying leg curl form',
        name: { it: 'Leg curl sdraiato', sq: 'Përkulje këmbësh shtrirë' },
        howTo: {
          it: { setup: 'A pancia in giù, ginocchia appena fuori dalla panca, cuscinetto sopra i talloni.', steps: ['Piega le ginocchia verso i glutei.', 'Fianchi appoggiati alla panca.', 'Stringi 1 secondo.', 'Scendi lentamente.'], mistake: 'Alzare i fianchi dalla panca.' },
          sq: { setup: 'Me bark poshtë, gjunjët pak jashtë stolit, mbështetësja mbi thembra.', steps: ['Përkul gjunjët drejt gluteve.', 'Ijet të mbështetura në stol.', 'Shtrëngo 1 sekondë.', 'Ul ngadalë.'], mistake: 'Ngritja e ijeve nga stoli.' },
        },
      },
    ],
    [
      {
        id: 'leg_extension', ...W(12, 15, 5, 20), search: 'leg extension machine form',
        name: { it: 'Leg extension', sq: 'Shtrirje këmbësh (leg extension)' },
        howTo: {
          it: { setup: 'Ginocchia allineate al perno della macchina, cuscinetto sopra le caviglie.', steps: ['Stendi le gambe espirando.', 'Stringi le cosce 1 secondo in alto.', 'Scendi lentamente.', 'Tieni le maniglie, schiena appoggiata.'], mistake: 'Calciare il peso con uno slancio.' },
          sq: { setup: 'Gjunjët në linjë me boshtin e makinës, mbështetësja mbi kyçet e këmbëve.', steps: ['Drejto këmbët duke nxjerrë frymën.', 'Shtrëngo kofshët 1 sekondë lart.', 'Ul ngadalë.', 'Mbaj dorezat, shpina e mbështetur.'], mistake: 'Goditja e peshës me hov.' },
        },
      },
      {
        id: 'step_up', ...BW(10, 12), perSide: true, search: 'low step up exercise form',
        name: { it: 'Step-up basso', sq: 'Ngjitje në shkallë të ulët' },
        howTo: {
          it: { setup: 'Usa uno step basso (20–30 cm). Tieniti a qualcosa se serve.', steps: ['Metti tutto il piede sullo step.', 'Spingi con il tallone e sali.', 'Scendi lentamente con la stessa gamba.', 'Fai tutte le ripetizioni, poi cambia gamba.'], mistake: 'Spingere con la gamba che resta a terra.' },
          sq: { setup: 'Përdor një shkallë të ulët (20–30 cm). Mbahu diku nëse duhet.', steps: ['Vendos gjithë këmbën mbi shkallë.', 'Shty me thembër dhe ngjitu.', 'Zbrit ngadalë me të njëjtën këmbë.', 'Bëj të gjitha përsëritjet, pastaj ndërro këmbën.'], mistake: 'Shtytja me këmbën që mbetet në tokë.' },
        },
      },
    ],
    [
      {
        id: 'box_squat', ...BW(8, 12), search: 'bodyweight box squat to bench form',
        name: { it: 'Squat sulla panca (corpo libero)', sq: 'Squat mbi stol (pa peshë)' },
        howTo: {
          it: { setup: 'Davanti a una panca, piedi alla larghezza delle spalle, braccia in avanti.', steps: ['Siediti lentamente sulla panca portando indietro i fianchi.', 'Tocca la panca senza lasciarti cadere.', 'Rialzati spingendo con i talloni.', 'Petto alto, ginocchia verso le punte.'], mistake: 'Lasciarsi cadere sulla panca.' },
          sq: { setup: 'Para një stoli, këmbët sa gjerësia e shpatullave, krahët përpara.', steps: ['Ulu ngadalë mbi stol duke i çuar ijet mbrapa.', 'Prek stolin pa u lëshuar.', 'Ngrihu duke shtyrë me thembra.', 'Gjoksi lart, gjunjët drejt majave.'], mistake: 'Lëshimi i trupit mbi stol.' },
        },
      },
      {
        id: 'goblet_squat', ...W(8, 12, 2, 6), search: 'goblet squat to bench form',
        name: { it: 'Goblet squat sulla panca', sq: 'Goblet squat mbi stol' },
        howTo: {
          it: { setup: 'Tieni un manubrio in verticale davanti al petto. Panca dietro di te.', steps: ['Siediti lentamente sulla panca portando indietro i fianchi.', 'Il manubrio resta vicino al petto.', 'Rialzati spingendo con i talloni.', 'Petto alto, ginocchia verso le punte.'], mistake: 'Piegarsi in avanti con la schiena.' },
          sq: { setup: 'Mbaj një shtangë dore vertikalisht para gjoksit. Stoli pas teje.', steps: ['Ulu ngadalë mbi stol duke i çuar ijet mbrapa.', 'Pesha qëndron afër gjoksit.', 'Ngrihu duke shtyrë me thembra.', 'Gjoksi lart, gjunjët drejt majave.'], mistake: 'Përkulja përpara me shpinë.' },
        },
      },
    ],
    [
      {
        id: 'dead_bug', ...BW(8, 8), perSide: true, search: 'dead bug exercise form',
        name: { it: 'Dead bug', sq: 'Dead bug' },
        howTo: {
          it: { setup: 'Sdraiato sulla schiena, braccia verso il soffitto, ginocchia piegate a 90° in alto.', steps: ['Schiaccia la zona lombare contro il pavimento.', 'Abbassa lentamente un braccio e la gamba opposta.', 'Torna al centro e cambia lato.', 'Espira mentre abbassi.'], mistake: 'Staccare la schiena dal pavimento.' },
          sq: { setup: 'Shtrirë në shpinë, krahët drejt tavanit, gjunjët të përkulur 90° lart.', steps: ['Shtyp pjesën e poshtme të shpinës pas dyshemesë.', 'Ul ngadalë një krah dhe këmbën e kundërt.', 'Kthehu në qendër dhe ndërro anën.', 'Nxirr frymën kur ul.'], mistake: 'Ngritja e shpinës nga dyshemeja.' },
        },
      },
      {
        id: 'pallof_press', ...W(8, 12, 2.5, 5), perSide: true, search: 'cable pallof press form',
        name: { it: 'Pallof press al cavo', sq: 'Pallof press me kabllo' },
        howTo: {
          it: { setup: "Cavo all'altezza del petto. Di fianco, maniglia al petto con due mani, un passo lontano.", steps: ['Spingi le mani dritte in avanti.', 'Non lasciarti girare dal cavo.', 'Tieni 2 secondi, poi torna al petto.', 'Fai tutte le ripetizioni, poi cambia lato.'], mistake: 'Ruotare il busto verso il cavo.' },
          sq: { setup: 'Kabllo në lartësinë e gjoksit. Anash, doreza te gjoksi me dy duar, një hap larg.', steps: ['Shty duart drejt përpara.', 'Mos lejo kabllon të të rrotullojë.', 'Mbaje 2 sekonda, pastaj kthehu te gjoksi.', 'Bëj të gjitha përsëritjet, pastaj ndërro anën.'], mistake: 'Rrotullimi i trupit drejt kabllos.' },
        },
      },
    ],
  ],
};

export const EXERCISES: Record<string, ExerciseDef> = {};
for (const workout of ['A', 'B', 'C'] as Workout[]) {
  PROGRAM[workout].forEach(([p, a], i) => {
    EXERCISES[p.id] = { ...p, sets: 3, workout, order: i + 1, primary: true, alternativeId: a.id };
    EXERCISES[a.id] = { ...a, sets: 3, workout, order: i + 1, primary: false, alternativeId: p.id };
  });
}

export const primaryIds = (w: Workout) => PROGRAM[w].map(([p]) => p.id);
export const videoUrl = (ex: ExerciseDef) => `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.search)}`;
