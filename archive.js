'use strict';
// A curatorial route through US R&B. Years refer to the selected recording or its original release.
// Online artwork may belong to a later anthology. Each official player uses the individual track ID.
(()=>{
  const carnegie='https://timeline.carnegiehall.org/';
  const genres=carnegie+'genres/';
  const loc='https://www.loc.gov/static/programs/national-recording-preservation-board/documents/';
  const registry='https://www.loc.gov/programs/national-recording-preservation-board/recording-registry/descriptions-and-essays/';
  const chapters=[
    {
      tag:'Classic Blues',title:'唱片公司听见了谁？',
      context:'在 R&B 得名以前，非裔美国人的音乐早已在教堂、剧场和舞厅里流传。1920 年，Mamie Smith 的《Crazy Blues》热卖，唱片公司终于看到长期被忽略的黑人听众，开始为更多黑人女歌手录音。',
      sound:'先听歌手唱完一句，管乐怎样接话。再换到 Henderson 的舞厅乐队，听同样的问答怎样在不同乐器之间传递。',
      sources:[['卡内基音乐厅 · 唱片工业',carnegie+'stories/media-technology-and-the-african-american-music-business'],['美国国家录音名录',registry]]
    },{
      tag:'Big Band Swing',title:'舞厅的节拍上了电台',
      context:'1930 年代，广播把舞厅里的大乐队带进千家万户。堪萨斯城的乐手常凭记忆叠加短句，给独奏留出位置。Count Basie 的乐队让这种松弛、好跳舞的摇摆感传遍全美。',
      sound:'跟着低音数四拍。乐队一层层加进来，短句越叠越密，下面的步子却始终一样稳。',
      sources:[['卡内基音乐厅 · 摇摆乐',genres+'swing-bands'],['美国国会图书馆 · Basie',loc+'OneOClockJump.pdf']]
    },{
      tag:'Jump Blues',title:'乐队变小，反拍变响',
      context:'大迁徙让美国南方的布鲁斯与北方城市的爵士乐相遇。战后的小俱乐部里，几件乐器就要带动整个舞池。1949 年，《公告牌》用 Rhythm & Blues 取代了按种族命名的唱片榜名称。',
      sound:'Louis Jordan 把大乐队的管乐短句压缩成几声有力的回答。留意第二、第四拍，感受它们怎样托住俏皮的人声。',
      sources:[['美国国会图书馆 · R&B','https://www.loc.gov/collections/songs-of-america/articles-and-essays/musical-styles/popular-songs-of-the-day/rhythm-and-blues/'],['卡内基音乐厅 · 跳跃布鲁斯',genres+'rhythm-blues']]
    },{
      tag:'Doo-wop & Gospel',title:'街角和声与教堂唱腔',
      context:'城市里的年轻人在公寓台阶、街角和学校练习合唱，低声部用拟声词代替乐器，形成了 Doo-wop。另一边，Ray Charles 把福音音乐的呼喊和应答带进情歌，灵魂乐开始成形。',
      sound:'比较两首 1954 年的歌。一个靠钢琴和管乐接住主唱，另一个靠身后不断循环的人声撑起节拍。',
      sources:[['卡内基音乐厅 · 街角组合',genres+'rhythm-blues'],['卡内基音乐厅 · 福音与灵魂乐',genres+'soul']]
    },{
      tag:'Motown & Soul',title:'一首情歌也能说出尊严',
      context:'民权运动改变了听众理解歌曲的方式。底特律的摩城唱片用固定乐手和精心打磨的合唱走进主流电台。到了 1967 年，Aretha Franklin 把《Respect》唱成女性争取平等与尊重的声音。',
      sound:'《My Girl》里，贝斯和吉他先后递出两个标志性的短句。《Respect》里，伴唱直接回应主唱，把一个人的要求变成了集体发声。',
      sources:[['卡内基音乐厅 · 灵魂乐',genres+'soul'],['摩城博物馆','https://www.motownmuseum.org/visit/']]
    },{
      tag:'Funk & Social Soul',title:'舞池的重拍，街头的问题',
      context:'黑人权力运动与越战抗议塑造了这一代人的生活。James Brown 把乐队拧成一个节奏整体，强调每小节第一拍。Marvin Gaye 则把战争、贫困与环境写进一张首尾相连的灵魂乐专辑。',
      sound:'先听放克里每件乐器怎样错开重音，再听《What’s Going On》的多层人声。一个靠节奏凝聚力量，一个让不同声音同时说话。',
      sources:[['卡内基音乐厅 · 放克',genres+'funk'],['美国国会图书馆 · Marvin Gaye',loc+'Whats-Going-On_Howard.pdf']]
    },{
      tag:'Electro-Funk & New Jack Swing',title:'当鼓手遇见鼓机',
      context:'合成器、鼓机和采样器让制作人可以逐个安排鼓点。明尼阿波利斯的 Prince 用极少的声部切出放克律动。在纽约，伴随嘻哈长大的制作人把说唱节拍、摇摆的细分与灵魂乐唱腔拼在一起。',
      sound:'试着听《Kiss》里哪些拍子故意空着，再听《My Prerogative》里鼓点怎样一长一短地弹起来。',
      sources:[['卡内基音乐厅 · 电子放克',genres+'electro-funk'],['卡内基音乐厅 · 新杰克摇摆',genres+'new-jack-swing']]
    },{
      tag:'Neo Soul',title:'老唱片的温度，嘻哈的拍子',
      context:'1990 年代，嘻哈与 R&B 同时占据电台。听着父母的灵魂乐唱片长大的创作者，把七十年代的键盘与爵士和声放进嘻哈循环。到《Baduizm》发行时，Neo Soul 成为推广这种融合的新名字。',
      sound:'跟住鼓点，再把注意力移到电钢琴与人声。它们不必同时起音，正是这一点错开，让律动听起来特别松。',
      sources:[['卡内基音乐厅 · 新灵魂乐',genres+'neo-soul'],['卡内基音乐厅 · 当代 R&B',genres+'rb']]
    },{
      tag:'Contemporary R&B',title:'钢琴叙事与说唱式的咬字',
      context:'世纪之交，嘻哈制作已经进入主流 R&B，歌手可以在同一首歌里自由切换说与唱。钢琴唱作也在流行榜上占有一席。Alicia Keys 和 Usher 示范了两种把私人故事唱给大众听的办法。',
      sound:'一个用钢琴分解和弦给长音铺路，一个把密集的字句嵌进鼓点。对比主歌里每句歌词收尾的位置。',
      sources:[['卡内基音乐厅 · R&B 与嘻哈',genres+'rb']]
    },{
      tag:'Alternative R&B',title:'从博客发出的私人独白',
      context:'2011 年，Frank Ocean 把混音带《Nostalgia, Ultra》免费放上 Tumblr。听众可以跳过电台，直接分享一整张作品。次年的《channel ORANGE》把这种个人化叙事带进主流，也拓宽了人们对 R&B 的想象。',
      sound:'留意歌声从贴近说话的低音突然跳到高处。伴奏留下大片空间，让听众听清呼吸、停顿与音色的变化。',
      sources:[['卫报 · channel ORANGE','https://www.theguardian.com/music/2012/jul/15/frank-ocean-channel-orange-review']]
    },{
      tag:'R&B Today',title:'同一份歌单里的两种时间',
      context:'流媒体成为录制音乐的主要收入来源，听众随时可以在新歌和旧录音间切换。Silk Sonic 重现七十年代灵魂乐的合唱和现场感，SZA 的《SOS》则把 R&B、流行与摇滚放进同一张专辑。',
      sound:'先听《Leave The Door Open》里齐整的多声部，再听《Snooze》里像自言自语的叠唱。人声都叠了很多层，空间感却截然不同。',
      sources:[['IFPI · 流媒体','https://www.ifpi.org/ifpi-global-music-report-global-recorded-music-revenues-grew-9-in-2022/'],['格莱美 · Silk Sonic','https://www.grammy.com/news/10-must-see-moments-2021-grammy-awards-show-winners/'],['Apple Music · SOS','https://music.apple.com/us/album/sos/1658650093']]
    }
  ];
  const records=[
    {"name":"Crazy Blues","year":1920,"artist":"Mamie Smith & Her Jazz Hounds","album":"Mamie Smith Vol. 1 (1920-1921)","link":"crazy-blues/77031547?i=77030830","china":false,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/f8/fd/63/f8fd63c6-f2ba-c77d-679e-2e6ed14a27b5/669910112854.jpg/600x600bb.jpg","tint":"#e8ab85","base":"#6c2523","cue":"先抓住 Mamie Smith 拉长的尾音。等她停下来换气，听管乐怎样像第二个角色一样接过话头。","master":"crazy-blues-1920"},
    {"name":"Sugar Foot Stomp","year":1925,"artist":"Fletcher Henderson & His Orchestra","album":"The Essential Louis Armstrong","link":"sugar-foot-stomp/193896088?i=193896337","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music/c1/d1/00/mzi.scvunyuo.jpg/600x600bb.jpg","tint":"#ead491","base":"#164e50","cue":"编曲者 Don Redman 把小乐队的布鲁斯旋律交给舞厅乐队。留意独奏和整齐的管乐合奏怎样轮流出现。","master":"sugar-foot-stomp-1925"},
    {"name":"One O’Clock Jump","year":1937,"artist":"Count Basie & His Orchestra","album":"The Best of Early Basie","link":"one-oclock-jump/1434900492?i=1434900735","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/91/81/21/918121bf-11b9-5e53-c3dc-c482ec652319/00602567824619.rgb.jpg/600x600bb.jpg","tint":"#a5c1f3","base":"#232548","cue":"从钢琴和节奏组开始听，记住一小段反复出现的管乐音型。新声部叠上来时，先前的那一层还在不在？"},
    {"name":"Caldonia","year":1945,"artist":"Louis Jordan & His Tympany Five","album":"Let the Good Times Roll: The Anthology 1938-1953","link":"caldonia-single-version/1434911391?i=1434911575","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music118/v4/cd/4f/0e/cd4f0e81-87f2-3b39-a71b-53a568577d12/00602567847946.rgb.jpg/600x600bb.jpg","tint":"#f2bd61","base":"#6b2510","cue":"留意歌手近乎说话的节奏，以及突然拉高的呼喊。管乐紧跟着做出短促的回应，小编制也能把情绪推向高潮。"},
    {"name":"I Got a Woman","year":1954,"artist":"Ray Charles","album":"Ray Charles","link":"i-got-a-woman/46592114?i=46592155","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/c5/9a/76/c59a7634-222b-8e9c-b7bb-e21b03689857/s06.qpwudujs.jpg/600x600bb.jpg","tint":"#e3ad74","base":"#5e2722","cue":"听钢琴与主唱怎样相互推动。人声有时像布道一样反复强调某个词，乐队随即用短句回应。"},
    {"name":"Earth Angel","year":1954,"artist":"The Penguins","album":"Best of the Penguins: The Mercury Years","link":"earth-angel-will-you-be-mine-no-1/1443115550?i=1443115554","china":false,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/94/22/ea/9422eafb-2800-12e0-9f71-f30169b38695/00731453273528.rgb.jpg/600x600bb.jpg","tint":"#abceff","base":"#182d55","cue":"把注意力放到主唱背后。低声部和和声组重复简单的音型，主唱却能自由拉长一句旋律。"},
    {"name":"My Girl","year":1964,"artist":"The Temptations","album":"The Temptations Sing Smokey","link":"my-girl/1423301162?i=1423301921","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music123/v4/84/2d/f1/842df19d-e5f4-3b9f-9405-6779bbc43fe0/06UMGIM07353.rgb.jpg/600x600bb.jpg","tint":"#f0bc7f","base":"#57202d","cue":"先找低音的短句，再追踪更高处的吉他。两条线各自重复，合起来就给主唱搭好了舞台。"},
    {"name":"Respect","year":1967,"artist":"Aretha Franklin","album":"I Never Loved a Man the Way I Love You","link":"respect/937107826?i=937107838","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/d1/31/ee/d131eec4-614c-d661-b580-3dc32b8547e8/603497896622.jpg/600x600bb.jpg","tint":"#ffae82","base":"#612c20","cue":"比较主唱和女声伴唱的节奏。一个把字唱得有棱有角，另一个紧接着回答，几句之间就形成了对话。"},
    {"name":"Get Up (I Feel Like Being a) Sex Machine","year":1970,"artist":"James Brown","album":"Gold","link":"get-up-i-feel-like-being-a-sex-machine-pts-1-2/1447536303?i=1447536780","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/4d/c9/ca/4dc9ca23-6235-3130-a9b0-cbad3f18ce59/07UMGIM07041.rgb.jpg/600x600bb.jpg","tint":"#ee9989","base":"#4b1b20","cue":"跟着贝斯数四拍，特别留意每次回到第一拍的瞬间。吉他像打击乐器一样切出短音，人声也在参与节奏。"},
    {"name":"What’s Going On","year":1971,"artist":"Marvin Gaye","album":"What's Going On","link":"whats-going-on/1538081586?i=1538081594","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/76/36/2d/76362d74-cb7a-8ef9-104e-cde1d858e9a9/20UMGIM95279.rgb.jpg/600x600bb.jpg","tint":"#bde8cf","base":"#23403b","cue":"听两层主唱在同一句里怎样稍微错开。萨克斯、弦乐和背景人声把这段独白慢慢围起来。"},
    {"name":"Kiss","year":1986,"artist":"Prince & The Revolution","album":"Parade (Music from the Motion Picture Under the Cherry Moon)","link":"kiss/260336005?i=260336471","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/a7/04/dc/a704dce9-7671-9f42-4584-57bb7f822530/075992539562.jpg/600x600bb.jpg","tint":"#cca6fc","base":"#422356","cue":"试着寻找一条持续的低音线。这里省下了贝斯的位置，干脆的鼓声、短促的吉他和假声反而格外突出。"},
    {"name":"My Prerogative","year":1988,"artist":"Bobby Brown","album":"Don't Be Cruel (Expanded Edition)","link":"my-prerogative/1506276146?i=1506276440","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/21/9c/15/219c1578-d235-94cb-c5ae-f20306132c90/20UMGIM22723.rgb.jpg/600x600bb.jpg","tint":"#ffc59b","base":"#67262f","cue":"留意鼓点之间带弹性的间隔，再听人声怎样踩进空隙。合成器短音不断强调节拍的不同位置。"},
    {"name":"Brown Sugar","year":1995,"artist":"D’Angelo","album":"Brown Sugar","link":"brown-sugar/1444063061?i=1444063071","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/8d/aa/fa/8daafacd-6c82-37f8-d0dd-48b2fd41edcb/16UMGIM86256.rgb.jpg/600x600bb.jpg","tint":"#ed9c65","base":"#4c1814","cue":"先跟着军鼓点头，再追踪键盘的和弦。试着听出它们在拍点附近细微的错开，以及人声怎样穿过这些空隙。","spotify":"7rt0kEDWRg3pgTZJKuszoE"},
    {"name":"On & On","year":1997,"artist":"Erykah Badu","album":"Baduizm","link":"on-on/1440837269?i=1440837273","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/86/ce/c1/86cec101-bf1f-c565-e794-656b108f3ee1/15UMGIM77651.rgb.jpg/600x600bb.jpg","tint":"#e1b87b","base":"#252015","cue":"把注意力放在反复出现的低音上。等耳朵记住这个循环，再听人声每句从哪一拍进入，又在哪一拍停下来。","spotify":"3a6YKw9xPXgqzwtOKnsPCQ"},
    {"name":"If I Ain’t Got You","year":2003,"artist":"Alicia Keys","album":"The Diary of Alicia Keys","link":"if-i-aint-got-you/255342344?i=255343130","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/c2/07/c6/c207c6ee-e3f1-cad2-1259-69a3ebd08b5c/828765571227.jpg/600x600bb.jpg","tint":"#f1ceb1","base":"#5c3432","cue":"跟着钢琴分解和弦数拍，每拍里有三个均匀的小音。进入副歌后，留意鼓和人声怎样把同样的律动撑开。","spotify":"1EFf1cStdE4s4fEW7wrSYN"},
    {"name":"Confessions, Pt. II","year":2004,"artist":"Usher","album":"Confessions (Expanded Edition)","link":"confessions-pt-ii-confessions-special-edition-version/386153476?i=386153613","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/02/c6/e1/02c6e1cd-8d57-97b4-6ef1-77d2be004509/mzi.sjrqsmrq.jpg/600x600bb.jpg","tint":"#becee9","base":"#292532","cue":"主歌里几乎是说话的速度，到副歌旋律才舒展开。试着找出幕后叠唱重复主唱尾句的地方。"},
    {"name":"Thinkin Bout You","year":2012,"artist":"Frank Ocean","album":"channel ORANGE","link":"thinkin-bout-you/1440765580?i=1440766128","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/04/f8/63/04f863fc-2852-604f-c910-a97ac069506b/12UMGIM40339.rgb.jpg/600x600bb.jpg","tint":"#ffaf76","base":"#91350f","cue":"比较主歌的低声叙述与副歌的假声。即使音区拉开，伴奏也很少盖过呼吸和尾音。"},
    {"name":"Leave The Door Open","year":2021,"artist":"Silk Sonic","album":"An Evening With Silk Sonic","link":"leave-the-door-open/1612867237?i=1612867242","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/c5/33/dc/c533dc8e-2baa-94f9-22be-e6e28945f932/075679754134.jpg/600x600bb.jpg","tint":"#edb677","base":"#4a221a","cue":"留意两位主唱轮流接句时，伴唱怎样把空隙填满。副歌里再听弦乐与人声如何一起升起。"},
    {"name":"Snooze","year":2022,"artist":"SZA","album":"SOS","link":"snooze/1658650093?i=1658650499","china":true,"cover":"https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/600x600bb.jpg","tint":"#93ceff","base":"#062c50","cue":"听吉他与人声如何轮流占据前景。主唱收住一个长音时，留意后面的叠唱、琴声和鼓点各自留下多长的尾音。","spotify":"4iZ4pt7kvcaH6Yo8UoZ4s2"}
  ];

  let era=0,all=false;
  const localTracks=new Map();
  // Only the two public-domain MP3s distributed with the site can be preloaded.
  // These object URLs belong to this document and expire on unload.
  const bundled=records.filter(r=>r.master);
  const prepared=new Map(),fromDisk=location.protocol==='file:';
  const ready=master=>fromDisk||prepared.has(master);
  const masterPath=master=>'assets/'+master+'.mp3';
  const prepare=$('#prepareRecords'),cacheStatus=$('#cacheStatus');
  function showReady(){
    prepare.textContent='查看两首原声';
    cacheStatus.textContent=fromDisk?'本地文件 · 可离线听':'已预载 · 本页可离线听';
    cacheStatus.classList.add('ready');
  }
  if(fromDisk)showReady();
  async function loadMaster({master},report){
    if(ready(master))return;
    const request=new AbortController();
    // Slow connections can take minutes. Only interrupt a stalled transfer.
    let timeout;
    function resetTimer(){
      clearTimeout(timeout);
      timeout=setTimeout(()=>request.abort(),90000);
    }
    resetTimer();
    try{
      const response=await fetch(masterPath(master),{signal:request.signal,mode:'same-origin'});
      if(!response.ok)throw Error('Missing recording');
      resetTimer();
      const reader=response.body?.getReader?.();
      let blob;
      if(reader){
        const chunks=[];
        while(true){
          const {done,value}=await reader.read();
          if(done)break;
          chunks.push(value);
          resetTimer();
          report(value.byteLength);
        }
        blob=new Blob(chunks,{type:'audio/mpeg'});
      }else{
        blob=await response.blob();
        report(blob.size);
      }
      const [a,b,c]=new Uint8Array(await blob.slice(0,3).arrayBuffer());
      if(!(a===73&&b===68&&c===51||a===255&&(b&224)===224))throw Error('Invalid MP3');
      prepared.set(master,URL.createObjectURL(blob));
      report(0);
    }finally{clearTimeout(timeout);}
  }
  prepare.onclick=async()=>{
    if(bundled.every(r=>ready(r.master))){
      showEra(0);buttons[0].focus({preventScroll:true});$('#records').scrollIntoView();return;
    }
    prepare.disabled=true;
    prepare.textContent='正在预载…';
    cacheStatus.textContent='正在连接，请保持页面打开';
    let received=0,nextUpdate=0;
    function report(bytes){
      received+=bytes;
      const now=performance.now();
      if(bytes&&now<nextUpdate)return;
      nextUpdate=now+800;
      cacheStatus.textContent='已预载 '+prepared.size+' / '+bundled.length+' 首 · 本次已接收 '+(received/1e6).toFixed(1)+' MB';
    }
    await Promise.allSettled(bundled.map(record=>loadMaster(record,report)));
    prepare.disabled=false;
    if(prepared.size===bundled.length)showReady();
    else{
      prepare.textContent='重试预载';
      cacheStatus.textContent='已预载 '+prepared.size+' / '+bundled.length+' 首，请检查网络。';
    }
  };
  const currentEra=record=>Math.floor((record.year-1920)/10);
  const external=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const decade=i=>1920+i*10;
  const disc=record=>`<span class="album-art" style="--tint:${record.tint};--base:${record.base}" aria-hidden="true">
    <span class="vinyl"></span><span class="cover">
      <span class="paper-copy"><small>Blue Hour　·　${record.year}</small>
        <em>${escapeText(record.name)}</em><b>${escapeText(record.artist)}</b></span>
      <img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-art="${record.cover}">
    </span></span>`;
  function covers(el){
    for(const img of el.querySelectorAll('.cover img')){
      if(img.naturalWidth||navigator.onLine===false)continue;
      img.onload=()=>{img.hidden=false;img.style.opacity='1';};
      img.onerror=()=>{img.hidden=true;img.removeAttribute('src');};
      if(!img.hasAttribute('src')){
        img.hidden=false;
        img.src=img.dataset.art;
      }
    }
  }
  window.addEventListener('online',()=>covers(document));
  const years=$('#eras');
  years.innerHTML=chapters.map((c,i)=>`<button aria-label="${decade(i)} 年代，${escapeText(c.tag)}" data-era="${i}">${decade(i)}<i>s</i></button>`).join('');
  const buttons=Array.from(years.children);
  buttons.forEach((b,i)=>b.onclick=()=>showEra(i));
  $('#allRecords').textContent='全部唱片 · '+records.length;
  function showEra(i,gallery=false){
    if(i<0||i>=chapters.length)return;
    era=i;all=gallery;
    const c=chapters[era];
    $('#byEra').setAttribute('aria-pressed',!all);
    $('#allRecords').setAttribute('aria-pressed',all);
    $('#records').classList.toggle('gallery',all);
    $('#eraStory').hidden=years.hidden=$('#eraMove').hidden=all;
    $('#archiveIntro').textContent=all?'按年代排列。两首早期原声可完整播放，其余曲目可用 Apple Music 在线试听。':
      '从 1920 年代的布鲁斯到今天的 R&B。选一个年代，听听当时的生活怎样改变了音乐。';
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    if(!all){
      $('#eraStory').innerHTML=`<div class="era-label"><span>${decade(i)}s</span><em>${escapeText(c.tag)}</em></div>
        <h3>${c.title}</h3><p>${c.context}</p>
        <p class="ear-cue">${icon('headphones')}${c.sound}</p>
        <div class="archive-sources">${c.sources.map(([label,link])=>external(link,label)).join('')}</div>`;
      $('#prevEra').disabled=i===0;$('#nextEra').disabled=i===chapters.length-1;
      $('#prevEra').textContent=i===0?'上一年代':'上一年代 · '+decade(i-1)+'s';
      $('#nextEra').textContent=i===chapters.length-1?'下一年代':'下一年代 · '+decade(i+1)+'s';
    }
    const shelf=$('#shelf');
    shelf.innerHTML=records.map((record,j)=>{
      if(!all&&currentEra(record)!==i)return '';
      const mode=record.master?'完整播放':'在线试听';
      return `<button type="button" class="sleeve" aria-haspopup="dialog" data-record="${j}" aria-label="${mode} ${escapeText(record.name)} · ${escapeText(record.artist)} · ${record.year}">
        ${disc(record)}
        <span class="label-line"><span>${record.year}</span><span class="hear ${record.master?'full':''}">${icon('play')}${mode}</span></span>
        <strong>${escapeText(record.name)}</strong><span>${escapeText(record.artist)}</span>
      </button>`;
    }).join('');
    covers(shelf);
  }
  $('#byEra').onclick=()=>showEra(era);
  $('#allRecords').onclick=()=>showEra(era,true);
  function move(delta){
    showEra(era+delta);
    if(years.getBoundingClientRect().top<parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header')))
      $('#records').scrollIntoView({block:'start'});
  }
  $('#prevEra').onclick=()=>move(-1);
  $('#nextEra').onclick=()=>move(1);
  $('#shelf').onclick=e=>{
    const button=e.target.closest('[data-record]');
    if(button)openRecord(+button.dataset.record);
  };
  showEra(0);

  // The host never retrieves or caches a platform's audio. The official frame handles playback.
  // Local imports are scoped to this tab and kept separate from the studio and archive masters.
  function openRecord(index){
    const record=records[index],i=currentEra(record);
    const {master,spotify,link}=record;
    const market=record.china&&/^zh(?:-Hans|-CN|$)/i.test(navigator.language)?'cn':'us';
    const page=market+'/album/'+link;
    const store='https://music.apple.com/'+page;
    const credit=master?external('https://www.jazzandclassical.com/pages/song/'+master+'.html','录音来源'):'';
    stopTrack();renderPlayer();
    popup(`<div class="record-view">
      <div class="record-top">
        ${disc(record)}
        <div class="record-caption">
          <div class="record-year">${record.year}　·　${escapeText(chapters[i].tag)}</div>
          <h3 id="modalHeading">${escapeText(record.name)}</h3>
          <div class="artist">${escapeText(record.artist)}</div>
        </div>
      </div>
      <div class="record-player">
        <div class="player-tabs switch" role="group" aria-label="播放来源">
          <button id="official">${master?'公版原声':'在线试听'}</button>
          <button id="personal">本机导入</button>
        </div>
        <div id="musicFrame"></div>
        <audio controls id="localAudio" hidden preload="metadata"></audio>
        <div id="filePane" hidden>
          <strong id="localName"></strong>
          <input id="audioFile" type="file" accept="audio/*,.wav,.mp3,.m4a,.flac,.ogg" hidden>
          <div class="tools"><button class="pill primary" id="pickAudio"></button><button id="forget">移除</button></div>
        </div>
        <small id="fileStatus" role="status"></small>
        ${master?'':`<div class="stream-tools" hidden>
          <button id="retryPlayer">${icon('reset')}重试加载</button>
          <button id="offlineRecords">查看两首站内原声</button>
        </div>`}
      </div>
      <p class="record-cue"><b>听辨提示</b>${record.cue}</p>
      <div class="external">${credit}${external(store,'Apple Music') }
        ${spotify?external('https://open.spotify.com/track/'+spotify,'Spotify'):''}
        <button id="readEra">回看 ${decade(i)}s</button>
      </div>
      <small class="record-edition">平台收录于《${escapeText(record.album)}》</small>
    </div>`);
    const view=$('.record-view'),frame=$('#musicFrame'),audio=$('#localAudio'),input=$('#audioFile');
    const status=$('#fileStatus'),pane=$('#filePane');
    const own=$('#personal'),official=$('#official'),tools=view.querySelector('.stream-tools');
    covers(view);
    const active=()=>view.isConnected&&modal.open;
    // Keep the whole Apple player visible even inside narrow phone dialogs.
    let sizing=null,slowTimer;
    const offlineTip='当前离线。可导入本机音频，或收听已预载的早期原声。';
    const playTip='点播放器内的播放键试听。未登录时通常可听 30 秒，实际以所在地区和平台为准。';
    const onlineNotice=()=>{
      if(!tools||tools.hidden||!active())return;
      if(navigator.onLine===false)status.textContent=offlineTip;
      else status.textContent='已恢复联网。如需重新连接播放器，请点「重试加载」。';
    };
    function clearAudio(){
      clearTimeout(slowTimer);
      frame.removeAttribute('aria-busy');
      sizing?.disconnect();sizing=null;frame.style.removeProperty('height');
      audio.pause();audio.removeAttribute('src');audio.load();
      frame.replaceChildren();view.classList.remove('spinning');
    }
    function playFile(){
      audio.play().catch(err=>{
        if(active()&&!audio.error&&err.name!=='AbortError')status.textContent='音频已就绪，点播放键开始。';
      });
    }
    function setMode(local,autoplay=false){
      clearAudio();
      const file=localTracks.get(index);
      own.setAttribute('aria-pressed',local);
      official.setAttribute('aria-pressed',!local);
      pane.hidden=!local;
      if(tools)tools.hidden=local;
      const src=local?file?.url:master?(prepared.get(master)||masterPath(master)):null;
      audio.hidden=!src;
      if(local){
        $('#localName').textContent=file?.name||'选择本机的音频文件';
        $('#forget').hidden=!file;
        $('#pickAudio').innerHTML=icon('headphones')+(file?'更换音频':'选择音频');
        status.textContent='请选择有权播放的文件。音频只在当前标签页使用，不会上传。';
      }else if(master){
        status.textContent='78 转唱片转录 · 完整收听'+(ready(master)?' · 本页可离线听':' · 可在唱片史预载');
      }else{
        if(navigator.onLine===false){
          status.textContent=offlineTip;
          return;
        }
        status.textContent='正在连接 Apple Music…';
        frame.setAttribute('aria-busy','true');
        const player=document.createElement('iframe');
        player.title='Apple Music · '+record.name;
        player.allow='encrypted-media; fullscreen; clipboard-write';
        player.src='https://embed.music.apple.com/'+page;
        // Frame load does not imply the cross-origin stream is playable.
        // Retry, the two bundled records and local import always remain available.
        function settle(message){
          if(!active()||!player.isConnected)return;
          clearTimeout(slowTimer);
          frame.removeAttribute('aria-busy');
          status.textContent=navigator.onLine===false?offlineTip:message;
        }
        player.onload=()=>settle(playTip);
        player.onerror=()=>{
          settle('暂时无法连接播放器。可重试、导入本机文件或从下方平台打开。');
          player.remove();
        };
        slowTimer=setTimeout(()=>settle('连接用时较长。可以继续等待、重试，或先听站内原声。'),8000);
        frame.append(player);
        const fit=()=>{
          const w=frame.clientWidth;if(!w||!player.isConnected)return;
          const minWidth=510;
          const scale=Math.min(1,w/minWidth);
          player.style.width=Math.max(w,minWidth)+'px';
          player.style.transform='scale('+scale+')';
          frame.style.height=Math.ceil(175*scale)+'px';
        };
        fit();
        sizing=new ResizeObserver(fit);sizing.observe(frame);
      }
      if(src){audio.src=src;if(autoplay)playFile();}
    }
    audio.onplay=()=>{if(active()){stopTrack();renderPlayer();view.classList.add('spinning');}};
    audio.onpause=audio.onended=()=>view.classList.remove('spinning');
    audio.onerror=()=>{
      if(audio.hasAttribute('src')&&active())status.textContent='无法读取音频。请检查文件，或使用下方的平台入口。';
    };
    function release(){
      const file=localTracks.get(index);
      if(file)URL.revokeObjectURL(file.url);
      localTracks.delete(index);
    }
    input.onchange=()=>{
      const f=input.files[0];if(!f)return;
      audio.pause();release();localTracks.set(index,{name:f.name,url:URL.createObjectURL(f)});
      input.value='';setMode(true,true);
    };
    $('#forget').onclick=()=>{audio.pause();release();setMode(true);};
    $('#pickAudio').onclick=()=>input.click();
    own.onclick=()=>setMode(true);
    official.onclick=()=>setMode(false,!!master);
    function goToEra(target){
      modal.close();showEra(target);buttons[target].focus({preventScroll:true});$('#records').scrollIntoView();
    }
    $('#readEra').onclick=()=>goToEra(i);
    if(tools){
      $('#retryPlayer').onclick=()=>{covers(document);setMode(false);};
      $('#offlineRecords').onclick=()=>goToEra(0);
      window.addEventListener('online',onlineNotice);
      window.addEventListener('offline',onlineNotice);
    }
    $$('.record-view a').forEach(a=>a.onclick=()=>audio.pause());
    modal.addEventListener('close',()=>{
      clearAudio();
      window.removeEventListener('online',onlineNotice);
      window.removeEventListener('offline',onlineNotice);
    },{once:true});
    setMode(false,!!master);
  }
})();
