const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- the visit ---------- */
const STEPS = [
  { at: 0, f: 'lie', s: 'room', m: 'Start', h: 'Nothing happens yet', p: 'You lie back and look at the ceiling. It took a painter five weeks, because this is the part of the room you see.', alt: 'The painted ceiling with swimmers, seen from the chair' },
  { at: 2, f: 'hello', s: 'room', m: 'Hello', h: 'We agree on the signal', p: 'Left hand up means stop. We try it together before anything goes near your mouth.', alt: 'Dr. Abara and Theo lean into view, smiling, without masks' },
  { at: 6, f: 'gel', s: 'room', m: 'Gel', h: 'A cotton bud, not a needle', p: 'Cherry gel makes the gum numb first. It tastes a bit like cough syrup.', alt: 'Dr. Abara in a mask holds a cotton bud with pink gel' },
  { at: 9, f: 'pinch', s: 'room', m: 'Pinch', h: 'A pinch, then pressure', p: 'You don’t see the needle. Theo counts out loud and it’s over in about a minute. Tell us if it is more than a pinch.', alt: 'Dr. Abara looks at you calmly, Theo rests his hand beside you' },
  { at: 11, f: 'hello', x: 94, s: 'room', m: 'Waiting', h: 'Then we wait', p: 'Ten minutes for the tooth to go numb. We test it before we start. If you still feel it, we wait longer.', alt: 'Dr. Abara and Theo talk with you' },
  { at: 21, f: 'drill', s: 'drill', m: 'Drill', h: 'This is the loud part', p: 'Four minutes in total, about ten seconds at a time. You feel shaking and cold water. If it’s sharp, raise your hand.', alt: 'Dr. Abara works with a drill, the lamp is on, Theo watches you' },
  { at: 27, f: 'light', s: 'light', m: 'Filling', h: 'Blue light, soft beeps', p: 'The filling goes in soft and the light makes it hard. You shouldn’t feel anything here. If you do, hand up.', alt: 'A blue curing light glows behind an orange shield' },
  { at: 36, f: 'done', s: 'room', m: 'Done', h: 'That was the whole thing', p: 'You sit up and look in the mirror. Your lip stays numb for two or three hours, so eat later.', alt: 'You sit up, Dr. Abara hands you a mirror' }
];
const END = 41, SEC = 1.15; /* seconds of screen time for one minute of the visit */
{
  const visit = $('#visit'), view = $('#view'), t = $('#t'), play = $('#play'), stop = $('#stop'), film = $('#film'), snd = $('#sound'), marks = $('#marks');
  let min = 0, run = false, stopped = false, idx = -1, last = 0, since = 0, begun = false;
  const add = (f, alt) => { let i = view.querySelector(`[data-f="${f}"]`); if (!i) { i = new Image(1536, 1024); i.dataset.f = f; i.src = `img/f-${f}.jpg`; view.append(i); } i.alt = alt; return i; };
  const show = (f, alt, x = 7) => { const i = add(f, alt); view.style.setProperty('--x', (f === 'lie' ? 46 : x) + '%'); view.style.setProperty('--y', ({ gel: 80, drill: 80, light: 72, done: 66, stop: 88 }[f] || 46) + '%'); const go = () => view.querySelectorAll('img').forEach(e => { const on = e === i; e.classList.toggle('on', on); e.setAttribute('aria-hidden', !on); }); i.complete ? go() : i.decode().then(go, go); };
  const hush = () => Snd.stop(.12);
  const noise = () => { snd.checked && run && !stopped ? Snd.play(STEPS[idx].s) : hush(); };
  const say = (h, p) => { $('#title').textContent = h; $('#text').textContent = p; };
  const paint = force => {
    const n = STEPS.reduce((a, s, i) => min >= s.at ? i : a, 0); t.value = min; t.setAttribute('aria-valuetext', `Minute ${Math.floor(min)}, ${STEPS[n].m}`);
    if (n !== idx || force) { idx = n; const s = STEPS[n]; say(s.h, s.p); show(s.f, s.alt, s.x); marks.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === n)); noise(); }
  };
  const label = () => { play.textContent = min >= END ? 'Watch again' : run ? 'Pause' : begun ? 'Carry on' : 'Lie back'; play.hidden = stopped; stop.hidden = !begun || (min >= END && !stopped); $('#stopt').textContent = stopped ? 'Go on' : 'Stop'; size(); };
  const size = () => visit.style.setProperty('--fl', $('.floor').offsetHeight + 'px');
  const begin = () => { if (begun) return; begun = true; visit.classList.add('playing'); film.hidden = false; STEPS.forEach(s => add(s.f, s.alt)); add('stop', ''); };
  const tick = now => {
    if (stopped) { const s = Math.floor((now - since) / 1000), o = $('#clock'); if (o && +o.dataset.s !== s) { o.dataset.s = s; o.textContent = s < 4 ? 'Take as long as you like.' : `${s} seconds so far. Nobody is in a hurry.`; } requestAnimationFrame(tick); return; }
    if (!run) return; min = Math.min(END, min + Math.min(.1, (now - last) / 1000) / SEC); last = now; paint();
    if (min >= END) { run = false; hush(); label(); return; } requestAnimationFrame(tick);
  };
  const start = () => { run = true; last = performance.now(); label(); noise(); requestAnimationFrame(tick); };
  const halt = () => { stopped = true; since = performance.now(); visit.classList.add('stopped'); hush(); show('stop', 'Dr. Abara holds her empty hands away from you, Theo leans back'); $('#title').textContent = 'We’ve stopped'; $('#text').innerHTML = 'Hands are out of your mouth. <span id="clock" data-s="-1"></span>'; if (navigator.vibrate) navigator.vibrate(30); label(); requestAnimationFrame(tick); };
  const resume = () => { stopped = false; visit.classList.remove('stopped'); paint(true); if (min < END) start(); label(); };
  STEPS.forEach(s => { const li = document.createElement('li'), b = document.createElement('button'); li.style.left = s.at / END * 100 + '%'; b.type = 'button'; b.textContent = s.m; b.onclick = () => { min = s.at; if (stopped) { resume(); return; } paint(); label(); if (!run) start(); }; li.append(b); marks.append(li); });
  play.onclick = () => { if (!begun) { begin(); paint(true); start(); return; } if (min >= END) { min = 0; paint(true); start(); return; } if (run) { run = false; hush(); label(); } else start(); };
  stop.onclick = () => stopped ? resume() : halt();
  t.oninput = () => { min = +t.value; if (stopped) { stopped = false; visit.classList.remove('stopped'); run = false; paint(true); } else paint(); if (min >= END) { run = false; hush(); } label(); };
  snd.onchange = noise;
  addEventListener('keydown', e => { if (e.key === 'Escape' && begun && !stopped && min < END && visit.getBoundingClientRect().bottom > 200) { halt(); stop.focus(); } });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && run && !stopped) { run = false; hush(); label(); } }, { threshold: .15 }).observe(visit);
  addEventListener('resize', size); document.fonts && document.fonts.ready.then(size); size();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (run) { run = false; label(); } } });
}

