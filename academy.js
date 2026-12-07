const THEME_XP = { kali: 40, matrix: 100, synthwave: 180 };
const THEME_NAMES = { kali: 'Kali Blue', matrix: 'Matrix Green', synthwave: 'Synthwave' };
const themeKey = 'kai-arcade-theme-v1';
const bonusKey = 'kai-arcade-bonus-xp-v1';
let selectedCipher = 'caesar';
let phishSolved = false;
let senseiTurn = false;
let recognition = null;
let currentLesson = 'python';
let currentLanguage = 'en';
let challengeSolved = false;
const lessons = {
  python: {
    en: { title: 'Python basics', lesson: 'In Python, a variable gives a name to a value. For example, name = "Ari" stores a short piece of text. The print() function displays information for a person to read.', question: 'Which Python command displays a message?', answers: ['print("Hello")', 'show("Hello")', 'echo Hello'], correct: 0, reply: 'Exactly! print() displays a value. A variable can hold it first, like greeting = "Hello".' },
    hi: { title: 'Python की शुरुआत', lesson: 'Python में variable किसी value को नाम देता है। जैसे name = "Ari" टेक्स्ट को सहेजता है। print() function जानकारी स्क्रीन पर दिखाता है।', question: 'Python में message दिखाने के लिए कौन-सा command है?', answers: ['print("Hello")', 'show("Hello")', 'echo Hello'], correct: 0, reply: 'बिल्कुल! print() किसी value को स्क्रीन पर दिखाता है।' },
    hinglish: { title: 'Python basics', lesson: 'Python mein variable ek value ko naam deta hai. Jaise name = "Ari" text store karta hai. print() function information screen par dikhata hai.', question: 'Python mein message show karne ke liye kaunsa command use hota hai?', answers: ['print("Hello")', 'show("Hello")', 'echo Hello'], correct: 0, reply: 'Bilkul! print() value ko screen par display karta hai.' },
    es: { title: 'Fundamentos de Python', lesson: 'En Python, una variable da un nombre a un valor. Por ejemplo, name = "Ari" guarda texto. La función print() muestra información en pantalla.', question: '¿Qué comando de Python muestra un mensaje?', answers: ['print("Hello")', 'show("Hello")', 'echo Hello'], correct: 0, reply: '¡Exacto! print() muestra un valor en pantalla.' }
  },
  javascript: {
    en: { title: 'JavaScript basics', lesson: 'JavaScript can store information in a variable. const score = 10 creates a value that should not be reassigned. console.log(score) prints it in the developer console.', question: 'Which line prints score in JavaScript?', answers: ['console.log(score)', 'print(score)', 'display.score'], correct: 0, reply: 'Right! console.log() writes a value to the developer console.' },
    hi: { title: 'JavaScript की शुरुआत', lesson: 'JavaScript में variable जानकारी रखता है। const score = 10 एक value बनाता है। console.log(score) उसे developer console में दिखाता है।', question: 'JavaScript में score दिखाने के लिए कौन-सी line है?', answers: ['console.log(score)', 'print(score)', 'display.score'], correct: 0, reply: 'सही! console.log() value को developer console में दिखाता है।' },
    hinglish: { title: 'JavaScript basics', lesson: 'JavaScript mein variable information store karta hai. const score = 10 ek value banata hai. console.log(score) usse developer console mein show karta hai.', question: 'JavaScript mein score print karne ke liye kaunsi line use hogi?', answers: ['console.log(score)', 'print(score)', 'display.score'], correct: 0, reply: 'Sahi! console.log() value ko developer console mein show karta hai.' },
    es: { title: 'Fundamentos de JavaScript', lesson: 'JavaScript puede guardar información en una variable. const score = 10 crea un valor. console.log(score) lo muestra en la consola de desarrollo.', question: '¿Qué línea muestra score en JavaScript?', answers: ['console.log(score)', 'print(score)', 'display.score'], correct: 0, reply: '¡Correcto! console.log() escribe un valor en la consola.' }
  },
  safety: {
    en: { title: 'Cyber safety', lesson: 'Security practice starts with permission. Only test systems you own or have clear authorization to assess. A suspicious email may use urgency, an unfamiliar sender, and a mismatched link.', question: 'Before testing someone else’s system, what do you need?', answers: ['Explicit permission', 'A clever username', 'A faster computer'], correct: 0, reply: 'Exactly. Get clear permission and agree on scope before any testing.' },
    hi: { title: 'साइबर सुरक्षा', lesson: 'सुरक्षा अभ्यास permission से शुरू होता है। केवल अपने सिस्टम या स्पष्ट अनुमति वाले सिस्टम पर ही अभ्यास करें। संदिग्ध ईमेल में जल्दबाज़ी, अनजान sender या गलत link हो सकता है।', question: 'किसी और के सिस्टम को test करने से पहले क्या चाहिए?', answers: ['स्पष्ट अनुमति', 'एक अच्छा username', 'तेज़ computer'], correct: 0, reply: 'बिल्कुल। Testing से पहले स्पष्ट अनुमति और scope तय करें।' },
    hinglish: { title: 'Cyber safety', lesson: 'Security practice permission se start hoti hai. Sirf apne systems ya clearly authorized systems par practice karo. Suspicious email mein urgency, unknown sender ya mismatched link ho sakta hai.', question: 'Kisi aur ka system test karne se pehle kya zaroori hai?', answers: ['Clear permission', 'Clever username', 'Fast computer'], correct: 0, reply: 'Exactly. Testing se pehle clear permission aur scope agree karo.' },
    es: { title: 'Seguridad digital', lesson: 'La práctica de seguridad empieza con permiso. Prueba solo sistemas propios o con autorización clara. Un correo sospechoso puede usar urgencia, un remitente desconocido o un enlace engañoso.', question: '¿Qué necesitas antes de probar el sistema de otra persona?', answers: ['Permiso explícito', 'Un nombre de usuario ingenioso', 'Un ordenador más rápido'], correct: 0, reply: 'Exacto. Obtén permiso claro y acuerda el alcance antes de probar.' }
  }
};
const speechLocales = { en: 'en-US', hi: 'hi-IN', hinglish: 'en-IN', es: 'es-ES' };
const uiCopy = {
  en: { turn: 'YOUR TURN TO SPEAK', teaching: 'Teaching', ask: 'I’ve explained the idea. Now answer this question:', listen: 'Listening… speak now', unavailable: 'Speech recognition is not available here. You can type your answer instead.', student: 'Your answer', correct: 'Great answer! You got it.', retry: 'Good try. Choose an option in the quick challenge, or ask me to explain again.', ready: 'I’m ready when you are.' },
  hi: { turn: 'अब आपकी बारी है', teaching: 'सिखा रहा हूँ', ask: 'अब इस सवाल का जवाब दीजिए:', listen: 'सुन रहा हूँ… बोलिए', unavailable: 'इस browser में speech recognition उपलब्ध नहीं है। आप जवाब टाइप कर सकते हैं।', student: 'आपका जवाब', correct: 'बहुत बढ़िया! सही जवाब।', retry: 'अच्छी कोशिश। Quick challenge में विकल्प चुनें या फिर से समझाने को कहें।', ready: 'जब आप तैयार हों, जवाब दीजिए।' },
  hinglish: { turn: 'YOUR TURN TO SPEAK', teaching: 'Teaching', ask: 'Ab is question ka answer do:', listen: 'Listening… ab bolo', unavailable: 'Is browser mein speech recognition available nahi hai. Aap answer type kar sakte ho.', student: 'Your answer', correct: 'Great! Bilkul sahi jawab.', retry: 'Good try! Quick challenge mein option choose karo, ya dobara explain karne ko bolo.', ready: 'Jab ready ho, answer do.' },
  es: { turn: 'TU TURNO PARA HABLAR', teaching: 'Enseñando', ask: 'Ya expliqué la idea. Ahora responde esta pregunta:', listen: 'Escuchando… habla ahora', unavailable: 'El reconocimiento de voz no está disponible aquí. Puedes escribir tu respuesta.', student: 'Tu respuesta', correct: '¡Muy bien! Es correcto.', retry: 'Buen intento. Elige una opción del reto o pídeme otra explicación.', ready: 'Cuando quieras, responde.' }
};
function totalXP() {
  let base = 0;
  try { base = Number(JSON.parse(localStorage.getItem('kai-cyber-quest-v2'))?.xp) || 0; } catch { /* ignore malformed local save */ }
  let bonus = 0; try { bonus = Number(localStorage.getItem(bonusKey)) || 0; } catch { /* private browsing */ }
  return base + bonus;
}
function addBonusXP(amount, source) {
  const current = Number(localStorage.getItem(bonusKey)) || 0;
  localStorage.setItem(bonusKey, String(current + amount));
  const display = document.getElementById('xp-count'); if (display) display.textContent = `${totalXP()} XP`;
  refreshThemes();
  const msg = document.getElementById(source); if (msg) msg.dataset.reward = `+${amount} XP earned!`;
}
function refreshThemes() {
  const xp = totalXP(); const label = document.getElementById('theme-xp'); if (label) label.textContent = `${xp} XP`;
  document.querySelectorAll('.theme-choice').forEach(button => {
    const id = button.dataset.theme, unlocked = xp >= THEME_XP[id], selected = document.body.classList.contains(`theme-${id}`);
    button.disabled = !unlocked; button.classList.toggle('unlocked', unlocked); button.classList.toggle('selected', selected);
    const status = document.getElementById(`theme-${id}-status`); if (status) status.textContent = unlocked ? 'Unlocked · select to apply' : `Unlock at ${THEME_XP[id]} XP`;
    const check = button.querySelector('.theme-check'); if (check) check.textContent = selected ? '✓' : unlocked ? '○' : '🔒';
  });
}
function applyTheme(id) {
  if (!THEME_XP[id] || totalXP() < THEME_XP[id]) {
    document.getElementById('theme-message').textContent = `Earn ${Math.max(0, THEME_XP[id] - totalXP())} more XP to unlock ${THEME_NAMES[id]}.`;
    return;
  }
  document.body.classList.remove('theme-kali', 'theme-matrix', 'theme-synthwave');
  document.body.classList.add(`theme-${id}`);
  localStorage.setItem(themeKey, id);
  document.getElementById('theme-message').textContent = `${THEME_NAMES[id]} applied. Your lab, your style!`;
  refreshThemes();
}
function initThemes() {
  try { const saved = localStorage.getItem(themeKey); if (saved && totalXP() >= THEME_XP[saved]) document.body.classList.add(`theme-${saved}`); } catch { /* optional preference */ }
  document.querySelectorAll('.theme-choice').forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.theme)));
  refreshThemes();
  const xp = document.getElementById('xp-count'); if (xp) new MutationObserver(refreshThemes).observe(xp, { childList: true, characterData: true, subtree: true });
}
function passwordScore(value) {
  let score = 0;
  if (value.length >= 12) score++;
  if (value.length >= 16) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  if (/password|qwerty|letmein|123456|admin/i.test(value)) score = Math.min(score, 1);
  return Math.min(5, score);
}
function initPasswordArena() {
  const form = document.getElementById('password-form'), field = document.getElementById('password-entry'), result = document.getElementById('strength-result');
  form.addEventListener('submit', event => {
    event.preventDefault(); const value = field.value;
    if (!value) { result.textContent = 'Enter a sample to see its strength estimate.'; return; }
    const score = passwordScore(value), names = ['Very weak', 'Weak', 'Fair', 'Getting stronger', 'Strong', 'Very strong'];
    const estimate = ['instantly in this toy model', 'a short time in this toy model', 'minutes in this toy model', 'days in this toy model', 'years in this toy model', 'a very long time in this toy model'][score];
    result.innerHTML = `${names[score]} · A rough educational estimate: ${estimate}.<div class="strength-meter" aria-label="Strength ${score} of 5">${[1,2,3,4,5].map(i => `<i class="${i <= score ? 'on' : ''}"></i>`).join('')}</div>`;
    if (score >= 4 && !form.dataset.rewarded) { form.dataset.rewarded = 'yes'; addBonusXP(5, 'strength-result'); result.insertAdjacentText('beforeend', ' · +5 XP for trying the arena!'); }
  });
  document.getElementById('toggle-password').addEventListener('click', event => { const show = field.type === 'password'; field.type = show ? 'text' : 'password'; event.currentTarget.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
}
function initPhishing() {
  document.querySelectorAll('[data-phish-choice]').forEach(button => button.addEventListener('click', () => {
    const feedback = document.getElementById('phish-feedback');
    if (button.dataset.phishChoice === 'phish') {
      feedback.className = 'phish-feedback good'; feedback.textContent = 'Correct! Urgency, a sender/domain that does not match your organization, and an unusual link are warning signs.';
      if (!phishSolved) { phishSolved = true; addBonusXP(15, 'phish-feedback'); feedback.textContent += ' +15 XP!'; }
    } else { feedback.className = 'phish-feedback bad'; feedback.textContent = 'Look closer: urgent threats, unfamiliar sender domains, and unexpected sign-in links are common red flags.'; }
  }));
}
const ciphers = {
  caesar: { clue: 'Decode this Caesar shift (each letter moved forward by 3): FUBHU', answer: 'CYBER', hint: 'Move each letter three places backward in the alphabet.' },
  base64: { clue: 'Decode this Base64 learning phrase: U0FGRSBGSVJT', answer: 'SAFE FIRST', hint: 'Base64 is an encoding, not encryption. The phrase is two short words.' }
};
function renderCipher() {
  document.querySelectorAll('.cipher-tab').forEach(tab => tab.classList.toggle('selected', tab.dataset.cipher === selectedCipher));
  document.getElementById('cipher-challenge').textContent = ciphers[selectedCipher].clue;
  document.getElementById('cipher-answer').value = ''; document.getElementById('cipher-feedback').textContent = ciphers[selectedCipher].hint;
  document.getElementById('cipher-feedback').className = 'cipher-feedback';
}
function initCipher() {
  document.querySelectorAll('.cipher-tab').forEach(tab => tab.addEventListener('click', () => { selectedCipher = tab.dataset.cipher; renderCipher(); }));
  document.getElementById('cipher-form').addEventListener('submit', event => {
    event.preventDefault(); const answer = document.getElementById('cipher-answer').value.trim().toUpperCase().replace(/\s+/g, ' '), feedback = document.getElementById('cipher-feedback');
    if (answer === ciphers[selectedCipher].answer) {
      feedback.className = 'cipher-feedback good'; feedback.textContent = 'Decoded! Nice puzzle solving.';
      const key = `kai-cipher-${selectedCipher}-rewarded`; if (!localStorage.getItem(key)) { localStorage.setItem(key, 'yes'); addBonusXP(10, 'cipher-feedback'); feedback.textContent += ' +10 XP!'; }
    } else { feedback.className = 'cipher-feedback bad'; feedback.textContent = `Not quite. Hint: ${ciphers[selectedCipher].hint}`; }
  });
  renderCipher();
}
function navigateExtra(view) {
  document.querySelectorAll('.view').forEach(section => section.classList.toggle('active-view', section.id === `view-${view}`));
  document.querySelectorAll('.nav-item').forEach(link => link.classList.toggle('active', link.dataset.extraView === view));
  const crumb = document.getElementById('crumb'); if (crumb) crumb.textContent = view === 'arcade' ? 'Cyber Arcade' : 'RoboSensei Academy';
  history.replaceState(null, '', `#${view}`); window.scrollTo({ top: 0, behavior: 'smooth' });
}
function localizeSensei() {
  currentLanguage = document.getElementById('sensei-language').value;
  const lesson = lessons[currentLesson][currentLanguage];
  document.querySelectorAll('.lesson-option').forEach(button => button.classList.toggle('selected', button.dataset.lesson === currentLesson));
  document.getElementById('challenge-question').textContent = lesson.question;
  document.getElementById('challenge-options').innerHTML = lesson.answers.map((answer, i) => `<button class="challenge-option" data-answer="${i}">${answer.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}</button>`).join('');
  document.getElementById('challenge-feedback').textContent = '';
  document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => checkChallenge(Number(button.dataset.answer))));
}
function setRobotState(stateName, text) {
  const stateEl = document.getElementById('robot-state'); stateEl.className = `robot-state ${stateName}`;
  stateEl.querySelector('span').textContent = text;
  document.getElementById('turn-label').textContent = stateName === 'student-turn' ? uiCopy[currentLanguage].turn : stateName === 'teaching' ? uiCopy[currentLanguage].teaching.toUpperCase() : 'TEACHER’S TURN';
  document.getElementById('robot-svg').classList.toggle('robot-speaking', stateName === 'teaching');
}
function appendChat(text, who) {
  const host = document.getElementById('chat-messages'), bubble = document.createElement('div');
  bubble.className = `chat-message ${who}-message`; bubble.textContent = text; host.appendChild(bubble); host.scrollTop = host.scrollHeight;
}
function setStudentTurn() {
  senseiTurn = true; const copy = uiCopy[currentLanguage];
  setRobotState('student-turn', currentLanguage === 'hi' ? 'अब आपकी बारी है' : currentLanguage === 'es' ? 'Tu turno' : currentLanguage === 'hinglish' ? 'Your turn' : 'Your Turn to Speak');
  document.getElementById('chat-input').disabled = false; document.getElementById('send-chat').disabled = false;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  document.getElementById('mic-button').disabled = !Recognition;
  document.getElementById('chat-input').placeholder = copy.ready;
  document.getElementById('chat-foot').textContent = Recognition ? 'Your turn is open. Type an answer or use the microphone.' : copy.unavailable;
  document.getElementById('chat-input').focus();
}
function speakTeacher(text, thenAsk = true) {
  senseiTurn = false; document.getElementById('mic-button').disabled = true; document.getElementById('send-chat').disabled = true; document.getElementById('chat-input').disabled = true;
  setRobotState('teaching', uiCopy[currentLanguage].teaching);
  document.getElementById('robot-speech').textContent = text;
  appendChat(text, 'teacher');
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { setTimeout(() => thenAsk ? setStudentTurn() : setStudentTurn(), 900); return; }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text); utterance.lang = speechLocales[currentLanguage]; utterance.rate = 0.94;
  const voices = synth.getVoices(); const voice = voices.find(item => item.lang.toLowerCase() === utterance.lang.toLowerCase()) || voices.find(item => item.lang.toLowerCase().startsWith(utterance.lang.slice(0, 2)));
  if (voice) utterance.voice = voice;
  utterance.onend = () => { if (thenAsk) { appendChat(lessons[currentLesson][currentLanguage].question, 'teacher'); document.getElementById('robot-speech').textContent = `${text}\n\n${lessons[currentLesson][currentLanguage].question}`; setStudentTurn(); } else setStudentTurn(); };
  utterance.onerror = () => setStudentTurn();
  synth.speak(utterance);
}
function startLesson(id) {
  if (!lessons[id]) return; currentLesson = id; challengeSolved = false; localizeSensei();
  const lesson = lessons[id][currentLanguage];
  document.getElementById('chat-messages').innerHTML = '';
  speakTeacher(`${lesson.title}. ${lesson.lesson} ${uiCopy[currentLanguage].ask} ${lesson.question}`);
}
function checkChallenge(answerIndex) {
  const lesson = lessons[currentLesson][currentLanguage], buttons = document.querySelectorAll('.challenge-option'), feedback = document.getElementById('challenge-feedback');
  buttons.forEach(button => button.classList.remove('correct', 'incorrect'));
  if (answerIndex === lesson.correct) {
    buttons[answerIndex].classList.add('correct'); feedback.textContent = currentLanguage === 'es' ? '¡Correcto! +10 XP' : currentLanguage === 'hi' ? 'सही जवाब! +10 XP' : 'Correct! +10 XP';
    if (!challengeSolved) { challengeSolved = true; addBonusXP(10, 'challenge-feedback'); }
    if (senseiTurn) handleStudentAnswer(lesson.answers[answerIndex], true);
  } else { buttons[answerIndex].classList.add('incorrect'); feedback.textContent = currentLanguage === 'es' ? 'Inténtalo otra vez.' : currentLanguage === 'hi' ? 'फिर से कोशिश करें।' : 'Not quite—try once more.'; }
}
function handleStudentAnswer(answer, correct = null) {
  if (!senseiTurn) return;
  senseiTurn = false; document.getElementById('mic-button').disabled = true; document.getElementById('chat-input').disabled = true; document.getElementById('send-chat').disabled = true;
  const copy = uiCopy[currentLanguage]; appendChat(`${copy.student}: ${answer}`, 'student');
  const isCorrect = correct === true || answer.toLowerCase().includes(lessons[currentLesson][currentLanguage].answers[lessons[currentLesson][currentLanguage].correct].toLowerCase());
  const reply = isCorrect ? lessons[currentLesson][currentLanguage].reply : copy.retry;
  document.getElementById('chat-foot').textContent = 'RoboSensei is replying…'; speakTeacher(`${reply} ${copy.ask} ${lessons[currentLesson][currentLanguage].question}`);
}
function initVoiceChat() {
  document.querySelectorAll('.lesson-option').forEach(button => button.addEventListener('click', () => startLesson(button.dataset.lesson)));
  document.getElementById('sensei-language').addEventListener('change', () => { currentLanguage = document.getElementById('sensei-language').value; localizeSensei(); startLesson(currentLesson); });
  document.getElementById('send-chat').addEventListener('click', () => { const input = document.getElementById('chat-input'); const value = input.value.trim(); if (value && senseiTurn) { input.value = ''; handleStudentAnswer(value); } });
  document.getElementById('chat-input').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); document.getElementById('send-chat').click(); } });
  document.getElementById('mic-button').addEventListener('click', () => {
    if (!senseiTurn) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { document.getElementById('chat-foot').textContent = uiCopy[currentLanguage].unavailable; return; }
    try {
      recognition = new Recognition(); recognition.lang = speechLocales[currentLanguage]; recognition.interimResults = false; recognition.maxAlternatives = 1;
      const mic = document.getElementById('mic-button'); mic.disabled = true; mic.classList.add('listening'); document.getElementById('chat-foot').textContent = uiCopy[currentLanguage].listen;
      recognition.onresult = event => handleStudentAnswer(event.results[0][0].transcript);
      recognition.onerror = () => { mic.disabled = false; mic.classList.remove('listening'); document.getElementById('chat-foot').textContent = 'Could not hear that. Try again or type your answer.'; };
      recognition.onend = () => { mic.classList.remove('listening'); if (senseiTurn) mic.disabled = false; };
      recognition.start();
    } catch { document.getElementById('chat-foot').textContent = 'Microphone could not start. Check browser permission or type your answer.'; document.getElementById('mic-button').disabled = false; }
  });
  localizeSensei();
}
function initExtraNavigation() {
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-extra-view]'); if (!target) return;
    event.preventDefault(); const view = target.dataset.extraView; navigateExtra(view);
    if (view === 'robosensei' && document.getElementById('chat-messages').childElementCount === 0) startLesson(currentLesson);
  });
  const hash = location.hash.slice(1);
  if (hash === 'arcade' || hash === 'robosensei') navigateExtra(hash);
}
function init() {
  initThemes(); initPasswordArena(); initPhishing(); initCipher(); initVoiceChat(); initExtraNavigation();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
