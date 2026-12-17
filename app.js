'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const A=AudioLab;
const icon=id=>`<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const noteNames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const noteLabel=n=>noteNames[n%12];
const timeLabel=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const H=Harmony;
const colors=['#c6b6ff','#ffc09e','#9cd8ce','#a5c9ff','#fab3ce','#f7da95'];
const shades=['#9170ef','#f48f6e','#4ca693','#748fec','#de719a'];
const voices=['电钢琴','电贝斯','电吉他','鼓组'];
const grooveTips=['跟着数一、二、三、四。军鼓落在第 2、4 拍，底鼓穿插在拍与拍之间。','底鼓提前切入，踩镲也在拍内错开。增加摇摆量，每对十六分音符中的第二个会更晚响起。','把军鼓集中在第 3 拍，速度不变也能听到更宽的节奏空间。','拿掉踩镲与边击，只留底鼓和军鼓。边听边数四拍，找出两个正拍之间的底鼓。','把切分练习中的部分闭镲换成开镲，听较长的尾音怎样连起相邻拍点。','在半拍律动中用拍手托住第 3 拍，再单独移除开镲，比较空间感。'];
const studyKey='blue-hour-lab-v2';
const project={bpm:80,groove:0,steps:structuredClone(A.patterns[0]),handDrawn:false,swing:22,sounds:[0,0,0,0]};
const studyParts=[{type:'intro',progression:0,layers:[1,0,0,1]},{type:'chorus',progression:1,layers:[1,1,1,1]}];
const mixer=[.9,.94,.92,.92],muted=[false,false,false,false];
let solo=-1,desk=null;
try{
  const p=JSON.parse(localStorage.getItem(studyKey));
  const inside=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(p&&inside(p.bpm,160)&&p.bpm>=50&&inside(p.groove,5)&&inside(p.swing,66)&&
      p.steps.length===6&&p.steps.every(row=>row.length<=16&&row.every(i=>inside(i,15)))&&
      p.sounds.length===4&&p.sounds.every(v=>inside(v,2))){
    for(const k in project)project[k]=p[k];
  }
}catch{}
function saveLab(){try{localStorage.setItem(studyKey,JSON.stringify(project));}catch{}}
function notifyUser(text){
  $('#toast').textContent=text;$('#toast').hidden=false;
  clearTimeout(notifyUser.timer);notifyUser.timer=setTimeout(()=>$('#toast').hidden=true,2800);
}
function options(labels,idx){
  return labels.map((label,i)=>`<option value="${i}" ${idx===i?'selected':''}>${label}</option>`).join('');
}

const hero=A.arrange([studyParts[0],{...studyParts[1],progression:0}],80,A.patterns[0],22);
// Both listening cues seek within the same Satie demonstration.
const cues=$$('[data-cue]');
cues.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')toggle('hero');
  else start('hero',Number(b.dataset.cue)/hero.seconds);
});
let liveCue=-1;
const positions={hero:0,studio:0,groove:0,sequence:0,band:0};
const controls={hero:'首页示范',studio:'编曲',groove:'鼓点',sequence:'进行',band:'合奏'};
function buildTrack(id) {
  const {steps,bpm,swing,sounds}=project;
  if(id==='hero')return hero;
  if(id==='sequence')return studies.sound();
  if(id==='studio')return desk.audio();
  if(id==='groove')return A.arrange([{...studyParts[0],layers:[0,0,0,1]}],bpm,steps,swing,[1,1,1,1],1,sounds);
  if(id==='band')return A.arrange([studyParts[1]],bpm,steps,swing,mixer.map((v,i)=>solo!==-1?Number(i===solo):muted[i]?0:v),4,sounds);
}
function stopTrack() {
  if(A.id in positions) positions[A.id]=A.position();
  A.halt();
}
function start(id,offset=positions[id]){
  A.enable();
  const audio=buildTrack(id);
  if(!audio){if(A.id===id)stopTrack();renderPlayer();return;}
  stopTrack();
  A.play(id,audio,offset,id==='studio'?desk.loop():['groove','band'].includes(id));
  renderPlayer();
}
function toggle(id){
  if(A.id===id){stopTrack();renderPlayer();}
  else start(id);
}
function refresh(ids,reset=false){
  if(reset)ids.forEach(id=>positions[id]=0);
  if(ids.includes(A.id))start(A.id,reset?0:A.position());
  renderPlayer();
}
function audition(name,pitch=null,notes=name){
  A.enable();stopTrack();A.play(pitch===null?'chord-'+name:'key-'+pitch,A.single(notes,pitch,+$('#chordVoice').value));
  renderPlayer();
}
let previous='',lastFrame=0;
function renderPlayer(){
  const id=A.id;
  desk?.syncPracticePlayer();
  if(previous&&previous!==id){
    if(previous==='band'&&id!=='band'&&solo!==-1){solo=-1;setMixerUI();}
  }
  previous=id;
  $$('[data-play]:not([data-study])').forEach(btn=>{
    const key=btn.dataset.play,active=id===key;
    if(key==='band'&&active&&solo!==-1){
      btn.innerHTML=icon('waves')+'恢复合奏';btn.setAttribute('aria-label','恢复合奏');return;
    }
    btn.setAttribute('aria-label',(active?'暂停':'播放')+controls[key]);
    btn.innerHTML=icon(active?'pause':'play')+(key==='hero'||key==='studio'?'':active?'暂停'+controls[key]:(key==='sequence'?'试听':'播放')+controls[key]);
  });
  $$('.chord').forEach(btn=>{
    const on=id==='chord-'+btn.dataset.name;
    btn.classList.toggle('sounding',on);
    btn.querySelector('.circle').innerHTML=icon(on?'waves':'play');
  });
  $$('.key').forEach(btn=>btn.classList.toggle('flash',id==='key-'+btn.dataset.pitch));
  studies.sync();
  updateDisplay();
}
const bars=68;
let maxPeak=0;
const peaks=Array.from({length:bars},(_,i)=>{
  let peak=0;
  const start=Math.floor(hero.left.length*i/bars),end=Math.floor(hero.left.length*(i+1)/bars);
  for(let j=start;j<end;j+=5)peak+=hero.left[j]**2;
  maxPeak=Math.max(maxPeak,peak);
  return peak;
});
$('#waveform').innerHTML=peaks.map(v=>`<i style="height:${Math.round(9+88*(v/maxPeak)**.77)}%"></i>`).join('');
const wave=$$('#waveform i');
function updateDisplay(){
  const {id}=A;
  if(id in positions) positions[id]=A.position();
  const p=positions.hero;
  const cue=id==='hero'?(p>=.5?1:0):-1;
  if(liveCue!==cue){
    liveCue=cue;
    cues.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===cue);
      b.querySelector('.cue-icon').innerHTML=icon(i===cue?'pause':'play');
    });
  }
  $('#seek').value=Math.round(p*1000);
  wave.forEach((v,i)=>v.classList.toggle('past',i<Math.floor(p*bars)));
  $('#elapsed').textContent=timeLabel(p*hero.seconds);
  $('#seek').setAttribute('aria-valuetext',timeLabel(p*hero.seconds));
  desk?.position(positions.studio,id==='studio');
  if(id==='sequence')studies.highlight(positions.sequence);
  const beat=positions.groove*16;
  let col=Math.floor(beat);
  if(col%2&&beat-col<project.swing/100)col--;
  $$('#steps [data-col]').forEach(el=>el.classList.toggle('current',id==='groove'&&+el.dataset.col===col));
}
function frame(t){
  if(previous!==A.id){if(previous in positions)positions[previous]=0;renderPlayer();}
  if(A.id&&t-lastFrame>30){updateDisplay();lastFrame=t;}
  requestAnimationFrame(frame);
}
$$('[data-play]:not([data-study])').forEach(b=>b.onclick=()=>{
  const id=b.dataset.play;
  if(id==='band'&&solo!==-1){solo=-1;setMixerUI();start(id,A.position());}
  else toggle(id);
});
$('#seek').oninput=e=>{
  positions.hero=e.target.value/1000;
  if(A.id==='hero')start('hero');else updateDisplay();
};
let savedVolume=83;
function volume(value){
  if(value>0)savedVolume=value;
  $('#volume').value=value;A.setVolume(value/100);
  $('#muteButton').innerHTML=icon(value?'sound':'mute');
  $('#muteButton').setAttribute('aria-label',value?'静音':'恢复声音');
}
$('#muteButton').onclick=()=>volume(+$('#volume').value?0:savedVolume);
$('#volume').oninput=e=>volume(+e.target.value);

function printWave(id){
  const paths=Array.from({length:27},(_,j)=>{
    const u=j/26;
    const points=Array.from({length:94},(_,k)=>{
      const x=k/93;
      const y=[
        53+32*Math.sin(x*5.8+u*2.35-1.6)+u*8,
        46+27*Math.cos(x*7-1.5+u*.85)+18*(u-.5)*Math.sin(7*x)+u*12,
        49+34*Math.sin(6*x+u*2.9+2.2)*(.6+.4*Math.sin(x*6-1.6))+(u-.5)*28,
        52+31*Math.cos(8*x-2.7-u*1.6)+16*Math.cos(5*x+u*3),
        50+28*Math.cos(6*x+u*3.1)+16*(u-.5)
      ][id];
      return (k?'L':'M')+(x*240).toFixed(1)+' '+y.toFixed(1);
    });
    return `<path style="animation-delay:-${j*.025}s" d="${points.join('')}"/>`;
  });
  return `<svg class="ribbon" viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>`;
}
// The single-chord ear training and the untimed Roman numeral reference.
$('#chordVoice').innerHTML=options(A.timbres[0],0);
const illustrations=colors.slice(0,5).map((_,i)=>printWave(i));
function showFamily(family){
  $$('#families button').forEach((el,i)=>el.setAttribute('aria-pressed',i===family));
  const group=H.bank.slice(family*5,family*5+5).map(([root,form,mood,desc])=>({...H.spec(root,form),mood,desc}));
  $('#chordCards').innerHTML=group.map(({name,quality,mood,notes},idx)=>
    `<button class="chord" data-name="${name}" style="--card:${colors[idx]};--tone:${shades[idx]}" aria-label="试听 ${name} ${quality}，${mood}">
    <span><span class="chord-top"><span class="chord-name ${name.length>5?'wide':name.length===5&&name.includes('♭')?'altered':''}">${name}</span><span class="circle">${icon('play')}</span></span>
    <span class="quality">${quality}<b> · </b><span class="mood">${mood}</span></span></span>
    ${illustrations[idx]}
    <span class="chord-bottom">${notes.join(' · ')}</span>
  </button>`).join('');
  function showChord(index){
    const {name,quality,formula,desc,pitches,notes}=group[index];
    $('#details').style.setProperty('--accent',colors[index]);
    $('.description').innerHTML=`<h3><span>${name}</span>${quality}</h3><p>${desc}</p><small>音级构成　${formula}</small>`;
    const start=pitches[0];
    let whites=0,html='';
    for(let n=start;n<=start+24;n++){
      const label=noteLabel(n),dark=label.includes('♯'),lit=pitches.includes(n);
      html+=`<button class="key ${dark?'black':''} ${lit?'lit':''}" ${dark?'style="left:'+whites/15*100+'%"':''} data-pitch="${n}" aria-label="弹奏 ${label}${Math.floor(n/12)-1}">${lit?notes[pitches.indexOf(n)]:''}</button>`;
      if(!dark)whites++;
    }
    $('#keyboard').innerHTML=html;
    $$('.key').forEach(b=>b.onclick=()=>audition(name,+b.dataset.pitch));
    $$('.chord').forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
  }
  $$('.chord').forEach((b,i)=>b.onclick=()=>{showChord(i);audition(group[i].name,null,group[i].pitches);});
  showChord(0);
}
$$('#families button').forEach((el,i)=>el.onclick=()=>showFamily(i));
showFamily(0);
$$('[data-tab]').forEach(b=>b.onclick=()=>{
  if(A.id==='sequence'||A.id?.startsWith('chord-'))stopTrack();
  $$('[data-tab]').forEach(el=>{el.setAttribute('aria-pressed',b===el);$('#'+el.dataset.tab).hidden=b!==el;});
  renderPlayer();
});
const pathLabels=H.paths.map(([label,mode,use])=>label+' · '+use);
const studies=makeStudies();
function openStudyLink(){
  if(location.hash!=='#sequence')return;
  if($('#sequence').hidden)$('[data-tab="sequence"]').click();
  $('#chords').scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',openStudyLink);
openStudyLink();

// The teaching drum machine belongs only to the existing public-domain demo.
const grid=$('#steps');
$('#kit').innerHTML=options(A.timbres[3],project.sounds[3]);
grid.innerHTML='<span></span>'+Array.from({length:16},(_,i)=>`<span class="count ${i%4?'':'beat'}" data-col="${i}">${[i/4+1,'e','&amp;','a'][i%4]}</span>`).join('')+
A.drums.map((n,r)=>`<span class="lane" style="--accent:${colors[r]}">${n}</span>`+Array.from({length:16},(_,c)=>`<button class="step ${Math.floor(c/4)%2?'odd':''}" style="--accent:${colors[r]}" data-col="${c}" data-row="${r}" aria-label="${n} 第 ${c+1} 格"></button>`).join('')).join('');
function renderGrid(){
  $('#takeBeat').hidden=!(project.handDrawn&&project.steps.some(row=>row.length));
  $$('#grooves button').forEach((b,i)=>b.setAttribute('aria-pressed',!project.handDrawn&&i===project.groove));
  $$('.step').forEach(b=>b.setAttribute('aria-pressed',project.steps[b.dataset.row].includes(+b.dataset.col)));
  $('#grooveNote').textContent=JSON.stringify(project.steps)===JSON.stringify(A.patterns[project.groove])?grooveTips[project.groove]:'自定义鼓点 · 已点亮 '+project.steps.flat().length+' 格。可以用重置键还原选中的练习。';
  $('#tempo').value=$('#bpmNow').value=project.bpm;
  $('#swing').value=$('#swingNow').value=project.swing;
}
function syncGrid(){renderGrid();saveLab();refresh(['groove','band']);}
$$('.step').forEach(b=>b.onclick=()=>{
  const col=+b.dataset.col,row=project.steps[b.dataset.row];
  if(row.includes(col))row.splice(row.indexOf(col),1);
  else {row.push(col);row.sort((a,b)=>a-b);}
  syncGrid();
});
function preset(idx){
  project.groove=idx;project.steps=structuredClone(A.patterns[idx]);project.handDrawn=false;
  project.swing=[22,54,8,0,54,8][idx];syncGrid();
}
$$('#grooves button').forEach((b,i)=>b.onclick=()=>preset(i));
$('#restoreGrid').onclick=()=>preset(project.groove);
$('#clearGrid').onclick=()=>{project.handDrawn=true;project.steps=A.drums.map(()=>[]);syncGrid();};
$('#takeBeat').onclick=()=>{
  stopTrack();renderPlayer();
  desk.pasteDrums(project.steps);location.hash='studio';
};
let pending;
function updateSlider(prop,e){
  project[prop]=+e.target.value;
  renderGrid();saveLab();clearTimeout(pending);
  pending=setTimeout(()=>refresh(['groove','band']),100);
}
$('#tempo').oninput=e=>updateSlider('bpm',e);
$('#swing').oninput=e=>updateSlider('swing',e);
renderGrid();
renderPlayer();requestAnimationFrame(frame);

const instrumentNotes=[
  ['Keys','电钢琴的金属簧片感来自明亮的起音，适合比较和弦的层次。','钢琴模拟更锋利的琴槌起音，三度与七度的轮廓更清晰。','缓慢起音，持续的声音能把相邻和弦连在一起。'],
  ['Bass','圆润的指弹低音勾勒和弦根音。找一找它与底鼓重合的时刻。','低频集中在基音，余音更长。戴耳机比较它和底鼓的空间。','附加的高次泛音让拨弦瞬间更突出，适合辨认切分。'],
  ['Lead','清音电吉他的短促起音勾画出萨蒂原曲的九个旋律音。','带有轻微颤动的金属余音。注意音尾与下个音的衔接。','圆滑的起音与轻微的颤音，让旋律听起来更连贯。'],
  ['Drums','底鼓托住低频，军鼓给出重心。踩镲和边击补上细小的重音。','低沉的底鼓带有更长的尾音，军鼓和踩镲的颗粒更粗。','降低高频的存在感，给旋律和和弦让出更多空间。']
];
function guitarArt(bass){
  return `<g transform="translate(2 10) rotate(-23 100 48)">
    <path d="M56 23C28 15 15 35 15 53C15 80 37 88 60 77C86 64 87 85 109 69C91 69 88 57 98 50L97 40Q88 29 113 20Q104 10 82 22Q71 29 56 23Z" fill="currentColor" fill-opacity=".09"/>
    <path d="M46 35c18 3 19-4 35-5l11 8v17l-13 9q-20-4-33-2zM47 36v26m18-23v18m14-18v18M90 41l87-2v12l-87 3z"/>
    <path d="M177 39l7-5 24 1-3 9-28 7Z" fill="currentColor" fill-opacity=".4"/>
    ${[98,107,117,129,142,157,170].map(v=>`<path d="M${v} 41v10" stroke-width="1"/>`).join('')}
    ${[184,190,196,202].map(v=>`<path d="M${v} 34v-5M${v-1} 29h2"/>`).join('')}
    <circle cx="56" cy="68" r="2"/><circle cx="67" cy="66" r="2"/>
    ${bass?'<path d="M46 45h131M46 49h131" stroke-width=".9"/>':'<path d="M46 44h131M46 47h131M46 50h131" stroke-width=".9"/><rect x="51" y="39" width="8" height="18"/><path d="M35 64q22 18 42 3"/>'}
  </g>`;
}
const drawings=[
  `<g transform="translate(6 0)"><path d="M20 31q2-9 13-9h143q9 0 11 8l13 42v14H8V72z" fill="currentColor" fill-opacity=".08"/>
   <path d="M16 45h175M8 72h192M25 86l-8 26m163-26 8 26M25 35h66M102 35h30M24 50h158l6 19H17Z"/>
   ${Array.from({length:26},(_,i)=>`<path d="M${29+i*6} 50l${(i-12)*.4} 19" stroke-width="1"/>${[2,6].includes(i%7)?'':`<path d="M${29+i*6} 50l${(i-12)*.25} 10" stroke-width="3"/>`}`).join('')}
   <circle cx="175" cy="35" r="4"/><circle cx="161" cy="35" r="4"/></g>`,
  guitarArt(true),guitarArt(false),
  `<circle cx="109" cy="80" r="35" fill="currentColor" fill-opacity=".1"/><circle cx="109" cy="80" r="29"/><circle cx="122" cy="92" r="6"/>
   <path d="M36 58h38v27H36zM36 64h38m-38 15h38m-20 6v26m-16-2 16-15 17 15M147 57h35v19h-35zm0 6h35m-18 13v36m-16-3 16-18 17 18M89 47l-19 6-7-25 34-8 6 24m29 6 19-6 7-20-34-7-9 27M52 56 41 16m-21 94 24-19 14 12m-14-12-5-51m129 15 7-23m0 0 4-11M92 75l38-22"/>
   <ellipse cx="41" cy="28" rx="30" ry="5" transform="rotate(12 41 28)"/><ellipse cx="174" cy="34" rx="30" ry="5" transform="rotate(-12 174 34)"/>`
];
$('#instruments').innerHTML=voices.map((n,i)=>`<article class="instrument" style="--accent:${colors[i]}">
 <svg class="drawing" viewBox="0 0 220 124" aria-hidden="true">${drawings[i]}</svg>
 <h3>${['键盘','贝斯','主奏','鼓组'][i]}<span>${instrumentNotes[i][0]}</span></h3>
 <select aria-label="${n}音色">${options(A.timbres[i],project.sounds[i])}</select>
 <p>${instrumentNotes[i][project.sounds[i]+1]}</p>
 <div class="instrument-bottom"><button class="solo"></button><button class="voice-toggle"></button>
 <input type="range" min="0" max="100" value="${mixer[i]*100}" aria-label="${n}合奏音量"></div></article>`).join('');
function setMixerUI(){
  $$('.instrument').forEach((el,i)=>{
    const only=solo===i,off=muted[i]||!mixer[i],toggle=el.querySelector('.voice-toggle'),btn=el.querySelector('.solo');
    el.classList.toggle('off',solo===-1?off:!only);
    btn.innerHTML=icon(only?'pause':'play')+(only?'停止':'独听');
    btn.setAttribute('aria-label',(only?'停止独听':'独听')+voices[i]);
    btn.setAttribute('aria-pressed',only);
    toggle.innerHTML=icon(off?'mute':'sound');
    toggle.setAttribute('aria-pressed',off);
    toggle.setAttribute('aria-label',(off?'开启':'关闭')+voices[i]);
    el.querySelector('input').value=mixer[i]*100;
  });
}
$$('.instrument').forEach((el,i)=>{
  el.querySelector('.solo').onclick=()=>{
    if(solo===i){stopTrack();solo=-1;renderPlayer();}
    else{solo=i;start('band',A.id==='band'?A.position():0);}
    setMixerUI();
  };
  el.querySelector('.voice-toggle').onclick=()=>{
    if(!mixer[i]){mixer[i]=.9;muted[i]=false;}else muted[i]=!muted[i];
    solo=-1;setMixerUI();refresh(['band']);
  };
  el.querySelector('input').oninput=e=>{
    solo=-1;mixer[i]=+e.target.value/100;muted[i]=false;
    setMixerUI();clearTimeout(mixTimer);mixTimer=setTimeout(()=>refresh(['band']),60);
  };
});
function changeSound(i,v){
  project.sounds[i]=v;
  const el=$$('.instrument')[i];
  el.querySelector('select').value=v;el.querySelector('p').textContent=instrumentNotes[i][v+1];
  if(i===3)$('#kit').value=v;
  saveLab();refresh(i===3?['groove','band']:['band']);
}
$$('.instrument select').forEach((el,i)=>el.onchange=()=>changeSound(i,+el.value));
$('#kit').onchange=e=>changeSound(3,+e.target.value);
let mixTimer;
setMixerUI();

const modal=$('#modal');
function popup(content) {
  $('#modalBody').innerHTML=content;
  modal.showModal();
  modal.scrollTop=0;
  document.body.style.overflow='hidden';
}
$('#closeModal').onclick=()=>modal.close();
modal.onclose=()=>{studies.closeBook();$('#modalBody audio')?.pause();document.body.style.overflow='';$('#modalBody').replaceChildren();};
modal.onclick=e=>{if(e.target===modal)modal.close();};
$$('[data-about]').forEach(btn=>btn.onclick=()=>popup(`<div class="about">
  <h3 id="modalHeading">音乐与资料来源</h3>
  <h4>为什么叫 R&amp;B？</h4>
  <p>R&amp;B 是 Rhythm and Blues 的缩写，中文常译为节奏布鲁斯。这个名称在 20 世纪 40 年代流行起来，背后是非裔美国音乐人将布鲁斯、福音、爵士等元素融进强烈反拍的实践。<a href="https://www.loc.gov/collections/songs-of-america/articles-and-essays/musical-styles/popular-songs-of-the-day/rhythm-and-blues/" target="_blank" rel="noopener">美国国会图书馆的 R&amp;B 简史</a></p>
  <h4>一段旋律，几种听法</h4>
  <p>首页与实验区取材于埃里克·萨蒂的《第一号吉姆诺佩第》（Gymnopédie No. 1，1888）。选用开头八小节，把 D 大调移到 C 大调，将三拍子改为四拍子，加入切分、反拍和不同的延伸和弦。和声思路取自同一乐谱的第 5–8 小节，保留三拍子的低音与和弦节奏，为同一主题重新配和声。小调版本调整了旋律中的三、六级。参考试听独立于创作室，工程播放与导出只使用手动录入的事件。</p>
  <p>听首页时，前十二秒跟着电钢琴与鼓点数拍。后十二秒加入贝斯和电吉他，吉他演奏原作主题。所有音色都在你的浏览器中合成。</p>
  <a href="https://commons.wikimedia.org/wiki/File:Gymnopedie01.png" target="_blank" rel="noopener">查看历史乐谱 · E. Baudoux 约 1896 年再版</a>
  <h4>和声与声部进行</h4>
  <p>级数以当前主音为基准，借用音和小调变音用升降号标示。乐段用途是听感提示，实际写作可以自由替换。参考 <a href="https://musictheory.pugetsound.edu/mt21c/StandardChordProgressions.html" target="_blank" rel="noopener">标准进行</a>、<a href="https://viva.pressbooks.pub/openmusictheorycopy/chapter/ii-v-i/" target="_blank" rel="noopener">二五一与循环</a> 和 <a href="https://viva.pressbooks.pub/openmusictheorycopy/chapter/substitutions/" target="_blank" rel="noopener">和弦替代</a>。</p>
  <h4>节奏与唱片</h4>
  <p>鼓机的分轨方格参考 <a href="https://learningmusic.ableton.com/zh-Hans/make-beats/make-beats.html" target="_blank" rel="noopener">Ableton Learning Music</a>。尝试把每个拍子数成「1 e &amp; a」，再打开摇摆，听第二格与第四格怎样往后挪。</p>
  <p>唱片史选取布鲁斯与摇摆乐两条源流，再从 1940 年代的跳跃布鲁斯讲到今天。年代以选曲对应的发行或录音为准，封面可能来自后来的重发专辑。每个年代都可以点开出处。首页舞台照为 AI 生成的虚构场景。</p>
  <h4>早期录音与官方试听</h4>
  <p>两首公版录音取自 Jazz &amp; Classical 的 78 转唱片转录。<a href="https://www.jazzandclassical.com/pages/song/crazy-blues-1920.html" target="_blank" rel="noopener">Crazy Blues</a>（1920）由 Perry Bradford 创作，Mamie Smith 与 Her Jazz Hounds 演出。<a href="https://www.jazzandclassical.com/pages/song/sugar-foot-stomp-1925.html" target="_blank" rel="noopener">Sugar Foot Stomp</a>（1925）改编自 King Oliver 和 Louis Armstrong 的 Dipper Mouth Blues，Don Redman 编曲，Fletcher Henderson 乐团演出。</p>
  <p>其他录音由 <a href="https://artists.apple.com/support/1117-apple-music-marketing-tools" target="_blank" rel="noopener">Apple Music 官方播放器</a> 提供试听。封面来自 Apple Music，无法联网时使用本站设计的文字封套。</p>
  </div>`));


const menu=$('#hamburger'),nav=$('#nav');
function menuState(open){
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'收起导航':'展开导航');
  menu.innerHTML=icon(open?'close':'menu');nav.classList.toggle('open',open);
}
menu.onclick=()=>menuState(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&nav.classList.contains('open'))menuState(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuState(false);});
const navLinks=$$('header nav a,.studio-link');
const allSections=$$('main section');
const floating=document.createElement('button');
floating.className='pill floating';floating.hidden=true;document.body.appendChild(floating);
floating.onclick=()=>{stopTrack();renderPlayer();syncNav();};
function syncNav(){
  const active=allSections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.32).pop()||allSections[0];
  navLinks.forEach(link=>{
    if(link.hash==='#'+active.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  const source=A.id==='sequence'?studies.visiblePlayer():A.id in controls&&$('[data-play="'+A.id+'"]');
  const box=source&&source.getBoundingClientRect();
  const visibleCue=cueIsVisible();
  floating.hidden=!box||visibleCue||box.bottom>=70&&box.top<=innerHeight;
  if(!floating.hidden){
    const text='暂停'+(A.id==='band'&&solo!==-1?voices[solo]:controls[A.id]);
    if(floating.textContent!==text)floating.innerHTML=icon('pause')+text;
  }
}
function cueIsVisible(){
  if(liveCue<0)return false;
  const box=cues[liveCue].getBoundingClientRect();
  return box.top>=70&&box.bottom<=innerHeight;
}
window.addEventListener('scroll',syncNav,{passive:true});
window.addEventListener('resize',syncNav);
setInterval(syncNav,400);syncNav();
