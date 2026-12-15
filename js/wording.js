/* Wording rule: the people who lease are "hunters", never "members".
   The prototype's code still uses "member" as an internal name (routes, data keys, CSS),
   so this pass runs last and fixes only what people can read: text, placeholders, titles,
   aria labels and the tab title. Internal names are left alone so nothing breaks. */
(function () {
  const RULES = [
    [/\b[Hh]unters and members\b/g, function (m) { return m[0] === 'H' ? 'Hunters' : 'hunters'; }],
    [/\b[Mm]embers and hunters\b/g, function (m) { return m[0] === 'M' ? 'Hunters' : 'hunters'; }],
    [/\bHunter and member\b/g, 'Hunter'], [/\bhunter and member\b/g, 'hunter'],
    [/\b([Ll])ease membership\b/g, '$1ease'],
    [/\b([Ff])or membership\b/g, '$1or this lease'],
    [/\b([Mm])emberships begin\b/g, function (m, c) { return (c === 'M' ? 'L' : 'l') + 'eases begin'; }],
    [/\b([Ii]ndividual|[Aa]nnual) memberships\b/g, '$1 lease spots'],
    [/\b([Aa]nnual) membership\b/g, '$1 lease spot'],
    [/\b([Mm])embership requirements\b/g, function (m, c) { return (c === 'M' ? 'H' : 'h') + 'unter requirements'; }],
    [/\b([Nn])o membership\b/g, '$1o lease'],
    [/\bmembership of\b/g, 'group of'],
    [/\bMEMBERSHIPS\b/g, 'LEASES'], [/\bMEMBERSHIP\b/g, 'LEASE'],
    [/\bMemberships\b/g, 'Leases'], [/\bmemberships\b/g, 'leases'],
    [/\bMembership\b/g, 'Lease'], [/\bmembership\b/g, 'lease'],
    [/\bMEMBERS\b/g, 'HUNTERS'], [/\bMEMBER\b/g, 'HUNTER'],
    [/\bMembers\b/g, 'Hunters'], [/\bmembers\b/g, 'hunters'],
    [/\bMember\b/g, 'Hunter'], [/\bmember\b/g, 'hunter']
  ];
  const TEST = /member/i;
  const fix = function (s) { for (let i = 0; i < RULES.length; i++) s = s.replace(RULES[i][0], RULES[i][1]); return s; };
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  const fixEl = function (el) {
    for (let i = 0; i < ATTRS.length; i++) {
      const v = el.getAttribute && el.getAttribute(ATTRS[i]);
      if (v && TEST.test(v)) el.setAttribute(ATTRS[i], fix(v));
    }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && TEST.test(el.value)) el.value = fix(el.value);
  };
  const walk = function (root) {
    if (!root) return;
    if (root.nodeType === 3) { if (TEST.test(root.nodeValue)) root.nodeValue = fix(root.nodeValue); return; }
    if (root.nodeType !== 1 || SKIP[root.tagName]) return;
    fixEl(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.nodeType === 1 && SKIP[n.tagName] ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    let n; while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { if (TEST.test(n.nodeValue)) n.nodeValue = fix(n.nodeValue); } else fixEl(n);
    }
  };
  window.mhlWording = fix;
  const run = function () { walk(document.body); if (TEST.test(document.title)) document.title = fix(document.title); };
  new MutationObserver(function (list) {
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (r.type === 'characterData') walk(r.target);
      else if (r.type === 'attributes') fixEl(r.target);
      else for (let j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
    }
    if (TEST.test(document.title)) document.title = fix(document.title);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  run();
})();