/* ---------- fears ---------- */
const FEARS = [
  ['needle', 'The needle', 'I am afraid of needles.', 'Gel first, and you never see the needle.'],
  ['sound', 'The sound of the drill', 'The sound of the drill gets to me.', 'Our headphones, your music. We tap your shoulder before the drill starts.'],
  ['told', 'Being told off', 'I haven’t been in years and I feel bad about it.', 'Nobody asks why. We start from today.'],
  ['still', 'Not being able to talk', 'I panic when I can’t speak.', 'Theo watches your left hand the whole time.'],
  ['past', 'It hurt last time', 'Somebody hurt me before.', 'We test that you’re numb, twice, and wait if you aren’t.'],
  ['bill', 'The bill', 'I am worried about what it costs.', 'You get the price in writing before we begin.'],
  ['gag', 'Gagging', 'I gag easily.', 'You sit more upright and we use the small mirror and tray.'],
  ['unknown', 'Not knowing what comes next', 'I need to know what is happening.', 'We say every step out loud before we do it.']
];
const picked = new Set(); let slip = () => {};
{
  const draw = () => {
    const l = FEARS.filter(f => picked.has(f[0])); $('#note').textContent = l.length ? l.map(f => f[2]).join(' ') : 'Nothing yet. That’s fine too.';
    $('#planh').hidden = $('#noteb').hidden = !l.length; $('#plan').replaceChildren(...l.map(f => { const li = document.createElement('li'); li.textContent = f[3]; return li; })); slip();
  };
  $('#fears').append(...FEARS.map(f => { const b = document.createElement('button'); b.type = 'button'; b.textContent = f[1]; b.setAttribute('aria-pressed', false); b.onclick = () => { const on = !picked.has(f[0]); on ? picked.add(f[0]) : picked.delete(f[0]); b.setAttribute('aria-pressed', on); draw(); }; return b; })); draw();
}

