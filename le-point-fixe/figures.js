'use strict';
// All angles in the musical circle are clockwise from twelve o'clock.
const Labo = (() => {
  const TAU = 2 * Math.PI;
  const colors = ['#e4c892', '#f6f5ff', '#85b3c5'];
  const ink = '#112134';
  function polar(r, turn) {
    return [r * Math.sin(TAU * turn), -r * Math.cos(TAU * turn)];
  }
  function dot(c, x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath(); c.arc(x, y, radius, 0, TAU); c.fill();
  }
  function line(c, a, b, color, width=1) {
    c.lineWidth = width; c.strokeStyle = color;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  }
  function arc(c, radius, from, to, width, color) {
    c.strokeStyle = color; c.lineWidth = width;
    c.beginPath(); c.arc(0, 0, radius, (from - .25) * TAU, (to - .25) * TAU); c.stroke();
  }
  function ctxAt(canvas, x, y) {
    const c = canvas.getContext('2d');
    c.resetTransform(); c.clearRect(0, 0, canvas.width, canvas.height);
    c.translate(x, y);
    return c;
  }
  function gaps(step, count) {
    const pts = Array.from({length:count}, (_, k) => (step * k) % 360);
    const points = [...new Set(pts)].sort((a,b) => a-b);
    const spans = points.map((a, i) => (points[i+1] ?? 360) - a);
    const lengths = [...new Set(spans)].sort((a,b) => a-b);
    return {points, spans, lengths, ranks:spans.map(s => lengths.indexOf(s))};
  }
  function music(c, data, playing=-1, cover=false) {
    const {points, spans, ranks} = data;
    const r = cover ? 178 : 327;
    const band = cover ? 39 : 74;
    const outer = r + band * .85;
    for (let k=0; k<120; k++) {
      const t = k/120;
      line(c, polar(outer+6,t), polar(outer+(k%5 ? 13:24),t), '#adc6d488', cover?1.4:2.1);
    }
    for (let k=0; k<8; k++) {
      arc(c,r*(.39+.053*k),0,.99997,cover?1.4:2,'#9bbed06b');
    }
    points.forEach((v, i) => {
      const color=colors[ranks[i]];
      const margin = Math.min(.65, spans[i] * .06);
      c.globalAlpha = playing===-1 || playing===i ? 1 : .45;
      arc(c, r, (v+margin)/360, (v+spans[i]-margin)/360, band, color);
      c.globalAlpha = 1;
      dot(c, ...polar(r-band*.72,v/360),cover?3.7:5,color);
      if (playing===i) arc(c, r+band*.61, v/360, (v+spans[i])/360, 6, color);
    });
    const target = playing<0 ? 0 : playing;
    const t = (points[target]+spans[target]/2)/360;
    const col = colors[ranks[target]];
    line(c,[0,0],polar(r-band*.25,t),col,cover?3:6);
    dot(c, ...polar(r,t), cover?7:12, ink);
    dot(c, 0, 0, cover?31:58, col);
    dot(c, 0, 0, cover?7:12, ink);
  }
  function triangle(r) {
    return [0,1,2].map(j=>polar(r,j/3));
  }
  function move(a,b,p) {
    return [a[0]+(b[0]-a[0])*p, a[1]+(b[1]-a[1])*p];
  }
  function strings(c, r, count, factor, selected=-1, cover=false) {
    const pts = Array.from({length:count},(_,i)=>polar(r, i/count));
    for(let i=0; i<count; i++){
      const target = (i*factor)%count;
      const col = i%2 ? '#f5f1eea1' : '#e4c892c7';
      line(c,pts[i],pts[target],col,cover?1.55:Math.min(3.2,380/count));
    }
    arc(c,r,0,1,1.3,'#e4c89288');
    pts.forEach(p=>dot(c,...p,cover?1.75:Math.min(5,840/count),colors[0]));
    if(selected>=0) {
      const a=pts[selected], b=pts[(selected*factor)%count];
      line(c,a,b,colors[0],6);
      for(const pt of [a,b]){ dot(c,...pt,16,ink);dot(c,...pt,11,colors[0]); }
    }
  }
  function covers() {
    music(ctxAt(document.querySelector('#cover-circle'),420,250), gaps(137,10), -1, true);
    let c = ctxAt(document.querySelector('#cover-chaos'),420,314);
    const vertices=triangle(269);
    let seed=1531;
    const rand = () => (seed = seed*16807%2147483647) / 2147483647;
    let q = [0,0];
    for(let i=0; i<34000; i++){
      const b = Math.floor(rand()*3);
      q=move(q,vertices[b],.5);
      if(i<10) continue;
      c.fillStyle=['#e4c892d4','#f6f5ffbe','#92bdcec9'][b];
      c.fillRect(...q,2.1,2.1);
    }
    strings(ctxAt(document.querySelector('#cover-times'),420,246),211,180,2,-1,true);
  }
  function hero() {
    // At every whole t this is the same square as in the ident.
    // 106° and 16° give identical contours once a whole step is completed.
    const group=document.querySelector('#turn');
    for(let j=0; j<=60; j++){
      const t=j/12;
      const s=330*Math.pow(.65,t);
      const el=document.createElementNS('http://www.w3.org/2000/svg','rect');
      const gold=j%12===0;
      const attrs={x:-s/2,y:-s/2,width:s,height:s,transform:'rotate('+(106*t)+')',
        stroke:gold?colors[0]:colors[1],'stroke-opacity':gold?1:(.83-.005*j),
        'stroke-width':gold?1.95:1.04};
      for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
      group.append(el);
    }
    const button=document.querySelector('.rotation');
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    let moving=!preference.matches;
    function sync(){
      group.parentNode.classList.toggle('running',moving);
      button.title=moving?'Suspendre la rotation':'Lancer la rotation';
      button.setAttribute('aria-label',button.title);
      button.querySelector('use').setAttribute('href',moving?'#pause':'#play');
    }
    button.addEventListener('click',()=>{moving=!moving;sync()});
    preference.addEventListener('change',()=>{moving=!preference.matches;sync()});
    sync();
  }
  hero();
  covers();
  return {colors,ink,ctxAt,dot,line,polar,gaps,music,triangle,move,strings};
})();
