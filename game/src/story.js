// story.js — the tale, the items, the hotspots and every line of dialogue.
// The Bell Beneath the Tide: keeper's apprentice Mara must relight the
// harbour lighthouse before the storm, and ring the sunken bell so old
// Bram can find his way home. Puzzles follow the story, never random
// combining: a rope trades for a lantern, a key opens the workshop,
// oil + prism + crank + matches wake the lamp.

export const ITEMS = {
  rope:        { icon: '🪢', name: 'coil of rope',   look: 'Good harbour rope. Bram has been eyeing it all morning — his mooring line snapped yesterday.' },
  brassKey:    { icon: '🔑', name: 'brass key',      look: 'The workshop key, warm from the sun. It smells of salt and machine oil.' },
  lantern:     { icon: '🏮', name: 'storm lantern',  look: "Bram's storm lantern. It has burned through forty winters and never once gone out." },
  crank:       { icon: '⚙️', name: 'crank handle',   look: 'A heavy iron crank. It fits the cave winch — and, the logbook says, the lamp itself.' },
  oilCan:      { icon: '🛢️', name: 'empty oil can',  look: 'Empty, with a hopeful rattle. The barrel in the workshop can fix that.' },
  fullOilCan:  { icon: '⛽', name: 'full oil can',   look: 'Full of lamp oil, sloshing gently. Handle with respect.' },
  cloth:       { icon: '🧽', name: 'polishing cloth',look: 'Soft chamois, for lens glass. Never polish a prism with your sleeve — keeper rule one.' },
  matches:     { icon: '🔥', name: 'matches',        look: 'Dry matches in a waxed box. The last step of every lighting ritual.' },
  prism:       { icon: '🔷', name: 'cloudy prism',   look: 'The spare lens prism from the tide cave, filmed with salt. It needs polishing before it can bend light.' },
  polishedPrism:{ icon: '💎', name: 'polished prism',look: 'Crystal-clear now. Held up, it splits the dawn into a tiny rainbow.' },
};

export const SCENE_NAMES = {
  dock: 'Harbour Dock — dawn',
  workshop: 'Lighthouse Workshop',
  cave: 'The Tide Cave',
  lamp: 'The Lamp Room',
};

// Hotspots: x,y,w,h in the 1280x720 scene; walkX is where Mara stands.
export const HOTSPOTS = {
  dock: [
    { id: 'tideChart', label: 'tide chart', x: 96, y: 300, w: 120, h: 150, walkX: 190 },
    { id: 'buoyKey', label: 'brass key under the buoy', x: 268, y: 470, w: 110, h: 90, walkX: 320 },
    { id: 'ropeCoil', label: 'coil of rope', x: 452, y: 520, w: 120, h: 70, walkX: 510 },
    { id: 'boat', label: "Bram's boat, the Gull", x: 590, y: 400, w: 230, h: 150, walkX: 660 },
    { id: 'bram', label: 'Bram the fisherman', x: 852, y: 330, w: 110, h: 240, walkX: 800 },
    { id: 'workshopDoor', label: 'workshop door', x: 1064, y: 330, w: 120, h: 250, walkX: 1030 },
    { id: 'cavePath', label: 'path to the tide cave', x: 0, y: 470, w: 90, h: 140, walkX: 110 },
    { id: 'sea', label: 'the waking sea', x: 330, y: 250, w: 300, h: 110, walkX: 480 },
  ],
  workshop: [
    { id: 'dockDoor', label: 'door to the dock', x: 40, y: 320, w: 110, h: 260, walkX: 190 },
    { id: 'oilBarrel', label: 'lamp-oil barrel', x: 196, y: 400, w: 130, h: 180, walkX: 280 },
    { id: 'workbench', label: 'workbench & crank', x: 400, y: 420, w: 240, h: 150, walkX: 520 },
    { id: 'drawer', label: 'drawer of matches', x: 668, y: 450, w: 130, h: 120, walkX: 720 },
    { id: 'logbook', label: "keeper's logbook", x: 830, y: 400, w: 150, h: 130, walkX: 890 },
    { id: 'shelf', label: 'shelf of jars & cloth', x: 420, y: 210, w: 300, h: 110, walkX: 560 },
    { id: 'stairsUp', label: 'stairs to the lamp room', x: 1060, y: 300, w: 180, h: 290, walkX: 1040 },
  ],
  cave: [
    { id: 'caveExit', label: 'back to the dock', x: 0, y: 380, w: 100, h: 220, walkX: 150 },
    { id: 'winch', label: 'rusty winch', x: 250, y: 400, w: 170, h: 180, walkX: 360 },
    { id: 'mural', label: 'bell mural', x: 480, y: 240, w: 280, h: 190, walkX: 610 },
    { id: 'grate', label: 'iron grate', x: 640, y: 480, w: 220, h: 110, walkX: 720 },
    { id: 'tidePools', label: 'glowing tide pools', x: 920, y: 490, w: 300, h: 110, walkX: 1010 },
  ],
  lamp: [
    { id: 'stairsDown', label: 'stairs down', x: 30, y: 340, w: 150, h: 250, walkX: 220 },
    { id: 'lampLens', label: 'the great lens', x: 470, y: 170, w: 340, h: 330, walkX: 640 },
    { id: 'oilReservoir', label: 'oil reservoir', x: 830, y: 430, w: 130, h: 130, walkX: 850 },
    { id: 'bellRope', label: 'bell rope', x: 1010, y: 260, w: 90, h: 330, walkX: 990 },
    { id: 'stormWindow', label: 'storm window', x: 210, y: 180, w: 200, h: 230, walkX: 330 },
  ],
};

