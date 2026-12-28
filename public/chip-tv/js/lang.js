// lang.js — trang /chip/tv truyền ?lang=…; tiếng Việt cho vi, các ngôn ngữ khác dùng tiếng Anh.
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'vi';
  window.EN = lang !== 'vi';
  window.L = (vi, en) => (window.EN ? en : vi);
  if (!window.EN) return;
  document.documentElement.lang = 'en';
  document.title = "Chip's Cartoon TV";
  const $ = (s) => document.querySelector(s);
  $('#loading').textContent = 'Chip is warming up the TV…';
  $('.title').textContent = "Chip's Cartoon TV";
  $('#room').setAttribute('aria-label', 'A vintage TV playing your cartoon');
  for (const [id, name] of [['tint', 'Colour'], ['vol', 'Volume']]) {
    $('#' + id).setAttribute('aria-label', name);
    $('#' + id + ' .tag').firstChild.textContent = name + ' ';
  }
  $('#again').textContent = 'Replay';
  $('#q').placeholder = 'Chip dances on the moon';
  $('#q').setAttribute('aria-label', 'Your story');
  $('.who span').textContent = 'Directed by';
  $('#who').placeholder = 'your name';
  $('#go').textContent = 'Film it';
  $('.ideas span').textContent = 'Try:';
  for (const [id, text] of [['use-cards', '🃏 Build with cards to send'], ['send', '🔗 Send film'], ['qr', 'QR code'], ['save', 'Save video'], ['keep', '⬇ Download / share video'], ['film-cards', 'Film the cards'], ['use-typing', 'Type a sentence']]) $('#' + id).textContent = text;
  $('#qr-dialog').setAttribute('aria-label', 'QR code of the film');
  $('#qr-dialog button').textContent = 'Close';
  const ideas = ['a shark eats pizza on the moon', 'grandma chases a giant donut', 'a sleepy robot loves a cactus'];
  document.querySelectorAll('.ideas button:not(#use-cards)').forEach((b, i) => { b.textContent = ideas[i]; });
})();
