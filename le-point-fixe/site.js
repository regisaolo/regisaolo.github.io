'use strict';
(() => {
  const $ = (s, el=document) => el.querySelector(s);
  const viewer = $('#viewer');
  const view = $('.view',viewer);
  const cards = [...document.querySelectorAll('.story')];
  const routes = cards.map(link=>link.hash);
  let dispose=()=>{}, current='', lastRandom=-1;
  const number = value=>value.toLocaleString('fr-FR');

  function el(tag, parent, cls='', txt='') {
    const node=document.createElement(tag);
    if(cls) node.className=cls;
    node.textContent=txt;
    parent.append(node);
    return node;
  }
  function button(parent, cls, text, action) {
    const b=el('button',parent,cls,text);
    b.type='button';
    b.addEventListener('click',action);
    return b;
  }
  function caption(b, id, label) {
    const ns='http://www.w3.org/2000/svg';
    const icon=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
    icon.setAttribute('class','icon'); icon.setAttribute('aria-hidden','true');
    use.setAttribute('href','#'+id); icon.append(use);
    b.replaceChildren(icon,label);
  }
  function resetButton(group,handler,desc='Réinitialiser') {
    const b=button(group,'round','',handler);
    caption(b,'refresh','');
    b.title=desc; b.setAttribute('aria-label',desc);
  }
  function slider(id, title, min, max, initial, unit, action) {
    const row=el('div',$('.controls'),'control');
    const label=el('div',row,'range-label');
    el('label',label,'',title).htmlFor=id;
    const value=el('output',label);
    value.setAttribute('for',id);
    const input=el('input',row);
    input.type='range'; input.id=id; input.min=min; input.max=max; input.value=initial;
    const update=()=>{
      value.textContent=input.value+unit;
      input.setAttribute('aria-valuetext',value.textContent);
    };
    update();
    input.addEventListener('input',()=>{update();action()});
    return {
      get value(){return Number(input.value)},
      set value(v){input.value=v;update()}
    };
  }
  function explain(title,...paragraphs) {
    $('summary',view).textContent=title;
    for(const text of paragraphs) el('p',$('.explanation',view),'',text);
  }
  function setup(text,alt) {
    $('.question',view).textContent=text;
    const canvas=$('canvas',view);
    canvas.setAttribute('aria-label',alt);
    return {canvas, state:$('#state',view), panel:$('.controls',view)};
  }

  function circle(){
    const {canvas,state,panel}=setup(
      'Avancez toujours du même angle. Chaque écart entre deux points voisins donne une note. Pouvez-vous en faire entendre quatre différentes ?',
      'Les arcs de même couleur ont la même longueur et jouent la même note.');
    const step=slider('angle','Angle du pas',1,359,137,'°',render);
    const n=slider('points','Points à placer',3,100,10,'',render);
    const notes=el('div',panel,'notes');
    const actions=el('div',panel,'actions');
    const listen=button(actions,'button','',toggle);
    resetButton(actions,()=>{step.value=137;n.value=10;render()});
    explain('Pourquoi trois notes au plus ?',
      'On place les points dans l’ordre des sauts, puis on les lit dans l’ordre du cercle, en partant du haut et dans le sens horaire. Pour dix points et des sauts de 137°, les écarts mesurent 16°, 35° ou 51°. Le plus grand est la somme des deux autres.',
      'Le théorème des trois distances garantit au plus trois longueurs d’arc pour une suite de rotations de même angle, quel que soit le nombre de points. Si vous repassez sur un point déjà marqué, il ne compte qu’une fois.',
      'Voici pourquoi. Tant que les points sont distincts, prenez un arc entre deux voisins et faites-le reculer d’un pas. Si l’une de ses extrémités est le premier point, arrêtez-vous. Sinon, les deux extrémités reculent d’un rang et restent sur des points marqués.',
      'Un seul point peut alors se glisser dans l’arc, le dernier. Tous les autres auraient eu un successeur dans l’arc de départ. Si le dernier point apparaît, l’arc mesure la somme des deux écarts qui le bordent. Sinon, reculez encore. Vous finirez par atteindre le premier point.',
      'La réflexion qui inverse l’ordre de pose des points échange le premier et le dernier. Ils ont donc les mêmes deux écarts voisins, dans l’ordre inverse. Il ne reste que ces deux longueurs et leur somme.');
    const names=['Do','Mi','Sol'], frequencies=[523.251,659.255,783.991];
    let data, timer=null, audio, bus, playing=false;
    function draw(index=-1){
      Labo.music(Labo.ctxAt(canvas,490,456),data,index);
      [...notes.children].forEach((b,k)=>b.classList.toggle('active',data.ranks[index]===k));
    }
    function silence(){
      if(bus) {
        const t=audio.currentTime;
        bus.gain.setTargetAtTime(0,t,.008);
        const old=bus;
        setTimeout(()=>old.disconnect(),80);
        bus=null;
      }
    }
    function startSound(){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      try{
        if(!audio) audio=new Audio();
        audio.resume().catch(()=>{});
        bus=audio.createGain(); bus.connect(audio.destination);
      }catch{bus=null}
    }
    function sound(rank){
      if(!bus) return;
      const t=audio.currentTime;
      for(const [multiple,gain] of [[1,.14],[2,.035],[3,.011]]){
        const osc=audio.createOscillator(), envelope=audio.createGain();
        osc.frequency.value=frequencies[rank]*multiple;
        envelope.gain.setValueAtTime(0,t);
        envelope.gain.linearRampToValueAtTime(gain,t+.009);
        envelope.gain.exponentialRampToValueAtTime(.00005,t+.73);
        osc.connect(envelope);envelope.connect(bus);
        osc.start(t);osc.stop(t+.75);
      }
    }
    function stop(quiet=true){
      clearTimeout(timer);timer=null;playing=false;
      if(quiet) silence();
      caption(listen,'sound','Écouter le cercle');
      if(data) draw();
    }
    function render(){
      stop();
      data=Labo.gaps(step.value,n.value);
      notes.replaceChildren();
      data.lengths.forEach((value,i)=>{
        const b=button(notes,'note',names[i]+' '+value+'°',()=>{
          stop();startSound();sound(i);draw(data.ranks.indexOf(i));
          timer=setTimeout(()=>stop(false),650);
        });
        b.style.setProperty('--note',Labo.colors[i]);
        b.setAttribute('aria-label','Écouter '+names[i]+', '+value+' degrés');
      });
      state.textContent=data.points.length+' points distincts  ·  '+data.lengths.length+' note'+(data.lengths.length>1?'s':'');
      draw();
    }
    function toggle(){
      if(playing){stop();return}
      stop();playing=true;startSound();caption(listen,'pause','Arrêter');
      let i=0;
      const tick=()=>{
        if(i>=data.points.length){stop(false);return}
        draw(i);sound(data.ranks[i]);i++;
        timer=setTimeout(tick,Math.min(420,Math.max(108,6500/data.points.length)));
      };
      tick();
    }
    render();
    return ()=>{stop();if(audio)audio.close().catch(()=>{})};
  }

  function chaos(){
    const {canvas,state,panel}=setup(
      'Lancez un dé. Le résultat désigne un sommet. Avancez vers lui de la fraction choisie, marquez le point et recommencez.',
      'Les points se répartissent dans un triangle. Les faces 1 et 2 mènent en haut, 3 et 4 à droite, 5 et 6 à gauche.');
    const distance=slider('part','Part du trajet vers le sommet',25,80,50,' %',()=>reset(3500));
    const actions=el('div',panel,'actions');
    const run=button(actions,'button','',toggle);
    button(actions,'ghost','Un lancer',()=>{stop();batch(1);draw()});
    resetButton(actions,()=>{distance.value=50;reset(0)},'Effacer les points et revenir à 50 %');
    explain('D’où viennent les triangles vides ?',
      'À mi-chemin, chacun des trois déplacements envoie le grand triangle dans l’un des trois triangles de coin. Le milieu reste donc vide. À l’étape suivante, le même découpage se reproduit dans chaque coin, puis dans les coins des coins.',
      'Cette construction donne le triangle de Sierpiński. Commencez par effacer le dessin et lancez le dé à la main. Observez le dernier trajet en doré, puis lancez le tracé automatique. Que devient le trou central à 35 % du trajet ?');
    const layer=document.createElement('canvas');
    layer.width=canvas.width; layer.height=canvas.height;
    const vertices=Labo.triangle(436);
    let point, prev, face, count, dots, timer=null;
    function batch(n){
      for(let j=0;j<n;j++){
        face=Math.floor(Math.random()*6)+1;
        const k=Math.floor((face-1)/2);
        prev=point;point=Labo.move(prev,vertices[k],distance.value/100);
        dots.fillStyle=Labo.colors[k];
        dots.fillRect(point[0]-1.7,point[1]-1.7,3.4,3.4);
        count++;
      }
    }
    function draw(){
      const c=Labo.ctxAt(canvas,490,549);
      c.drawImage(layer,-490,-549);
      c.font='700 36px "DM Sans",sans-serif';c.textAlign='center';
      vertices.forEach((v,k)=>{
        Labo.line(c,v,vertices[(k+1)%3],'#b1c9df5c',2);
        Labo.dot(c,...v,9,Labo.colors[k]);
        c.fillStyle=Labo.colors[k];
        c.fillText(['1 · 2','3 · 4','5 · 6'][k],v[0],v[1]+(k===0?-38:65));
      });
      if(prev && !timer){
        Labo.line(c,prev,point,Labo.colors[0],4);
        Labo.dot(c,...prev,6,Labo.colors[1]);
      }
      Labo.dot(c,...point,15,Labo.ink);
      Labo.dot(c,...point,10,Labo.colors[0]);
      state.textContent=count?number(count)+' lancer'+(count===1?'':'s')+'  ·  Dernier lancer '+face:'Point de départ au sommet';
    }
    function reset(amount){
      stop();point=vertices[0];prev=null;count=0;
      dots=Labo.ctxAt(layer,490,549);
      batch(amount);draw();
    }
    function stop(){
      clearInterval(timer);timer=null;
      caption(run,'play','Tracer');
    }
    function toggle(){
      if(timer){stop();draw();return}
      caption(run,'pause','Pause');
      timer=setInterval(()=>{
        batch(50);
        if(count%50000 < 50) stop();
        draw();
      },42);
    }
    reset(3500);
    return stop;
  }

  function tables(){
    const {canvas,state,panel}=setup(
      'Numérotez les points à partir de zéro. Reliez chaque nombre à son produit par le multiplicateur choisi. Au bout d’un tour, repartez de zéro.',
      'Des segments relient les nombres à leur produit sur le cercle. Un exemple est mis en évidence en doré.');
    const m=slider('facteur','Multiplicateur',2,16,2,'',changed);
    const n=slider('modulo','Points sur le cercle',12,360,180,'',changed);
    const actions=el('div',panel,'actions');
    const run=button(actions,'button','',toggle);
    button(actions,'ghost','Un pas',()=>{stop();advance()});
    resetButton(actions,()=>{m.value=2;n.value=180;i=7;changed()});
    explain('Comment apparaît la courbe ?',
      'Avec 60 points et la table de 2, le point 37 rejoint le point 14. Le produit vaut 74, soit un tour de 60 et encore 14 pas.',
      'Quand les points se resserrent, les segments font apparaître une courbe à laquelle ils sont tangents. Pour la table de 2, cette enveloppe en forme de cœur s’appelle une cardioïde. Passez à la table de 3, puis à celle de 4. Combien de pointes voyez-vous ?');
    let i=7, timer=null;
    function draw(){
      Labo.strings(Labo.ctxAt(canvas,490,455),395,n.value,m.value,i);
      const total=i*m.value;
      state.textContent=i+' × '+m.value+' = '+total+'  ·  Arrivée au point '+(total%n.value);
    }
    function advance(){i=(i+1)%n.value;draw()}
    function changed(){i%=n.value;draw()}
    function stop(){clearInterval(timer);timer=null;caption(run,'play','Parcourir')}
    function toggle(){
      if(timer){stop();return}
      caption(run,'pause','Pause');
      timer=setInterval(advance,Math.max(80,6500/n.value));
    }
    stop();draw();
    return stop;
  }

  function film(fromClick){
    const movie=$('video',view);
    function play(){movie.currentTime=0;movie.play().catch(()=>{})}
    $('.replay',view).addEventListener('click',play);
    if(fromClick)play();
    else movie.load();
    return ()=>{movie.pause();movie.removeAttribute('src');movie.load()};
  }

  function hide(){
    dispose();dispose=()=>{};current='';
    viewer.close();
    view.replaceChildren();
  }
  function route(fromClick=false){
    const hash=location.hash;
    if(hash===current) return;
    if(viewer.open)hide();
    const id=routes.indexOf(hash),isFilm=hash==='#generique';
    if(id===-1 && !isFilm)return;
    current=hash;
    viewer.classList.toggle('film',isFilm);
    $('#viewer-index').textContent=isFilm?'Le générique':'Expérience 0'+(id+1);
    view.append($(isFilm?'#video-template':'#lab-template').content.cloneNode(true));
    if(!isFilm)$('#viewer-title',view).textContent=$('h3',cards[id]).textContent;
    viewer.showModal();
    viewer.scrollTop=0;
    dispose=isFilm?film(fromClick):[circle,chaos,tables][id]();
  }
  function openView(hash){
    history.pushState({lePointFixe:true},'',hash);
    route(true);
  }
  function closeView(){
    if(history.state?.lePointFixe)history.back();
    else{
      history.replaceState(null,'',location.pathname+location.search);
      hide();
    }
  }
  for(const a of document.querySelectorAll('[data-modal]')){
    a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();openView(a.hash);
    });
  }
  $('.random').addEventListener('click',()=>{
    const choices=routes.filter((_,k)=>k!==lastRandom);
    const hash=choices[Math.floor(Math.random()*choices.length)];
    lastRandom=routes.indexOf(hash);
    openView(hash);
  });
  $('.close').addEventListener('click',closeView);
  viewer.addEventListener('cancel',e=>{e.preventDefault();closeView()});
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return;
    const box=viewer.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeView();
  });
  window.addEventListener('popstate',()=>route());
  window.addEventListener('hashchange',()=>route());
  route();
})();
