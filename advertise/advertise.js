// Builds a prefilled email to support. No data is sent anywhere by this page.
(function () {
  var f = document.getElementById('adform');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return (f.elements[n].value || '').trim(); };
    var body = [
      'Advertising inquiry (website)', '',
      'Business: ' + v('biz'), 'Contact: ' + v('name'), 'Email: ' + v('email'),
      'Phone: ' + (v('phone') || 'n/a'), 'Website: ' + (v('site') || 'n/a'),
      'Type of business: ' + v('type'), 'Spot: ' + v('spot'), '',
      'Notes:', v('msg') || 'n/a'
    ].join('\n');
    var url = 'mailto:support@myhuntingland.com?subject=' + encodeURIComponent('Advertise with MyHuntingLand: ' + v('biz')) + '&body=' + encodeURIComponent(body);
    document.getElementById('adnote').textContent = 'Opening your email app. If nothing opens, write to support@myhuntingland.com.';
    window.location.href = url;
  });
})();
