'use strict';
(() => {
 const d = Sociometria.calcular(Sociometria.demoPublica()), n = d.nodes.length, C = UI.colores;
 const svg = document.getElementById('grafoDemo'), ns = 'http://www.w3.org/2000/svg';
 let selected=null,drag=null;
 const coords=Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n-Math.PI/2;return [405+245*Math.cos(a),330+238*Math.sin(a)]});
 function el(tag,attrs={},v=''){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,x])=>e.setAttribute(k,x));if(v)e.textContent=v;return e}
 const defs=el('defs');[['pos',C.azulOscuro],['neg',C.tinta]].forEach(([id,color])=>{const m=el('marker',{id,viewBox:'0 0 10 10',refX:8,refY:5,markerWidth:5,markerHeight:5,orient:'auto'});m.append(el('path',{d:'M0 0L10 5L0 10Z',fill:color}));defs.append(m)});svg.append(defs);const scene=el('g');svg.append(scene);
 function draw() {
   scene.replaceChildren();
   const filter = document.getElementById('filtroDemo').value;
   for (const link of d.links) {
     const positive = link.type === '+';
     if (filter === 'mutuas' ? !(positive && link.reciproca) : filter !== 'todos' && filter !== link.type) continue;
     const a = coords[link.source], b = coords[link.target], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
     const dx = (b[0] - a[0]) / (len || 1), dy = (b[1] - a[1]) / (len || 1);
     const separacion = d.matriz[link.target][link.source] !== '0' ? Math.min(7, len / 10) : 0;
     const inicio = Math.min(32, len * .42), final = Math.min(41, len * .48);
     const destacada = selected === null || link.source === selected || link.target === selected;
     scene.append(el('line', {
       x1: a[0] + dx * inicio - dy * separacion, y1: a[1] + dy * inicio + dx * separacion,
       x2: b[0] - dx * final - dy * separacion, y2: b[1] - dy * final + dx * separacion,
       stroke: positive ? C.azulOscuro : C.tinta, 'stroke-width': 2.3, 'stroke-dasharray': positive ? 'none' : '6 7',
       opacity: destacada ? .82 : .15, 'marker-end': positive ? 'url(#pos)' : 'url(#neg)'
     }));
   }
 for(let i=0;i<n;i++){const [x,y]=coords[i],g=el('g',{'data-demo-node':i,tabindex:0,role:'button','aria-pressed':String(selected===i),'aria-label':'P'+(i+1)+'. '+'elecciones positivas recibidas: '+d.nodes[i].recPos+'; mover con flechas del teclado',class:selected===i?'selected':''});g.append(el('circle',{cx:x,cy:y,r:33,fill:selected===i?C.azul:C.blanco,stroke:C.gris,'stroke-width':3}));const clipId='demo-avatar-'+i;
 const clip=el('clipPath',{id:clipId});clip.append(el('circle',{cx:x,cy:y,r:30}));scene.append(clip);
 g.append(el('image',{href:Avatares.porIndice(i),x:x-30,y:y-30,width:60,height:60,
   'clip-path':'url(#'+clipId+')','pointer-events':'none'}));
 g.append(el('rect',{x:x-24,y:y+26,width:48,height:20,rx:10,fill:C.blanco,stroke:C.borde}));
 g.append(el('text',{x,y:y+40,'text-anchor':'middle','font-size':13,'font-weight':700,fill:C.tinta,'pointer-events':'none'},'P'+(i+1)));scene.append(g)}}
 document.getElementById('filtroDemo').addEventListener('change',draw);draw();
 function select(i,focus=false){selected=i;draw();document.querySelectorAll('.demo-move').forEach(b=>{b.disabled=false});AnalisisRelacional.destacar(document.getElementById('graficoRankingDemo'),selected);const person=d.nodes[i];document.getElementById('detalleDemo').textContent='P'+(i+1)+': '+'elecciones positivas recibidas: '+person.recPos+'; negativas recibidas: '+person.recNeg+'; reciprocidades positivas: '+person.mutPos+'.';if(focus)svg.querySelector('[data-demo-node="'+i+'"]')?.focus();}
 function coord(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
 svg.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-demo-node]');if(!g||e.button!==0||drag)return;const i=Number(g.getAttribute('data-demo-node'));select(i,true);drag={i,p:coord(e),start:[...coords[i]],pointer:e.pointerId};svg.setPointerCapture(e.pointerId);e.preventDefault();});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const p=coord(e),i=drag.i;coords[i]=[Math.max(45,Math.min(765,drag.start[0]+p.x-drag.p.x)),Math.max(45,Math.min(615,drag.start[1]+p.y-drag.p.y))];draw();});
 function end(e) {
   if (!drag || e.pointerId !== drag.pointer) return;
   const { i, start } = drag;
   drag = null;
   if (e.type !== 'pointerup') coords[i] = start;
   if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
   select(i, true);
 }
 svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
 svg.addEventListener('lostpointercapture', end);
 svg.addEventListener('click', event => {
   const node = event.target.closest('[data-demo-node]');
   if (node && event.detail === 0) select(Number(node.dataset.demoNode), true);
 });
 svg.addEventListener('keydown',e=>{const g=e.target.closest('[data-demo-node]');if(!g)return;const i=Number(g.getAttribute('data-demo-node'));if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i,true);}else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const step=e.shiftKey?25:12;coords[i][0]=Math.max(45,Math.min(765,coords[i][0]+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0)));coords[i][1]=Math.max(45,Math.min(615,coords[i][1]+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0)));select(i,true);}});
 // Reposicionamiento accesible sin arrastrar, por clic o toque.
 document.querySelectorAll('.demo-move').forEach(button=>button.addEventListener('click',()=>{
   if(selected===null)return;
   const steps={left:[-24,0],right:[24,0],up:[0,-24],down:[0,24]};
   const [dx,dy]=steps[button.dataset.demoMove]||[0,0];
   if(!dx&&!dy)return;
   coords[selected][0]=Math.max(45,Math.min(765,coords[selected][0]+dx));
   coords[selected][1]=Math.max(45,Math.min(615,coords[selected][1]+dy));
   select(selected);
 }));
 function zoom(factor){const box=svg.viewBox.baseVal;const w=Math.max(270,Math.min(1400,box.width*factor));const h=w*660/810;svg.setAttribute('viewBox',[box.x+(box.width-w)/2,box.y+(box.height-h)/2,w,h].join(' '));}
 document.querySelectorAll('.demo-pan').forEach(button=>button.addEventListener('click',()=>{
   const box=svg.viewBox.baseVal,shift=box.width*.12;
   const steps={left:[-shift,0],right:[shift,0],up:[0,-shift],down:[0,shift]};
   const [dx,dy]=steps[button.dataset.demoPan]||[0,0];
   svg.setAttribute('viewBox',[box.x+dx,box.y+dy,box.width,box.height].join(' '));
 }));
 document.getElementById('demoZoomMas').addEventListener('click',()=>zoom(.8));
 document.getElementById('demoZoomMenos').addEventListener('click',()=>zoom(1.25));
 document.getElementById('demoZoomAjustar').addEventListener('click',()=>svg.setAttribute('viewBox','0 0 810 660'));
 document.getElementById('restablecerDemo').addEventListener('click',()=>{coords.splice(0,n,...Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n-Math.PI/2;return [405+245*Math.cos(a),330+238*Math.sin(a)]}));selected=null;document.querySelectorAll('.demo-move').forEach(b=>{b.disabled=true});document.getElementById('detalleDemo').textContent='Posiciones originales recuperadas.';draw();AnalisisRelacional.destacar(document.getElementById('graficoRankingDemo'),null);});
 AnalisisRelacional.insertar(document.getElementById('descripcionDemo'),d);
 AnalisisRelacional.grafico(document.getElementById('graficoRankingDemo'), d, i => {
   select(i, true);
   UI.desplazar(svg, 'center');
 }, n => 'P' + (n.id + 1), n => Avatares.porIndice(n.id));
 const rank = UI.ordenarElecciones(d.nodes);
 document.getElementById('rankingDemo').replaceChildren(UI.tabla(['Participante','Positivas recibidas','Negativas recibidas','Reciprocidades positivas'],rank.map(x=>[UI.el('span',{className:'persona-con-foto'},UI.el('img',{className:'avatar-mini',src:Avatares.porIndice(x.id),alt:''}),'P'+(x.id+1)),String(x.recPos),String(x.recNeg),String(x.mutPos)]),'Resultados del caso ficticio'));
 for(const [id,v] of [['demoPersonas',n],['demoPos',d.metricas.totalPos],['demoNeg',d.metricas.totalNeg],['demoMut',d.metricas.paresMutPos]])document.getElementById(id).textContent=v;
})();
