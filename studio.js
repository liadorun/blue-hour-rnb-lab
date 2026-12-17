'use strict';
// A blank, manual event editor. All sounding events come from the user's grid.
// References are labels and audition buttons. They never enter the render path.
desk=(()=>{
  const key='blue-hour-editor-v2';
  const kinds=['前奏','主歌','预副歌','副歌','桥段','尾奏'];
  const roles=['和弦','贝斯','旋律','鼓组'];
  const partColors=[colors[3],colors[0],colors[5],colors[1],colors[2],colors[4]];
  const allowedBars=[1,2,4,8];
  const order=[0,2,1,3];
  const types=Object.keys(H.forms);
  const lengths=[1,2,3,4,6,8,12,16];
  const newPart=(kind=1)=>({
    kind,count:4,ref:-1,key:0,extra:[],
    tracks:roles.map(()=>({voice:0,vol:82,mute:false,solo:false,events:[]}))
  });
  const blank=()=>({version:2,bpm:80,swing:0,sections:[newPart()]});
  const total=p=>p.sections.reduce((sum,c)=>sum+c.count,0);
  const inRange=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  const roots=new Set(H.names);
  for(let k=0;k<12;k++)H.paths.forEach((v,i)=>H.path(i,k).chords.forEach(c=>roots.add(c.root)));
  const validChord=c=>c&&roots.has(c.root)&&types.includes(c.form);
  function checked(data){
    const p=JSON.parse(data);
    if(p?.version!==2||!inRange(p.bpm,50,160)||!inRange(p.swing,0,66)||!Array.isArray(p.sections)||
      !inRange(p.sections.length,1,12)||!p.sections.every(c=>
        inRange(c.kind,0,5)&&allowedBars.includes(c.count)&&inRange(c.ref,-1,H.paths.length-1)&&inRange(c.key,0,11)&&
        Array.isArray(c.extra)&&c.extra.length<=16&&c.extra.every(validChord)&&
        Array.isArray(c.tracks)&&c.tracks.length===4&&c.tracks.every((track,i)=>
          inRange(track.voice,0,2)&&inRange(track.vol,0,100)&&typeof track.mute==='boolean'&&typeof track.solo==='boolean'&&
          Array.isArray(track.events)&&track.events.length<=c.count*16*(i===3?6:1)&&track.events.every(e=>
            inRange(e.at,0,c.count*16-1)&&inRange(e.len,1,16-e.at%16)&&inRange(e.velocity,1,100)&&
            (i===0?validChord(e):inRange(e.n,i===3?0:24,i===3?5:84))
          )
        )
      )||total(p)>32)throw Error('无效工程');
    return p;
  }
  let doc=blank(),selected=0,bar=0,track=0,looping=false,clipboard=null,loaded=false;
  try{
    const raw=localStorage.getItem(key);
    if(raw){doc=checked(raw);loaded=true;}
  }catch{}
  let follow=true;
  const part=()=>doc.sections[selected],lane=()=>part().tracks[track];
  const octaves=[0,2,4,0],gates=[4,2,2,1],velocity=[80,80,80,80];
  const undo=[],redo=[];
  const base=(i=selected)=>doc.sections.slice(0,i).reduce((sum,p)=>sum+p.count,0);
  const scope=()=>looping?[part()]:doc.sections;
  const count=()=>looping?part().count:total(doc);
  const fmt=(n)=>noteLabel(n)+(Math.floor(n/12)-1);
  const practice=$('#practice'),hear=$('#hearBar');
  const inBar=e=>Math.floor(e.at/16)===bar;
  const hasNotes=()=>part().tracks.some(t=>t.events.some(inBar));
  const enabled=(c,t)=>!t.mute&&t.vol>0&&(!c.tracks.some(b=>b.solo)||t.solo);
  let heardLabel=false,placed=null,heardBack=false;
  function placedTrack(){
    // Undo restores copies of events. Compare note values, not object identity.
    if(!placed||placed.section!==selected||!inBar(placed.event))return null;
    const t=part().tracks[placed.track],v=placed.event;
    return t.events.some(e=>e.at===v.at&&e.n===v.n&&e.root===v.root&&e.form===v.form)?t:null;
  }
  function syncPracticePlayer(){
    if(practice.hidden)return;
    hear.textContent=A.id==='practice'?'停止回听':'回听本小节';
  }
  function showPractice(){
    if(practice.hidden)return;
    const any=hasNotes();
    if(placed&&!placedTrack()){
      placed=null;heardBack=false;
    }
    const label=['和弦名','音名','音名','鼓名'][track];
    const step=heardBack?3:placed?2:heardLabel?1:0;
    const lines=[
      ['1 / 3　先听声音','点网格左侧任意'+label+'试听。可以多听几个，工程内容会保持原样。'],
      ['2 / 3　写入一个声音','在喜欢的那一行点一个空格。每四格是一拍，再点色块就能删除。'],
      ['3 / 3　回听这一小节','点「回听本小节」听所有开启的音轨。试着再加一个音，听听有什么变化。'],
      ['跟练完成','你已听过自己写的声音。可以换一条音轨继续写，或在下方下载工程。']
    ];
    $('#practiceStep').textContent=lines[step][0];
    $('#practiceHint').textContent=lines[step][1]+(step<=1&&any?' 本小节已有内容，重叠写入可能覆盖原音。':'');
    $('#practiceExit').textContent=heardBack?'完成':'退出跟练';
    practice.dataset.step=step;
    hear.hidden=!any;
    syncPracticePlayer();
  }
  function stopPracticeSound(){
    if(A.id==='practice'){stopTrack();renderPlayer();}
  }
  function beginPractice(){
    if(A.id){stopTrack();renderPlayer();}
    heardLabel=heardBack=false;placed=null;
    practice.hidden=false;
    $('#startPractice').setAttribute('aria-expanded','true');
    $('#startPractice').textContent='定位跟练';
    showPractice();
    practice.focus({preventScroll:true});
    practice.scrollIntoView({block:'center'});
  }
  $('#startPractice').onclick=()=>{
    if(practice.hidden)return beginPractice();
    practice.focus({preventScroll:true});practice.scrollIntoView({block:'center'});
  };
  $('#practiceExit').onclick=()=>{
    stopPracticeSound();
    practice.hidden=true;
    $('#startPractice').setAttribute('aria-expanded','false');
    $('#startPractice').textContent='新手跟练';
    $('#pianoRoll [data-test]')?.focus({preventScroll:true});
  };
  hear.onclick=()=>{
    if(A.id==='practice')return stopPracticeSound();
    const data=audio(true);
    if(!data)return;
    stopTrack();A.play('practice',data);
    const written=placedTrack();
    if(written){
      heardBack=enabled(part(),written);
      if(!heardBack)notifyUser('刚写入的音轨听不到，请检查它的音量、静音和其他轨的独听。');
    }
    showPractice();renderPlayer();
  };
  function save(){
    try{localStorage.setItem(key,JSON.stringify(doc));$('#saved').textContent='已保存至本机 · '+total(doc)+' 小节';}
    catch{$('#saved').textContent='浏览器存储不可用，请下载工程。';}
  }
  function snap(){return {doc:structuredClone(doc),selected,track,bar};}
  function commit(change,mode='all',reset=false){
    stopPracticeSound();
    undo.push(snap());if(undo.length>48)undo.shift();redo.length=0;
    change();save();
    if(reset)positions.studio=0;
    if(mode==='all')render();
    else if(mode==='roll'){renderRoll();renderTimeline();renderRack();}
    else if(mode==='rack')renderRack();
    historyButtons();
    if(A.id==='studio'&&mode!=='silent')start('studio',reset?0:A.position());
    else position(positions.studio,A.id==='studio');
  }
  function restore(from,to){
    if(!from.length)return;
    stopPracticeSound();
    to.push(snap());const old=from.pop();
    doc=old.doc;selected=old.selected;track=old.track;bar=old.bar;
    save();render();refresh(['studio'],true);
  }
  function historyButtons(){
    $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length;
  }
  $('#undo').onclick=()=>restore(undo,redo);$('#redo').onclick=()=>restore(redo,undo);

  // The synth receives only the explicitly placed events, including rests between them.
  function sound(out,i,e,time,length,voice,level) {
    const pitches=i===0?H.spec(e.root,e.form).pitches:[e.n];
    let gain=[.093,.29,.2,0][i];
    if(i===3)gain=[.53,.39,.125,.18,.28,.1][e.n];
    for(const n of pitches)out.add(i,n,time,i===3?.5:length,gain*level*e.velocity/80,[0,0,.09,-.04][i],voice);
  }
  function audio(onlyBar=false){
    const clips=onlyBar?[part()]:scope(),unit=15/doc.bpm;
    const included=e=>!onlyBar||inBar(e);
    if(!clips.some(c=>c.tracks.some(t=>enabled(c,t)&&t.events.some(included)))){
      notifyUser('当前范围没有可听的音符，请点格子写入，或检查静音和独听。');return null;
    }
    const out=A.mix((onlyBar?1:count())*16*unit);
    let offset=onlyBar?-bar*16:0;
    const seconds=n=>(offset+n+(n%2?doc.swing/100:0))*unit;
    for(const c of clips){
      c.tracks.forEach((t,i)=>{
        if(!enabled(c,t))return;
        t.events.filter(included).forEach(e=>sound(out,i,e,seconds(e.at),seconds(e.at+e.len)-seconds(e.at),t.voice,t.vol/100));
      });
      offset+=c.count*16;
    }
    return out.finish(.032);
  }
  function preview(e){
    if(A.id==='studio')return;
    const out=A.mix(track===3?.6:1.55);
    sound(out,track,e,0,1.22,lane().voice,.9);
    stopTrack();A.play('monitor',out.finish());renderPlayer();
  }
  function seekBar(index){
    bar=index;
    const fraction=((looping?0:base())+bar)/count();
    positions.studio=fraction;renderRoll();
    if(A.id==='studio')start('studio',fraction);
    else position(fraction,false);
  }
  function position(ratio,running){
    const duration=count()*240/doc.bpm;
    const playBar=ratio*count()+(looping?base():0);
    const time=timeLabel(ratio*duration)+' / '+timeLabel(duration);
    if($('#studioTime').textContent!==time)$('#studioTime').textContent=time;
    $$('#timeline .piece').forEach((el,i)=>{
      const pc=(playBar-base(i))/doc.sections[i].count;
      el.classList.toggle('playing',running&&pc>=0&&pc<1);
      el.style.setProperty('--pos',Math.min(1,Math.max(0,pc))*100+'%');
    });
    if(running&&follow){
      const target=doc.sections.findIndex((c,i)=>playBar>=base(i)&&playBar<base(i)+c.count);
      if(target>=0&&(target!==selected||Math.floor(playBar-base(target))!==bar)){
        const switchPart=selected!==target;
        selected=target;
        bar=Math.floor(playBar-base(target));
        if(switchPart)render();else renderRoll();
        return;
      }
    }
    const relative=playBar-base();
    const cursor=$('#miniLine');
    if(cursor){
      cursor.hidden=!running||relative<0||relative>=part().count;
      if(!cursor.hidden)cursor.style.left=relative/part().count*100+'%';
    }
    $$('#bars button').forEach((b,i)=>b.classList.toggle('now',running&&Math.floor(relative)===i));
    const marker=$('#playLine');
    if(marker){
      const listening=A.id==='practice';
      marker.hidden=!listening&&(!running||relative<bar||relative>=bar+1);
      if(!marker.hidden)marker.style.left=(listening?A.position():relative-bar)*100+'%';
    }
  }
  function renderMini(){
    const c=part(),totalSteps=c.count*16;
    $('#mini').innerHTML=order.map(i=>{
      const t=c.tracks[i];
      const marks=t.events.map(e=>`<rect x="${e.at}" y="2" width="${e.len-.1}" height="8" rx=".15" opacity="${.28+e.velocity*.0072}"/>`).join('');
      return `<button data-lane="${i}" style="--mc:${colors[i]}" aria-pressed="${track===i}" aria-label="定位到${roles[i]}轨">
        <span>${roles[i]}</span><svg viewBox="0 0 ${totalSteps} 12" preserveAspectRatio="none" aria-hidden="true">${marks}</svg></button>`;
    }).join('')+'<div class="cursorWrap"><i id="miniLine" hidden></i></div>';
    $('#mini').style.setProperty('--measures',c.count);
    $('#mini').style.setProperty('--bar',bar);
    $$('#mini button').forEach(b=>b.onclick=e=>{
      track=+b.dataset.lane;
      const rect=b.querySelector('svg').getBoundingClientRect();
      let dest=Math.floor((e.clientX-rect.left)*c.count/rect.width);
      if(dest<0||dest>=c.count)dest=bar;
      renderRack();seekBar(dest);
    });
  }
  function renderTimeline(){
    $('#timeline').innerHTML=doc.sections.map((c,i)=>{
      const tiny=c.tracks.flatMap((t,r)=>t.events.map(e=>
        `<rect x="${e.at}" y="${order.indexOf(r)*5}" width="${Math.max(.7,e.len-.12)}" height="3" rx=".2"/>`)).join('');
      return `<button class="piece" style="--pc:${partColors[c.kind]}" aria-pressed="${selected===i}" data-id="${i}"><strong>${kinds[c.kind]}</strong>
        <span>${base(i)+1}–${base(i)+c.count} 小节</span>
        <svg viewBox="0 0 ${c.count*16} 20" preserveAspectRatio="none" aria-hidden="true">${tiny}</svg></button>`;
    }).join('')+`<button id="addPart" class="add" ${total(doc)>=32||doc.sections.length===12?'disabled':''}>${icon('plus')}添加乐段</button>`;
    const scroll=$('#timeline'),active=scroll.querySelector('[aria-pressed="true"]');
    scroll.scrollLeft=Math.max(0,active.offsetLeft-scroll.offsetWidth+active.offsetWidth+12);
    $$('.piece').forEach((el,i)=>el.onclick=()=>{
      selected=i;bar=0;positions.studio=looping?0:base()/total(doc);render();seekBar(0);
    });
    $('#addPart').onclick=()=>commit(()=>{
      const c=newPart(3);
      c.count=[4,2,1].find(n=>total(doc)+n<=32);
      selected=doc.sections.length;doc.sections.push(c);bar=0;
    },'all',true);
  }
  function renderRack(){
    $('#rack').innerHTML=order.map(i=>{
      const t=part().tracks[i];
      return `<div class="strip" style="--ink:${colors[i]}" data-selected="${i===track}" data-track="${i}">
        <div><button class="choose" aria-pressed="${i===track}">${roles[i]}</button>
        <button class="ms mute" title="静音" aria-label="静音${roles[i]}" aria-pressed="${t.mute}">M</button>
        <button class="ms solo-button" title="独听" aria-label="独听${roles[i]}" aria-pressed="${t.solo}">S</button></div>
        <select aria-label="${roles[i]}音色">${options(A.timbres[i],t.voice)}</select>
        <input aria-label="${roles[i]}音量" type="range" min="0" max="100" value="${t.vol}">
      </div>`;
    }).join('');
    $$('.strip').forEach(row=>{
      const i=+row.dataset.track,t=part().tracks[i];
      row.onclick=e=>{
        if(e.target.closest('.ms,select,input'))return;
        track=i;renderRack();renderRoll();
      };
      row.querySelector('.mute').onclick=()=>commit(()=>{t.mute=!t.mute;if(t.mute)t.solo=false;},'rack');
      row.querySelector('.solo-button').onclick=()=>commit(()=>{t.solo=!t.solo;if(t.solo)t.mute=false;},'rack');
      row.querySelector('input').onchange=e=>commit(()=>t.vol=+e.target.value,'rack');
      row.querySelector('select').onchange=e=>commit(()=>{t.voice=+e.target.value;track=i;},'roll');
    });
  }
  function harmonyChoices(){
    const c=part(),path=c.ref===-1?null:H.path(c.ref,c.key);
    const relevance=[
      [0,4],[1,2,4,12],[5,8,13],[6,7],[9,10],[3,11,13]
    ][c.kind];
    const group=(title,recommended)=>'<optgroup label="'+title+'">'+pathLabels.map((s,i)=>relevance.includes(i)===recommended?'<option value="'+(i+1)+'" '+(c.ref===i?'selected':'')+'>'+s+'</option>':'').join('')+'</optgroup>';
    const pathOptions='<option value="0">自由写入</option>'+group('适合'+kinds[c.kind]+'的参考',true)+group('更多进行',false);
    const labels=path?path.chords.map((o,i)=>`<button data-ref-note="${i}" data-harmony-chord="${path.index}-${path.tonic}-${i}" aria-label="试听单个和弦 ${o.name}">${o.roman} ${o.name}</button>`).join(''):'自由选择根音和类型，或点「全部试听」比较和声思路。';
    const previousRoot=$('#chordRoot')?.value,previousType=$('#chordForm')?.value;
    $('#palette').innerHTML=`<div class="tools route-entry">
      <label>和声参考 <select id="harmony">${pathOptions}</select></label>
      <label>主音 <select id="studioKey">${options(H.names,c.key)}</select></label>
      ${path?'<button class="pill primary" data-study id="referencePlay">试听进行</button>':''}
      <button class="small-btn" id="referenceLibrary">全部试听</button>
    </div><div class="roman">${labels}</div>
    ${path?`<button id="explain" aria-haspopup="dialog">${icon('info')} 和声原理 · ${path.principle}</button>`:''}
    <div class="tools custom-entry">
      <label>自选和弦 <select id="chordRoot">${options(H.names,c.key)}</select></label>
      <select aria-label="和弦类型" id="chordForm">${options(types.map(n=>n||'大三'),types.indexOf('maj7'))}</select>
      <button id="addChord" class="small-btn">加入音列</button>
    </div>`;
    if(previousRoot!=null)$('#chordRoot').value=previousRoot;
    if(previousType!=null)$('#chordForm').value=previousType;
    function changeReference(update){
      commit(update,'roll');
      studies.switchReference(c.ref===-1?null:H.path(c.ref,c.key));
    }
    $('#harmony').onchange=e=>changeReference(()=>{c.ref=+e.target.value-1;});
    $('#studioKey').onchange=e=>{ $('#chordRoot').value=e.target.value;changeReference(()=>{c.key=+e.target.value;}); };
    $('#referenceLibrary').onclick=()=>studies.openBook(path?c.ref:relevance[0],c.key,true);
    if(path){
      studies.bind($('#referencePlay'),path,$('#palette'));
      $('#explain').onclick=()=>studies.openBook(c.ref,c.key,false);
      $$('[data-ref-note]').forEach((b,i)=>b.onclick=()=>{
        const {root,form}=path.chords[i];
        preview({root,form,velocity:velocity[track]});
      });
      studies.sync();
    }
    const pool=path?[...path.chords]:[];
    const include=o=>{if(!pool.some(x=>x.name===o.root+o.form))pool.push(H.spec(o.root,o.form));};
    c.extra.forEach(include);
    if(!path)['maj7','m7','9','m9'].forEach(form=>include({root:H.names[c.key],form}));
    lane().events.filter(e=>Math.floor(e.at/16)===bar).forEach(include);
    $('#addChord').onclick=()=>{
      const root=H.names[+$('#chordRoot').value],form=types[+$('#chordForm').value];
      if(c.extra.some(o=>o.root===root&&o.form===form)){notifyUser('这个和弦已在音列中。');return;}
      if(c.extra.length>=16){notifyUser('请先移除一个自选和弦。');return;}
      const custom={root,form};commit(()=>c.extra.push(custom),'roll');
      preview({...custom,velocity:velocity[track]});
    };
    return pool.map(o=>({title:o.name,sub:o.roman||'',key:{root:o.root,form:o.form},extra:c.extra.findIndex(v=>v.root===o.root&&v.form===o.form)}));
  }
  function rows(){
    if(track===0)return harmonyChoices();
    if(track===3){
      $('#palette').innerHTML='<div class="roman">每四格一拍。点左侧鼓名试听，点右侧任意位置落鼓。每个鼓点可以有不同力度。</div>';
      return A.drums.map((title,n)=>({title,key:{n}}));
    }
    const range=track===1?[1,2,3]:[2,3,4,5];
    $('#palette').innerHTML=`<div class="tools"><label>音区 <select id="octave">${options(range.map(o=>'C'+o+' – C'+(o+1)),range.indexOf(octaves[track]))}</select></label>
     <span>点击音名试听。深色行代表黑键，切换音区可查看其他音高。</span></div>`;
    $('#octave').onchange=e=>{octaves[track]=range[+e.target.value];renderRoll();};
    return Array.from({length:13},(_,i)=>{
      const n=(octaves[track]+2)*12-i;
      return {title:fmt(n),key:{n},black:noteLabel(n).includes('♯')};
    });
  }
  const same=(e,k)=>track===0?e.root===k.root&&e.form===k.form:e.n===k.n;
  function place(row,col){
    const at=bar*16+col,events=lane().events;
    const prev=events.find(e=>e.at<=at&&e.at+e.len>at&&same(e,row.key));
    if(prev){commit(()=>events.splice(events.indexOf(prev),1),'roll');return;}
    const len=Math.min(16-col,gates[track]);
    const ev={...row.key,at,len,velocity:velocity[track]};
    commit(()=>{
      if(track!==3)lane().events=events.filter(e=>e.at>=at+len||e.at+e.len<=at);
      lane().events.push(ev);
    },'roll');
    if(!practice.hidden){placed={event:ev,track,section:selected};heardBack=false;showPractice();}
    preview(ev);
  }
  function renderRoll(){
    stopPracticeSound();
    renderMini();
    const voice=lane();
    $('#activeTrack').textContent=roles[track]+' · '+A.timbres[track][voice.voice];
    $('.roll').style.setProperty('--ink',colors[track]);
    $('#bars').innerHTML=Array.from({length:part().count},(_,i)=>{
      const used=voice.events.some(e=>Math.floor(e.at/16)===i);
      return `<button aria-label="第 ${i+1} 小节" class="${used?'has-notes':''}" aria-pressed="${i===bar}">${i+1}</button>`;
    }).join('');
    $$('#bars button').forEach((el,i)=>el.onclick=()=>seekBar(i));
    $('#pasteBar').disabled=!clipboard;
    const choices=rows();
    const params=document.createElement('div');params.className='tools pencils';
    params.innerHTML=(track===3?'':`<label>音长 <select id="noteLength">${options(lengths.map(n=>n+' 格'),lengths.indexOf(gates[track]))}</select></label>`)+
    `<label>力度 <input type="range" id="velocity" min="1" max="100" value="${velocity[track]}"><output>${velocity[track]}</output></label>
     <span>4/4 拍 · 每格 1/16 音符</span>`;
    $('#palette').append(params);
    if(track!==3)$('#noteLength').onchange=e=>gates[track]=lengths[+e.target.value];
    $('#velocity').oninput=e=>{velocity[track]=+e.target.value;params.querySelector('output').value=e.target.value;};
    const cells=Array.from({length:16},(_,i)=>i);
    const current=voice.events.filter(e=>Math.floor(e.at/16)===bar);
    $('#pianoRoll').innerHTML=`<div class="headCell">第 ${bar+1} 小节</div>`+cells.map(i=>`<span class="division ${i%4?'':'major'}">${[i/4+1,'e','&amp;','a'][i%4]}</span>`).join('')+
      choices.map((row,i)=>{
        const accent=track===3?colors[i]:colors[track];
        const events=current.filter(e=>same(e,row.key));
        return `<div class="rowLabel" style="--row:${accent}"><button data-test="${i}" title="试听 ${row.title}">${row.title}${row.sub?`<small>${row.sub}</small>`:''}</button>
           ${row.extra>=0?`<button data-drop="${row.extra}" aria-label="移除自选和弦 ${row.title}">×</button>`:''}</div>`+
           cells.map(col=>{
             const hit=events.find(e=>e.at%16<=col&&e.at%16+e.len>col);
             const first=hit&&hit.at%16===col,last=hit&&hit.at%16+hit.len-1===col;
             return `<button class="slot ${row.black?'black-row':''} ${col%4===0?'down':''} ${first?'onset':''} ${last?'end':''}" data-row="${i}" data-step="${col}" aria-label="${row.title} 第 ${col+1} 格" aria-pressed="${!!hit}" style="--row:${accent};--opacity:${hit?.velocity/140+.28||1}"></button>`;
           }).join('');
      }).join('')+'<div class="lineBox"><b id="playLine" hidden></b></div>';
    $$('#pianoRoll [data-test]').forEach(b=>b.onclick=()=>{
      if(!practice.hidden){
        if(A.id==='studio'){stopTrack();renderPlayer();}
        heardLabel=true;showPractice();
      }
      preview({...choices[b.dataset.test].key,velocity:velocity[track]});
    });
    $$('#pianoRoll [data-drop]').forEach(b=>b.onclick=()=>commit(()=>part().extra.splice(+b.dataset.drop,1),'roll'));
    $$('.slot').forEach(b=>b.onclick=e=>{
      place(choices[b.dataset.row],+b.dataset.step);
      if(!e.detail)$('#pianoRoll [data-row="'+b.dataset.row+'"][data-step="'+b.dataset.step+'"]')?.focus({preventScroll:true});
    });
    showPractice();
    $('#clearBar').disabled=!current.length;
    $('#rollTip').textContent=track===3?'点亮格子发声，再点一次删除。':'点格子写入，再点色块删除。同轨重叠时保留新输入。';
    position(positions.studio,A.id==='studio');
  }

  function render(){
    const c=part(),totalBars=total(doc);
    $('#studioTempo').value=doc.bpm;$('#studioSwing').value=doc.swing;
    $('#type').innerHTML=options(kinds,c.kind);
    $('#barCount').innerHTML=options(allowedBars.map(n=>n+' 小节'),allowedBars.indexOf(c.count));
    $$('#barCount option').forEach((el,i)=>el.disabled=totalBars-c.count+allowedBars[i]>32);
    $('#duplicate').disabled=doc.sections.length===12||totalBars+c.count>32;
    $('#remove').disabled=doc.sections.length===1;
    $('#moveEarlier').disabled=selected===0;$('#moveLater').disabled=selected===doc.sections.length-1;
    $('#cycle').setAttribute('aria-pressed',looping);
    $('#partTip').textContent=['建立第一印象','展开叙述','向副歌过渡','突出记忆点','形成对比','结束或留白'][c.kind];
    historyButtons();renderTimeline();renderRack();renderRoll();
  }
  $('#type').onchange=e=>commit(()=>{part().kind=+e.target.value;});
  $('#barCount').onchange=e=>commit(()=>{
    const n=allowedBars[+e.target.value];
    part().count=n;bar=Math.min(bar,n-1);
    part().tracks.forEach(t=>t.events=t.events.filter(ev=>ev.at<n*16));
  },'all',true);
  $('#duplicate').onclick=()=>commit(()=>{
    doc.sections.splice(selected+1,0,structuredClone(part()));selected++;bar=0;
  },'all',true);
  $('#remove').onclick=()=>commit(()=>{
    doc.sections.splice(selected,1);selected=Math.min(selected,doc.sections.length-1);bar=0;
  },'all',true);
  function move(delta){
    commit(()=>{
      const previous=selected;
      selected+=delta;
      [doc.sections[previous],doc.sections[selected]]=[doc.sections[selected],doc.sections[previous]];
    },'all',true);
  }
  $('#moveEarlier').onclick=()=>move(-1);$('#moveLater').onclick=()=>move(1);
  $('#copyBar').onclick=()=>{
    clipboard=part().tracks.map(t=>t.events.filter(e=>Math.floor(e.at/16)===bar).map(e=>({...e,at:e.at%16})));
    $('#pasteBar').disabled=false;
    notifyUser('已复制本小节的四条音轨，选中另一小节后粘贴。');
  };
  $('#pasteBar').onclick=()=>commit(()=>{
    part().tracks.forEach((t,i)=>{
      t.events=t.events.filter(e=>Math.floor(e.at/16)!==bar).concat(clipboard[i].map(e=>({...e,at:e.at+bar*16})));
    });
  });
  $('#clearBar').onclick=()=>commit(()=>{
    lane().events=lane().events.filter(e=>Math.floor(e.at/16)!==bar);
  },'roll');
  $('#follow').onclick=()=>{
    follow=!follow;$('#follow').setAttribute('aria-pressed',follow);
  };
  $('#cycle').onclick=()=>{
    looping=!looping;$('#cycle').setAttribute('aria-pressed',looping);seekBar(0);
  };
  $('#rewind').onclick=()=>{
    if(!looping)selected=0;
    bar=0;positions.studio=0;render();seekBar(0);
  };
  for(const [selector,prop] of [['#studioTempo','bpm'],['#studioSwing','swing']]){
    const input=$(selector);
    input.onchange=()=>{
      const v=Math.max(+input.min,Math.min(+input.max,Math.round(Number(input.value))));
      commit(()=>doc[prop]=v);
    };
  }
  function download(blob,name){
    const a=document.createElement('a'),url=URL.createObjectURL(blob);
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  $('#export').onclick=()=>{
    const full=looping;looping=false;
    try{
      const data=audio();
      if(!data)return;
      download(A.wav(data),'Blue-Hour-'+doc.bpm+'bpm.wav');
      notifyUser('已导出整首编曲 · '+timeLabel(data.seconds)+' · 立体声 WAV');
    }catch{notifyUser('导出失败，请缩短工程后再试。');}
    finally{looping=full;}
  };
  $('#saveFile').onclick=()=>download(new Blob([JSON.stringify(doc)],{type:'application/json'}),'Blue-Hour-project.json');
  function replace(next){
    heardLabel=heardBack=false;placed=null;
    if(A.id==='studio'){stopTrack();renderPlayer();}
    commit(()=>{doc=next;selected=0;track=0;bar=0;looping=false;},'all',true);
    notifyUser('已切换工程。可按撤销找回刚才的工程。');
  }
  $('#loadFile').onclick=()=>$('#projectFile').click();
  $('#projectFile').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    e.target.value='';
    try{
      if(f.size>1000000)throw Error();
      const p=checked(await f.text());replace(p);
    }catch{notifyUser('无法读取这个工程，请使用创作室下载的 JSON 文件。');}
  };
  $('#fresh').onclick=()=>replace(blank());
  $('#deskHelp').onclick=()=>popup(`<div class="about"><h3 id="modalHeading">从空白音轨开始</h3>
    <h4>选择和弦</h4><p>先选主歌、预副歌或其他段落。点「全部试听」比较不同主音下的和声思路，点名称查看原理。用作参考后，也可以添加自选和弦。点左边的和弦名只试听，点右边的格子才会写入。</p>
    <h4>写下节奏与音高</h4><p>每四格一拍。先设音长与力度，再点击起始格。旋律与贝斯可换八度，鼓组可以同时触发多行。音符在小节末端截断。要改写一个音，先点色块删除，再写入新音。</p>
    <h4>听自己的编曲</h4><p>M 是静音，S 是独听。音色、音量和独听按乐段分别保存。点小节编号定位，开启「循环本段」反复听。音轨为空时不会自动加入任何声音。</p>
    <h4>组织段落</h4><p>可以复制整段，或复制一个小节的全部音轨再粘贴。缩短段落会裁掉后面的音符，操作可以撤销。一个工程最多 12 段、共 32 小节。</p>
    <h4>保存和导出</h4><p>下载工程保留可编辑内容，导出 WAV 则按当前静音和独听设置渲染全部乐段。切换工程前可以先下载备份。</p></div>`);
  function full(){
    const opened=$('#studio').classList.toggle('expanded');
    document.body.classList.toggle('focus-mode',opened);
    $('#full').textContent=opened?'退出工作台':'展开工作台';
    if(opened)$('#studio').scrollTop=0;else $('#studio').scrollIntoView();
  }
  $('#full').onclick=full;
  document.addEventListener('keydown',e=>{
    if(modal.open||e.target.matches('input,select,textarea'))return;
    if(e.key==='Escape'&&$('#studio').classList.contains('expanded'))full();
    if(!$('#studio').classList.contains('expanded'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();
    }
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle('studio');}
  });
  render();
  $('#saved').textContent=loaded?'已恢复本机工程 · '+total(doc)+' 小节':'空白工程 · 输入后自动保存在本机';
  return {audio,position,beginPractice,syncPracticePlayer,loop:()=>looping,pasteDrums(steps){
    commit(()=>{
      track=3;
      const t=lane();
      t.events=t.events.filter(e=>Math.floor(e.at/16)!==bar);
      steps.forEach((row,n)=>row.forEach(at=>t.events.push({n,at:bar*16+at,len:1,velocity:velocity[3]})));
    });
    notifyUser('已写入当前小节的鼓组轨，保留工程速度。可撤销。');
  },reference(index,tonic){
    commit(()=>{part().ref=index;part().key=tonic;track=0;});
    notifyUser('和声参考已切换。点时间格写入自己的和弦。');
  }};
})();
