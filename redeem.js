/* The /redeem page: posts the AppSumo code to /api/redeem and, when it is good,
 * shows the Gumroad link that turns it into a licence key. A code in the
 * address (?code=...) is filled in for the buyer. When the API is not there
 * (503 or no answer), the page says to email the code instead, so a buyer is
 * never left with nothing to do. */
(function () {
  var form = document.getElementById('rd');
  if (!form) return;
  var input = document.getElementById('rdCode');
  var go = document.getElementById('rdGo');
  var msg = document.getElementById('rdMsg');
  var done = document.getElementById('rdDone');
  var link = document.getElementById('rdLink');
  var MAIL = 'support@magicscraper.app';

  var fromUrl = new URLSearchParams(location.search).get('code');
  if (fromUrl) input.value = fromUrl.slice(0, 40);

  function say(text, isError) {
    msg.textContent = text;
    msg.className = 'msg' + (isError ? ' err' : '');
    msg.hidden = !text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = input.value.trim();
    if (!code) { say('Paste the code from your AppSumo purchase first.', true); input.focus(); return; }
    go.disabled = true;
    say('Checking your code…', false);
    fetch('/api/redeem', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: code })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
    }).then(function (r) {
      if (r.res.ok && r.data.url) {
        input.value = r.data.code || code;
        link.href = r.data.url;
        say('', false);
        done.hidden = false;
        link.focus();
        return;
      }
      say(r.data.error || ('That did not work. Email ' + MAIL + ' with your code and AppSumo receipt.'), true);
    }).catch(function () {
      say('Could not reach the server. Try again, or email ' + MAIL + ' with your code and AppSumo receipt.', true);
    }).then(function () { go.disabled = false; });
  });
})();
