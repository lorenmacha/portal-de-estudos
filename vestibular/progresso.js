const tasks = Array.from(document.querySelectorAll('input[type="checkbox"]'));
const key = 'vestibular:progresso:' + location.pathname;
function refresh() {
  const done = tasks.filter(task => task.checked).length;
  document.querySelector('#progresso').textContent = done + ' de ' + tasks.length + ' etapas concluídas';
  const bar = document.querySelector('progress');
  bar.max = tasks.length;
  bar.value = done;
}
try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  tasks.forEach(task => { task.checked = saved.includes(task.value); });
} catch {}
tasks.forEach(task => task.addEventListener('change', () => {
  refresh();
  try {
    localStorage.setItem(key, JSON.stringify(tasks.filter(item => item.checked).map(item => item.value)));
  } catch {}
}));
refresh();
