/* After a property is registered, ask whether there is another one to register. Works for a brand-new account and for adding to a portfolio. */
(function () {
  const base = A.ACT['rg-finish'];
  A.ACT['rg-finish'] = function () {
    const was = A.route, host = !!(A.S.acct && A.S.acct.kind === 'host');
    base.apply(this, arguments);
    if (!host && (was === 'manager-register' || was === 'market-register') && A.route !== was && A.route !== 'manager-register' && A.S.ranch) A.openModal('regmore', {});
  };
  A.modals.regmore = function () {
    const r = A.S.ranch, n = A.S.pf ? A.S.pf.order.length : 1;
    return { html: '<div style="text-align:center"><span class="ico-ok">' + ic('check', 26) + '</span></div><h3 id="mtitle" style="text-align:center;margin-top:10px">' + esc(r.name) + ' is registered</h3>' +
      '<p class="muted" style="text-align:center">Do you have another property to register? Each one gets its own listing, hunters and dues, all under this one account' + (n > 1 ? ' (you now have ' + n + ').' : '.') + '</p>' +
      '<div class="note note-blue mt8">' + ic('card', 18) + '<span>Each property is on its own plan at ' + money(PRICING.month) + ' a month. Your card on file carries over.</span></div>' +
      '<div class="row mt16 row-wrap" style="justify-content:center"><button type="button" class="btn btn-yellow" data-act="regmore-yes">Yes, register another property</button><button type="button" class="btn" data-act="close-modal">No, write my listing</button></div>' };
  };
  A.ACT['regmore-yes'] = function () {
    const S = A.S; S.modal = null;
    if (!S.pf) { S.ranch.id = S.ranch.id || 'r1'; S.pf = { next: 2, order: [S.ranch.id], parked: {} }; } /* a new account becomes a portfolio when it adds a second property */
    A.ACT['add-ranch']();
  };
})();

/* Prototype bar shortcut: jump straight into the property registration form to see and test it, no sign-in needed. */
(function () {
  const _pb = A.protobar;
  A.protobar = function () { return _pb.apply(this, arguments).replace('<span class="sp"></span>', '<button type="button" class="pb-btn pb-reg" data-act="try-reg">Try registration</button><span class="sp"></span>'); };
  A.ACT['try-reg'] = function () {
    const ac = A.S.acct;
    if (ac) { if (ac.registered) A.ACT['add-ranch'](); else A.go(ac.paid ? 'manager-register' : 'manager-plan'); return; }
    A.S.acct = { name: 'Rene Vargas', email: 'rene@example.com', role: 'manager', kind: 'manager', paid: true, card: { last4: '4242', brand: 'Visa' }, registered: false, nca: { name: 'Rene Vargas', at: TODAY_S } };
    A.S.reg = newReg(); A.S.reg.name = 'Rene Vargas'; A.S.reg.email = 'rene@example.com'; A.S.reg.phone = '(361) 555-0144';
    A.go('manager-register'); A.toast('Test account created. This is the property registration form. Sign-up and payment were skipped for the test.');
  };
})();
