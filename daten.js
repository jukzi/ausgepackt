// id, toll?, Seltenheit (0 gewöhnlich, 1 selten, 2 episch, 3 legendär), Name, Text. Fälschungen: Seltenheit = wie sie leuchten
const DING = [
  ['kakao', 1, 0, 'Heiße Schokolade', 'Mit viel zu vielen Marshmallows'], ['pralinen', 1, 0, 'Pralinen', 'Die Hälfte ist gleich weg'], ['wuerfel', 1, 0, 'Zauberwürfel', 'Fast gelöst. Fast.'], ['ball', 1, 0, 'Basketball', 'Nicht im Wohnzimmer'], ['schneekugel', 1, 0, 'Schneekugel', 'Einmal schütteln, sofort glücklich'],
  ['kopfhoerer', 1, 1, 'Kopfhörer', 'Blenden sogar Verwandte aus'], ['kamera', 1, 1, 'Kamera', 'Für den Beweis unterm Baum'], ['teddy', 1, 1, 'Teddybär', 'Hört zu und petzt nicht'], ['gitarre', 1, 1, 'Gitarre', 'Drei Akkorde reichen'], ['skateboard', 1, 1, 'Skateboard', 'Der Flur ist lang genug'],
  ['controller', 1, 2, 'Spielkonsole', 'Bis Neujahr nicht ansprechbar'], ['plattenspieler', 1, 2, 'Plattenspieler', 'Knistert schöner als der Kamin'], ['uhr', 1, 2, 'Automatikuhr', 'Pünktlich ab morgen'], ['teleskop', 1, 2, 'Teleskop', 'Sieht den Schlitten zuerst'],
  ['ring', 1, 3, 'Diamantring', 'Sag einfach Ja'], ['barren', 1, 3, 'Goldbarren', 'Ein Kilo gute Laune'], ['krone', 1, 3, 'Königskrone', 'Steht dir'],
  ['kohle', 0, 0, 'Kohle', 'Leider nicht die gute Sorte'], ['ziegel', 0, 0, 'Ziegelstein', 'Es ist wirklich nur ein Ziegelstein'], ['klopapier', 0, 0, 'Klopapier', 'Einlagig, angebrochen'], ['klobuerste', 0, 1, 'Klobürste', 'Leicht gebraucht'], ['konserve', 0, 0, 'Dose Erbsen', 'Sehr fein, Jahrgang 1997'], ['batterien', 0, 0, 'Leere Batterien', 'Das Spielzeug fehlt auch'], ['gluehbirne', 0, 1, 'Durchgebrannte Birne', 'Ging gestern noch'], ['schwamm', 0, 0, 'Spülschwamm', 'Hat schon viel erlebt'], ['buegel', 0, 0, 'Drahtbügel', 'Aus der Reinigung, gratis'], ['socken', 0, 1, 'Kratzige Socken', 'Mit Belüftung am Zeh'], ['krawatte', 0, 1, 'Krawatte', 'Passt zu nichts, seit 1974'], ['rosenkohl', 0, 0, 'Rosenkohl', 'Schön eingepackt, immerhin'], ['kaktus', 0, 1, 'Vertrockneter Kaktus', 'Wie schafft man das?'], ['toaster', 0, 1, 'Kaputter Toaster', 'Kann nur noch schwarz'],
  ['ball0', 0, 0, 'Platter Basketball', 'Die Luft ist raus', 1], ['kakao0', 0, 0, 'Ausgetrunkener Kakao', 'War bestimmt lecker', 1], ['gitarre0', 0, 1, 'Gitarre, geknickt', 'Null Akkorde', 1], ['kamera0', 0, 1, 'Pappkamera', 'Macht keine Bilder', 1], ['controller0', 0, 2, 'Konsole ohne Knöpfe', 'Dafür mit Kabeln', 1], ['uhr0', 0, 2, 'Uhr ohne Zeiger', 'Zeitlos', 1], ['barren0', 0, 3, 'Schokobarren', 'Außen Gold, innen Zartbitter', 1]
].map(([id, gut, r, n, t, f]) => ({ id, gut, r, n, t, f: !!f }));
// Fünfte Farbe: Fundstücke
const RAR = ['Gewöhnlich', 'Selten', 'Episch', 'Legendär'], RCOL = ['#e3e7e6', '#58aaff', '#c27bff', '#ffbd3d', '#7fe6c8'], RRGB = ['255,240,214', '88,170,255', '194,123,255', '255,189,61', '110,235,200'], WERT = [10, 25, 60, 250];
const PERK = [
  { id: 'zeit', n: 'Langer Atem', t: 'Du hast 20 % mehr Zeit pro Päckchen.', f: P => P.zeit *= 1.2, max: 2 },
  { id: 'herz', n: 'Zweites Stück Torte', t: 'Du bekommst ein Leben dazu.', f: P => P.leben++, max: 3 },
  { id: 'gold', n: 'Goldene Nase', t: 'Episches und Legendäres kommt doppelt so oft.', f: P => P.glueck *= 2, max: 2 },
  { id: 'finger', n: 'Kräftige Finger', t: 'Jedes Päckchen braucht einen Riss weniger.', f: P => P.riss++, max: 1 },
  { id: 'schrott', n: 'Schrotthändler', t: 'Umgetauschtes bringt viermal so viel.', f: P => P.schrott *= 4, max: 2 },
  { id: 'punsch', n: 'Punsch', t: 'Der Rausch lädt sich doppelt so schnell auf.', f: P => P.lade++, max: 2 },
  { id: 'schutz', n: 'Kassenbon', t: 'Der nächste Fehler zählt nicht.', f: P => P.schutz++, max: 3 },
  { id: 'oma', n: 'Omas Liebling', t: 'Jedes Päckchen von Oma bringt 100 € extra.', f: P => P.oma += 100 },
  { id: 'blick', n: 'Kennerblick', t: 'Fälschungen werden in diesem Lauf markiert.', f: P => P.blick = 1, max: 1 },
  { id: 'risiko', n: 'Volles Risiko', t: 'Alles bringt doppelt so viel, aber du hast 25 % weniger Zeit.', f: P => { P.wert *= 2; P.zeit *= .75; }, max: 2 },
  { id: 'serie', n: 'Rückenwind', t: 'Ein Fehler halbiert deine Serie nur.', f: P => P.serie = 1, max: 1 }
];
const UPG = [
  { id: 'wert', n: 'Gutes Verhandeln', t: '+10 % Geld für alles', max: 8, p: 400, k: 1.9 }, { id: 'glueck', n: 'Glücksschleife', t: '+20 % Chance auf Seltenes', max: 5, p: 600, k: 2.2 }, { id: 'rausch', n: 'Langer Rausch', t: '+1 Sekunde Rausch', max: 5, p: 500, k: 2.1 }, { id: 'zeit', n: 'Ruhige Hand', t: '+5 % Zeit pro Päckchen', max: 5, p: 700, k: 2.2 }, { id: 'leben', n: 'Dickes Fell', t: 'Ein Leben mehr zum Start', max: 2, p: 2500, k: 5 }, { id: 'start', n: 'Frühstart', t: 'Jeder Lauf beginnt mit einem Extra', max: 1, p: 6000, k: 1 }
];
// Aufträge: [Art, Text, Zielstufen, je Lauf?]
const QUEST = [
  ['fund', n => `Sichere ${n} Fundstücke`, [2, 6, 15]], ['flucht', n => n > 1 ? `Entkomme Oma ${n}-mal` : 'Wirf etwas von Oma weg und entkomme ihr', [1, 3, 8]],
  ['selten', n => `Behalte ${n} seltene oder bessere Geschenke`, [5, 15, 40]], ['serie', n => `Schaffe eine Serie von ${n}`, [12, 25, 45], 1], ['rausch', n => `Löse ${n}-mal den Rausch aus`, [2, 6, 15]], ['tick', n => `Entschärfe ${n} tickende Päckchen`, [3, 8, 20]],
  ['blitz', n => `Entscheide ${n}-mal blitzschnell`, [10, 30, 80]], ['geld', n => `Verdiene ${n.toLocaleString('de')} € in einem Lauf`, [800, 2500, 7000], 1], ['oma', n => `Behalte ${n} Päckchen von Oma`, [3, 8, 20]], ['pack', n => `Packe ${n} Geschenke in einem Lauf aus`, [25, 45, 70], 1], ['episch', n => `Behalte ${n} epische oder legendäre Geschenke`, [2, 6, 15]]
];
