let calcExpression = "";
let zoomModes = {}; 
let zoomPositions = {};

function roll(sides) {
  const btn = document.getElementById(`w${sides}`);
  if (!isNaN(btn.innerText)) { btn.innerText = `W ${sides}`; btn.classList.remove('crit'); return; }
  btn.classList.add('rolling');
  let counter = 0;
  const interval = setInterval(() => {
    btn.innerText = Math.floor(Math.random() * sides) + 1;
    if (++counter >= 10) {
      clearInterval(interval);
      btn.classList.remove('rolling');
      const res = Math.floor(Math.random() * sides) + 1;
      btn.innerText = res;
      if (res === sides) btn.classList.add('crit');
    }
  }, 50);
}

function resetDice() {
  ["20", "8", "6"].forEach(s => {
    const btn = document.getElementById(`w${s}`);
    btn.innerText = `W ${s}`;
    btn.classList.remove('crit', 'rolling');
  });
}

function handleImageClick(id, event) {
  const box = id === 'uni' ? document.getElementById('uni-image-area') : document.getElementById(`box-${id}`);
  const img = box.querySelector('img');

  if (!img) {
    if (id === 'uni') document.getElementById('uni-file').click();
    else document.getElementById(`input-${id}`).click();
    return;
  }

  if (zoomModes[id] && !box.classList.contains('zoomed')) {
    const rect = box.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    
    box.classList.add('zoomed');
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = "scale(1.61)"; // 1.5 + 7.5% ca. 1.61
    initSwipe(box, id);
  }
}

function toggleZoomMode(id) {
  const btn = id === 'uni' ? document.getElementById('uni-zoom-btn') : document.getElementById(`zbtn-${id}`);
  const box = id === 'uni' ? document.getElementById('uni-image-area') : document.getElementById(`box-${id}`);
  const img = box.querySelector('img');

  if (!zoomModes[id]) {
    zoomModes[id] = true;
    btn.classList.add('active');
    box.classList.add('zoom-active');
  } else {
    zoomModes[id] = false;
    btn.classList.remove('active');
    box.classList.remove('zoom-active', 'zoomed');
    box.onmousedown = null;
    if(img) img.style.transform = "scale(1) translate(0,0)";
  }
}

function initSwipe(el, id) {
  let isDown = false, sx, sy, x = 0, y = 0;
  const img = el.querySelector('img');
  
  el.onmousedown = (e) => {
    if (!el.classList.contains('zoomed')) return;
    isDown = true;
    sx = e.pageX - x; sy = e.pageY - y;
    e.preventDefault();
  };
  window.addEventListener('mouseup', () => isDown = false);
  el.onmousemove = (e) => {
    if (!isDown || !el.classList.contains('zoomed')) return;
    x = e.pageX - sx; y = e.pageY - sy;
    img.style.transform = `scale(1.61) translate(${x/2}px, ${y/2}px)`;
  };
}

function handleFile(id, event) {
  const file = event.target.files[0];
  if (file && file.type.startsWith("image/")) {
    const url = URL.createObjectURL(file);
    document.getElementById(`preview-${id}`).innerHTML = `<img src="${url}">`;
  }
}

function handleUniFile(event) {
  const file = event.target.files[0];
  if (file && file.type.startsWith("image/")) {
    const url = URL.createObjectURL(file);
    document.getElementById('uni-preview').innerHTML = `<img src="${url}">`;
  }
}

function setUniMode(mode) {
  const imgArea = document.getElementById('uni-image-area'), textArea = document.getElementById('uni-text'), zBtn = document.getElementById('uni-zoom-btn');
  if (mode === 'image') { imgArea.classList.remove('hidden'); textArea.classList.add('hidden'); zBtn.classList.remove('hidden'); }
  else { imgArea.classList.add('hidden'); textArea.classList.remove('hidden'); zBtn.classList.add('hidden'); }
}

function resetBox(id) {
  const box = document.getElementById(`box-${id}`);
  zoomModes[id] = false;
  box.classList.remove('zoomed', 'zoom-active');
  document.getElementById(`zbtn-${id}`).classList.remove('active');
  document.getElementById(`preview-${id}`).innerHTML = "Click to Upload Image";
  document.getElementById(`input-${id}`).value = "";
}

function resetText(id) { document.getElementById(`note-${id}`).value = ""; }

function resetUni() {
  const area = document.getElementById('uni-image-area');
  zoomModes['uni'] = false;
  area.classList.remove('zoomed', 'zoom-active');
  document.getElementById('uni-zoom-btn').classList.remove('active');
  document.getElementById('uni-preview').innerHTML = "Choose Mode or Upload";
  document.getElementById('uni-text').value = "";
}

function calcPress(val) {
  const d = document.getElementById('calc-display');
  if (val === '=') {
    try { calcExpression = Function('"use strict";return (' + calcExpression + ')')().toString(); d.innerText = calcExpression; }
    catch { d.innerText = "Error"; calcExpression = ""; }
  } else { calcExpression += val; d.innerText = calcExpression; }
}

function resetCalc() { calcExpression = ""; document.getElementById('calc-display').innerText = "0"; }

function saveArchive() {
  html2canvas(document.getElementById('capture-area'), {backgroundColor: "#0f0f0f", scale: 2, useCORS: true}).then(canvas => {
    const link = document.createElement('a');
    link.download = 'Archive.png'; link.href = canvas.toDataURL(); link.click();
  });
}

function resetAll() {
  if(confirm("Everything will be cleared. Continue?")) {
    for(let i=1; i<=4; i++) { resetBox(i); resetText(i); }
    resetDice(); resetCalc(); resetUni();
  }
}