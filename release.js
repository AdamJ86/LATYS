// Is Vicky out yet? 'soon' or 'out'. This one word changes every page that mentions her.
document.documentElement.dataset.vicky = 'soon'
// Does the license desk run? 'off' or 'on'. The app's scripts/license/setup.mjs changes this word when the desk is switched on: a buyer then gets a code, not a key.
document.documentElement.dataset.desk = 'off'
// Any other word, or none, counts as 'off': the desk's sentences wait in <template>, which is no part of the page: not shown, not read aloud, nothing loaded.
if (document.documentElement.dataset.desk === 'on') document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.desk-off').forEach((e) => e.remove())
  document.querySelectorAll('template[data-desk="on"]').forEach((t) => t.replaceWith(t.content))
})
