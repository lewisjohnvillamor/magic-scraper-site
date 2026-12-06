/* The /redeem page AppSumo's "Redeem now" button opens. The AppSumo code is
 * the licence itself: this checks it with /api/redeem so the buyer knows at
 * once that it is good, then shows it ready to copy and says where to paste it
 * (Upgrade to Pro, in the extension). A code in the address (?code=...) is
 * filled in for the buyer. When the API cannot be reached, the page says to
 * email the code instead, so a buyer is never left with nothing to do. */
(function () {
  var form = document.getElementById('rd');
  if (!form) return;
  var input = document.getElementById('rdCode');
  var go = document.getElementById('rdGo');
  var msg = document.getElementById('rdMsg');
  var done = document.getElementById('rdDone');
  var show = document.getElementById('rdShow');
  var copy = document.getElementById('rdCopy');
  var MAIL = 'support@magicscraper.app';

  var fromUrl = new URLSearchParams(location.search).get('code');
  if (fromUrl) input.value = fromUrl.slice(0, 40);

  function say(text, isError) {
    msg.textContent = text;
    msg.className = 'msg' + (isError ? ' err' : '');
    msg.hidden = !text;
  }

  copy.addEventListener('click', function () {
    var text = show.textContent;
    var ok = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { window.getSelection().selectAllChildren(show); });
    } else {
      window.getSelection().selectAllChildren(show);
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = input.value.trim();
    if (!code) { say('Paste the code from your AppSumo purchase first.', true); input.focus(); return; }
    go.disabled = true;
    done.hidden = true;
    say('Checking your code…', false);
    fetch('/api/redeem', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: code })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
    }).then(function (r) {
      if (r.res.ok && r.data.ok) {
        input.value = r.data.code || code;
        show.textContent = r.data.code || code;
        say('', false);
        done.hidden = false;
        copy.focus();
        return;
      }
      say(r.data.error || ('That did not work. Email ' + MAIL + ' with your code and AppSumo receipt.'), true);
    }).catch(function () {
      say('Could not reach the server. Your code may still be fine: paste it into Magic Scraper’s Upgrade to Pro, or email ' + MAIL + '.', true);
    }).then(function () { go.disabled = false; });
  });
})();