export const LOOK_LINES = {
  tideChart: 'Low tide at dawn, storm by noon. The chart is ringed in red pencil: “LIGHT HER BEFORE THE BELL TOLLS TWELVE.”',
  boat: "The Gull, Bram's boat. Her mooring line snapped yesterday; she strains at a frayed stub of rope.",
  sea: 'The sea is waking up angry. Whitecaps already, and the sky the colour of a bruise at the edges.',
  workshopDoor: 'The workshop door, locked as always. The keeper keeps the brass key under the red buoy — “where only family looks.”',
  cavePath: 'A slick path down to the tide cave. Pitch dark in there without a lantern.',
  oilBarrel: 'A barrel of lamp oil, stencilled KEEP FROM FLAME. It sloshes, nearly full.',
  workbench: 'Tools laid out like surgical instruments. The crank handle rests in its chalk outline.',
  drawer: 'The matches drawer. Everything in this lighthouse has its place, and its chalk outline.',
  shelf: 'Jars of screws, spare wicks — and the chamois polishing cloth, folded twice, as always.',
  logbook: '“Lamp ritual: prism polished, oil poured, crank wound, flame last. Then ring the bell so the boats hear what they cannot see.”',
  mural: 'An old mural: a bell beneath waves, a lighthouse above. Under it, carved: “WHEN LIGHT FAILS, SOUND REMAINS.”',
  grate: 'An iron grate over a hollow in the rock. Something glassy glints below — the spare prism!',
  winch: 'A winch chained to the grate. Its socket is empty — it wants a crank handle.',
  tidePools: 'Tide pools glowing faint green. Tiny crabs salute as Mara passes. Probably.',
  lampLens: 'The great lens, taller than Mara, a honeycomb of glass prisms. One socket stands empty, waiting.',
  oilReservoir: 'The oil reservoir, bone dry. A full oil can would fill it in one pour.',
  bellRope: 'The bell rope runs down through the tower to the sunken bell in the harbour. One pull, and the whole bay hears it.',
  stormWindow: 'Rain needling the glass. Somewhere out there, boats are counting on this light.',
};

export function objectiveFor(s) {
  if (s.flags.lampLit && !s.flags.bellRung) return 'Objective: Ring the bell rope — let the harbour hear the light';
  if (s.flags.bellRung) return 'Objective: Done — the harbour is safe';
  if (!s.flags.metBram) return 'Objective: Talk to Bram on the dock';
  if (!s.flags.hasLantern) return 'Objective: Trade Bram a coil of rope for his storm lantern';
  if (!s.flags.workshopOpen) return 'Objective: Find the brass key and unlock the workshop';
  if (!s.flags.readLogbook) return 'Objective: Read the keeper’s logbook in the workshop';
  if (!s.inventory.includes('polishedPrism') && !s.flags.prismInstalled)
    return 'Objective: Recover the spare prism from the tide cave (winch + crank), then polish it';
  if (!s.inventory.includes('fullOilCan') && !s.flags.oilPoured)
    return 'Objective: Fill the oil can at the workshop barrel';
  return 'Objective: In the lamp room — install prism, pour oil, wind the crank, light the lamp';
}

export function hintFor(s) {
  const has = (i) => s.inventory.includes(i);
  if (!s.flags.metBram) return 'Click Bram (Talk) — he knows everything about this harbour, and he remembers what you do.';
  if (!has('rope') && !s.flags.hasLantern) return 'Take the coil of rope on the dock, then give it to Bram. His boat needs it more than you do.';
  if (!s.flags.hasLantern) return 'Select the rope in your inventory, then click Bram — or choose it in dialogue.';
  if (!has('brassKey') && !s.flags.workshopOpen) return 'The brass key hides under the red buoy on the dock.';
  if (!s.flags.workshopOpen) return 'Select the brass key, then click the workshop door.';
  if (!s.flags.readLogbook) return 'Read the logbook on the workshop stand — it spells out the whole lamp ritual.';
  if (!has('crank') && !s.flags.grateOpen) return 'Take the crank handle from the workbench.';
  if (!s.flags.grateOpen) return 'Carry the lantern into the tide cave (path at the left of the dock) and fit the crank to the winch.';
  if (!has('prism') && !has('polishedPrism') && !s.flags.prismInstalled) return 'The grate is up — take the prism from the hollow beneath it. Take the crank back too.';
  if (has('prism')) return 'Polish the prism: take the cloth from the workshop shelf, select it, click the prism in your inventory.';
  if (!has('oilCan') && !has('fullOilCan') && !s.flags.oilPoured) return 'Take the empty oil can from beside the workbench.';
  if (has('oilCan')) return 'Select the empty oil can and click the oil barrel to fill it.';
  if (!has('matches') && !s.flags.lampLit) return 'Matches live in the workshop drawer.';
  if (!s.flags.prismInstalled) return 'Up the stairs to the lamp room: select the polished prism and click the great lens.';
  if (!s.flags.oilPoured) return 'Select the full oil can and click the oil reservoir.';
  if (!s.flags.wound) return 'Select the crank and click the great lens to wind the lamp mechanism.';
  if (!s.flags.lampLit) return 'Flame last: select the matches and click the great lens.';
  if (!s.flags.bellRung) return 'Pull the bell rope. Sound remains.';
  return 'The harbour is safe. Well kept, Mara.';
}

export const JOURNAL_SEED = [
  'Dawn. The lamp went out in the night and a storm is coming by noon.',
  'Keeper’s rule one: never polish a prism with your sleeve.',
  'Keeper’s rule two: when light fails, sound remains — ring the bell.',
];
