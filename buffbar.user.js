// ==UserScript==
// @name         OGame BuffBar Compact
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Compact layout for the OGame buff bar
// @author       n00b
// @updateURL    https://raw.githubusercontent.com/Crypto89/ogame-oneshot-expeditions/main/buffbar.meta.js
// @downloadURL  https://raw.githubusercontent.com/Crypto89/ogame-oneshot-expeditions/main/buffbar.user.js
// @match        *://*.ogame.gameforge.com/game/index.php*page=ingame*component=overview*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gameforge.com
// @icon64       https://www.google.com/s2/favicons?sz=64&domain=gameforge.com
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // Nudge in px if your theme/AGR has a border/margin on the right box (-20 to +20)
    var BOTTOM_OFFSET = 0;
    var MIN_TOP = 54;

    var CATEGORY_ORDER = ['orion', 'expo', 'resource', 'planet', 'fleet', 'other'];
    var CATEGORY_LABELS = {
        orion: 'ORI',
        expo: 'EXP',
        resource: 'RES',
        planet: 'PLN',
        fleet: 'FLT',
        other: 'OTH'
    };

    var CSS_LINES = [
        'buffbar#buffBar, #buffBar.sliderWrapper {',
        '  position: absolute !important; left: 6px !important; right: auto !important;',
        '  bottom: auto !important; width: 200px !important;',
        '  height: auto !important; min-height: 0 !important; max-height: none !important;',
        '  overflow: visible !important; z-index: 8 !important;',
        '  display: block !important;',
        '  background: rgba(9, 14, 22, 0.72) !important;',
        '  border: 1px solid rgba(120, 160, 210, 0.25) !important; border-radius: 4px !important;',
        '  padding: 5px 6px !important; box-sizing: border-box !important;',
        '}',
        '#buffBar .og-buff-groups {',
        '  display: flex !important; flex-direction: column !important; justify-content: flex-start !important;',
        '  gap: 5px !important; height: auto !important;',
        '}',
        '#buffBar .pagination-controls, #buffBar .add_item, #buffBar .anythingSlider { display: none !important; }',
        '#buffBar .og-buff-group { display: flex; align-items: center; gap: 5px; margin-bottom: 0; }',
        '#buffBar .og-buff-group-label {',
        '  flex: 0 0 26px; font-size: 8.5px; font-weight: 700; letter-spacing: 0.04em;',
        '  color: #9ec5ff; opacity: 0.92; line-height: 1;',
        '}',
        '#buffBar .og-buff-group-items { display: flex; flex-wrap: wrap; gap: 3px; flex: 1 1 auto; }',
        '#buffBar .og-buff-group-items > div {',
        '  display: inline-block !important; width: 24px !important; height: 24px !important;',
        '  position: relative !important; overflow: hidden !important; border-radius: 2px;',
        '}',
        '#buffBar .og-buff-group-items .pusher, #buffBar .og-buff-group-items .js_duration { display: none !important; }',
        '#buffBar .og-buff-group-items .detail_button, #buffBar .og-buff-group-items a { display: block !important; width: 100% !important; height: 100% !important; border-width: 1px !important; }',
        '#buffBar .og-buff-group-items img { width: 100% !important; height: 100% !important; object-fit: cover !important; display: block !important; }'
    ];

    function injectStyle() {
        if (document.getElementById('og-buffbar-compact-style')) return;
        var style = document.createElement('style');
        style.id = 'og-buffbar-compact-style';
        style.textContent = CSS_LINES.join('\n');
        (document.head || document.documentElement).appendChild(style);
    }

    function classifyBuff(el) {
        var img = el.querySelector('img');
        var tip = el.querySelector('[data-tooltip-title]');
        var alt = (img && img.alt ? img.alt : '').toLowerCase();
        var title = (tip && tip.getAttribute('data-tooltip-title') ? tip.getAttribute('data-tooltip-title') : '').toLowerCase();
        var until = (el.getAttribute('ogt-active-until') || '').toLowerCase();
        var text = alt + ' ' + title;

        if (text.indexOf('orion') !== -1 || text.indexOf('anomaly') !== -1) return 'orion';
        if (text.indexOf('expedition') !== -1 || text.indexOf('expo') !== -1) return 'expo';
        if (
            text.indexOf('planet fields') !== -1 ||
            text.indexOf('velden') !== -1 ||
            text.indexOf('field') !== -1 ||
            text.indexOf('lifeforms changed') !== -1 ||
            until === 'permanent'
        ) {
            return 'planet';
        }
        if (
            text.indexOf('booster') !== -1 ||
            text.indexOf('deuterium') !== -1 ||
            text.indexOf('metal') !== -1 ||
            text.indexOf('crystal') !== -1 ||
            text.indexOf('lithium') !== -1
        ) {
            return 'resource';
        }
        if (text.indexOf('fleet slots') !== -1) return 'fleet';
        return 'other';
    }

    function tierRank(el) {
        var btn = el.querySelector('.detail_button');
        if (!btn) return 99;
        if (btn.classList.contains('r_debuff')) return 90;
        if (btn.classList.contains('r_common')) return 1;
        if (btn.classList.contains('r_uncommon')) return 2;
        if (btn.classList.contains('r_rare')) return 3;
        return 50;
    }

    function getTargetBottomEl() {
        // Prefer the visible AGR/overview card around #planetDetails if present
        var details = document.querySelector('#planetDetails');
        if (details) {
            var parent = details.parentElement;
            if (parent && parent.id !== 'planetdata') return parent;
        }
        return document.querySelector('#planetdata') || details;
    }

    function syncBuffBarBottom() {
        var planet = document.querySelector('#planet');
        var buffBar = document.querySelector('#buffBar');
        var target = getTargetBottomEl();
        if (!planet || !buffBar || !target) return;

        buffBar.style.setProperty('height', 'auto', 'important');
        buffBar.style.setProperty('max-height', 'none', 'important');
        buffBar.style.removeProperty('bottom');

        var pRect = planet.getBoundingClientRect();
        var tRect = target.getBoundingClientRect();
        var bRect = buffBar.getBoundingClientRect();
        if (!pRect.height || !tRect.height || !bRect.height) return;

        var desiredBottom = (tRect.bottom - pRect.top) + BOTTOM_OFFSET;
        var top = Math.max(MIN_TOP, Math.round(desiredBottom - bRect.height));
        buffBar.style.setProperty('top', top + 'px', 'important');
    }

    function organizeBuffBar() {
        injectStyle();

        var buffBar = document.querySelector('#buffBar');
        if (!buffBar) return;

        var items = Array.prototype.slice.call(buffBar.querySelectorAll('ul.active_items [data-id]'));
        if (items.length) {
            var container = buffBar.querySelector('.og-buff-groups');
            if (!container) {
                container = document.createElement('div');
                container.className = 'og-buff-groups';
                buffBar.appendChild(container);
            }

            var buckets = { orion: [], expo: [], resource: [], planet: [], fleet: [], other: [] };
            for (var i = 0; i < items.length; i++) {
                var node = items[i];
                node.style.removeProperty('display');
                node.style.removeProperty('height');
                node.style.removeProperty('width');
                buckets[classifyBuff(node)].push(node);
            }

            var frag = document.createDocumentFragment();
            for (var c = 0; c < CATEGORY_ORDER.length; c++) {
                var cat = CATEGORY_ORDER[c];
                var group = buckets[cat];
                if (!group.length) continue;

                group.sort(function (a, b) {
                    var diff = tierRank(b) - tierRank(a);
                    if (diff !== 0) return diff;
                    var aAlt = (a.querySelector('img') && a.querySelector('img').alt) || '';
                    var bAlt = (b.querySelector('img') && b.querySelector('img').alt) || '';
                    return aAlt.localeCompare(bAlt);
                });

                var section = document.createElement('div');
                section.className = 'og-buff-group og-buff-group--' + cat;

                var label = document.createElement('span');
                label.className = 'og-buff-group-label';
                label.textContent = CATEGORY_LABELS[cat];
                section.appendChild(label);

                var grid = document.createElement('div');
                grid.className = 'og-buff-group-items';
                for (var g = 0; g < group.length; g++) {
                    grid.appendChild(group[g]);
                }
                section.appendChild(grid);
                frag.appendChild(section);
            }

            container.innerHTML = '';
            container.appendChild(frag);
        }

        requestAnimationFrame(function () {
            syncBuffBarBottom();
            requestAnimationFrame(syncBuffBarBottom);
        });
    }

    function attachObservers() {
        window.addEventListener('resize', syncBuffBarBottom);

        if (typeof ResizeObserver === 'function') {
            var ro = new ResizeObserver(function () {
                syncBuffBarBottom();
            });
            var planet = document.querySelector('#planet');
            var buffBar = document.querySelector('#buffBar');
            var target = getTargetBottomEl();
            if (planet) ro.observe(planet);
            if (buffBar) ro.observe(buffBar);
            if (target) ro.observe(target);
        }
    }

    function boot() {
        organizeBuffBar();
        attachObservers();
        setTimeout(organizeBuffBar, 600);
        setTimeout(syncBuffBarBottom, 1500);
        setTimeout(syncBuffBarBottom, 3000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();