/* Public site: the "Email system" page is a team planning view (providers, domains, launch to-dos),
   so it is not linked or reachable on the public website. The email preferences page stays. */
(function () {
  const _f = A.footer;
  A.footer = function () {
    return _f.apply(this, arguments).replace(/<button type="button" data-act="go" data-id="market-emailsys">Email system<\/button>/g, '');
  };
  const _m = A.shell.market;
  A.shell.market = function () {
    if (A.route === 'market-emailsys') { A.route = 'market-search'; try { history.replaceState(null, '', '#market-search'); } catch (e) { /* ignore */ } }
    return _m.apply(this, arguments);
  };
})();
