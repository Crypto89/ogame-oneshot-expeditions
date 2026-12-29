// ==UserScript==
// @name         OGame BuffBar Compact
// @namespace    http://tampermonkey.net/
// @version      1.0.17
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

    // data-uuid identifies the stable buff item.
    var ITEM_CATEGORY_BY_UUID = {
        // Orion
        'cd897a1018a8de0a89bedf2daf183d9ae46e3f9c': 'orion', // Anomaly Computer Gold
        'fff9726d8015bc451a810209de844be00ceaecbe': 'orion', // Orion Resource Booster Epic
        '569094f1bbbebcef2ce034f13980836d36cecc46': 'orion', // Orion Ship Booster Epic
        '4926b2e5d5dfdc90ee70f0f6df7ce5918b1912d8': 'orion', // Orion Resource Booster Bronze +10%
        '56e58e413257b1147d86885e65575cb5ccb15dcc': 'orion', // Orion Resource Booster Silver +15%
        'c45a4c321ce61d13bfd7ffac38e5e2632b7e40d6': 'orion', // Orion Resource Booster Silver +20%
        '3397f16ff1a1caffdea3c97b2e8d3368a8d3bf99': 'orion', // Orion Resource Booster Gold +25%
        'e6ec4a0cebbdc5f4f87ca3c7128321463bed3ad9': 'orion', // Orion Resource Booster Gold +30%
        'f72d4804bafcaa946990e761f05e7f2fe7513d34': 'orion', // Orion Resource Booster Epic +35%
        '41400eec82b57cc49093beb73c06d52f3d50fd5e': 'orion', // Orion Resource Booster Epic +40%
        '1cfcdc26fa60482f1e03e361d6e235ef6561ac3a': 'orion', // Gold Anomaly Computer
        '7410a6b189da29644cf952f199cd326f87e112c6': 'orion', // Orion Ship Booster Epic +35%
        '9a0fb01706ccb246dab6b25362578fd924b51782': 'orion', // Orion Ship Booster Bronze +10%
        '8c6f68f73d920abd2f703bcbd8308ba218b29f83': 'orion', // Orion Ship Booster Silver +15%
        'd30aab6e0ed73ba18b3819be4408b214254d0973': 'orion', // Orion Ship Booster Silver +20%
        '1f52f43da8b05a6b0817eb041d7ab27ebb1d50dd': 'orion', // Orion Ship Booster Gold +25%
        '14f8ba2c8671a1d4f9a72bff1f8ac71638ffbee9': 'orion', // Orion Ship Booster Gold +30%
        '1f65da08a4e190624ebb20e5799739a125e6b3c3': 'orion', // Orion Ship Booster Epic +35%

        // Expedition slots and computers
        '9336b9f29d36e3f69b0619c9523d8bec5e09ab8e': 'expo', // Gold Expedition Slots
        '221f38f81c21e36e67cd8ebbcc7562ef78da7a06': 'expo', // Expedition Computer Bronze
        '3fe4fb984a1b2bd29e8c14f9f25bea2389727b5e': 'expo', // Expedition Resource Booster Bronze +10%
        '23c859c9f8b4ea7c562719ac829bfc9799250b33': 'expo', // Expedition Resource Booster 35%
        '615beac7f493e7724db5f6ef4f182e3be8d9545c': 'expo', // Expedition Computer Bronze
        '604c0a58e309f2d176af75f201a959b8053ce11f': 'expo', // Expedition Turbo
        '6c482898a61fa9ad20e9ce330975f07aa1f76520': 'expo', // Expedition Resource Booster Bronze +15%
        '335efdb763687e956dfe6a330ceddd32f174d753': 'expo', // Expedition Resource Booster Bronze +20%
        '75154767d49fc6867c9d7465a095371993377c88': 'expo', // Expedition Resource Booster Bronze +25%
        'b9d9a0d57544363a4ac5531fa01f4b0b17256e24': 'expo', // Expedition Resource Booster Bronze +30%
        'edd5cb7bfed46a64d4351fa6f4ef2076dc305e10': 'expo', // Expedition Resource Booster Bronze +35%
        '505fa6275e34b816d5059e26632dcaa8c18bde9a': 'expo', // Expedition Resource Booster Bronze +40%
        '4f6f941bbf2a8527b0424b3ad11014502d8f4fb8': 'expo', // Silver Expedition Slots
        '8c1f6c6849d1a5e4d9de6ae9bb1b861f6f7b5d4d': 'expo', // Bronze Expedition Slots
        '3c54f452e6e1cfc6c340028131bcffc04d4bb80f': 'expo', // Gold Expedition Slots
        'b2bc9789df7c1ef5e058f72d61380b696dde54e8': 'expo', // Silver Expedition Slots
        'e54ecc0416d6e96b4165f24238b03a1b32c1df47': 'expo', // Bronze Expedition Slots
        '49951fe0713f63e741fc4bb03260f513095b9033': 'expo', // Platinum Expedition Slots
        'fd7d35e73d0e09e83e30812b738ef966ea9ef790': 'expo', // Gold Expedition Slots
        'a5ab323cadd8c172957451f8ddd9950f1c101966': 'expo', // Expedition Resource Booster 40%
        '31a504be1195149a3bef05b9cc6e3af185d24ef2': 'expo', // Silver Expedition Slots
        'cebdc577525f8c4df6e552cf0e303e685d9864a6': 'expo', // Bronze Expedition Turbo

        // Resource and energy production
        'c422d49932c7412f5be793b08448682825e9a24e': 'resource', // Lithium Production Epic
        'a83cfdc15b8dba27c82962d57e50d8101d263cfb': 'resource', // Platinum Metal Booster
        '05294270032e5dc968672425ab5611998c409166': 'resource', // Gold Metal Booster
        'ba85cc2b8a5d986bbfba6954e2164ef71af95d4a': 'resource', // Silver Metal Booster
        '35d96e441c21ef112a84c618934d9d0f026998fd': 'resource', // Platinum Crystal Booster
        '118d34e685b5d1472267696d1010a393a59aed03': 'resource', // Gold Crystal Booster
        '422db99aac4ec594d483d8ef7faadc5d40d6f7d3': 'resource', // Silver Crystal Booster
        '4b51d903560edd102467b110586000bd64fdb954': 'resource', // Platinum Deuterium Booster
        '5560a1580a0330e8aadf05cb5bfe6bc3200406e2': 'resource', // Gold Deuterium Booster
        'c866f0b8eb58c29fa4edcf2e019b06601d33fcb4': 'resource', // Gold Deuterium Booster 1w
        'e4b78acddfa6fd0234bcb814b676271898b0dbb3': 'resource', // Silver Deuterium Booster
        '77c36199102e074dca46f5f26ef57ce824d044dd': 'resource', // Platinum Energy Booster
        '55b52cbfb148ec80cd4e5b0580f7bed01149d643': 'resource', // Gold Energy Booster
        'c2bad58fcec374d709099d11d0549e59ea7e233e': 'resource', // Silver Energy Booster
        '302b246f44585109ca5b3ed94178707d7d4c32c0': 'resource', // Resource Booster 15% Bronze
        'bfc5896632e0d809947dac4d8ced39ad7974f686': 'resource', // Resource Booster 20% Bronze
        'f76a859138dab12d181590ff46bb11d0be5b79bd': 'resource', // Resource Booster 25% Bronze
        'be06b5c24ec29aadfe9e348ec022e698a5367dd0': 'resource', // Resource Booster 30% Bronze
        '370a7d4f976480fa054ef23068c442fc6e476301': 'resource', // Resource Booster 40% Bronze
        'a31648d2fbaa981f8756fa27e92322371a594e8d': 'resource', // Platinum Metal Booster
        'f79b644a1daff9b044cc8e229ad3c6aaf2682e18': 'resource', // Bronze Crystal Booster
        'bcb20e54eb10a87ba790afeaab17b83535f4d61d': 'resource', // Resource Booster 15% Bronze
        'c39aa972a971e94b1d9b4d7a8f734b3d8be12534': 'resource', // Platinum Energy Booster
        '8cc0f382c3e6bb0751b42b8e9b9a0d3648313f25': 'resource', // Resource Booster 40% Bronze
        '831c3ea8d868eb3601536f4d5e768842988a1ba9': 'resource', // Platinum Deuterium Booster
        '7c2edf40c5cd54ad11c6439398b83020c0a7a6be': 'resource', // Platinum Crystal Booster
        'ca7f903a65467b70411e513b0920d66c417aa3a2': 'resource', // Platinum Metal Booster
        'f5407b8ea79dbcd2a1fc1fd9ebe1c1a39c3e1ba1': 'resource', // Bronze Deuterium Booster
        'cde0ef1376c2314e5b3da813473dd8b218700323': 'resource', // Bronze Metal Booster
        'fbc09322ae78aecf754a8aaa80d1800af88ec8b4': 'resource', // Bronze Crystal Booster
        'a970f06c49f56a4946d2602e29b60768f1557fcc': 'resource', // Bronze Deuterium Booster

        // Planet and moon fields
        '9b6e8272e36347633e6d473d24dc317d2173feb5': 'planet', // Silver Planet Fields
        '9845924a6706b1905f04a4de3b17d61d97bfce1e': 'planet', // Bronze Planet Fields
        '8a426241572b2fea57844acd99bc326fe40e35cf': 'planet', // Platinum Moon Fields
        '05ee9654bd11a261f1ff0e5d0e49121b5e7e4401': 'planet', // Gold Moon Fields
        '3a881b3c53cd7e745969ee6c8ad2e1229abb00cd': 'planet', // Silver Moon Fields
        'be67e009a5894f19bbf3b0c9d9b072d49040a2cc': 'planet', // Bronze Moon Fields
        '0c5d4129cc8d403933edb40a7905b2d5b3f44cba': 'planet', // Platinum Planet Fields
        '68c30cf90d3af1a0f1942fc6516c148f8a5bd156': 'planet', // Gold Planet Fields
        '04e58444d6d0beb57b3e998edc34c60f8318825a': 'planet', // Gold Planet Fields
        '0e41524dc46225dca21c9119f2fb735fd7ea5cb3': 'planet', // Silver Planet Fields
        '16768164989dffd819a373613b5e1a52e226a5b0': 'planet', // Bronze Planet Fields

        // Fleet slots
        '5a8000c372cd079292a92d35d4ddba3c0f348d3b': 'fleet', // Gold Fleet Slots
        'a693c5ce3f5676efaaf0781d94234bea4f599d2e': 'fleet', // Silver Fleet Slots
        '94a28491b6fd85003f1cb151e88dde106f1d7596': 'fleet', // Bronze Fleet Slots
        '666c2a264ce65cef22219e05257d7420b77a85c6': 'fleet', // Gold Fleet Slots
        'c4e598a85805a7eb3ca70f9265cbd366fc4d2b0e': 'fleet', // Silver Fleet Slots
        '35b5b6143d6b25a14942b29aedf4fe212a8a54ef': 'fleet', // Silver Fleet Slots 1d
        '355d8d9ffb26331f78d3198a58d94e2a0aeaa1bd': 'fleet' // Bronze Fleet Slots
    };


    // Temporary/active variants can use runtime UUIDs. The CDN image hash is
    // stable for the item type and remains usable when the UUID differs.
    var ITEM_CATEGORY_BY_IMAGE = {
        // Orion
        '9bb699e3e0a4e9de9835c260c73aa421c3b4dbd2': 'orion',
        'c1d6511de413e4f785a4a1f7c216c7d422a709ba': 'orion',
        '1199a7c6d779bfbe3670dd11de09eeabe2e5337e': 'orion',
        'c0e4ff959a63de75f0f3caee0a8e388d55049f39': 'orion',
        '46ab637d19fb9be3567076167ae82ecd4d819b2a': 'orion',

        // Expedition slots
        '641f4b83c91f51f7bb3b884d883e70776953fcef': 'expo',
        '5adfefb8220ab03007a0ada97b493a89ba97faae': 'expo',
        'a229f220ebffccbb9325817261b32fcbe5d38e80': 'expo',
        'fa1a449b3fe2e92e0b4deba85db82c52da2af5f7': 'expo',
        '19be23cc8eaca836f3e14b55d945017d8dfc3f8d': 'expo',
        '18a93d7fea6e43a90c68e650c4d149fe54bba6d4': 'expo',
        '7ce87a5a3875a7dd5e2a98cf5047cdbb9b1d6a41': 'expo',
        '0b8fc29be235051208ea31248a0861b2f89e3f4f': 'expo',
        '9182b202e700a45cc9eeb35e5d7c2588f627f8f4': 'expo',
        '2cc4b25d458e7fd330ab1eaa66ea605c977675c8': 'expo',
        'ce43c48b7ef200236ce251a8c89f9214262deebe': 'expo',
        '6d8d8b7a1b99bb14868646abfe8fab38d13451f5': 'expo',

        // Resource and energy production
        '4bfcb8e705464e6210afefdf725dc70accb3cb2f': 'resource',
        'b29918a7d1f313fd91d788c9c444dfbe996640ee': 'resource',
        '780aa9d6619ae572a318dacc29e7bb77ad980380': 'resource',
        '1ab70d0954b4ebbb91e020c60afbaacb28707e5d': 'resource',
        '5650071c78c9fcf9681fc2c780694de96de29c1b': 'resource',
        '206bc65589c10c31b645c34991c12fc8556165b2': 'resource',
        'a703be5a40a8fe8128466721f5f925ae1e86d13a': 'resource',
        '7a10926f00a92b563713ade10f89777a98efd96c': 'resource',
        'db408084e3b2b7b0e1fe13d9f234d2ebd76f11c5': 'resource',
        'd5c2ed6852d80e61359aef62171ec7c932fc3bd7': 'resource',
        '253e0610c53379ce1c99410b23be2d49ee869d45': 'resource',
        'a1fd30dc5e5a3d0c68bb0116a45e1303ae8d3d70': 'resource',
        '162edd06c200f8eb655f31e5c6b98c89fabd7f82': 'resource',
        '6d05acccf5757b5039d1fca0ccf9b511e7902564': 'resource',
        '1c633f2c013527fe03545840701f9a2673537d74': 'resource',
        'bcf756fab39cd83c5975c9aa7dfbc087ec0dbb3b': 'resource',
        '19aa1099a6215804abef197ab894996d70cabbca': 'resource',
        '55966a0911221acfc9b7a88791a2846f659a1e29': 'resource',
        '5e33a2cfb73e9054540c5172f66b770b28765475': 'resource',
        'e17ff7930eb79c7207502348180a2b4a437474d4': 'resource',
        'f0e514af79d0808e334e9b6b695bf864b861bdfa': 'resource',
        '956c4dc1e1889ca943f9ae64892d0ac5cf2a516b': 'resource',
        '2b91e0032f80c63f6ffaa87bae2765ec9555949f': 'resource',
        'd5b7c311307e362d992e5e26e7c82306be7f946a': 'resource',
        '46ab637d19fb9be3567076167ae82ecd4d819b2a': 'orion',
        '50ea0536418728bf05f18850743d66e328b59fa7': 'expo',

        // Planet and moon fields
        '180da4a7942369943d5a7ef8ce155276ff66b64f': 'planet',
        'ea8aa572c703894eba463a0961065fabafcac334': 'planet',
        '6f2193f9f8714cdf9f15b6cdfed791fd8fc1de0a': 'planet',
        'ed1fc6b04d67c9e6058018c76f5ed3f325a0e1f1': 'planet',
        '69e30e56b80972e492b9becda4ef429724e9913f': 'planet',
        '993278c3354e17af9e24a4b681770552518b27a6': 'planet',
        '61534566b7942eb2669163cc26232bd449b3f8f0': 'planet',
        '5676f99ae9818560720d97d0061fd480ca632837': 'planet',

        // Fleet slots
        '94619b2c741bdc50c440147eefffd79ac5089b0e': 'fleet',
        '48e9a782b39199d3bb9f614ebd5d4a3804656079': 'fleet',
        'bec85c7b4868bdd5d634d50de17d8c17d56d40b5': 'fleet',
        'b11fd1374eb6ceac0a9c7788bb3d3d03afb35a12': 'fleet',
        'bd55a2e08d6cc320646bbaf420d05cdf243db312': 'fleet',
        'aac272d565d5fc240431664df9334224596977c7': 'fleet',
        '0eb11ec1e956a5991eb4eba2bcdf3f4062362df2': 'fleet'
    };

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
        '  bottom: auto !important; width: 204px !important;',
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
        var itemUuid = el.getAttribute('data-uuid');
        var uuidCategory = ITEM_CATEGORY_BY_UUID[itemUuid];
        if (uuidCategory) return uuidCategory;

        var img = el.querySelector('img');
        if (img && img.src) {
            var imageMatch = img.src.match(/\/([^/]+)\.png(?:$|[?#])/);
            var imageHash = imageMatch && imageMatch[1];
            if (imageHash && ITEM_CATEGORY_BY_IMAGE[imageHash]) {
                return ITEM_CATEGORY_BY_IMAGE[imageHash];
            }
        }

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

        var items = Array.prototype.slice.call(buffBar.querySelectorAll('ul.active_items [data-uuid]'));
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