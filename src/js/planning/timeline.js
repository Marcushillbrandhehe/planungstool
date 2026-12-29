// Am Rechner kann eine Aufgabe direkt auf eine freie Zeit gezogen werden.
// Auch beim Ziehen prüft derselbe Dialog Dauer, Termine und Überschneidungen.
let gridDrag=null;
function bindGridDrag() {
  const grid=g$('day-grid');
  function clear() {
    gridDrag=null;
    grid.querySelectorAll('.dg-drop').forEach(el=>el.classList.remove('dg-drop'));
  }
  grid.addEventListener('dragstart',e=>{
    const button=e.target.closest('button[draggable=true]');
    const task=button && dkOpen(dkey()).find(x=>x.id===button.dataset.id);
    if (!task || S.timer || dkey()<today()) return;
    gridDrag={task,k:dkey()};
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('text/plain',task.title);
  });
  const slot=e=>gridDrag && gridDrag.k===dkey() && e.target.closest('[data-act="grid-slot"]');
  grid.addEventListener('dragover',e=>{
    const b=slot(e);
    if (!b) return;
    e.preventDefault(); e.dataTransfer.dropEffect='move';
    b.classList.add('dg-drop');
  });
  grid.addEventListener('dragleave',e=>{
    const b=slot(e);
    if (b && !b.contains(e.relatedTarget)) b.classList.remove('dg-drop');
  });
  grid.addEventListener('drop',e=>{
    const b=slot(e), source=gridDrag;
    clear();
    if (!b || S.timer || !dkOpen(dkey()).includes(source.task)) return;
    e.preventDefault();
    gridTaskSheet(source.task,+b.dataset.a,+b.dataset.z);
  });
  document.addEventListener('dragend',clear);
  window.addEventListener('blur',clear);
}
