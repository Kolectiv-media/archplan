// Documentele în Word: antet gri aliniat la dreapta, subcapitole pe bară gri, niveluri colorate
import {num,fmt} from './compune.js'
export const CULNIV=['DCE6F1','D5E5E0','FBE0D6','EFE3F1','E9EBD3'];
export function docWord(D,B,P,titlu,cerere){
 const F='Century Gothic',R=(r,o={})=>new D.TextRun({text:r.s,bold:r.b||o.bold,color:o.color,size:o.size,...(r.m?{highlight:'yellow',bold:false,color:'000000'}:{})});
 const bd={style:D.BorderStyle.SINGLE,size:4,color:'9A9A9A'},bb={top:bd,bottom:bd,left:bd,right:bd};
 const cel=(runs,w,o={})=>new D.TableCell({width:{size:w,type:D.WidthType.DXA},borders:bb,columnSpan:o.span,margins:{top:50,bottom:50,left:90,right:90},shading:o.fill?{type:D.ShadingType.CLEAR,color:'auto',fill:o.fill}:undefined,
  children:[new D.Paragraph({keepNext:!!o.kn,alignment:o.right?D.AlignmentType.RIGHT:undefined,children:runs.map(r=>R(r,{size:18,bold:o.bold,color:o.color}))})]});
 const W=9638,tab=(cols,rows)=>new D.Table({width:{size:W,type:D.WidthType.DXA},columnWidths:cols,rows}),sp=()=>new D.Paragraph({spacing:{after:80},children:[]});
 const rd=(c,o={})=>new D.TableRow({cantSplit:true,children:c,...o});
 const out=[new D.Paragraph({alignment:D.AlignmentType.CENTER,spacing:{before:cerere?100:900,after:cerere?120:240},children:[new D.TextRun({text:titlu,bold:true,size:32})]}),
  ...(cerere?[]:[new D.Paragraph({alignment:D.AlignmentType.CENTER,spacing:{after:700},children:[new D.TextRun({text:P.v.denumire||'',bold:true,size:24,color:'7A1F2B'})]})])];
 for(const b of B){
  if(b.t==='h1')out.push(new D.Paragraph({heading:D.HeadingLevel.HEADING_1,children:[new D.TextRun((b.n?b.n+' ':'')+b.s)]}));
  else if(b.t==='h2')out.push(new D.Paragraph({heading:D.HeadingLevel.HEADING_2,shading:{type:D.ShadingType.CLEAR,color:'auto',fill:'DDDDDD'},children:[new D.TextRun(b.n+'  '+b.s)]}));
  else if(b.t==='p'){const L=[[]];b.r.forEach(r=>r.s.split('\n').forEach((s,i)=>{if(i)L.push([]);L[L.length-1].push({...r,s})}));const nx=B[B.indexOf(b)+1]?.t,kn=nx==='semn'||b.r.length===1&&!!b.r[0].b||nx==='ul'&&/:$/.test(b.r[b.r.length-1].s);L.forEach((l,i)=>out.push(new D.Paragraph({keepNext:kn,keepLines:kn,alignment:D.AlignmentType.JUSTIFIED,spacing:{after:i<L.length-1?40:120,line:288},children:l.map(r=>R(r))})))}
  else if(b.t==='pc')out.push(new D.Paragraph({alignment:D.AlignmentType.CENTER,spacing:{after:100},children:b.r.map(r=>R(r))}));
  else if(b.t==='chk')b.items.forEach(x=>out.push(new D.Paragraph({spacing:{after:30},indent:{left:240},children:[new D.TextRun({text:(x.on?'☒ ':'☐ ')+x.s,bold:x.on})]})));
  else if(b.t==='ul')b.rows.forEach(s=>out.push(new D.Paragraph({numbering:{reference:'l',level:0},spacing:{after:60,line:264},children:[new D.TextRun(s)]})));
  else if(b.t==='kv'){const c=[3400,W-3400];out.push(tab(c,b.rows.map(([l,r])=>rd([cel([{s:l}],c[0],{fill:'F4F4F4'}),cel(r,c[1],{bold:true})]))),sp())}
  else if(b.t==='tab'){const c=b.w.map(x=>Math.floor(W*x/100));out.push(tab(c,[rd(b.cap.map((s,i)=>cel([{s}],c[i],{kn:1,fill:'DDDDDD',bold:true})),{tableHeader:true}),...b.rows.map((q,k)=>rd(q.map((x,i)=>cel(typeof x==='string'?[{s:x}]:x,c[i],{kn:b.rows.length<15&&k<b.rows.length-1}))))]),sp())}
  else if(b.t==='niv'){const c=[4700,2900,W-7600],rs=[rd([cel([{s:'Încăpere'}],c[0],{kn:1,fill:'BFBFBF',bold:true}),cel([{s:'Pardoseală'}],c[1],{kn:1,fill:'BFBFBF',bold:true}),cel([{s:'Arie utilă (mp)'}],c[2],{kn:1,fill:'BFBFBF',bold:true,right:1})],{tableHeader:true})];
   b.rows.forEach((n,i)=>{const f=CULNIV[i%5];rs.push(rd([cel([{s:n.n}],W,{kn:1,span:3,fill:f,bold:true})]));
    (n.inc.length?n.inc:[{n:'',a:''}]).forEach(x=>rs.push(rd([cel([x.n?{s:x.n}:{s:'[de completat: încăperi]',m:1}],c[0]),cel([{s:x.p||''}],c[1]),cel([{s:x.a?fmt(num(x.a)):''}],c[2],{right:1})])));
    rs.push(rd([cel([{s:'Total arie utilă, '+n.n.toLowerCase()}],c[0]+c[1],{span:2,right:1,fill:f}),cel([{s:fmt(n.tot)}],c[2],{right:1,fill:f,bold:true})]))});
   rs.push(rd([cel([{s:'Total arie utilă'}],c[0]+c[1],{span:2,right:1,fill:'F6D55C',bold:true}),cel([{s:fmt(b.tot)}],c[2],{right:1,fill:'F6D55C',bold:true})]));out.push(tab(c,rs),sp())}
  else if(b.t==='semn')out.push(new D.Paragraph({spacing:{before:360},keepNext:true,children:[new D.TextRun('Întocmit,')]}),new D.Paragraph({children:b.r.map(r=>R(r,{bold:true}))}));
 }
 const h=(o)=>({font:F,bold:true,color:'000000',...o}),gri={type:D.ShadingType.CLEAR,color:'auto',fill:'E8E8E8'};
 const adr=[P.v.adresa,P.v.localitate,P.v.judet&&'județul '+P.v.judet].filter(Boolean).join(', ');
 return new D.Document({creator:P.v.proiectant||'',title:titlu,
  styles:{default:{document:{run:{font:F,size:20}},heading1:{run:h({size:cerere?22:27}),paragraph:{spacing:{before:cerere?200:420,after:cerere?90:180},keepNext:true}},heading2:{run:h({size:20}),paragraph:{spacing:{before:240,after:140},keepNext:true}}}},
  numbering:{config:[{reference:'l',levels:[{level:0,format:D.LevelFormat.BULLET,text:'•',alignment:D.AlignmentType.LEFT,style:{paragraph:{indent:{left:500,hanging:260}}}}]}]},
  sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1500,bottom:1134,left:1134,right:1134}}},
   headers:cerere?undefined:{default:new D.Header({children:[new D.Paragraph({alignment:D.AlignmentType.RIGHT,shading:gri,children:[new D.TextRun({text:[P.v.nr,P.v.denumire].filter(Boolean).join(' – '),bold:true,size:17})]}),new D.Paragraph({alignment:D.AlignmentType.RIGHT,shading:gri,children:[new D.TextRun({text:adr,size:16})]})]})},
   footers:{default:new D.Footer({children:[new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({size:16,children:[D.PageNumber.CURRENT,' / ',D.PageNumber.TOTAL_PAGES]})]})]})},children:out}]})}
