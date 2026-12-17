'use strict';
// A single preview transport serves the harmony lesson, the comparison list and the desk.
// All music here is a study of Satie's theme. This module never inserts any track events.
function makeStudies(){
  const code=p=>p.index+'-'+p.tonic;
  const playButton=$('[data-play="sequence"]');
  const main=$('#studyLibrary');
  let selected,playing,book,source=null,highlighted=-1;
  const matches=p=>playing&&p&&code(playing)===code(p);
  const title=p=>p.key+' · '+p.title;
  function play(path,origin,restart=false){
    if(A.id==='sequence'&&matches(path)&&!restart){stopTrack();renderPlayer();return;}
    const resume=matches(path)&&!restart;
    if(A.id==='sequence')stopTrack();
    if(!resume)positions.sequence=0;
    playing=path;source=origin;
    start('sequence');
  }
  function stop(){
    if(A.id==='sequence'||A.id==='monitor'||A.id?.startsWith('chord-')){stopTrack();renderPlayer();}
    positions.sequence=0;
  }
  function sync(){
    const active=A.id==='sequence'?code(playing):'';
    for(const b of $$('[data-study]')){
      const on=b.dataset.study===active;
      const text=on?'暂停进行':'试听进行';
      const compact=b.classList.contains('demo-play');
      b.setAttribute('aria-label',(compact?'列表':'')+text+' '+b.dataset.label);
      b.setAttribute('aria-pressed',String(on));
      b.innerHTML=icon(on?'pause':'play')+(compact?'':text);
    }
    highlighted=-1;
    $$('[data-harmony-chord].current').forEach(el=>el.classList.remove('current'));
    if(active)highlight(positions.sequence);
  }
  function highlight(fraction){
    const i=Math.min(Math.floor(fraction*4),playing.chords.length-1);
    if(i===highlighted)return;
    highlighted=i;
    const target=code(playing)+'-'+i;
    $$('[data-harmony-chord]').forEach(el=>el.classList.toggle('current',el.dataset.harmonyChord===target));
  }
  function bind(btn,path,origin){
    btn.dataset.study=code(path);
    btn.dataset.label=title(path);
    btn.onclick=()=>play(path,origin);
  }
  function explanation(path){
    return `<h3><span>和声原理</span>${path.principle}</h3>
      <p class="changes-text">${path.lesson}</p>
      <p class="listen-for"><b>${path.key}听辨</b>${path.listen}</p>`;
  }
  function cards(el,path){
    el.innerHTML=path.chords.map(({name,notes,roman,role},i)=>
      `<button type="button" class="measure" data-harmony-chord="${code(path)}-${i}" aria-label="试听单个和弦 ${name}，${roman}，${role}">
        <i>${roman}<span>${role}${i===2&&path.chords.length===3?' · 两小节':''}</span></i><strong>${name} ${icon('play')}</strong><small>${notes.join(' · ')}</small>
      </button>`).join('');
    function focus(i){
      const c=path.chords[i],next=path.chords[i+1];
      if(el.id==='changes'){
        const common=next?c.notes.filter((n,j)=>next.pitches.some(v=>v%12===c.pitches[j]%12)):[];
        $('#sharedNotes').textContent=next?c.name+' 与 '+next.name+(common.length?' 共有 '+common.join('、')+'，可以把这些音留在同一个声部。':' 没有共同音。比较两者中相距半音的声部。'):c.name+' 的构成音级为 '+c.formula+'。';
      }
      Array.from(el.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    }
    Array.from(el.children).forEach((b,i)=>b.onclick=()=>{
      focus(i);const c=path.chords[i];
      audition(c.name,null,c.pitches);positions.sequence=0;
    });
    focus(0);
  }
  function library(el,path,choose,view){
    // Leave the buttons in place when changing rows so the listener keeps keyboard focus.
    if(el.dataset.tonic!==String(path.tonic)){
      el.dataset.tonic=path.tonic;
      el.innerHTML=`<div class="library-heading"><h3>全部试听</h3><small>${H.paths.length} 种思路 · 12 个主音</small></div>
        <p class="list-tip">点播放键听整段，点名称看和声原理。</p>
        <div class="tonic-keys" role="group" aria-label="切换试听主音">
          ${H.names.map((n,k)=>`<button aria-pressed="${path.tonic===k}" data-key="${k}">${n}</button>`).join('')}
        </div><div class="study-list">${H.paths.map((_,i)=>{
          const p=H.path(i,path.tonic);
          return `<div class="study-row">
            <button type="button" class="demo-play circle" data-study="${code(p)}" data-label="${title(p)}">${icon('play')}</button>
            <button type="button" class="show-study" aria-label="查看${title(p)}的和声原理">
              <strong>${p.title}<small>${p.mode} · ${p.use}</small></strong>
              <span class="demo-chords">${p.chords.map((c,j)=>`<span data-harmony-chord="${code(p)}-${j}">${c.name}</span>`).join('')}</span>
            </button>
          </div>`;
        }).join('')}</div>`;
      el.onclick=e=>{
        const keyButton=e.target.closest('[data-key]');
        const current=el===main?selected:book;
        if(keyButton){
          const k=+keyButton.dataset.key;
          if(current.tonic!==k){
            const replay=A.id==='sequence'&&matches(current);
            choose(current.index,k);
            el.querySelector('[data-key="'+k+'"]').focus({preventScroll:true});
            if(replay)play(H.path(current.index,k),el,true);
            else stop();
          }
          return;
        }
        const row=e.target.closest('.study-row');
        if(!row)return;
        const i=Array.from(row.parentElement.children).indexOf(row);
        // Capture the target before updating the player, which replaces its SVG icon.
        const listen=!!e.target.closest('.demo-play');
        const next=H.path(i,current.tonic);
        choose(i,current.tonic);
        if(listen)play(next,el);
        else{
          if(!matches(next))stop();
          view();
        }
      };
    }
    el.querySelectorAll('.study-row').forEach((row,i)=>row.classList.toggle('selected',i===path.index));
  }
  function select(index,tonic){
    const p=selected=H.path(index,tonic);
    const degree=s=>H.degree(H.names[tonic],s);
    const minor=p.mode==='小调';
    const scale=minor?['1','2','♭3','4','5','♭6','♭7']:['1','2','3','4','5','6','7'];
    $('#progressions').value=index;$('#tonic').value=tonic;
    $('#scale').textContent=p.key+'的自然音阶为 '+scale.map(degree).join('、')+'。';
    $('#dominantExample').textContent=`在${p.key}的 ${degree('5')}7 中，${degree('7')} 倾向上行到 ${degree('1')}，${degree('4')} 倾向下行到 ${degree(minor?'♭3':'3')}。`;
    $('#routeMode').textContent=p.key+'  ·  '+p.use;
    $('#routeDegrees').textContent=p.chords.map(c=>c.roman).join('  ·  ');
    $('#principle').innerHTML=explanation(p);
    bind(playButton,p,$('#sequence'));
    cards($('#changes'),p);
    library(main,p,select,()=>{$('#chords').scrollIntoView();playButton.focus({preventScroll:true});});
    sync();
  }
  $('#progressions').innerHTML=options(pathLabels,0);
  $('#tonic').innerHTML=options(H.names,0);
  $('#progressions').onchange=$('#tonic').onchange=()=>{
    const replay=A.id==='sequence'&&matches(selected);
    select(+$('#progressions').value,+$('#tonic').value);
    if(replay)play(selected,$('#sequence'),true);else stop();
  };
  $('#browseStudies').onclick=()=>{main.scrollIntoView();main.querySelector('[aria-pressed=true]').focus({preventScroll:true});};
  $('#pin').onclick=()=>{stop();desk.reference(selected.index,selected.tonic);location.hash='studio';};
  select(0,0);

  function openBook(index,tonic,showAll){
    popup(`<div class="study-book">
      <div class="book-detail">
        <h2 id="modalHeading">和声思路</h2>
        <div class="book-controls"><strong id="bookTitle"></strong><button class="pill primary" data-study id="bookPlay"></button></div>
        <div id="bookChords"></div>
        <div id="bookPrinciple" aria-live="polite"></div>
        <div class="book-actions"><button class="pill outline" id="bookUse">用作和声参考</button><button class="plain" id="bookBrowse">全部试听</button></div>
        <p class="book-credit">示范改编自萨蒂《第一号吉姆诺佩第》第 5–8 小节。试听和切换参考都不会写入音符。</p>
      </div>
      <div id="bookLibrary" class="study-library"></div>
    </div>`);
    const list=$('#bookLibrary'),detail=$('.book-detail');
    function view(){
      modal.scrollTop=0;
      $('#bookPlay').focus({preventScroll:true});
    }
    function choose(i,k){
      book=H.path(i,k);
      $('#bookTitle').textContent=title(book);
      $('#bookPrinciple').innerHTML=explanation(book);
      cards($('#bookChords'),book);
      bind($('#bookPlay'),book,detail);
      library(list,book,choose,view);
      sync();
    }
    choose(index,tonic);
    $('#bookUse').onclick=()=>{
      const {index,tonic}=book;
      stop();modal.close();desk.reference(index,tonic);
    };
    $('#bookBrowse').onclick=()=>{list.scrollIntoView({block:'start'});list.querySelector('[aria-pressed=true]').focus({preventScroll:true});};
    if(showAll&&list.getBoundingClientRect().top>detail.getBoundingClientRect().top+30)$('#bookBrowse').click();
    else view();
  }
  return {
    sound:()=>A.satieStudy(playing),sync,highlight,openBook,bind,
    closeBook(){
      if(book&&source?.closest('.study-book'))stop();
      book=null;
    },
    switchReference(path){
      if(A.id==='sequence'&&source===$('#palette')&&path)play(path,$('#palette'),true);
      else if(A.id==='sequence'||A.id==='monitor')stop();
    },
    visiblePlayer(){
      const players=$$('[data-study][aria-pressed=true]');
      return players.find(b=>{const box=b.getBoundingClientRect();return box.bottom>70&&box.top<innerHeight;})||players[0]||playButton;
    }
  };
}
