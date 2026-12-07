const MISSIONS = [
  { title: 'Find your starting point', short: 'Learn where you are in the file system.', description: 'Show the current directory so Byte knows where you are.', hint: 'Use the command that prints your working directory.', reward: 15, complete: (s, c) => c.name === 'pwd' && s.cwd === '/home/learner' },
  { title: 'Spot the hidden note', short: 'List files, including hidden entries.', description: 'Reveal every file in your home folder, including hidden notes.', hint: 'Use ls with its long, all-files option: ls -la', reward: 20, complete: (s, c) => c.name === 'ls' && c.args.join(' ') === '-la' && s.cwd === '/home/learner' },
  { title: 'Visit the notes folder', short: 'Navigate into a directory.', description: 'Move into notes and check the path in your terminal prompt.', hint: 'Change directory with cd notes. You can use pwd to check where you landed.', reward: 20, complete: (s, c) => c.name === 'cd' && s.cwd === '/home/learner/notes' },
  { title: 'Read the welcome note', short: 'Open a text file safely.', description: 'Read the welcome file in the notes folder.', hint: 'Use cat with the filename: cat welcome.txt', reward: 25, complete: (s, c) => c.name === 'cat' && c.path === '/home/learner/notes/welcome.txt' },
  { title: 'Find the permission rule', short: 'Search for a key cyber-safety rule.', description: 'Find the line about permission in the ethics note.', hint: 'Try grep "permission" ethics.txt while you are in notes.', reward: 30, complete: (s, c) => c.name === 'grep' && c.matched && c.path === '/home/learner/notes/ethics.txt' }
];
const HOME = '/home/learner';
const FILES = {
  [`${HOME}/welcome.txt`]: 'Welcome, explorer!\nKAI Lab is a safe place to learn. Every system deserves care and respect.\nStart with curiosity, and always ask for permission.',
  [`${HOME}/.ethics.txt`]: 'A hidden reminder: permission comes before testing. Be kind to the systems and people you learn about.',
  [`${HOME}/notes/welcome.txt`]: 'MISSION NOTE: You found the notes folder!\nA responsible security learner gets explicit permission before testing any system.',
  [`${HOME}/notes/ethics.txt`]: 'THE SAFE PRACTICE CHECKLIST\n1. Get explicit permission before any assessment.\n2. Agree on a clear scope with the owner.\n3. Minimize impact and protect private data.\n4. Report findings responsibly.',
  [`${HOME}/missions/safety-checklist.txt`]: 'MISSION COMPLETE — SAFETY CHECKLIST\n✓ Get permission.\n✓ Stay within the agreed scope.\n✓ Minimize impact and protect data.\n✓ Report findings responsibly.',
  '/var/log/auth.log': 'Apr 12 09:14:03 kai-lab sshd: Failed login from 203.0.113.42\nApr 12 09:14:18 kai-lab sshd: Failed login from 203.0.113.42\nApr 12 09:16:52 kai-lab auth: learner session opened locally'
};
const DIRS = ['/', HOME, `${HOME}/notes`, `${HOME}/missions`, `${HOME}/downloads`, '/var', '/var/log'];
const STORE_KEY = 'kai-cyber-quest-v2';
const TODAY = new Date().toLocaleDateString('en-CA');
const ATTACK_IP = '203.0.113.42';
const QUARANTINE_FILE = `${HOME}/downloads/update.bin`;
const BOSS_DURATION = 90;
function freshState() { return { completed: [], xp: 0, hearts: 5, streak: 1, lastPlayed: TODAY, cwd: HOME, boss: { stage: 0, active: false, won: false } }; }
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!saved || typeof saved !== 'object') return freshState();
    const state = { ...freshState(), ...saved, boss: { ...freshState().boss, ...(saved.boss || {}) } };
    state.completed = Array.isArray(state.completed) ? state.completed.filter(n => Number.isInteger(n) && n >= 0 && n < MISSIONS.length) : [];
    state.xp = Math.max(0, Number(state.xp) || 0);
    state.hearts = Math.max(0, Math.min(5, Number(state.hearts) || 0));
    state.streak = Math.max(1, Number(state.streak) || 1);
    state.cwd = DIRS.includes(state.cwd) ? state.cwd : HOME;
    state.boss.stage = Math.max(0, Math.min(4, Number(state.boss.stage) || 0));
    if (state.lastPlayed !== TODAY) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      state.streak = state.lastPlayed === yesterday.toLocaleDateString('en-CA') ? state.streak + 1 : 1;
      state.hearts = 5; state.lastPlayed = TODAY;
      if (state.boss.active) state.boss = { stage: 0, active: false, won: false };
    }
    state.boss.active = false; // a countdown never continues while the app is closed
    return state;
  } catch { return freshState(); }
}
let state = loadState();
let selectedMission = Math.min(state.completed.length, MISSIONS.length - 1);
let bossTimer = null;
let bossSeconds = BOSS_DURATION;
let bossIntegrity = 100;
let bossStage = 0;
let bossActive = false;
const views = ['home', 'terminal', 'boss', 'toolkit', 'ethics'];
const labels = { home: 'Mission path', terminal: 'Practice terminal', boss: 'DEFEND THE SYSTEM', toolkit: 'Field guide', ethics: 'Safety code' };
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* storage may be unavailable in private browsing */ } }
function navigate(view) {
  if (!views.includes(view)) view = 'home';
  document.querySelectorAll('.view').forEach(section => section.classList.toggle('active-view', section.id === `view-${view}`));
  document.querySelectorAll('.nav-item').forEach(link => link.classList.toggle('active', link.dataset.view === view));
  const crumb = document.getElementById('crumb'); if (crumb) crumb.textContent = labels[view];
  history.replaceState(null, '', `#${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function completed(index) { return state.completed.includes(index); }
function firstOpen() { return Math.min(state.completed.length, MISSIONS.length - 1); }
function renderStats() {
  document.getElementById('xp-count').textContent = `${state.xp} XP`;
  document.getElementById('streak-count').textContent = state.streak;
  const row = document.getElementById('heart-row');
  row.textContent = `${'♥ '.repeat(state.hearts)}${'♡ '.repeat(5 - state.hearts)}`.trim();
  row.classList.toggle('empty', state.hearts === 0);
  row.parentElement.setAttribute('aria-label', `${state.hearts} of 5 hearts`);
  const progress = state.completed.length;
  document.getElementById('progress-label').textContent = `${progress} of 5 missions`;
  document.getElementById('path-progress-bar').style.width = `${progress / 5 * 100}%`;
}
function renderPath() {
  const host = document.getElementById('mission-path'); host.dataset.completed = state.completed.length;
  host.innerHTML = MISSIONS.map((mission, index) => {
    const done = completed(index), open = index <= firstOpen(), current = !done && index === firstOpen();
    const status = done ? 'complete' : open ? (current ? 'unlocked current' : 'unlocked') : 'locked';
    const icon = done ? '✓' : open ? String(index + 1).padStart(2, '0') : '⌑';
    return `<article class="mission-node ${status}"><div class="mission-copy"><b>${mission.title}</b><small>${mission.short}</small><span class="mission-xp">${done ? 'COMPLETED' : `+${mission.reward} XP`}</span></div><button class="mission-orb" ${open ? `data-mission="${index}"` : 'disabled'} aria-label="${done ? 'Replay' : open ? 'Start' : 'Locked'} mission ${index + 1}: ${mission.title}">${icon}</button><span></span></article>`;
  }).join('');
  renderStats();
}
function setGuide(message, tip) {
  const msg = document.getElementById('guide-message'); if (msg) msg.textContent = message;
  const tipEl = document.getElementById('guide-tip-text'); if (tipEl) tipEl.textContent = tip;
  const mini = document.getElementById('terminal-guide-message'); if (mini) mini.textContent = message;
}
function startMission(index) {
  if (index > firstOpen() || index < 0 || index >= MISSIONS.length) return;
  selectedMission = index; const mission = MISSIONS[index];
  document.getElementById('active-mission-icon').textContent = String(index + 1).padStart(2, '0');
  document.getElementById('active-mission-label').textContent = `MISSION ${String(index + 1).padStart(2, '0')}`;
  document.getElementById('active-mission-title').textContent = mission.title;
  document.getElementById('active-mission-description').textContent = mission.description;
  document.getElementById('active-mission-xp').textContent = `+${mission.reward} XP`;
  document.getElementById('terminal-input').placeholder = `Mission ${index + 1}: enter a command...`;
  setGuide(`Mission ${index + 1}: ${mission.description}`, mission.hint); navigate('terminal');
}
function resolvePath(path) {
  const parts = (path.startsWith('/') ? path : `${state.cwd}/${path}`).split('/'); const result = [];
  for (const part of parts) { if (!part || part === '.') continue; if (part === '..') result.pop(); else result.push(part); }
  return `/${result.join('/')}` || '/';
}
function listDirectory(path, all = false) {
  const dir = resolvePath(path || '.'); if (!DIRS.includes(dir)) return null;
  const names = new Set();
  for (const file of Object.keys(FILES)) {
    if (!file.startsWith(`${dir === '/' ? '' : dir}/`)) continue;
    const rest = file.slice(dir === '/' ? 1 : dir.length + 1).split('/');
    if (rest[0] && (all || !rest[0].startsWith('.'))) names.add(rest[0] + (rest.length > 1 ? '/' : ''));
  }
  for (const folder of DIRS) {
    if (folder === dir || folder === '/') continue;
    if (!folder.startsWith(`${dir === '/' ? '' : dir}/`)) continue;
    const rest = folder.slice(dir === '/' ? 1 : dir.length + 1).split('/');
    if (rest[0] && (all || !rest[0].startsWith('.'))) names.add(rest[0] + '/');
  }
  if (all && dir === HOME) names.add('.ethics.txt');
  return [...names].sort().join('   ') || '(empty directory)';
}
function parseCommand(raw) {
  const matches = raw.match(/(?:"([^"]*)"|'([^']*)'|(\S+))/g) || [];
  return matches.map(token => { const quoted = token.match(/^(?:"([^"]*)"|'([^']*)')$/); return quoted ? (quoted[1] ?? quoted[2]) : token; });
}
function commandResult(raw) {
  const parts = parseCommand(raw); const name = parts.shift(); if (!name) return { text: '' };
  if (name === 'pwd') return { text: state.cwd };
  if (name === 'ls') {
    const all = parts.includes('-la') || parts.includes('-al') || parts.includes('-a');
    const target = parts.find(p => !p.startsWith('-')) || '.'; const path = resolvePath(target); const text = listDirectory(path, all);
    if (text === null) return { text: `ls: cannot access '${target}': No such directory`, error: true };
    if (!all) return { text };
    const names = text.split('   ').filter(Boolean);
    return { text: `total ${names.length + 2}\ndrwxr-xr-x  learner learner  .\ndrwxr-xr-x  learner learner  ..\n${names.map(n => `${n.endsWith('/') ? 'drwxr-xr-x' : '-rw-r--r--'}  learner learner  ${n}`).join('\n')}` };
  }
  if (name === 'cd') {
    const target = parts[0] || HOME; const path = target === '~' ? HOME : resolvePath(target);
    if (!DIRS.includes(path)) return { text: `cd: no such directory: ${target}`, error: true };
    state.cwd = path; save(); updatePrompt(); return { text: '' };
  }
  if (name === 'cat') {
    if (!parts.length) return { text: 'cat: please provide a file name', error: true };
    const path = resolvePath(parts[0]); if (!(path in FILES)) return { text: `cat: ${parts[0]}: no such file`, error: true };
    return { text: FILES[path], action: { name, path } };
  }
  if (name === 'grep') {
    const needle = parts[0], target = parts[1];
    if (!needle || !target) return { text: 'Usage: grep "word" file', error: true };
    const path = resolvePath(target), content = FILES[path]; if (content === undefined) return { text: `grep: ${target}: no such file`, error: true };
    const lines = content.split('\n').map((line, index) => ({ line, index: index + 1 })).filter(entry => entry.line.toLowerCase().includes(needle.toLowerCase()));
    return { text: lines.length ? lines.map(entry => `${entry.index}:${entry.line}`).join('\n') : '(no matches)', action: { name, path, matched: lines.length > 0, matchText: lines.map(x => x.line).join('\n') } };
  }
  if (name === 'firewall' && parts[0] === 'block') {
    if (!bossActive || bossStage !== 1) return { text: 'No active firewall drill. Start the DEFEND THE SYSTEM simulation first.', error: true };
    if (parts[1] !== ATTACK_IP) return { text: 'That address is not the suspicious training IP. Check the auth log first.', error: true };
    return { text: `Simulated firewall rule added: ${ATTACK_IP} blocked in this virtual lab.`, action: { boss: 1 } };
  }
  if (name === 'quarantine') {
    if (!bossActive || bossStage !== 2) return { text: 'No active file-quarantine drill. Complete the previous defense stage first.', error: true };
    if (resolvePath(parts[0] || '') !== QUARANTINE_FILE) return { text: 'That is not the flagged training sample. Check the active mission card.', error: true };
    return { text: 'Training sample isolated in the virtual quarantine. No real file was touched.', action: { boss: 2 } };
  }
  if (name === 'enable' && parts[0] === '2fa') {
    if (!bossActive || bossStage !== 3) return { text: 'No active account-protection drill. Complete the previous defense stage first.', error: true };
    return { text: 'Two-factor authentication enabled for the simulated learner account.', action: { boss: 3 } };
  }
  if (name === 'clear') return { clear: true };
  if (name === 'help') return { text: 'Supported virtual commands:\n  ls [-la] [folder]    List simulated files\n  cd [folder]          Change virtual directory\n  pwd                  Print current directory\n  cat <file>           Read a simulated text file\n  grep "word" <file>   Search a simulated text file\n  clear                Clear terminal output\n\nBoss drill (only while active): firewall block <training IP>\n  quarantine <training file>\n  enable 2fa\n\nThis terminal cannot execute system commands or access the network.' };
  return { text: `Command not available in this learning terminal: ${name}. Type help to see supported commands.`, error: true, invalid: true };
}
function appendLine(text, className = 'term-response') {
  const output = document.getElementById('terminal-output'); const line = document.createElement('div');
  line.className = `term-line ${className}`; line.textContent = text; output.appendChild(line); output.scrollTop = output.scrollHeight;
}
function updatePrompt() {
  const prompt = document.getElementById('prompt-path'); if (prompt) prompt.textContent = `:${state.cwd === HOME ? '~' : state.cwd.replace(HOME, '~')}$`;
}
function celebrate(index) {
  if (completed(index)) { setGuide('Nicely done! You already earned XP for this mission. Replay it anytime to practice.', 'Try the next glowing mission on your path.'); return; }
  state.completed.push(index); state.completed.sort((a, b) => a - b); state.xp += MISSIONS[index].reward; state.hearts = Math.min(5, state.hearts + 1); state.lastPlayed = TODAY; save(); renderPath();
  appendLine(`\nMission complete! +${MISSIONS[index].reward} XP ✨`, 'term-success');
  const next = index < MISSIONS.length - 1;
  setGuide(next ? `Brilliant work! You finished mission ${index + 1}. Your next mission is ready.` : 'You did it! All five beginner missions complete. Your defensive boss battle is waiting!', next ? MISSIONS[index + 1].hint : 'Try DEFEND THE SYSTEM when you are ready for a bigger challenge.');
  if (next) setTimeout(() => startMission(index + 1), 1100);
}
function completeBossStage(stage, text) {
  if (!bossActive || stage !== bossStage) return;
  appendLine(text, 'term-success');
  const row = document.querySelector(`.boss-stage[data-stage="${stage}"]`); if (row) { row.classList.remove('active'); row.classList.add('done'); row.querySelector('.stage-check').textContent = '✓'; }
  bossStage += 1; state.boss.stage = bossStage; updateBossUI(); save();
  if (bossStage === 4) winBoss();
  else {
    const next = document.querySelector(`.boss-stage[data-stage="${bossStage}"]`); if (next) next.classList.add('active');
    const prompts = ['Now block the address you found: firewall block 203.0.113.42', 'Next, isolate the flagged sample with the quarantine command.', 'Final step: enable 2FA for the learner account.'];
    document.getElementById('boss-status').textContent = prompts[bossStage - 1];
    document.getElementById('boss-action-note').textContent = prompts[bossStage - 1];
    setGuide('Good defense! One stage at a time. The boss panel shows the next safe command.', prompts[bossStage - 1]);
  }
}
function updateBossUI() {
  document.getElementById('boss-timer').textContent = `${String(Math.floor(bossSeconds / 60)).padStart(2, '0')}:${String(bossSeconds % 60).padStart(2, '0')}`;
  document.getElementById('integrity-text').textContent = `${bossIntegrity}%`;
  const bar = document.getElementById('integrity-bar'); bar.style.width = `${bossIntegrity}%`; bar.classList.toggle('damaged', bossIntegrity < 50);
  document.getElementById('start-boss').disabled = bossActive;
  document.getElementById('start-boss').textContent = bossActive ? 'Simulation running…' : state.boss.won ? '✓ Battle complete' : '▶ Start simulation';
}
function startBoss() {
  if (bossActive) return;
  if (state.boss.won) { setGuide('You already earned your Cyber Defender badge! Reset the drill if you want to practice again.', 'Safety skills are worth repeating.'); return; }
  bossActive = true; bossSeconds = BOSS_DURATION; bossIntegrity = 100; bossStage = 0; state.boss.active = true; state.boss.stage = 0; save();
  document.querySelectorAll('.boss-stage').forEach((el, i) => { el.classList.toggle('active', i === 0); el.classList.remove('done'); el.querySelector('.stage-check').textContent = String(i + 1); });
  document.getElementById('boss-status').textContent = 'ShadowByte is attempting logins in the simulated environment. Find the suspicious IP!';
  document.getElementById('boss-action-note').textContent = 'First: grep "failed" /var/log/auth.log';
  updateBossUI(); navigate('boss');
  appendLine('Boss drill started. This is a safe, fictional simulation.', 'term-hint');
  bossTimer = setInterval(() => {
    if (!bossActive) return;
    bossSeconds -= 1; bossIntegrity = Math.max(0, Math.floor(bossSeconds / BOSS_DURATION * 100)); updateBossUI();
    if (bossSeconds <= 0) failBoss();
  }, 1000);
  setGuide('Boss battle started! First, search the virtual authentication log for failed attempts.', 'Run grep "failed" /var/log/auth.log in the practice terminal.');
}
function stopBossTimer() { if (bossTimer) clearInterval(bossTimer); bossTimer = null; }
function failBoss() {
  stopBossTimer(); bossActive = false; state.boss.active = false; state.boss.stage = 0; state.hearts = Math.max(0, state.hearts - 1); save(); renderStats();
  document.getElementById('boss-status').textContent = 'The drill timer expired. No real system was affected; you can reset and retry.';
  document.getElementById('boss-action-note').textContent = state.hearts ? `Try again when ready · ${state.hearts} hearts left` : 'Hearts refill to five when you return on another day.';
  document.querySelectorAll('.boss-stage').forEach((el, i) => { el.classList.toggle('active', i === 0); el.classList.remove('done'); el.querySelector('.stage-check').textContent = String(i + 1); });
  updateBossUI(); setGuide('That round is over, but you can try again! Review the hints and take it step by step.', 'Start the simulation again whenever you are ready.');
}
function resetBoss() {
  stopBossTimer(); bossActive = false; bossSeconds = BOSS_DURATION; bossIntegrity = 100; bossStage = 0; state.boss = { stage: 0, active: false, won: state.boss.won }; save();
  document.querySelectorAll('.boss-stage').forEach((el, i) => { el.classList.toggle('active', i === 0); el.classList.remove('done'); el.querySelector('.stage-check').textContent = String(i + 1); });
  document.getElementById('boss-status').textContent = state.boss.won ? 'ShadowByte was stopped. You earned the Cyber Defender badge!' : 'The drill is ready. Start when you are.';
  document.getElementById('boss-action-note').textContent = 'All events happen only in this browser simulation.'; updateBossUI();
}
function winBoss() {
  stopBossTimer(); bossActive = false; state.boss = { stage: 4, active: false, won: true }; state.xp += 100; state.hearts = 5; state.lastPlayed = TODAY; save(); renderStats();
  document.getElementById('boss-status').textContent = 'ShadowByte stopped. Virtual system secured!'; document.getElementById('boss-action-note').textContent = '+100 XP · Cyber Defender badge earned'; updateBossUI();
  document.getElementById('victory-modal').hidden = false; launchConfetti();
  setGuide('Incredible defense! You spotted the log clue, blocked the training IP, quarantined the sample, and secured the account.', 'You earned the Cyber Defender badge and 100 XP!');
}
function launchConfetti() {
  const layer = document.getElementById('confetti-layer'); layer.innerHTML = '';
  const colors = ['#c8f169', '#f3a57d', '#a990e8', '#82c8d0', '#f3d16f'];
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('i'); piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`; piece.style.setProperty('--piece-color', colors[i % colors.length]);
    piece.style.setProperty('--drift', `${Math.random() * 180 - 90}px`); piece.style.setProperty('--rotation', `${Math.random() * 180}deg`);
    piece.style.animationDelay = `${Math.random() * .7}s`; layer.appendChild(piece);
  }
  setTimeout(() => { layer.innerHTML = ''; }, 4000);
}
function runCommand(raw) {
  const input = (raw || '').trim(); if (!input) return;
  if (/^clear\s*$/.test(input)) { document.getElementById('terminal-output').innerHTML = ''; return; }
  appendLine(`learner@kai-lab:${state.cwd === HOME ? '~' : state.cwd.replace(HOME, '~')}$ ${input}`, 'term-command');
  const result = commandResult(input);
  if (result.clear) { document.getElementById('terminal-output').innerHTML = ''; return; }
  if (result.text) appendLine(result.text, result.error ? 'term-error' : 'term-response');
  if (result.invalid) {
    state.hearts = Math.max(0, state.hearts - 1); save(); renderStats();
    setGuide(state.hearts ? `That command isn't supported here. No worries—mistakes help us learn. ${state.hearts} hearts left.` : 'Out of hearts for now. Hearts refill to five when you return on another day.', 'Use only the safe commands listed above.');
  }
  if (result.action?.boss !== undefined) completeBossStage(result.action.boss, result.text);
  if (result.action?.name && MISSIONS[selectedMission].complete(state, { ...result.action, name: parseCommand(input)[0], args: parseCommand(input).slice(1) })) celebrate(selectedMission);
  if (result.action?.name === 'grep' && bossActive && bossStage === 0 && result.action.path === '/var/log/auth.log' && result.action.matched && result.action.matchText.includes(ATTACK_IP)) {
    completeBossStage(0, `Suspicious login source identified: ${ATTACK_IP}. This is a reserved example IP used only in the simulation.`);
  }
  save();
}
function showHint() {
  const hint = MISSIONS[selectedMission].hint; setGuide(`Here's a hint for mission ${selectedMission + 1}: ${hint}`, 'Take your time. You can ask for a hint whenever you need one.');
  appendLine(`Byte's hint: ${hint}`, 'term-hint');
}
document.addEventListener('click', event => {
  const target = event.target.closest('[data-view], [data-mission]'); if (!target) return;
  if (target.dataset.mission !== undefined) { startMission(Number(target.dataset.mission)); return; }
  if (target.dataset.view) { event.preventDefault(); navigate(target.dataset.view); }
});
document.getElementById('terminal-form').addEventListener('submit', event => {
  event.preventDefault(); const input = document.getElementById('terminal-input'); runCommand(input.value); input.value = ''; input.focus();
});
document.getElementById('clear-terminal').addEventListener('click', () => { document.getElementById('terminal-output').innerHTML = ''; document.getElementById('terminal-input').focus(); });
document.getElementById('hint-button').addEventListener('click', showHint);
document.getElementById('terminal-hint').addEventListener('click', showHint);
document.getElementById('start-boss').addEventListener('click', startBoss);
document.getElementById('reset-boss').addEventListener('click', resetBoss);
document.getElementById('close-victory').addEventListener('click', () => { document.getElementById('victory-modal').hidden = true; navigate('home'); });
document.getElementById('victory-modal').addEventListener('click', event => { if (event.target.id === 'victory-modal') { event.currentTarget.hidden = true; navigate('home'); } });
document.addEventListener('keydown', event => { if (event.key === 'Escape') document.getElementById('victory-modal').hidden = true; });
renderPath(); updatePrompt(); updateBossUI();
const initialView = location.hash.slice(1);
if (views.includes(initialView)) navigate(initialView); else navigate('home');
