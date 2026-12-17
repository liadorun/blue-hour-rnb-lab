'use strict';
// A single opt-in route. Its controls are independent of project and mixer settings.
(()=>{
  const route=[
    ['chords','和弦','在「单个和弦」里选两张卡片，听哪一张更明亮。看看下方的琴键，两个和弦有哪些音相同？'],
    ['rhythm','节奏','播放「经典反拍」，听军鼓在第二、四拍打出的重音。把摇摆量调高，听同一拍里的鼓点怎样错开。'],
    ['band','配器','点贝斯的「独听」，记住低音起伏，再点「恢复合奏」。哪些低音和底鼓同时响起？'],
    ['records','唱片史','选一个年代，读耳机图标旁的提示再听唱片。想听完整录音，可以从 1920 年代开始。'],
    ['studio','创作室','在自己的音轨上试一试。跟练会带你试听、写入和回听，所有音符都由你来选。']
  ];
  const launch=$('#tourStart');
  const stops=route.map(([id,label,hint],i)=>{
    const section=$('#'+id), panel=document.createElement('div');
    panel.className='tour-stop';
    panel.hidden=true;
    panel.tabIndex=-1;
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label','新手导览 · '+label);
    const last=i===route.length-1;
    panel.innerHTML=`<div class="tour-message">
      <strong>${icon('compass')} 第 ${i+1} 站 <span>/ ${route.length}</span></strong>
      <p>${hint}</p></div>
      <div class="tour-nav">${i?'<button class="plain" data-prev>上一站</button>':''}
      <button class="pill outline" data-next>${last?'开始跟练':'下一站 · '+route[i+1][1]}</button>
      <button class="plain" data-exit>${last?'结束导览':'退出导览'}</button></div>`;
    panel.querySelector('[data-prev]')?.addEventListener('click',()=>go(i-1));
    panel.querySelector('[data-next]').onclick=()=>{
      if(!last)return go(i+1);
      finish();
      desk.beginPractice();
    };
    panel.querySelector('[data-exit]').onclick=()=>{
      finish();
      const heading=section.querySelector('h2');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      section.scrollIntoView();
    };
    section.querySelector('.section-head').after(panel);
    return {panel,section};
  });
  function go(i){
    if(A.id){stopTrack();renderPlayer();}
    const {section,panel}=stops[i];
    if(!i&&$('#single').hidden)$('[data-tab="single"]').click();
    panel.focus({preventScroll:true});
    if(location.hash!=='#'+section.id)location.hash=section.id;
    else section.scrollIntoView();
  }
  function finish(){
    stops.forEach(({panel})=>panel.hidden=true);
    launch.setAttribute('aria-pressed','false');
    launch.querySelector('span').textContent='开始新手导览';
  }
  launch.onclick=()=>{
    if(!stops[0].panel.hidden)return finish();
    stops.forEach(({panel})=>panel.hidden=false);
    launch.setAttribute('aria-pressed','true');
    launch.querySelector('span').textContent='退出新手导览';
    go(0);
  };
  $('#startPractice').addEventListener('click',finish);
})();
