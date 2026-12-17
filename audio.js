/*
 * Blue Hour — 浏览器内的乐谱与音色
 * Erik Satie, Gymnopédie no 1 (1888), 开头 8 小节
 * 历史版 E. Baudoux, 约 1896 年，https://commons.wikimedia.org/wiki/File:Gymnopedie01.png
 * 原旋律第 5–8 小节 F# A | G F# C# | B C# D | A，下移大二度。
 * 以 IVmaj7 / Imaj7 为骨架，重新分配拍点、配器和和声。仅用于教学示范，创作室仅读取用户手动输入。
 */
'use strict';
const AudioLab = (() => {
  const hz = 32000, tau = Math.PI * 2;
  const chords = {
    Cmaj7: [48,52,55,59], Dm9: [50,53,57,60,64],
    Em7: [52,55,59,62], Fmaj9: [53,57,60,64,67],
    G13: [43,47,50,53,57,64], Am7: [45,48,52,55],
    Fmaj7: [53,57,60,64]
  };
  const voicings = {
    Cmaj7:[48,55,59,64], Dm9:[50,57,60,64,65],
    Em7:[52,55,59,62], Fmaj9:[53,57,60,64,67],
    G13:[47,53,57,64], Am7:[48,52,55,57], Fmaj7:[53,57,60,64]
  };
  const changes = [
    ['Fmaj7','Cmaj7','Fmaj7','Cmaj7'],
    ['Fmaj9','Em7','Dm9','Cmaj7'],
    ['Dm9','G13','Cmaj7','Am7']
  ];
  // Recast the opening phrase as 4/4. [Sixteenth position, pitch, length]
  const theme = [
    [[4,76,5],[10,79,5]],
    [[0,77,5],[6,76,5],[12,71,3.8]],
    [[0,69,4.7],[6,71,3],[10,72,5]],
    [[0,67,13]]
  ];
  const patterns = [
    [[0,6,8,11],[4,12],[0,2,4,6,8,10,12,14],[7,15]],
    [[0,3,7,10,14],[4,12],[0,2,3,5,6,8,10,11,13,14],[2,9]],
    [[0,6,11],[8],[0,2,4,6,7,10,12,14,15],[4,12]]
  ];
  // Three extra percussion studies isolate or re-orchestrate layers of the examples above.
  patterns.forEach(row=>row.push([],[]));
  const [straight,syncopated,half]=patterns;
  patterns.push(
    [straight[0],straight[1],[],[],[],[]],
    [syncopated[0],[],syncopated[2].filter(v=>v%2===0),syncopated[3],syncopated[1],syncopated[2].filter(v=>v%2===1)],
    [half[0],[],half[2],[],half[1],half[3]]
  );
  const timbres=[
    ['电钢琴','原声钢琴','合成铺底'],
    ['指弹贝斯','合成低音','拨片贝斯'],
    ['清音吉他','颤音琴','合成主音'],
    ['经典鼓组','复古鼓机','柔和鼓组']
  ];
  const drums=['底鼓','军鼓','踩镲','边击','拍手','开镲'];
  const cache = new Map();
  function noteSample(voice, midi) {
    const instrument=voice%4,variant=Math.floor(voice/4);
    const key=voice+'-'+midi;
    if(cache.has(key)) return cache.get(key);
    const audio = new Float32Array(hz * (instrument===3 ? 0.6 : 3.6));
    const step = tau * 440 * 2 ** ((midi-69)/12) / hz;
    const {sin,exp,min} = Math;
    let seed=93,prev=0,lo=0;
    for(let i=0;i<audio.length;i++) {
      const t=i/hz,x=i*step;
      let y;
      if(instrument === 0) { // Bell-like tine plus a mellow detuned fundamental
        const tine = 0.91*exp(-7*t)*sin(2.003*x)+0.17*exp(-22*t)*sin(5.01*x);
        y=(sin(x+tine)+.34*sin(x*1.0018)+.09*sin(2*x))*min(t*155,1)*exp(-1.6*t);
      } else if (instrument === 1) {
        const p = x + .24*(1-exp(-56*t));
        y=(sin(p)+.31*sin(2*p)+.14*sin(3*p)*exp(-7*t)+.18*exp(-31*t)*sin(5*p))*min(1,t*210)*exp(-1.38*t);
      } else if(instrument === 2) {
        const p=x+.055*sin(t*33);
        y=(sin(p)+.34*sin(2*p)*exp(-1.9*t)+.31*sin(3*p)*exp(-3*t)+.21*sin(5*p)*exp(-15*t)+.12*sin(7*p)*exp(-21*t))*min(1,t*300)*exp(-1.95*t);
      }
      if(variant===1&&instrument===0){
        y=(sin(x)+.4*sin(2.001*x)*exp(-t)+.24*sin(3.005*x)*exp(-2*t)+.21*sin(4.01*x)*exp(-8*t)+.14*sin(6.014*x)*exp(-11*t))*min(1,370*t)*exp(-1.22*t);
      }else if(variant===2&&instrument===0){
        y=(sin(x)*.68+sin(.995*x)*.3+sin(1.006*x)*.35+.18*sin(2*x))*min(t*5,1)*exp(-.39*t);
      }else if(variant===1&&instrument===1){
        y=(sin(x+.45*(1-exp(-42*t)))+.08*sin(2*x))*min(1,80*t)*exp(-.71*t);
      }else if(variant===2&&instrument===1){
        y=(sin(x)+.44*sin(2*x)+.38*sin(3*x)*exp(-4*t)+.36*sin(6*x)*exp(-15*t))*min(1,t*320)*exp(-2.2*t);
      }else if(variant===1&&instrument===2){
        y=(sin(x)+.33*sin(3.992*x)*exp(-6*t))*(.8+.15*sin(t*34))*min(t*370,1)*exp(-1.02*t);
      }else if(variant===2&&instrument===2){
        y=(.78*sin(x+.12*sin(30*t))+.22*sin(2.004*x)+.13*sin(3*x))*min(t*34,1)*exp(-.62*t);
      }
      if(instrument===3){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const n=seed/2147483648-1,high=n-prev;
        prev=n; lo+=.37*(n-lo);
        if(midi===0) y=(sin(tau*([49,42,57][variant]*t+1.85*(1-exp(-36*t))))*exp(-[10,7,13][variant]*t)+.09*n*exp(-220*t))*min(1,t*1700);
        if(midi===1) y=(.51*sin(tau*(179*t+.41*(1-exp(-75*t))))*exp(-29*t)+.62*(n-lo)*exp(-15*t)+lo*exp(-22*t));
        if(midi===2) y=high*exp(-56*t)*(.68+.32*sin(48713*t));
        if(midi===3) y=(sin(1735*t)*.4+sin(3207*t)*.75+sin(4526*t)*.3+high*.35)*exp(-42*t);
        if(midi===4) y=(n-.65*lo)*(.55*exp(-14*t)+.34*exp(-95*(t<.033?t%.011:t-.033)));
        if(midi===5) y=high*exp(-12*t)*(.59+.33*sin(40355*t));
        if(variant===1&&midi>0)y=Math.round(y*28)/25 * exp(-2*t);
        if(variant===2&&midi>0)y=(y*.58+lo*exp(-23*t)*.35)*exp(-4*t);
      }
      audio[i]=y;
    }
    if(cache.size>=100)cache.delete(cache.keys().next().value);
    cache.set(key,audio);
    return audio;
  }
  function mix(seconds) {
    const length=Math.round(hz*seconds);
    const left=new Float32Array(length), right=new Float32Array(length);
    function add(track,note,start,gate,gain,pan=0,variant=0) {
      if(!gain) return;
      const data=noteSample(track+4*variant,note);
      const release=[.21,.06,.24,.05][track];
      const size=Math.min(data.length,(gate+release)*hz|0);
      const dry=Math.round(start*hz);
      function send(offset,amp,p) {
        const a=gain*amp*(1-p),b=gain*amp*(1+p);
        const limit=Math.min(size,length-offset);
        for(let i=0;i<limit;i++) {
          const v=data[i]*Math.min(1,(size-i)/(hz*release));
          left[offset+i]+=v*a;
          right[offset+i]+=v*b;
        }
      }
      send(dry,1,pan);
      if(track===2||track===0) {
        send(dry+Math.round(.063*hz),.108,.58);
        send(dry+Math.round(.091*hz),.079,-.56);
        if(track===2) send(dry+Math.round(.32*hz),.17,-.28);
      }
    }
    function finish(fade=.09) {
      const dur=fade*hz;
      for(let i=0;i<length;i++){
        const amp=Math.min(1,(length-i)/dur);
        left[i]=amp*Math.tanh(left[i]*1.3);
        right[i]=amp*Math.tanh(right[i]*1.3);
      }
      return {left,right,seconds:length/hz};
    }
    return {add,finish};
  }
  function single(name, pitch=null,variant=0) {
    const output=mix(2.25);
    for(const n of pitch===null?(Array.isArray(name)?name:chords[name]):[pitch])
      output.add(0,n,0,1.88,pitch===null?.099:.23,0,variant);
    return output.finish(.3);
  }
  // Satie, Gymnopédie No. 1, mm. 5–8, E. Baudoux reissue (ca. 1896).
  // Keep the 3/4 bass/chord gesture and the entire melody for every reharmonization.
  // Reuse the theme pitches above, restoring the quarter notes and final dotted half.
  const phrase=theme.map(bar=>bar.map(([,pitch])=>pitch));
  function satieStudy(path) {
    const beat=60/88;
    const out=mix(12*beat);
    const shift=path.tonic>6?path.tonic-12:path.tonic;
    // Keep common tones in the same register. The bass states the root separately.
    const inOctave=(pitch,low)=>low+((pitch-low)%12+12)%12;
    // Keep descending steps and chromatic approaches intact across the octave boundary.
    const bass=[];
    for(const c of path.chords)bass.push(inOctave(c.pitches[0],bass.length?bass.at(-1)-6:34));
    const center=(Math.max(...bass)+Math.min(...bass))/2;
    const bassShift=12*Math.round((39-center)/12);
    for(let bar=0;bar<4;bar++){
      const step=Math.min(bar,path.chords.length-1),chord=path.chords[step];
      const start=bar*3*beat;
      const low=bass[step]+bassShift;
      out.add(1,low,start,1.48*beat,.195);
      const upper=chord.pitches.slice(1).map(n=>inOctave(n,51));
      if(upper.length<4)upper.push(inOctave(low,51));
      upper.sort((a,b)=>a-b).forEach((n,j)=>{
        out.add(0,n,start+beat,1.65*beat,.167/Math.sqrt(upper.length),(j-1.5)*.084);
      });
      phrase[bar].forEach((n,i)=>{
        const time=start+(i+(bar===0?1:0))*beat;
        const minor=path.mode==='小调'&&[4,9].includes(n%12);
        out.add(2,n+shift-(minor?1:0),time,(bar===3?2.65:.86)*beat,.066,.12,1);
      });
    }
    return out.finish(.13);
  }
  // Each section is one four-bar variation of the same theme.
  function arrange(sections, bpm, steps, swing, levels=[1,1,1,1], bars=sections.length*4,sounds=[0,0,0,0]) {
    const s=15/bpm;
    const output=mix(s*16*bars);
    for(let bar=0;bar<bars;bar++) {
      const section=sections[Math.floor(bar/4)], part=bar%4;
      const {progression,layers}=section;
      const chord=changes[progression][part];
      const time=i=>(bar*16+i+(i%2?swing/100:0))*s;
      const gain=levels.map((v,i)=>layers[i]?v:0);
      if(gain[0]) {
        const accents=section.type==='chorus'?[[0,5.6,1],[7,3,.65],[12,3,.62]]:[[0,9.3,1],[11,4,.63]];
        for(const [at,len,a] of accents) voicings[chord].forEach((n,j)=>{
          output.add(0,n,time(at)+j*.008,len*s,gain[0]*a*.064,(j-2)*.092,sounds[0]);
        });
      }
      if(gain[1]) {
        const root=chords[chord][0]-12;
        for(const [at,offset,len,a] of [[0,0,5.45,1],[6,12,1.32,.56],[8,0,2.7,.76],[11,7,2.85,.54]]){
          output.add(1,root+offset,time(at),len*s,.255*gain[1]*a,0,sounds[1]);
        }
      }
      if(gain[2]) for(const [at,n,len] of theme[part]) {
        output.add(2,n-(section.type==='bridge'?12:0),time(at)+.018,len*s,gain[2]*.147,.13,sounds[2]);
      }
      if(gain[3]) steps.forEach((lane,row)=>lane.forEach(i=>{
        const weight=row===2?(i%4===0?1:i%2===0?.73:.45):row===0&&i%4!==0?.76:1;
        output.add(3,row,time(i)+(row===1?.014:0),.48,gain[3]*[.48,.29,.095,.12,.23,.076][row]*weight,[0,.02,-.16,.22,-.1,.2][row],sounds[3]);
      }));
    }
    return output.finish(bars===1?.012:.16);
  }
  function wav({left,right}) {
    const bytes=left.length*4;
    const view=new DataView(new ArrayBuffer(44+bytes));
    const label=(index,text)=>[...text].forEach((c,i)=>view.setUint8(index+i,c.charCodeAt(0)));
    const u32=(i,x)=>view.setUint32(i,x,true),u16=(i,x)=>view.setUint16(i,x,true);
    label(0,'RIFF'); u32(4,36+bytes); label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2);
    u32(24,hz);u32(28,hz*4);u16(32,4);u16(34,16);label(36,'data');u32(40,bytes);
    for(let i=0;i<left.length;i++){
      view.setInt16(44+4*i,left[i]*32767,true);
      view.setInt16(46+4*i,right[i]*32767,true);
    }
    return new Blob([view.buffer],{type:'audio/wav'});
  }
  let ctx,bus,now,volume=.83;
  function enable() {
    if(!ctx) {
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      bus=ctx.createGain(); bus.gain.value=volume;bus.connect(ctx.destination);
    }
    if(ctx.state!=='running') ctx.resume();
  }
  function setVolume(value) {
    volume=value;
    if(bus) bus.gain.setTargetAtTime(value,ctx.currentTime,.015);
  }
  function position() {
    if(!now) return 0;
    const elapsed=Math.max(0,ctx.currentTime-now.start);
    return now.loop?(elapsed%now.seconds)/now.seconds:Math.min(1,elapsed/now.seconds);
  }
  function halt(){
    if(!now) return;
    const {source,gain}=now;
    now=null;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0,ctx.currentTime,.006);
    source.stop(ctx.currentTime+.036);
  }
  function play(id,audio,offset=0,loop=false) {
    enable();
    halt();
    const buffer=ctx.createBuffer(2,audio.left.length,hz);
    buffer.copyToChannel(audio.left,0);buffer.copyToChannel(audio.right,1);
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=loop;
    source.connect(gain);gain.connect(bus);
    const t=ctx.currentTime;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.006);
    const begin=Math.min(.99999,offset)*buffer.duration;
    now={id,source,gain,start:t-begin,seconds:buffer.duration,loop};
    source.onended=()=>{if(now?.source===source)now=null;source.disconnect();gain.disconnect()};
    source.start(t,begin);
  }
  return {mix,timbres,drums,chords,changes,patterns,arrange,single,satieStudy,wav,enable,setVolume,play,halt,position,get id(){return now?.id}};
})();
