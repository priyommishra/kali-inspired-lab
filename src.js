const views = ['home', 'terminal', 'labs', 'toolkit', 'ethics'];
const labels = { home: 'Overview', terminal: 'Terminal', labs: 'Learning labs', toolkit: 'Toolkit', ethics: 'Code of ethics' };

function navigate(view) {
  if (!views.includes(view)) view = 'home';
  document.querySelectorAll('.view').forEach(section => section.classList.toggle('active-view', section.id === `view-${view}`));
  document.querySelectorAll('.nav-item').forEach(link => link.classList.toggle('active', link.dataset.view === view));
  const crumb = document.getElementById('crumb');
  if (crumb) crumb.textContent = labels[view];
  const main = document.querySelector('.main');
  if (main) main.id = view;
  history.replaceState(null, '', `#${view}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-goto], [data-view], [data-command]');
  if (!target) return;
  if (target.dataset.command) {
    event.preventDefault();
    runCommand(target.dataset.command);
    return;
  }
  const view = target.dataset.goto || target.dataset.view;
  if (view) {
    event.preventDefault();
    navigate(view);
  }
});

const helpText = 'Available practice commands:\n  help      Show this guide\n  whoami    Display the simulated learner\n  pwd       Show the simulated directory\n  ls        List practice files\n  cat       Read a sample learning note (e.g. cat welcome.txt)\n  date      Show the current date\n\nThis terminal is a simulation. Commands never execute on your device.';
const responses = {
  help: helpText,
  whoami: 'learner (simulated user)',
  pwd: '/home/learner (simulated workspace)',
  ls: 'welcome.txt   notes/   practice/\n\nThese are fictional files in the learning simulation.',
  date: () => new Date().toLocaleString(),
  'cat welcome.txt': 'Welcome to KAI Lab!\nLearn at your own pace, respect system owners, and only test with explicit permission.\n\nTip: type help to see all available simulated commands.',
  'cat notes/ethics.txt': 'THE SAFE PRACTICE CHECKLIST\n1. Get explicit permission.\n2. Agree on a clear scope.\n3. Minimize impact and protect data.\n4. Report findings responsibly.'
};
function runCommand(raw) {
  const input = (raw || '').trim();
  if (!input) return;
  const output = document.getElementById('terminal-output');
  if (!output) return;
  const commandLine = document.createElement('div');
  commandLine.className = 'term-line';
  const prompt = document.createElement('span');
  prompt.className = 'term-command';
  prompt.textContent = `learner@kai-lab:~$ ${input}`;
  commandLine.appendChild(prompt);
  output.appendChild(commandLine);
  const result = document.createElement('div');
  result.className = 'term-line term-response';
  const key = input.replace(/\s+/g, ' ');
  if (Object.prototype.hasOwnProperty.call(responses, key)) {
    result.textContent = typeof responses[key] === 'function' ? responses[key]() : responses[key];
  } else {
    result.classList.add('term-error');
    result.textContent = `Command not available in safe simulation: ${input.split(/\s+/)[0]}. Type "help" for practice commands.`;
  }
  output.appendChild(result);
  output.scrollTop = output.scrollHeight;
}

const form = document.getElementById('terminal-form');
if (form) form.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.getElementById('terminal-input');
  runCommand(input.value);
  input.value = '';
});
const clearButton = document.getElementById('clear-terminal');
if (clearButton) clearButton.addEventListener('click', () => {
  const output = document.getElementById('terminal-output');
  output.innerHTML = '<div class="term-welcome">Terminal cleared. This remains a safe simulation.<br/>Type <b>help</b> to see available practice commands.</div>';
});
document.querySelectorAll('.quick-commands [data-command]').forEach(button => button.addEventListener('click', () => runCommand(button.dataset.command)));
const initialView = location.hash.slice(1);
if (views.includes(initialView)) navigate(initialView);
