/*
 * Typing line for the home hero.
 *
 * Markup contract
 *   [data-typing]         -> the element that receives one character at a time
 *   [data-typing-static]  -> screen-reader copy of the whole list (visually hidden)
 *
 * The phrases live in the i18n dictionaries as home.role1..role3, so the line
 * follows the language toggle. On "i18n:change" the line restarts in the new
 * language. With prefers-reduced-motion the first phrase is shown, static.
 *
 * Add a phrase: add a home.roleN key to every dictionary and list it in KEYS.
 */
(function () {
  'use strict';

  const target = document.querySelector('[data-typing]');
  if (!target) return;

  const staticCopy = document.querySelector('[data-typing-static]');
  const KEYS = ['home.role1', 'home.role2', 'home.role3'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const TYPE_MS = 70;     // one character appears
  const DELETE_MS = 38;   // one character goes away
  const HOLD_MS = 1600;   // the finished phrase stays a moment
  const NEXT_MS = 320;    // the empty line waits before the next phrase

  let phraseIndex = 0;
  let charCount = 0;
  let deleting = false;
  let timer = null;

  function phrases() {
    return KEYS.map((key) => window.i18n.t(key));
  }

  function paint(text) {
    target.textContent = text;
  }

  function step() {
    const list = phrases();
    const phrase = list[phraseIndex % list.length] || '';

    if (!deleting) {
      charCount = Math.min(charCount + 1, phrase.length);
      paint(phrase.slice(0, charCount));
      if (charCount >= phrase.length) {
        deleting = true;
        timer = setTimeout(step, HOLD_MS);
      } else {
        timer = setTimeout(step, TYPE_MS);
      }
      return;
    }

    charCount = Math.max(charCount - 1, 0);
    paint(phrase.slice(0, charCount));
    if (charCount === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % list.length;
      timer = setTimeout(step, NEXT_MS);
    } else {
      timer = setTimeout(step, DELETE_MS);
    }
  }

  function start() {
    clearTimeout(timer);
    timer = null;
    phraseIndex = 0;
    charCount = 0;
    deleting = false;

    if (staticCopy) staticCopy.textContent = phrases().join(', ');

    if (reducedMotion.matches) {
      paint(phrases()[0] || '');
      return;
    }
    step();
  }

  start();
  document.addEventListener('i18n:change', start);
  reducedMotion.addEventListener('change', start);
})();
