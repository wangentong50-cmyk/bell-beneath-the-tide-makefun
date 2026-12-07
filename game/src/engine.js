// engine.js — game state, walking, dialogue queue and every puzzle rule.
// Smart-use design: clicking a hotspot does the sensible story action;
// verbs (Look/Talk/Walk) add flavour, and selecting an inventory item
// then clicking a hotspot (or another item) uses/combines it.

import { ITEMS, HOTSPOTS, LOOK_LINES, objectiveFor, hintFor, JOURNAL_SEED } from './story.js';

export class Game {
  constructor(sound, ui) {
    this.sound = sound; this.ui = ui;
    this.reset();
  }

  reset() {
    this.scene = 'dock';
    this.maraX = 560; this.maraTarget = null; this.facing = 1;
    this.walkPhase = 0; this.pendingAction = null;
    this.verb = 'use'; this.selectedItem = null;
    this.inventory = [];
    this.flags = {};
    this.journal = [...JOURNAL_SEED];
    this.dialogue = []; this.choices = null;
    this.clicks = 0; this.hintsUsed = 0; this.startedAt = Date.now();
    this.storm = 0.25; this.ended = false;
    this.showHotspots = false; this.hoverId = null;
  }

  get hotspots() { return HOTSPOTS[this.scene]; }
  has(item) { return this.inventory.includes(item); }
  objective() { return objectiveFor(this); }
  hint() { this.hintsUsed++; return hintFor(this); }

  say(who, text) { this.dialogue.push({ who, text }); this.ui.showDialogue(); }
  mara(text) { this.say('Mara', text); }
  bram(text) { this.say('Bram', text); }
  note(text) { if (!this.journal.includes(text)) this.journal.push(text); }

  give(item, line) {
    if (!this.has(item)) this.inventory.push(item);
    this.sound.pickup();
    if (line) this.mara(line);
    this.ui.refresh();
  }
  take(item) {
    this.inventory = this.inventory.filter((i) => i !== item);
    if (this.selectedItem === item) this.selectedItem = null;
    this.ui.refresh();
  }

