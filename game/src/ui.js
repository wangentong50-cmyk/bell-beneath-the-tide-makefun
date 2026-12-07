// ui.js — DOM chrome: inventory strip, dialogue box, journal, ending card.

import { ITEMS, SCENE_NAMES } from './story.js';

export class UI {
  constructor(game) {
    this.game = game;
    this.el = {};
    for (const id of ['objective', 'storm', 'inventory', 'selected-label', 'scene-name',
      'dialogue', 'dlg-portrait', 'dlg-name', 'dlg-text', 'dlg-choices', 'dlg-next',
      'journal', 'journal-body', 'ending', 'ending-title', 'ending-text',
      'ending-stats', 'tooltip', 'btn-hotspots', 'btn-sound'])
      this.el[id] = document.getElementById(id);
  }

  refresh() {
    const g = this.game;
    this.el.objective.textContent = g.objective();
    this.el['scene-name'].textContent = SCENE_NAMES[g.scene];
    this.el['btn-hotspots'].classList.toggle('on', g.showHotspots);
    this.el['selected-label'].textContent = g.selectedItem
      ? `— using: ${ITEMS[g.selectedItem].icon} ${ITEMS[g.selectedItem].name} (click a hotspot or item)`
      : '(click an item to use it, right-click to examine)';
    const inv = this.el.inventory;
    inv.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const item = g.inventory[i];
      const slot = document.createElement('div');
      slot.className = 'slot' + (item ? ' filled' : '') + (item === g.selectedItem ? ' selected' : '');
      if (item) {
        slot.innerHTML = `<div class="icon">${ITEMS[item].icon}</div><div class="name">${ITEMS[item].name}</div>`;
        slot.title = ITEMS[item].name;
        slot.addEventListener('click', () => g.clickItem(item));
        slot.addEventListener('contextmenu', (e) => { e.preventDefault(); g.examineItem(item); });
      }
      inv.appendChild(slot);
    }
    document.querySelectorAll('.verb').forEach((b) =>
      b.classList.toggle('active', b.dataset.verb === g.verb));
  }

  showDialogue() {
    const g = this.game, line = g.dialogue[0];
    if (!line && !g.choices) { this.el.dialogue.classList.add('hidden'); return; }
    this.el.dialogue.classList.remove('hidden');
    if (line) {
      this.el['dlg-name'].textContent = line.who;
      this.el['dlg-text'].textContent = line.text;
      this.el['dlg-portrait'].textContent = line.who[0];
      this.el['dlg-portrait'].style.background =
        line.who === 'Bram' ? '#2e5e7a' : line.who === 'Mara' ? '#e8b93c' : '#7d93a8';
      this.el['dlg-portrait'].style.color = line.who === 'Bram' ? '#ffeec4' : '#4a2f00';
    }
    this.el['dlg-next'].style.visibility = g.dialogue.length > 1 ? 'visible' : 'hidden';
    const box = this.el['dlg-choices'];
    box.innerHTML = '';
    if (g.choices) {
      for (const choice of g.choices) {
        const b = document.createElement('button');
        b.textContent = choice.text;
        b.addEventListener('click', (e) => { e.stopPropagation(); choice.run(); });
        box.appendChild(b);
      }
    }
  }

  toggleJournal() {
    const j = this.el.journal;
    j.classList.toggle('hidden');
    if (!j.classList.contains('hidden')) {
      this.el['journal-body'].innerHTML =
        `<p><b>${this.game.objective()}</b></p><ul>` +
        this.game.journal.map((n) => `<li>${n}</li>`).join('') + '</ul>';
    }
  }

  showEnding(game) {
    const mins = Math.max(1, Math.round((Date.now() - game.startedAt) / 60000));
    this.el['ending-title'].textContent = 'The Light Returns 🔔';
    this.el['ending-text'].textContent =
      'The lens turns, the bell tolls beneath the tide, and one by one the harbour ' +
      'boats answer with their horns. Bram ties the Gull with good rope, looks up at ' +
      'the light, and salutes the keeper. “Forty winters,” he says, “and she has ' +
      'never shone brighter.” Mara writes it in the logbook, in pencil, like family.';
    this.el['ending-stats'].textContent =
      `Finished in ~${mins} min · ${game.clicks} clicks · ${game.hintsUsed} hints used · ` +
      `${game.journal.length} journal notes`;
    setTimeout(() => this.el.ending.classList.remove('hidden'), 1600);
  }

  tooltip(text, x, y) {
    const tip = this.el.tooltip;
    if (!text) { tip.style.display = 'none'; return; }
    tip.textContent = text;
    tip.style.display = 'block';
    tip.style.left = `${Math.min(x + 16, 1040)}px`;
    tip.style.top = `${Math.max(52, y - 38)}px`;
  }
}
