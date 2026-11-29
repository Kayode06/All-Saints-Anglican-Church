/* =============================================================================
   season.js — Anglican liturgical season colours
   -----------------------------------------------------------------------------
   Works out today's season and sets <html data-season="...">.
   css/style.css then swaps --season / --season-dark / --season-light.

   Seasons: advent, christmas, epiphany, lent, holyweek, easter, pentecost, trinity

   To force a season (e.g. for testing), set MANUAL_SEASON_OVERRIDE below,
   or add ?season=lent to the page URL.
   ============================================================================= */
(function () {
  'use strict';

  var MANUAL_SEASON_OVERRIDE = null; // e.g. 'lent' — leave null for automatic

  // Easter Sunday (Western church) — anonymous Gregorian algorithm
  function easterSunday(year) {
    var a = year % 19,
        b = Math.floor(year / 100),
        c = year % 100,
        d = Math.floor(b / 4),
        e = b % 4,
        f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3),
        h = (19 * a + b - d - g + 15) % 30,
        i = Math.floor(c / 4),
        k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7,
        m = Math.floor((a + 11 * h + 22 * l) / 451),
        month = Math.floor((h + l - 7 * m + 114) / 31),
        day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function addDays(date, n) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  }

  // First Sunday of Advent = the Sunday on or after 27 November
  function adventStart(year) {
    var d = new Date(year, 10, 27);
    return addDays(d, (7 - d.getDay()) % 7);
  }

  function getSeason(now) {
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var y = today.getFullYear();

    var easter      = easterSunday(y);
    var ashWed      = addDays(easter, -46);
    var palmSunday  = addDays(easter, -7);
    var pentecost   = addDays(easter, 49);
    var trinitySun  = addDays(easter, 56);
    var advent      = adventStart(y);
    var epiphany    = new Date(y, 0, 6);

    if (today >= new Date(y, 11, 25)) return 'christmas'; // Dec 25 → Dec 31
    if (today >= advent)         return 'advent';      // Advent Sunday → Dec 24
    if (today < epiphany)        return 'christmas';   // Jan 1 → Jan 5
    if (today < ashWed)          return 'epiphany';    // Jan 6 → Shrove Tuesday
    if (today < palmSunday)      return 'lent';        // Ash Wednesday → Palm Saturday
    if (today < easter)          return 'holyweek';    // Palm Sunday → Holy Saturday
    if (today < pentecost)       return 'easter';      // Easter Day → day before Pentecost
    if (today < trinitySun)      return 'pentecost';   // Pentecost week
    return 'trinity';                                  // Trinity Sunday → before Advent
  }

  var valid = ['advent','christmas','epiphany','lent','holyweek','easter','pentecost','trinity'];
  var fromUrl = new URLSearchParams(window.location.search).get('season');
  var season = MANUAL_SEASON_OVERRIDE || (valid.indexOf(fromUrl) > -1 ? fromUrl : null) || getSeason(new Date());

  document.documentElement.setAttribute('data-season', season);

  // Optional: update the browser address-bar colour on phones
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  var color = getComputedStyle(document.documentElement).getPropertyValue('--season').trim();
  if (color) meta.content = (season === 'christmas' || season === 'easter') ? '#0a2540' : color;
})();

 document.getElementById('navToggle').addEventListener('click', function () {
    document.getElementById('navLinks').classList.toggle('open');
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => document.getElementById('navLinks').classList.remove('open'));
  });