  walkTo(x, then) {
    this.maraTarget = Math.max(70, Math.min(1210, x));
    this.pendingAction = then || null;
    if (Math.abs(this.maraTarget - this.maraX) < 6) this.arrive();
  }
  arrive() {
    this.maraTarget = null;
    const action = this.pendingAction; this.pendingAction = null;
    if (action) action();
  }
  update(dt) {
    if (this.maraTarget !== null) {
      const dx = this.maraTarget - this.maraX;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), 460 * dt);
      this.maraX += step; this.facing = Math.sign(dx) || this.facing;
      this.walkPhase += dt * 11;
      if (Math.random() < dt * 5) this.sound.step();
      if (Math.abs(this.maraTarget - this.maraX) < 4) { this.maraX = this.maraTarget; this.arrive(); }
    }
    // The storm gathers over twelve minutes; it never soft-locks the game.
    this.storm = Math.min(1, 0.25 + (Date.now() - this.startedAt) / 720000 * 0.75);
  }

  // ---- inventory clicks: select, examine, combine ----
  clickItem(item) {
    this.sound.ensure(); this.clicks++;
    if (this.selectedItem && this.selectedItem !== item) {
      this.combine(this.selectedItem, item);
      return;
    }
    if (this.selectedItem === item) { this.selectedItem = null; this.ui.refresh(); return; }
    this.selectedItem = item;
    this.sound.click();
    this.ui.refresh();
  }
  examineItem(item) { this.mara(ITEMS[item].look); }

  combine(a, b) {
    const pair = [a, b].sort().join('+');
    this.selectedItem = null;
    if (pair === 'cloth+prism') {
      this.take('prism'); this.sound.polish();
      this.give('polishedPrism', 'Salt film gone. The prism splits the light into a tiny rainbow — keeper rule one, honoured.');
      this.note('Polished the prism with the chamois cloth. It is ready for the lens.');
    } else if (pair === 'lantern+matches') {
      this.mara('The lantern is already burning steady. Bram would be insulted if I wasted a match on it.');
    } else if (pair === 'fullOilCan+matches' || pair === 'matches+oilCan') {
      this.sound.denied();
      this.mara('Absolutely not. “KEEP FROM FLAME” is stencilled on the barrel for a reason.');
    } else {
      this.mara(`The ${ITEMS[a].name} and the ${ITEMS[b].name} have nothing to say to each other.`);
    }
    this.ui.refresh();
  }

  // ---- hotspot clicks ----
  clickHotspot(h) {
    this.sound.ensure(); this.clicks++;
    if (this.dialogue.length || this.choices) return;
    if (this.verb === 'walk') { this.walkTo(h.walkX); return; }
    this.walkTo(h.walkX, () => this.actOn(h));
  }
  clickGround(x) {
    this.sound.ensure(); this.clicks++;
    if (this.dialogue.length || this.choices) return;
    this.selectedItem = null; this.ui.refresh();
    this.walkTo(x);
  }

  actOn(h) {
    const item = this.selectedItem;
    if (item) { this.useItemOn(item, h); this.selectedItem = null; this.ui.refresh(); return; }
    if (this.verb === 'look') return this.lookAt(h);
    if (this.verb === 'talk') return this.talkTo(h);
    this.useHotspot(h);
  }

  lookAt(h) {
    const extra = {
      buoyKey: this.flags.keyTaken ? 'Just a buoy now, bobbing smugly.' : null,
      ropeCoil: this.flags.ropeTaken ? 'A pale ring on the planks where the rope coil sat.' : 'A fat coil of harbour rope. Bram keeps glancing at it.',
      bram: 'Bram: forty winters fishing this bay, beard like sea foam, heart like ballast.',
      winch: this.flags.grateOpen ? 'The winch holds the grate up. The crank can come back out.' : null,
      grate: this.flags.grateOpen && this.flags.prismTaken ? 'An empty hollow, smelling of salt and old glass.' : null,
      lampLens: this.flags.lampLit ? 'The lens turns slowly, throwing a blade of light across the storm.' : null,
    }[h.id];
    this.mara(extra || LOOK_LINES[h.id] || `It is the ${h.label}.`);
  }

  talkTo(h) {
    if (h.id === 'bram') return this.talkBram();
    if (h.id === 'boat') return this.mara('“Hang in there, Gull. We will get you tied up properly.”');
    if (h.id === 'tidePools') return this.mara('“Morning, crabs.” They salute. Probably.');
    this.mara(`Mara considers saying something to the ${h.label}, and thinks better of it.`);
  }

  talkBram() {
    const f = this.flags;
    if (!f.metBram) {
      f.metBram = true; this.sound.talk();
      this.bram('Morning, Mara. You have seen the lamp, then. Or rather — not seen it.');
      this.mara('Out since midnight, and a storm by noon. I have to relight her, Bram.');
      this.bram('Aye. And I have to get the Gull moored before that storm, but my line snapped yesterday. Trade you: a coil of rope for my storm lantern. You will need light in the tide cave.');
      this.note('Bram will trade his storm lantern for a coil of rope. He remembers kindnesses.');
      this.ui.refresh();
      return;
    }
    if (!f.hasLantern) {
      if (this.has('rope')) return this.tradeRope();
      this.bram('Find me a coil of rope, Mara, and the lantern is yours. There is usually one by the crates.');
      return;
    }
    if (!f.workshopOpen) { this.bram('Workshop key is under the red buoy, same as always. Your grandfather never did trust pockets.'); return; }
    if (!f.lampLit) {
      this.bram(f.readLogbook
        ? 'Prism, oil, crank, flame — then ring that bell so I can hear my way home.'
        : 'Read the logbook, Mara. Your grandfather wrote the ritual down for a reason.');
      return;
    }
    this.bram('That light, Mara. Forty winters I have steered by it. Ring the bell and we are done.');
  }

  tradeRope() {
    this.take('rope'); this.flags.hasLantern = true; this.sound.pickup();
    this.bram('Ha! Good rope. There — my storm lantern. Forty winters, never gone out. Mind you bring her back.');
    this.mara('I will, Bram. And when the light is back, I will ring the bell so you can hear it.');
    this.bram('I will hold you to that, keeper.');
    this.give('lantern');
    this.note('Traded the rope to Bram for his storm lantern. Promised to ring the bell.');
    this.ui.refresh();
  }

  useItemOn(item, h) {
    const f = this.flags;
    const key = `${item}->${h.id}`;
    const rules = {
      'rope->bram': () => this.tradeRope(),
      'rope->boat': () => this.mara('Bram would rather tie his own knots. Give the rope to him.'),
      'brassKey->workshopDoor': () => {
        if (f.workshopOpen) return this.mara('Already unlocked.');
        f.workshopOpen = true; this.sound.unlock();
        this.mara('The key turns like it remembers her hand. Workshop open.');
        this.note('Unlocked the workshop with the brass key.');
        this.goScene('workshop', 230);
      },
      'oilCan->oilBarrel': () => {
        this.take('oilCan'); this.sound.pour();
        this.give('fullOilCan', 'Glug, glug. A full oil can, handled with respect.');
      },
      'fullOilCan->oilBarrel': () => this.mara('It is already full. Any more and I am wearing it.'),
      'crank->winch': () => {
        if (f.grateOpen) return this.mara('The grate is already up.');
        f.crankFitted = true; f.grateOpen = true; this.sound.winch();
        this.mara('The crank fits. Turn… turn… the grate rises, dripping. Something glassy glints below!');
        this.note('Winched the cave grate open with the crank. The prism is beneath.');
      },
      'polishedPrism->lampLens': () => {
        if (f.prismInstalled) return this.mara('The prism is already seated.');
        this.take('polishedPrism'); f.prismInstalled = true; this.sound.pickup();
        this.mara('The prism clicks into its socket like a tooth coming home. One step done.');
        this.note('Installed the polished prism in the great lens.');
      },
      'prism->lampLens': () => { this.sound.denied(); this.mara('Not yet — it is filmed with salt. A cloudy prism bends nothing. Polish it first (keeper rule one).'); },
      'fullOilCan->oilReservoir': () => {
        if (f.oilPoured) return this.mara('The reservoir is full.');
        this.take('fullOilCan'); f.oilPoured = true; this.sound.pour();
        this.mara('Oil poured, not a drop spilled. Grandfather would nod, once.');
        this.note('Poured the lamp oil into the reservoir.');
      },
      'oilCan->oilReservoir': () => this.mara('Empty. Fill it at the workshop barrel first.'),
      'crank->lampLens': () => {
        if (!f.prismInstalled || !f.oilPoured) return this.mara('Winding now would spin an empty, dark lamp. Prism and oil first — the ritual has an order.');
        if (f.wound) return this.mara('Already wound tight. She is humming with stored turning.');
        f.wound = true; this.sound.winch();
        this.mara('Wind, wind, wind — the lens mechanism takes the strain. Now: flame last.');
        this.note('Wound the lamp mechanism with the crank.');
      },
      'matches->lampLens': () => this.lightLamp(),
      'lantern->grate': () => this.mara('By lantern light the prism glints below the grate. The winch is the way to it.'),
      'lantern->mural': () => this.mara('Lantern light makes the painted bell glow. “When light fails, sound remains.”'),
    };
    if (rules[key]) { rules[key](); this.ui.refresh(); return; }
    this.mara(`Using the ${ITEMS[item].name} on the ${h.label} does not feel like the story.`);
  }

  lightLamp() {
    const f = this.flags;
    if (f.lampLit) return this.mara('She is already burning bright.');
    if (!f.prismInstalled) { this.sound.denied(); return this.mara('Flame without a prism is just a candle in a tower. Install the polished prism first.'); }
    if (!f.oilPoured) { this.sound.denied(); return this.mara('No oil, no flame. The reservoir is bone dry.'); }
    if (!f.wound) { this.sound.denied(); return this.mara('The mechanism is unwound — the lens must turn. Crank first, flame last.'); }
    f.lampLit = true; this.sound.match(); this.sound.fanfare();
    this.mara('Flame last… and the lens catches it, and throws it across the whole stormy bay. SHE IS LIT!');
    this.note('THE LAMP IS LIT. Now ring the bell so the boats hear what they cannot see.');
    this.ui.refresh();
  }

  goScene(scene, x) {
    this.scene = scene; this.maraX = x; this.maraTarget = null; this.pendingAction = null;
    this.sound.click(); this.ui.refresh();
  }

  useHotspot(h) {
    const f = this.flags;
    switch (h.id) {
      case 'bram': return this.talkBram();
      case 'ropeCoil':
        if (f.ropeTaken) return this.mara('The rope is gone — Bram’s boat thanks me.');
        f.ropeTaken = true;
        return this.give('rope', 'Taken: a coil of good harbour rope. Bram is already looking at it hopefully.');
      case 'buoyKey':
        if (f.keyTaken) return this.mara('Nothing under the buoy but damp planks.');
        f.keyTaken = true;
        return this.give('brassKey', 'Under the red buoy, as always: the brass workshop key.');
      case 'tideChart':
        this.note('Tide chart: low tide at dawn, storm by noon. “Light her before the bell tolls twelve.”');
        return this.lookAt(h);
      case 'workshopDoor':
        if (f.workshopOpen) return this.goScene('workshop', 230);
        this.sound.denied();
        return this.mara(this.has('brassKey')
          ? 'Locked. Select the brass key in my inventory, then click the door.'
          : 'Locked. The key hides under the red buoy — “where only family looks.”');
      case 'cavePath':
        if (!this.has('lantern')) { this.sound.denied(); return this.mara('Pitch dark down there. I need a lantern — Bram has one, and he needs rope.'); }
        return this.goScene('cave', 170);
      case 'dockDoor': return this.goScene('dock', 1010);
      case 'caveExit': return this.goScene('dock', 150);
      case 'stairsUp': return this.goScene('lamp', 260);
      case 'stairsDown': return this.goScene('workshop', 1010);
      case 'oilBarrel':
        if (this.has('oilCan')) return this.useItemOn('oilCan', h);
        return this.mara(this.has('fullOilCan') || f.oilPoured
          ? 'The barrel sloshes, still nearly full.'
          : 'Lamp oil. I need the empty oil can from beside the workbench.');
      case 'workbench':
        if (!f.crankTaken) { f.crankTaken = true; return this.give('crank', 'Taken: the crank handle, from its chalk outline. Winch and lamp both want this.'); }
        if (!f.oilCanTaken) { f.oilCanTaken = true; return this.give('oilCan', 'Taken: the empty oil can. The barrel can fix the empty part.'); }
        return this.mara('Tools in their outlines. Grandfather’s order, kept.');
      case 'drawer':
        if (!f.matchesTaken) { f.matchesTaken = true; return this.give('matches', 'Taken: dry matches in a waxed box. Flame comes last.'); }
        return this.mara('Empty now, but for a smell of wax and cedar.');
      case 'shelf':
        if (!f.clothTaken) { f.clothTaken = true; return this.give('cloth', 'Taken: the chamois polishing cloth, folded twice. For lens glass only.'); }
        return this.mara('Jars, wicks, screws. Everything labelled in pencil.');
      case 'logbook':
        f.readLogbook = true;
        this.note('Logbook ritual: prism polished, oil poured, crank wound, flame last. Then ring the bell.');
        this.mara(LOOK_LINES.logbook);
        this.mara('“Spare prism in the tide cave, under the grate. Winch it up.” Right. That is the whole morning, then.');
        return this.ui.refresh();
      case 'winch':
        if (f.grateOpen) {
          if (f.crankFitted && !this.has('crank')) {
            f.crankFitted = false;
            return this.give('crank', 'Crank retrieved. The lamp mechanism will want it too.');
          }
          return this.mara('The grate is up and holding.');
        }
        if (this.has('crank')) return this.useItemOn('crank', h);
        this.sound.denied();
        return this.mara('The winch socket is empty. It wants the crank handle from the workshop workbench.');
      case 'grate':
        if (!f.grateOpen) { this.sound.denied(); return this.mara('Too heavy to lift by hand, and chained to the winch besides. Crank it up.'); }
        if (!f.prismTaken) {
          f.prismTaken = true;
          this.give('prism', 'Taken: the spare prism, filmed with salt. Polish it with the cloth before it can bend light.');
          this.note('Recovered the cloudy prism from beneath the cave grate.');
          return;
        }
        return this.mara('An empty hollow, smelling of salt and old glass.');
      case 'lampLens':
        if (f.lampLit) return this.mara('She turns, she shines. Now the bell rope, Mara.');
        if (this.has('polishedPrism') && !f.prismInstalled) return this.useItemOn('polishedPrism', h);
        if (f.prismInstalled && f.oilPoured && !f.wound && this.has('crank')) return this.useItemOn('crank', h);
        if (f.wound && this.has('matches')) return this.lightLamp();
        return this.mara(`The ritual, in order: prism ${f.prismInstalled ? '✓' : '○'} · oil ${f.oilPoured ? '✓' : '○'} · crank ${f.wound ? '✓' : '○'} · flame ${f.lampLit ? '✓' : '○'}.`);
      case 'oilReservoir':
        if (this.has('fullOilCan')) return this.useItemOn('fullOilCan', h);
        return this.mara(f.oilPoured ? 'Full and gleaming.' : 'Bone dry. A full oil can would fill it in one pour.');
      case 'bellRope': return this.ringBell();
      default: return this.lookAt(h);
    }
  }

  ringBell() {
    const f = this.flags;
    if (f.bellRung) return this.mara('The bell’s note is still rolling across the bay.');
    if (!f.lampLit) {
      this.sound.bell();
      this.mara('The sunken bell tolls under the harbour… but without the light, it only tells the boats where the rocks are NOT. Light first, then sound.');
      this.note('Rang the bell early: sound alone is not enough. Light first.');
      return;
    }
    f.bellRung = true; this.ended = true;
    this.sound.bell(); setTimeout(() => this.sound.bell(), 1400);
    setTimeout(() => this.sound.fanfare(), 700);
    this.mara('Light for the eyes, sound for the ears. Come home, Bram. Come home, all of you.');
    this.ui.showEnding(this);
    this.ui.refresh();
  }

  advanceDialogue() {
    if (this.choices) return;
    this.dialogue.shift();
    this.sound.talk();
    this.ui.showDialogue();
  }
}