/* ---------- tools ---------- */
{
  const T = [['mirror', 'Mirror', 'It only looks. It also keeps your tongue out of the way.', 'You feel cold metal on the cheek.'], ['scaler', 'Scaler', 'It shakes hard deposits off the teeth with water.', 'You feel buzzing and a lot of water. Some teeth find it cold.'], ['drill', 'Drill', 'It takes out the soft part of a tooth. For a small filling it runs about four minutes.', 'You feel shaking, not cutting. The tooth is numb.'], ['suction', 'Suction', 'It takes the water away, so you don’t have to swallow.', 'You feel air. It can stick to your cheek for a second, and that’s normal.'], ['light', 'Blue light', 'It makes the filling hard in about twenty seconds.', 'Most people feel nothing. The beep means it’s done.']];
  let k = 2, on = false; const hb = $('#hearb');
  const stopIt = () => { on = false; Snd.stop(); hb.textContent = 'Play the sound'; };
  const pick = (i, go) => { k = i; $('#tn').textContent = T[i][1]; $('#tw').textContent = T[i][2]; $('#tf').textContent = T[i][3]; bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); if (go || on) { on = true; Snd.play(T[i][0]); hb.textContent = 'Stop the sound'; } };
  const bs = T.map((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.onclick = () => pick(i); return b; }); $('#spots').append(...bs);
  hb.onclick = () => on ? stopIt() : pick(k, true); $('#phones').onchange = e => { Snd.phones(e.target.checked); };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && on) stopIt(); }).observe($('#tray')); document.addEventListener('visibilitychange', () => document.hidden && on && stopIt()); pick(2);
}

/* ---------- prices ---------- */
const PRICES = [['sit', 'Come and just sit', 15, 0, 'Free'], ['check', 'Check-up and X-rays', 40, 0, '$120'], ['clean', 'Cleaning', 45, 0, '$110'], ['fill', 'Filling', 41, 4, '$240'], ['root', 'Root canal, back tooth', 90, 9, '$1,150'], ['crown', 'Crown, two visits', 120, 12, '$1,280'], ['out', 'Taking a tooth out', 35, 0, '$260']];
$('#rows').innerHTML = PRICES.map(p => `<tr><th scope="row">${p[1]}</th><td>${p[2]} min</td><td>${p[3] ? `<i class="bar2" style="width:${p[3] * .42}em"></i>${p[3]} min` : '<span class="zero">none</span>'}</td><td>${p[4]}</td></tr>`).join('');

