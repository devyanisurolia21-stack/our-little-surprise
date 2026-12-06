const envelope = document.getElementById('openLetter');
const openText = document.getElementById('openText');
const contents = document.getElementById('contents');

function revealLetter() {
  if (contents.classList.contains('reveal')) {
    contents.scrollIntoView({behavior:'smooth'});
    return;
  }
  envelope.classList.add('open');
  openText.textContent = 'Your letter is opening…';
  window.setTimeout(() => {
    contents.classList.remove('hidden');
    contents.classList.add('reveal');
    openText.textContent = 'Read your letter';
    contents.scrollIntoView({behavior:'smooth', block:'start'});
  }, 850);
}
envelope.addEventListener('click', revealLetter);
openText.addEventListener('click', revealLetter);
