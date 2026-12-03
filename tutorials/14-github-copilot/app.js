"use strict";
const names=['Kick','Snare','Hat','Bass'];let pattern=names.map(()=>Array(16).fill(false)),step=0,timer=null,audio;
const grid=document.querySelector('#grid'),play=document.querySelector('#play'),tempo=document.querySelector('#tempo');
const buttons=names.map((name,r)=>{const row=document.createElement('div');row.className='row';const label=document.createElement('span');label.textContent=name;row.append(label);grid.append(row);return Array.from({length:16},(_,c)=>{const b=document.createElement('button');b.className='step';b.setAttribute('aria-label',`${name}, step ${c+1}`);b.setAttribute('aria-pressed','false');b.onclick=()=>{pattern[r][c]=!pattern[r][c];b.setAttribute('aria-pressed',pattern[r][c]);};row.append(b);return b;});});
function sound(row,t){const gain=audio.createGain();gain.connect(audio.destination);gain.gain.setValueAtTime(.22,t);gain.gain.exponentialRampToValueAtTime(.001,t+.15);if(row===1||row===2){const buf=audio.createBuffer(1,audio.sampleRate*.15,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;const source=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.type='highpass';filter.frequency.value=row===2?7000:1000;source.buffer=buf;source.connect(filter);filter.connect(gain);source.start(t);}else{const osc=audio.createOscillator();osc.type=row===3?'triangle':'sine';osc.frequency.setValueAtTime(row===3?110:150,t);osc.frequency.exponentialRampToValueAtTime(row===3?55:40,t+.14);osc.connect(gain);osc.start(t);osc.stop(t+.16);}}
function tick(){buttons.forEach((row,r)=>row.forEach((b,c)=>{b.classList.toggle('current',c===step);if(c===step&&pattern[r][c])sound(r,audio.currentTime);}));step=(step+1)%16;timer=setTimeout(tick,60000/Number(tempo.value)/4);}
play.onclick=async()=>{if(timer!==null){clearTimeout(timer);timer=null;play.textContent='Play';buttons.flat().forEach(b=>b.classList.remove('current'));document.querySelector('#status').textContent='Paused.';return;}audio??=new AudioContext();await audio.resume();play.textContent='Pause';document.querySelector('#status').textContent='Loop playing.';tick();};
tempo.oninput=()=>document.querySelector('#bpm').textContent=tempo.value+' BPM';
function sync(){buttons.forEach((row,r)=>row.forEach((b,c)=>b.setAttribute('aria-pressed',pattern[r][c])));}
document.querySelector('#reset').onclick=()=>{pattern=names.map(()=>Array(16).fill(false));sync();};
document.querySelector('#preset').onclick=()=>{pattern=names.map(()=>Array(16).fill(false));[[0,4,8,12],[4,12],[0,2,4,6,8,10,12,14],[0,7,10]].forEach((list,r)=>list.forEach(c=>pattern[r][c]=true));sync();};document.querySelector('#preset').click();

// Groove memory: GitHub Copilot Chat generated the Save/Recall implementation.
// OpenAI Codex integrated it and refined the validation and tempo label.
(() => {
  const storageKey = "beat-box.groove.v1";
  const tempoInput = document.querySelector("#tempo");
  const bpmOutput = document.querySelector("#bpm");
  const status = document.querySelector("#status");
  const saveButton = document.querySelector("#save-groove");
  const recallButton = document.querySelector("#recall-groove");

  function validPattern(value) {
    return Array.isArray(value) &&
      value.length === 4 &&
      value.every(track =>
        Array.isArray(track) &&
        track.length === 16 &&
        track.every(step => typeof step === "boolean")
      );
  }

  function validBpm(value) {
    return Number.isInteger(value) && value >= 60 && value <= 180;
  }

  saveButton.addEventListener("click", () => {
    const bpm = Number(tempoInput.value);

    if (!validPattern(pattern) || !validBpm(bpm)) {
      status.textContent = "Could not save: the groove or tempo is invalid.";
      return;
    }

    const groove = { version: 1, pattern, bpm };

    try {
      localStorage.setItem(storageKey, JSON.stringify(groove));
      status.textContent = "Groove saved in this browser.";
    } catch {
      status.textContent = "Could not save: browser storage is unavailable.";
    }
  });

  recallButton.addEventListener("click", () => {
    let saved;

    try {
      saved = localStorage.getItem(storageKey);
    } catch {
      status.textContent = "Could not recall: browser storage is unavailable.";
      return;
    }

    if (saved === null) {
      status.textContent = "No saved groove was found.";
      return;
    }

    let groove;
    try {
      groove = JSON.parse(saved);
    } catch {
      status.textContent = "Could not recall: the saved groove is malformed.";
      return;
    }

    if (
      !groove || groove.version !== 1 ||
      !validPattern(groove.pattern) ||
      !validBpm(groove.bpm)
    ) {
      status.textContent = "Could not recall: the saved groove is malformed.";
      return;
    }

    pattern = groove.pattern.map(track => track.slice());
    tempoInput.value = groove.bpm;
    bpmOutput.textContent = tempoInput.value + " BPM";
    sync();
    status.textContent = "Groove recalled.";
  });
})();