/* ---------- booking ---------- */
{
  const opt = (box, name, list) => { box.innerHTML = list.map(([v, a, b, off], i) => `<label><input type="radio" name="${name}" value="${v}"${off ? ' disabled' : ''}><span>${a}${b ? `<small>${b}</small>` : ''}</span></label>`).join(''); };
  const val = n => { const i = document.querySelector(`[name=${n}]:checked`); return i && i.value; };
  opt($('#kind'), 'kind', [['sit', 'Just sit', '15 min, free'], ['check', 'Check-up', '40 min, $120'], ['clean', 'Cleaning', '45 min, $110'], ['fill', 'Filling', '41 min, $240']]);
  const D = [], d = new Date(); while (D.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !['11/25', '0/1'].includes(d.getMonth() + '/' + d.getDate())) D.push(new Date(d)); }
  const f = (x, o) => x.toLocaleDateString('en-US', o); opt($('#days'), 'day', D.map((x, i) => [i, f(x, { weekday: 'short' }), f(x, { month: 'short', day: 'numeric' })]));
  const hours = () => { const k = +val('day'), was = val('hour'); opt($('#hours'), 'hour', [['8:00', '8:00', 'nobody else here'], ['9:30', '9:30', ''], ['11:00', '11:00', ''], ['13:30', '1:30', ''], ['15:00', '3:00', ''], ['17:30', '5:30', 'nobody else here']].map((h, i) => [...h, (k * 5 + i * 3) % 7 === 1])); const w = document.querySelector(`[name=hour][value="${was}"]:not(:disabled)`), q = w || document.querySelector('[name=hour]:not(:disabled)'); q.checked = true; };
  opt($('#reach'), 'reach', [['text', 'Text me', 'no phone calls'], ['call', 'Call me', ''], ['mail', 'Email me', '']]);
  document.querySelector('[name=kind][value=sit]').checked = document.querySelector('[name=day]').checked = document.querySelector('[name=reach]').checked = true; hours();
  const box = $('#slip'), H = { '8:00': '8:00 am', '9:30': '9:30 am', '11:00': '11:00 am', '13:30': '1:30 pm', '15:00': '3:00 pm', '17:30': '5:30 pm' }; let done = false;
  slip = () => { if (done) { done = false; box.classList.remove('done'); } const p = PRICES.find(x => x[0] === val('kind')), x = D[+val('day')]; $('#sh').textContent = `${f(x, { weekday: 'long' })} at ${H[val('hour')]}`; $('#sd').textContent = `${p[1]}, ${f(x, { month: 'long', day: 'numeric' })}. ${p[2]} minutes, ${p[4] === 'Free' ? 'free' : p[4]}.`; const l = FEARS.filter(q => picked.has(q[0])); $('#sn').textContent = l.length ? 'Your note: ' + l.map(q => q[2]).join(' ') : 'No note yet. You can add one above.'; $('#sc').textContent = 'You can cancel any time, even in the chair. It costs nothing.'; };
  $('#form').addEventListener('change', e => { if (e.target.name === 'day') hours(); if (e.target.name === 'reach') { const m = val('reach') === 'mail', i = $('#ph'); $('#phl').textContent = m ? 'Email' : 'Mobile number'; i.type = m ? 'email' : 'tel'; i.autocomplete = m ? 'email' : 'tel'; } if (e.target.type === 'radio') slip(); });
  $('#form').addEventListener('submit', e => { e.preventDefault(); const n = $('#fn'), p = $('#ph'), m = val('reach') === 'mail', okN = n.value.trim().length > 0, okP = m ? /^\S+@\S+\.\S+$/.test(p.value.trim()) : p.value.replace(/\D/g, '').length >= 10; n.setAttribute('aria-invalid', !okN); p.setAttribute('aria-invalid', !okP); $('#err').textContent = !okN ? 'Tell us your first name, so we know who to say hello to.' : !okP ? (m ? 'Check the email, it looks incomplete.' : 'Check the number, it needs at least 10 digits.') : ''; if (!okN) return n.focus(); if (!okP) return p.focus(); slip(); done = true; box.classList.add('done'); $('#sc').textContent = `See you then, ${n.value.trim().slice(0, 40)}. This is a concept site, so nothing was sent.`; box.setAttribute('tabindex', -1); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); });
  $$('[data-visit]').forEach(a => a.addEventListener('click', () => { document.querySelector(`[name=kind][value=${a.dataset.visit}]`).checked = true; slip(); })); slip();
}
