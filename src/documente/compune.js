// Compune documentele ca listă de blocuri; aceleași blocuri merg pe ecran și în Word.
import { cnpGresit } from './act.js'
import { areEx, interv, desf } from './autorizare-auto.js'
import {CAMP,SECTIUNI,NOU,VECHI,LUCRARI,activ,lipsa,areRlu,FOC_VECHI,randuri} from './campuri.js'
export const num=x=>{if(typeof x==='number')return x;let s=String(x??'').trim().replace(/\s/g,'').replace(/[^\d.,-]/g,'');if(!s)return NaN;
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)};
export const fmt=(n,z=2)=>isFinite(n)?n.toLocaleString('ro-RO',{minimumFractionDigits:z,maximumFractionDigits:z}):'';
const zi=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?`${m[3]}.${m[2]}.${m[1]}`:s||''};
const suma=(a,f)=>a.reduce((t,x)=>t+(num(f(x))||0),0);
function calc(P){
 const acd=suma(P.niv,n=>n.a),acut=suma(P.niv.filter(n=>n.cut),n=>n.a),au=suma(P.niv,n=>suma(n.inc,i=>i.a));
 const par=P.niv.find(n=>/^parter/i.test(n.n)),ac=num(P.v.ac)||num(par?.a)||NaN,st=num(P.v.s_teren);
 return{acd,acut,au,ac,st,pot:ac/st*100,cut:acut?acut/st:NaN,verde:num(P.v.s_verde)/st*100}}
function expira(P){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(P.v.cu_data||''),l=num(P.v.cu_luni);if(!m||!l)return null;
 const d=new Date(+m[1],+m[2]-1+l,1),z=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(+m[3],z));return d}
const dz=d=>[d.getDate(),d.getMonth()+1].map(x=>String(x).padStart(2,'0')).join('.')+'.'+d.getFullYear();


export {calc};
// Bilanțul suprafețelor pentru anexa la autorizație. La clădire nouă nivelurile sunt doar ce se propune; la intervenții sunt situația finală
export function suprafete(P){
 const v=P.v,C=calc(P),z=x=>num(x)||0,e=areEx(v),ex={c:e?num(v.s_ex):0,d:e?num(v.ac_ex_d):0,u:e?num(v.ac_ex_u):0},ds={c:z(v.ac_ds_c),d:z(v.ac_ds_d),u:z(v.ac_ds_u)},K=['c','d','u'];
 const f=g=>Object.fromEntries(K.map(k=>[k,g(k)])),mt=f(k=>Math.max(0,ex[k]-ds[k])),n={c:C.ac,d:C.acd||NaN,u:C.au||NaN};
 const pr=desf(v)?f(()=>0):interv(v)?f(k=>Math.max(0,n[k]-mt[k])):n,tot=desf(v)?mt:interv(v)?n:f(k=>mt[k]+n[k]),afara=C.acd-C.acut;
 return{ex,ds,mt,pr,tot,clad:n,potEx:ex.c/C.st*100,cutEx:ex.d/C.st,pot:tot.c/C.st*100,cut:(tot.d-(desf(v)?0:afara))/C.st}}
// Unelte de compunere, comune tuturor memoriilor
function compozitor(P){
 const V=P.v,C=calc(P),B=[];let n1=0,n2=0,ph=[];
 const are=id=>V[id]!=null&&String(V[id]).trim()!=='';
 const val=id=>{const f=CAMP[id],x=String(V[id]).trim();return f.k==='date'?zi(x):f.k==='num'&&/^\d{4,}$/.test(x)?(+x).toLocaleString('ro-RO'):x.replace(/[.;\s]+$/,'')};
 const gol=l=>({s:`[de completat: ${l}]`,m:1});
 const tok=id=>are(id)?{s:val(id)}:gol(CAMP[id].l.replace(/ \(.*?\)$/,''));
 // o fraza dispare daca ii lipseste un camp optional; un camp obligatoriu lipsa ramane marcat
 const fraza=s=>{const ids=[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]);
  if(ids.some(i=>!activ(CAMP[i],P)||(!are(i)&&!CAMP[i].r)))return[];
  return s.split(/(\{\w+\})/).filter(Boolean).map((x,i)=>x[0]==='{'?(i?tok(x.slice(1,-1)):mare(tok(x.slice(1,-1)))):{s:x})};
 const mare=r=>r.m?r:{...r,s:r.s.charAt(0).toUpperCase()+r.s.slice(1)};
 const flush=()=>{B.push(...ph);ph=[]};
 const pune=b=>{flush();B.push(b)};
 const H1=(t,fara)=>{ph=[{t:'h1',s:t,fara}]};
 const H2=t=>{ph=ph.filter(x=>x.t==='h1');ph.push({t:'h2',s:t})};
 const p=(...fr)=>{const r=[];for(const f of fr){const q=fraza(f);if(q.length){if(r.length)r.push({s:' '});r.push(...q)}}if(r.length)pune({t:'p',r})};
 const et=(lab,id)=>{const f=CAMP[id];if(activ(f,P)&&(are(id)||f.r))pune({t:'p',r:[{s:lab+'. ',b:1},mare(tok(id)),{s:'.'}]})};
 const kv=rows=>{const q=rows.map(([l,s])=>[l,typeof s==='string'?fraza(s):s]).filter(x=>x[1].length);if(q.length)pune({t:'kv',rows:q})};
 const lista=id=>{const f=CAMP[id];if(!activ(f,P))return;if(are(id))pune({t:'ul',rows:String(V[id]).split('\n').map(x=>x.replace(/^[-•\s]+/,'').trim()).filter(Boolean)});else if(f.r)pune({t:'p',r:[tok(id)]})};
 // text lung: rândurile cu „- ” devin listă, restul paragrafe; titlul apare doar dacă există text
 const tx=(id,t)=>{if(!are(id)||!activ(CAMP[id],P))return;if(t)H2(t);let l=[];const g=()=>{if(l.length)pune({t:'ul',rows:l});l=[]};for(const r of String(V[id]).split('\n').map(x=>x.trim()).filter(Boolean)){if(/^[-•]\s/.test(r))l.push(r.replace(/^[-•]\s*/,''));else{g();const m=/^((?:Subsol|Demisol|Parter|Etaj[^.]{0,8}|Mansard[ăa])\.)\s(.*)$/.exec(r);pune({t:'p',r:m?[{s:m[1]+' ',b:1},{s:m[2]}]:[{s:r}]})}}g()};
 const tb=(id,t)=>{const f=CAMP[id],q=are(id)&&activ(f,P)?randuri(V[id]):[];if(!q.length)return;if(t)H2(t);pune({t:'tab',cap:f.cap,w:f.w,rows:q.map(r=>f.cap.map((_,i)=>[{s:(r[i]||'').trim()||'–'}]))})};
 const X=(n,u,l,z)=>isFinite(n)&&n>0?[{s:fmt(n,z)+u}]:[gol(l)];
 const lim=(id,u)=>are(id)?[{s:val(id)+u}]:CAMP[id].r?[tok(id)]:[{s:'–'}];

 const gata=lit=>{let L='';for(const b of B){if(b.t==='h1'){n2=0;if(b.fara){L=null;continue}n1++;L=lit?lit[n1-1]:n1;b.n=L+'.'}else if(b.t==='h2')b.n=L===null?'':L+'.'+ ++n2}return B};
 return{V,C,B,are,val,gol,tok,pune,H1,H2,p,et,kv,lista,X,lim,gata,tx,tb}}

function arhitectura(P){
 const{V,C,are,gol,tok,pune,H1,H2,p,et,kv,lista,X,lim,gata,tx,tb}=compozitor(P);
 if(are('a_scrise')||are('a_planse')){H1('Borderou',true);if(are('a_scrise')){H2('Piese scrise');lista('a_scrise')}if(are('a_planse')){H2('Piese desenate');lista('a_planse')}}
 H1('Date generale');
 H2('Obiectul proiectului');
 kv([['Denumirea proiectului','{denumire}'],['Amplasament',are('judet')?'{adresa}, {localitate}, județul {judet}':'{adresa}, {localitate}'],['Beneficiar','{beneficiar}'],['Proiectant general','{proiectant}'],['Șef de proiect','{sef}'],['Număr proiect','{nr}'],['Faza de proiectare','{faza}'],['Data elaborării','{data}']]);
 H2('Certificatul de urbanism');
 p('Documentația este întocmită în baza Certificatului de urbanism nr. {cu_nr} din {cu_data}, emis de {cu_emitent}, valabil {cu_luni} luni.');
 et('Condiționări','cu_conditii');tx('x_tema','Tema de proiectare');

 H1('Caracteristicile amplasamentului');
 H2('Regimul juridic');
 p('Terenul are suprafața de {s_teren} mp, numărul cadastral {cadastral} și este înscris în cartea funciară nr. {cf}.','Dreptul asupra imobilului rezultă din: {act}.');
 et('Servituți, sarcini și interdicții','sarcini');
 H2('Regimul economic');
 p('Folosința actuală: {folosinta}.','Destinația admisă: {destinatie}.','Funcțiunea propusă: {functiune}.');
 H2('Regimul tehnic');
 p('Imobilul se află în {utr}.','Documentația de urbanism aplicabilă: {doc_urb}.');
 pune({t:'tab',cap:['Indicator','Admis','Propus'],w:[46,27,27],rows:[
  ['Procent de ocupare (POT)',lim('pot_max',' %'),X(C.pot,' %','POT')],
  ['Coeficient de utilizare (CUT)',lim('cut_max',''),X(C.cut,'','CUT')],
  ['Regim de înălțime',lim('regim_max',''),[tok('regim')]],
  ['Înălțime la cornișă (m)',lim('h_cor_max',''),[tok('h_cor')]],
  ['Înălțime maximă (m)',lim('h_max',''),[tok('h_tot')]],
  ['Locuri de parcare',lim('parc_min',''),[tok('parcare')]],
  ['Spațiu verde',lim('verde_min',' %'),X(C.verde,' %','spațiu verde')]]});
 et('Condiție pentru limitele de mai sus','limite_cond');
 et('Alte reguli de amplasare','ret_obs');tx('x_calc','Modul de calcul al indicatorilor');tx('x_incadrare','Încadrarea în localitate și în zonă');
 H2('Starea inițială a terenului');
 p('{forma}.','{initial}.');
 H2('Vecinătăți și retrageri');
 pune({t:'tab',cap:['Latura','Vecinătate','Lungime (m)','Retragere (m)'],w:[22,38,20,20],rows:P.vecini.map(v=>[`${v.n}, ${v.r}`,v.c?[{s:v.c}]:[gol('vecin')],v.l?[{s:v.l}]:[gol('m')],v.d?[{s:v.d}]:[gol('m')]])});
 if(['ret_al','ret_lat','ret_sp'].some(are))p('Retragerea minimă la stradă este de {ret_al} m.','Retragerea minimă laterală este de {ret_lat} m.','Retragerea minimă posterioară este de {ret_sp} m.');tx('x_implant','Principii de amplasare');
 H2('Accesul');p('{acces}.');
 H2('Condiții de teren și zonă seismică');
 p('Condițiile de fundare sunt stabilite prin studiul geotehnic: {geo}.','Parametrii seismici de calcul sunt ag = {ag} și Tc = {tc}.','Cota ±0,00 corespunde cotei absolute {cota0}.','Cota terenului amenajat este {cta}.');
 tx('x_topo','Sistematizarea verticală');tx('x_clima','Condiții climatice');
 H2('Protecția elementelor cu semnificație culturală');p('{protectie}.');

 if(P.v.lucrare!==NOU){H1('Construcția existentă');
  H2('Descriere și stare actuală');p('{ex_desc}.');et('Diagnostic','ex_stare');
  H2('Expertiză și releveu');et('Expertiza tehnică','ex_expertiza');et('Releveul','ex_releveu');
  H2('Elemente păstrate și desființate');et('Se păstrează','ex_pastrat');et('Se desființează','ex_desf')}

 H1('Construcția propusă');
 H2('Lucrările proiectate');p('{lucrari}.');
 H2('Conceptul și organizarea funcțională');p('{concept}.');p('{functional}.');et('Circulația verticală','verticala');
 tx('x_niv','Descrierea pe niveluri');tx('x_volum','Volumetrie și fațade');tx('x_ilum','Iluminare naturală, însorire și ventilare');tx('x_circ','Circulații interioare');tx('x_dot','Dotări și echipare');
 H2('Indicatori tehnici');
 const nv=P.niv.filter(n=>n.n);
 kv([['Funcțiunea','{functiune}'],['Regim de înălțime','{regim}'],['Aria construită la sol',X(C.ac,' mp','aria construită')],
  ...nv.map(n=>['Aria construită, '+n.n.toLowerCase(),n.a?[{s:fmt(num(n.a))+' mp'}]:[gol('arie '+n.n)]]),
  ['Aria construită desfășurată',X(C.acd,' mp','aria desfășurată')],
  ...(C.acut!==C.acd?[['Aria luată în calculul CUT',X(C.acut,' mp','arie CUT')]]:[]),
  ['Aria utilă totală',X(C.au,' mp','aria utilă')],
  ['Alei, platforme și parcări','{s_alei} mp'],['Spațiu verde','{s_verde} mp'],
  ['Categoria de importanță','{cat_imp}'],['Clasa de importanță / de consecințe','{cls_imp}']]);
 H2('Bilanțul suprafețelor');
 pune({t:'niv',rows:nv.map(n=>({n:n.n,inc:n.inc.filter(i=>i.n||i.a),tot:suma(n.inc,i=>i.a)})),tot:C.au});
 H2({locuinta:'Cerințe specifice locuinței',hala:'Cerințe specifice halei',birouri:'Cerințe specifice birourilor',comercial:'Cerințe specifice funcțiunii'}[P.tip]);
 for(const f of SECTIUNI.find(s=>s.id==='specific').f)et(f.l.replace(/ \(m\)$/,', în metri'),f.id);

 H1('Soluții tehnice și finisaje');
 H2('Sistemul constructiv');et('Structura','structura');et('Fundațiile','fundatii');p('Dimensionarea elementelor este prezentată în memoriul și planșele de rezistență.');
 tx('x_sap','Lucrări de terasamente');tx('x_infra','Infrastructura');tx('x_supra','Suprastructura');
 H2('Închideri și compartimentări');et('Pereți exteriori','p_ext');et('Pereți interiori','p_int');et('Tâmplărie exterioară','tamplarie');
 tx('x_zid','Execuția zidăriilor și a compartimentărilor');tb('x_strat','Alcătuirea elementelor de construcție');tx('x_termo','Izolații termice');tx('x_hidro','Hidroizolații');
 H2('Acoperișul');p('{acoperis}.');tx('x_sarp');
 H2('Finisaje');
 kv([['Interior, pereți','{fin_per}'],['Interior, tavane','{fin_tav}'],['Interior, pardoseli','{fin_par}'],['Exterior, fațade','{fin_fat}'],['Exterior, soclu','{fin_soc}'],['Exterior, terase și trepte','{fin_ter}']]);
 et('Reguli locale privind aspectul exterior','reg_aspect');
 tb('x_fin','Tabloul finisajelor interioare');tx('x_pard','Pardoseli');tx('x_tenc','Tencuieli, placaje și zugrăveli');tx('x_tampl','Tâmplărie exterioară și interioară');tb('x_tab_t','Tabloul de tâmplărie');tx('x_conf','Balustrade, confecții metalice și lucrări exterioare');

 H1('Utilități și instalații');
 if(are('x_san'))H2('Soluții generale');
 kv([['Alimentare cu apă','{apa}'],['Canalizare menajeră','{canal}'],['Ape pluviale','{pluvial}'],['Energie electrică','{electric}'],['Gaze naturale','{gaz}'],['Încălzire și răcire','{incalzire}'],['Ventilare','{ventilare}'],['Surse regenerabile','{regenerabile}'],['Iluminat exterior','{iluminat}']]);
 et('Condiții din certificatul de urbanism','reg_edil');
 tx('x_san','Alimentare cu apă și instalații sanitare');tx('x_can','Canalizare menajeră și pluvială');tx('x_elec','Instalații electrice');tx('x_slab','Curenți slabi');tx('x_inc','Încălzire, răcire și apă caldă');tx('x_vent','Ventilare');tx('x_regen','Surse regenerabile și contorizare');

 H1('Amenajări exterioare');
 H2('Parcarea');p('Locuri de parcare în limita proprietății: {parcare}.','{parc_desc}.');
 H2('Împrejmuirea');et('La stradă','gard_str');et('Laterală și posterioară','gard_lat');et('Reguli locale','reg_gard');
 tx('x_alei','Alei, platforme și împrejmuire: execuție');
 H2('Amenajarea peisageră și mobilierul');p('{vegetatie}.');et('Mobilier exterior','mobilier');tx('x_plant');
 H2('Colectarea selectivă a deșeurilor');p('{gunoi}.');
 H1('Relația cu vecinătățile');p('{vecini_rel}.');

 H1('Îndeplinirea cerințelor de calitate');
 H2('Rezistență mecanică și stabilitate');p('{q_rez}.');tx('x_q_rez');
 H2('Securitate la incendiu');p(V.foc_reg===FOC_VECHI?'Construcția are gradul de rezistență la foc {foc_grad} și riscul de incendiu {foc_risc}, potrivit normativului P 118-1999, aplicabil proiectului.':'Construcția are nivelul de stabilitate la incendiu {foc_nivel} și riscul de incendiu {foc_risc}, potrivit normativului P 118/1-2025.');et('Compartimentare','foc_comp');et('Evacuare','foc_evac');et('Instalații și mijloace de stingere','foc_inst');et('Aviz de securitate la incendiu','foc_aviz');tx('x_q_foc');
 H2('Igienă și sănătate');p('{q_ig}.');tx('x_q_ig');
 H2('Siguranță și accesibilitate în exploatare');p('{q_sig}.');tx('x_q_sig');et('Accesibilitate','q_acc');tx('x_q_acc');
 H2('Protecție la zgomot');p('{q_zg}.');tx('x_q_zg');
 H2('Economie de energie și izolare termică');p('Închiderile exterioare sunt alcătuite astfel: {p_ext}.','{q_en}.');tx('x_q_en');
 H2('Utilizarea sustenabilă a resurselor');p('{q_res}.');tx('x_q_res');

 H1('Protecția mediului');et('În perioada de execuție','mediu_ex');et('În funcțiune','mediu_f');if(are('x_mediu'))tx('x_mediu','Măsuri pe factori de mediu');tb('x_deseu','Gestionarea deșeurilor din construcții');
 H1('Organizarea de șantier și protecția civilă');et('Organizarea de șantier','santier');et('Protecție civilă','pciv');tx('x_os','Organizarea execuției');tx('x_ssm','Securitate și sănătate în muncă');tx('x_psi','Prevenirea incendiilor pe șantier');
 H1('Execuția, controlul calității și exploatarea');tb('x_etape','Succesiunea lucrărilor');tb('x_faze','Controlul calității pe parcursul execuției');tx('x_recep','Recepția, cartea tehnică și urmărirea în timp');tx('x_obl','Precizări și obligații');
 H1('Avize, acorduri și studii');H2('Avize și acorduri cerute prin certificatul de urbanism');lista('avize');H2('Studii, expertize și verificări');lista('studii');
 H1('Acte normative');lista('acte');
 pune({t:'semn',r:[tok('arhitect')]});
 return gata()}


const bifate=(V,id)=>String(V[id]||'').split('|').filter(Boolean);

/* ── Memoriul pentru certificatul de urbanism ── */
function pentruCU(P){
 const{V,C,are,gol,tok,pune,H1,H2,p,et,kv,X,val,gata}=compozitor(P),D=V.c_operatie==='DESFIINȚARE',st=num(V.s_teren),ex=num(V.s_ex)||0,sc=num(V.cu_sc),sd=num(V.cu_sd);
 H1('Date generale');
 kv([['Denumirea proiectului','{denumire}'],['Amplasament',are('judet')?'{adresa}, {localitate}, județul {judet}':'{adresa}, {localitate}'],['Beneficiar','{beneficiar}'],['Proiectant','{proiectant}'],['Număr proiect','{nr}'],['Faza',[{s:'Obținere certificat de urbanism'}]],['Data elaborării','{data}']]);
 H1('Obiectul documentației');
 p(D?'Documentația este întocmită pentru obținerea certificatului de urbanism în vederea desființării: {denumire}.':'Documentația este întocmită pentru obținerea certificatului de urbanism în vederea realizării investiției: {denumire}.','{cu_solicit}.');
 H1('Situația existentă');
 H2('Regimul juridic');p('Imobilul are numărul cadastral {cadastral} și este înscris în cartea funciară nr. {cf}.','Suprafața terenului este de {s_teren} mp.','Dreptul asupra imobilului rezultă din: {act}.');et('Servituți, sarcini și interdicții','sarcini');
 H2('Regimul economic');p('Folosința actuală: {folosinta}.');
 H2('Descrierea terenului');p('{forma}.','{initial}.');et('Accesul','acces');et('Construcții existente','ex_scurt');
 H2('Vecinătăți');vecinatati(P,pune,gol,0);
 H1(D?'Lucrările de desființare':'Investiția propusă');
 if(D){et('Motivul desființării','d_motiv');et('Lucrările','lucrari');et('Modul de desființare','d_mod');et('Funcțiunea ulterioară a terenului','functiune')}
 else{H2('Descrierea investiției');p('{lucrari}.');et('Funcțiunea propusă','functiune');et('Sistem constructiv și materiale','cu_struct');et('Parcare și circulații','cu_parc')}
 H2('Indicatori urbanistici');
 pune({t:'tab',cap:['Indicator','Existent',D?'După desființare':'Propus'],w:[46,27,27],rows:[
  ['Suprafața terenului',X(st,' mp','suprafața terenului'),X(st,' mp','suprafața terenului')],
  ['Aria construită',[{s:fmt(ex)+' mp'}],D?[{s:'0,00 mp'}]:X(sc,' mp','aria construită')],
  ...(D?[]:[['Aria desfășurată',[{s:'–'}],X(sd,' mp','aria desfășurată')]]),
  ['POT',st?[{s:fmt(ex/st*100)+' %'}]:[gol('POT')],D?[{s:'0,00 %'}]:X(sc/st*100,' %','POT')],
  ...(D?[]:[['CUT',[{s:'–'}],X(sd/st,'','CUT')],['Regim de înălțime',[{s:'–'}],[tok('regim')]],['Înălțime maximă',[{s:'–'}],are('cu_h')?[{s:val('cu_h')+' m'}]:[{s:'–'}]],['Spațiu verde',[{s:'–'}],are('cu_verde')&&st?[{s:val('cu_verde')+' mp ('+fmt(num(V.cu_verde)/st*100)+' %)'}]:[{s:'–'}]]])]});
 H1('Utilități');p('{cu_util}.');
 if(are('cu_santier')){H1('Organizarea de șantier');p('{cu_santier}.')}
 H1('Documente anexate');pune({t:'ul',rows:bifate(V,'c_anexe').filter(x=>!/^descrierea/.test(x)).concat(bifate(V,'c_anexe').length?[]:['[de completat în fila Cererea: anexe]'])});
 pune({t:'semn',r:[tok('arhitect')]});return gata()}
function vecinatati(P,pune,gol,ret=1){pune({t:'tab',cap:['Latura','Vecinătate','Lungime (m)',...(ret?['Retragere (m)']:[])],w:ret?[22,38,20,20]:[25,50,25],rows:P.vecini.map(v=>[ret?`${v.n}, ${v.r}`:v.n,v.c?[{s:v.c}]:[gol('vecin')],v.l?[{s:v.l}]:[gol('m')],...(ret?[v.d?[{s:v.d}]:[gol('m')]]:[])])})}

/* ── Memoriul PUD / PUZ și regulamentul aferent ──
   Proiectele noi urmează structura din anexele 4 și 5 la Ordinul MDLPA 1.022/2026; cele începute înainte de 25.08.2026 păstrează forma veche */
function urbanism(P){
 const{V,are,gol,tok,pune,H1,H2,p,et,kv,lista,X,lim,val,gata,tx,tb}=compozitor(P),st=num(V.s_teren),F=V.p_fel||'PUD',pot=num(V.p_pot),cut=num(V.p_cut),nou=V.p_regim!==VECHI,puz=F==='PUZ',cuRlu=areRlu(V),ced=P.ind?.baza?num(P.ind.ced)||0:0,sb=st-ced;
 const nume=puz?'Plan urbanistic zonal':nou?'Proiect urbanistic de detaliu':'Plan urbanistic de detaliu';
 const borderou=titlu=>{H1('Borderou',nou);H2('Piese scrise');pune({t:'ul',rows:[titlu,...(cuRlu?['Regulament local de urbanism aferent '+F]:[])]});H2('Piese desenate');lista('p_planse');H2('Colectiv de elaborare');et('Șef de proiect','p_sef');if(are('p_colectiv'))lista('p_colectiv')};
 const recunoastere=()=>{
 kv([['Denumirea lucrării',[{s:nume+' – '},tok('denumire')]],['Amplasament',are('judet')?'{adresa}, {localitate}, județul {judet}':'{adresa}, {localitate}'],['Suprafața reglementată','{s_teren} mp'],['Beneficiar','{beneficiar}'],['Proiectant','{proiectant}'],['Număr proiect','{nr}'],['Data elaborării','{data}'],['Certificat de urbanism','nr. {cu_nr} din {cu_data}, emis de {cu_emitent}']]);
};
 const baza=()=>{H2('Baza legală');lista('p_baza')},surse=()=>{H2('Surse documentare');lista('p_surse')};
 const cadru=()=>{et('Relieful și forma terenului','forma');et('Condiții climatice','p_clima')},hidro=()=>et('Rețeaua hidrografică','p_hidro'),geo=()=>{et('Condiții geotehnice','geo');p('Parametrii seismici de calcul sunt ag = {ag} și Tc = {tc}.');et('Riscuri naturale și antropice','p_riscuri')};
 const terenuri=()=>{lista('p_terenuri');vecinatati(P,pune,gol,0)},juridic=()=>{p('Dreptul asupra terenurilor rezultă din: {act}.','{p_jur}.');et('Servituți, sarcini și interdicții','sarcini')};
 const inVigoare=()=>{p('{p_prevederi}.');et('Documentația aplicabilă','doc_urb');et('Condiționări din certificatul de urbanism','cu_conditii')};
 const retrageri=()=>kv([['Retragere față de aliniament','{p_ral}'],['Retrageri laterale','{p_rlat}'],['Retragere posterioară','{p_rsp}']]);
 const indicatori=()=>{
 pune({t:'tab',cap:['Indicator','Admis prin documentația în vigoare','Propus'],w:[40,33,27],rows:[
  ['Suprafața reglementată',[{s:'–'}],X(st,' mp','suprafața')],...(ced?[['Suprafața de calcul, după cedarea terenului',[{s:'–'}],X(sb,' mp','suprafața')]]:[]),['POT',lim('pot_max',' %'),[are('p_pot')?{s:fmt(pot)+' %'}:tok('p_pot')]],['CUT',lim('cut_max',''),[are('p_cut')?{s:fmt(cut)}:tok('p_cut')]],
  ['Arie construită maximă',[{s:'–'}],X(sb*pot/100,' mp','arie construită')],['Arie desfășurată maximă',[{s:'–'}],X(sb*cut,' mp','arie desfășurată')],
  ['Regim de înălțime',lim('regim_max',''),[tok('p_rh')]],['Înălțime maximă (m)',lim('h_max',''),[tok('p_h')]],['Spații verzi',lim('verde_min',' %'),are('p_verde')&&st?[{s:fmt(num(V.p_verde))+' mp ('+fmt(num(V.p_verde)/sb*100)+' %)'}]:[tok('p_verde')]],
  ...(are('p_loturi')?[['Număr de loturi',[{s:'–'}],[tok('p_loturi')]]]:[])]});
};
 const bilant=()=>{
 const bl=P.bil.filter(b=>b.n&&(b.ex||b.pr));
 if(bl.length){H2('Bilanț teritorial');const pc=x=>st&&isFinite(num(x))?fmt(num(x)/st*100):'–',nr=x=>isFinite(num(x))?fmt(num(x)):'–',sx=suma(bl,b=>b.ex),sp=suma(bl,b=>b.pr);
  pune({t:'tab',cap:['Zona','Existent (mp)','%','Propus (mp)','%'],w:[36,19,13,19,13],rows:[...bl.map(b=>[b.n,[{s:nr(b.ex)}],[{s:pc(b.ex)}],[{s:nr(b.pr)}],[{s:pc(b.pr)}]]),['Total',[{s:fmt(sx),b:1}],[{s:pc(sx),b:1}],[{s:fmt(sp),b:1}],[{s:pc(sp),b:1}]]]})}
};
 const edilitare=()=>{et('Alimentare cu apă și incendiu','p_ed_apa');et('Canalizare și ape pluviale','p_ed_can');et('Energie electrică și iluminat','p_ed_ee');et('Gaze naturale și încălzire','p_ed_gaz');et('Telecomunicații','p_ed_tc');et('Gospodărie comunală','p_gosp')};

 const loturi=()=>{const f=CAMP.p_lot,q=randuri(V.p_lot),S=q.reduce((t,r)=>t+(num(r[1])||0),0),z=x=>x&&x.trim()?x.trim():'–';
  pune({t:'tab',cap:['Lot','Suprafața (mp)','Deschidere (m)','Adâncime (m)','Arie construită maximă (mp)','Arie desfășurată maximă (mp)'],w:[9,17,17,17,20,20],rows:[...q.map(r=>[z(r[0]),[{s:fmt(num(r[1]))||'–'}],[{s:z(r[2])}],[{s:z(r[3])}],[{s:fmt(num(r[1])*pot/100)||'–'}],[{s:fmt(num(r[1])*cut)||'–'}]]),['Total',[{s:fmt(S),b:1}],'','',[{s:fmt(S*pot/100),b:1}],[{s:fmt(S*cut),b:1}]]]})};
 // estimare din datele introduse; nu apare dacă lipsesc
 const breviar=()=>{const n=num(V.p_loturi)||1,om=n*num(V.p_pers),q=om*num(V.p_qapa)/1000,d=om*num(V.p_qdes),k=num(V.p_kw),c=num(V.p_csim),R=[];if(!(om>0))return;
  R.push(['Locuitori estimați',`${fmt(n,0)} locuințe x ${fmt(num(V.p_pers),0)} persoane`,fmt(om,0)+' persoane']);
  if(q>0)R.push(['Necesar mediu de apă',`${fmt(om,0)} persoane x ${fmt(num(V.p_qapa),0)} l/zi`,fmt(q)+' mc/zi'],['Ape uzate menajere','egal cu necesarul de apă',fmt(q)+' mc/zi']);
  if(d>0)R.push(['Deșeuri menajere',`${fmt(om,0)} persoane x ${fmt(num(V.p_qdes))} kg/zi`,fmt(d)+' kg/zi']);
  if(k>0)R.push(['Putere electrică instalată',`${fmt(n,0)} locuințe x ${fmt(k)} kW`,fmt(n*k)+' kW']);
  if(k>0&&c>0)R.push(['Putere electrică simultană',`${fmt(n*k)} kW x ${fmt(c)}`,fmt(n*k*c)+' kW']);
  H2('Breviar de calcul estimativ');pune({t:'tab',cap:['Mărime','Calcul','Rezultat'],w:[34,40,26],rows:R.map(r=>[r[0],[{s:r[1]}],[{s:r[2],b:1}]])});pune({t:'p',r:[{s:'Valorile sunt orientative și se definitivează la faza de proiect tehnic, împreună cu operatorii de rețele.'}]})};

 if(nou&&!puz){
  borderou('Memoriu justificativ');
  H1('Introducere');H2('Date de recunoaștere a documentației');recunoastere();H2('Obiectul lucrării');p('{p_obiect}.');tx('p_d_scop','Scopul și obiectivele documentației');baza();surse();
  H1('Încadrarea în UAT și în zonă');p('{p_incadrare}.');et('Zona / UTR conform documentației în vigoare','utr');et('Evoluția zonei','p_evolutie');tx('p_d_loc','Relația cu localitatea');tb('p_d_dot','Dotări în zona de influență');
  H1('Încadrarea în documentațiile de urbanism și strategice');H2('Concluzii din documentații aprobate, în vigoare');inVigoare();if(are('p_paralel')){H2('Documentații elaborate concomitent cu PUD');p('{p_paralel}.')}
  H1('Situația existentă');
  H2('Accesibilitatea la căile de comunicație');p('{p_circ_ex}.');tx('p_d_circ');H2('Terenul, limitele și vecinătățile');terenuri();cadru();hidro();
  H2('Funcțiunile, ocuparea terenurilor și fondul construit');p('{p_constr_ex}.');tx('p_d_vec');H2('Tipul de proprietate asupra terenurilor');juridic();H2('Condiții geotehnice și riscuri');geo();tx('p_d_geo');
  H2('Regimul de protecție');p('{protectie}.');H2('Echiparea edilitară existentă');p('{p_edil_ex}.');tb('p_d_edil');H2('Starea mediului');p('{p_mediu_ex}.');H2('Disfuncționalități');p('{p_disf}.');tb('p_d_disf');H2('Concluziile studiilor de fundamentare');p('{p_studii}.');tx('p_d_stud');
  H1('Propunerile și recomandările populației');p('{p_consult}.');
  H1('Reglementări');
  H2('Obiective noi și soluția propusă');p('{p_concept}.');et('Variante studiate','p_variante');tb('p_d_var');et('Funcțiuni și compatibilitatea cu vecinătățile','p_functiuni');tx('p_d_comp','Compoziția urbanistică și spațiul public');if(are('p_lot')){H2('Parcelarea');p('{p_parcelare}.');loturi();tx('p_d_lott')}else et('Parcelarea','p_parcelare');
  H2('Amplasarea și conformarea construcțiilor');p('{p_amplasare}.');tx('p_d_edif');tx('p_d_vol','Volumetrie, materiale și culori');tx('p_d_impr','Împrejmuiri');H2('Regimul de construire');retrageri();indicatori();H2('Accese, circulații și parcaje');p('{p_circ}.');tb('p_d_drum');tx('p_d_drumt');et('Parcaje','p_parcari');tx('p_d_parc');tx('p_d_sig','Siguranța circulației, accesibilitate și intervenție');tx('p_d_sv','Sistematizarea verticală');
  H2('Amenajări peisagere, spații verzi și mediu');p('{p_mediu}.');tx('p_d_verde');tx('p_d_clim','Adaptarea la schimbările climatice');tx('p_d_med','Protecția factorilor de mediu');H2('Echiparea edilitară propusă');edilitare();tx('p_d_apa','Alimentare cu apă: soluție');tx('p_d_can','Canalizare: soluție');tx('p_d_ee','Energie, gaze și telecomunicații: soluție');breviar();H2('Zone de protecție și restricții');p('{p_zone}.');H2('Circulația terenurilor și obiective de utilitate publică');p('{p_public}.');tb('p_d_jur');bilant();
  tb('p_d_etape','Etapele de realizare');tb('p_d_cost','Categorii de costuri');
  H1('Concluzii');et('Consecințele lucrărilor propuse','p_consecinte');tx('p_d_imp');et('Măsuri care decurg din PUD','p_concl');et('Dimensionarea lucrărilor edilitare','p_dimens');tx('p_d_obl','Condiții pentru autorizare')
 }else if(nou){
  borderou('Memoriu general');
  H1('Introducere');H2('Date de recunoaștere a Planului Urbanistic Zonal');recunoastere();H2('Scopul și obiectivele generale ale PUZ');p('{p_obiect}.');H2('Delimitarea zonei reglementate și a zonei studiate');p('{p_delim}.');baza();surse();
  H1('Descrierea situației existente');
  if(are('p_context')){H2('Contextul general');p('{p_context}.')}
  H2('Încadrarea în unitatea administrativ-teritorială');p('{p_incadrare}.');et('Zona / UTR conform documentației în vigoare','utr');terenuri();H2('Evoluția zonei reglementate și a zonei studiate');p('{p_evolutie}.');
  H2('Elemente ale cadrului natural');cadru();H2('Caracteristici geotehnice');geo();if(are('p_hidro')){H2('Caracteristici hidrotehnice');hidro()}
  H2('Circulații și transport');p('{p_circ_ex}.');H2('Analiza morfologică');p('{p_morf}.');et('Fondul construit','p_constr_ex');H2('Patrimoniu cultural');p('{protectie}.');H2('Tipuri de proprietate asupra terenurilor');juridic();
  H2('Echipare tehnico-edilitară');p('{p_edil_ex}.');H2('Probleme de mediu');p('{p_mediu_ex}.');H2('Opțiuni ale factorilor interesați');p('{p_consult}.');
  H1('Analiză SWOT');et('Puncte tari','p_sw_s');et('Puncte slabe','p_sw_w');et('Oportunități','p_sw_o');et('Amenințări','p_sw_t');
  H1('Concluziile studiilor de fundamentare privind disfuncționalitățile');p('{p_studii}.');et('Disfuncționalități','p_disf');
  H1('Diagnostic prospectiv');p('{p_diag}.');
  H1('Soluțiile propuse pentru eliminarea sau diminuarea disfuncționalităților');
  H2('Prevederile documentațiilor de urbanism în vigoare');inVigoare();
  if(are('p_pr_cadru')){H2('Valorificarea cadrului natural');p('{p_pr_cadru}.')}H2('Condiții geotehnice');p('{p_pr_geo}.');if(are('p_pr_hidro')){H2('Condiții hidrotehnice');p('{p_pr_hidro}.')}
  H2('Dezvoltarea și organizarea circulațiilor');p('{p_circ}.');et('Parcaje','p_parcari');
  H2('Zonificare funcțională, bilanț teritorial, indici și indicatori');p('{p_functiuni}.');et('Parcelarea','p_parcelare');retrageri();indicatori();bilant();
  H2('Propuneri de dezvoltare spațială');p('{p_concept}.','{p_amplasare}.');et('Variante studiate','p_variante');H2('Protejarea patrimoniului cultural');p('{p_pr_patr}.');H2('Dezvoltarea echipării tehnico-edilitare');edilitare();
  H2('Protecția mediului și reducerea impactului schimbărilor climatice');p('{p_mediu}.');et('Zone de protecție și restricții','p_zone');H2('Circulația terenurilor. Obiective de utilitate publică');p('{p_public}.');
  H1('Concluzii');et('Consecințele lucrărilor propuse','p_consecinte');p('{p_concl}.')
 }else{
  borderou('Memoriu general');
  H1('Introducere');H2('Date de recunoaștere a documentației');recunoastere();baza();H2('Obiectul lucrării');p('{p_obiect}.');surse();
  H1('Situația existentă');H2('Evoluția zonei');p('{p_evolutie}.');H2('Încadrarea în localitate');p('{p_incadrare}.');et('Zona / UTR conform documentației în vigoare','utr');H2('Terenurile și vecinătățile');terenuri();
  H2('Elemente ale cadrului natural');cadru();hidro();geo();H2('Circulația');p('{p_circ_ex}.');H2('Ocuparea terenurilor și fondul construit');p('{p_constr_ex}.');H2('Echiparea edilitară');p('{p_edil_ex}.');H2('Probleme de mediu');p('{p_mediu_ex}.');
  H2('Protecția patrimoniului');p('{protectie}.');H2('Regimul juridic și circulația terenurilor');juridic();H2('Disfuncționalități');p('{p_disf}.');
  H1('Propuneri de dezvoltare urbanistică');H2('Concluziile studiilor de fundamentare');p('{p_studii}.');H2('Prevederile documentațiilor de urbanism în vigoare');inVigoare();
  H2('Soluția propusă');p('{p_concept}.');et('Variante studiate','p_variante');et('Funcțiuni și compatibilitatea cu vecinătățile','p_functiuni');et('Parcelarea','p_parcelare');
  H2('Amplasarea și compoziția');p('{p_amplasare}.');retrageri();H2('Accese și circulații');p('{p_circ}.');et('Parcaje','p_parcari');H2('Indicatori urbanistici');indicatori();bilant();H2('Echiparea edilitară propusă');edilitare();
  H2('Zone de protecție și restricții');p('{p_zone}.');H2('Protecția mediului');p('{p_mediu}.');H2('Obiective de utilitate publică și circulația terenurilor');p('{p_public}.');H2('Informarea și consultarea publicului');p('{p_consult}.');
  H1('Concluzii');p('{p_concl}.')
 }
 if(cuRlu){
 H1('Regulament local de urbanism aferent '+F,nou);
 let a=0;const art=(t,f)=>{a++;pune({t:'p',r:[{s:`Art. ${a}. ${t}`,b:1}]});f()},txt=(id)=>p('{'+id+'}.');
 H2('Dispoziții generale');art('Domeniul de aplicare',()=>p('Prezentul regulament stabilește condițiile de construire pentru terenul de {s_teren} mp reglementat prin '+F+'.'));
 H2('Utilizarea terenurilor');art('Utilizări admise',()=>lista('r_adm'));if(are('r_cond'))art('Utilizări admise cu condiții',()=>lista('r_cond'));art('Utilizări interzise',()=>lista('r_int'));
 H2('Amplasarea și conformarea construcțiilor');art('Regim de construire',()=>txt('r_regim'));art('Regim de înălțime',()=>p('Regimul maxim este {p_rh}, cu înălțimea maximă de {p_h} m.'));art('Retrageri minime',()=>kv([['Față de aliniament','{p_ral}'],['Laterale','{p_rlat}'],['Posterioară','{p_rsp}']]));art('Împrejmuiri',()=>txt('r_gard'));art('Aspectul exterior',()=>txt('r_aspect'));
 H2('Indicatori urbanistici');art('POT, CUT și spații verzi',()=>kv([['POT maxim','{p_pot} %'],['CUT maxim','{p_cut}'],['Spații verzi minime','{p_verde} mp']]));
 H2('Circulații, parcaje și echipare');art('Accese',()=>p('{p_circ}.'));art('Parcaje',()=>txt('r_parc'));art('Echipare edilitară',()=>txt('r_edil'));
 H2('Mediu și zone de protecție');art('Spații verzi și plantate',()=>txt('r_verde'));art('Zone de protecție',()=>txt('p_zone'));if(are('r_alte'))art('Alte prevederi',()=>txt('r_alte'));
 H2('Dispoziții finale');art('Autorizarea',()=>pune({t:'p',r:[{s:`Autorizarea construcțiilor se face cu respectarea prezentului regulament, a planșelor ${F} și a legislației în vigoare.`}]}));
 }
 pune({t:'semn',r:[tok('p_sef')]});return gata(nou&&!puz?'ABCDEFGHIJ':null)}

export const compune=(doc,P)=>({memcu:pentruCU,arh:arhitectura,pud:urbanism}[doc])(P);
function controlArh(P,azi){
 const V=P.v,C=calc(P),R=[],e=t=>R.push({c:'err',t}),w=t=>R.push({c:'warn',t}),o=t=>R.push({c:'ok',t});
 const cmp=(a,b,ok,ko)=>{if(isFinite(a)&&isFinite(b))a<=b+1e-9?o(ok):e(ko)};
 cmp(Math.round(C.pot*100)/100,num(V.pot_max),`POT ${fmt(C.pot)} % se încadrează în ${V.pot_max} %`,`POT ${fmt(C.pot)} % depășește maximul de ${V.pot_max} %`);
 cmp(Math.round(C.cut*100)/100,num(V.cut_max),`CUT ${fmt(C.cut)} se încadrează în ${V.cut_max}`,`CUT ${fmt(C.cut)} depășește maximul de ${V.cut_max}`);
 cmp(num(V.h_tot),num(V.h_max),`Înălțimea maximă se încadrează în ${V.h_max} m`,`Înălțimea de ${V.h_tot} m depășește ${V.h_max} m`);
 cmp(num(V.h_cor),num(V.h_cor_max),`Înălțimea la cornișă se încadrează în ${V.h_cor_max} m`,`Cornișa la ${V.h_cor} m depășește ${V.h_cor_max} m`);
 cmp(num(V.parc_min),num(V.parcare),'Numărul locurilor de parcare este suficient',`Sunt ${V.parcare} locuri de parcare, dar se cer ${V.parc_min}`);
 cmp(num(V.verde_min),Math.round(C.verde*100)/100,`Spațiul verde este de ${fmt(C.verde)} %, peste minimul cerut`,`Spațiul verde este de ${fmt(C.verde)} %, sub minimul de ${V.verde_min} %`);
 for(const v of P.vecini){const m=num(V[{'stradă':'ret_al',lateral:'ret_lat',spate:'ret_sp'}[v.r]]);cmp(m,num(v.d),`Retragerea la ${v.n.toLowerCase()} respectă minimul de ${fmt(m)} m`,`Retragerea la ${v.n.toLowerCase()} este ${v.d} m, sub minimul de ${fmt(m)} m`)}
 for(const n of P.niv){const u=suma(n.inc,i=>i.a);if(u&&num(n.a)&&u>num(n.a))e(`${n.n}: aria utilă (${fmt(u)} mp) este mai mare decât cea construită`)}
 const ex=(C.ac||0)+(num(V.s_verde)||0)+(num(V.s_alei)||0);if(C.st&&num(V.s_verde)&&num(V.s_alei)&&C.ac&&Math.abs(ex-C.st)>1)w(`Construit, alei și verde însumează ${fmt(ex)} mp, iar terenul are ${fmt(C.st)} mp`);
 const x=expira(P);if(x){x<azi?e(`Certificatul de urbanism a expirat la ${dz(x)}`):(x-azi<864e5*60?w:o)(`Certificatul expiră la ${dz(x)}. Prelungirea se cere cu cel puțin 15 zile lucrătoare înainte`)}
 if(V.cu_verdict&&!/^Da/.test(V.cu_verdict))(V.cu_verdict==='Nu'?e:w)(`În CU, investiția: ${V.cu_verdict.toLowerCase()}`);
 if(V.limite_cond)w(`Confirmă condiția pentru POT și CUT: ${V.limite_cond}`);
 if(V.foc_reg===FOC_VECHI)w('Ai ales normativul de incendiu din 1999. Verifică dacă proiectul se încadrează la excepțiile din Ordinul 267/2025');
 else if(V.foc_grad&&!V.foc_nivel)w(`Proiectul are „grad de rezistență la foc: ${V.foc_grad}”, după normativul vechi. Stabilește nivelul de stabilitate după P 118/1-2025, nu copia valoarea`);
 if(!V.acte_ok)w('Actele normative nu sunt marcate ca verificate');
 return R}

export function verificari(doc,P,azi=new Date()){
 const V=P.v,R=[],e=t=>R.push({c:'err',t}),w=t=>R.push({c:'warn',t}),o=t=>R.push({c:'ok',t}),st=num(V.s_teren),n=id=>num(V[id]);
 if(doc==='arh')R.push(...controlArh(P,azi));
 if(doc==='cerere'||doc==='ac'){const cg=cnpGresit(P.act?.cnp);if(cg)e(cg);else if(!P.act?.cnp||!P.act?.nr)w('CNP-ul sau numărul actului de identitate nu e completat. Îl scrii la „Solicitant” sau de mână, pe document');if(V.imob_tip==='Construcții'&&!n('s_ex'))w('Ai ales „Construcții”, dar lipsește suprafața construită existentă');if(doc==='cerere'&&V.sol_calitate==='împuternicit al titularului'&&!String(V.c_anexe).includes('împuternicirea'))e('Solicitantul este împuternicit, dar împuternicirea nu e bifată la anexe')}
 if(doc==='ac'){const S=suprafete(P),x=expira(P),lim=(a,b,t)=>{if(isFinite(a)&&isFinite(b))a<=b+1e-9?o(`${t} total, ${fmt(a)}, se încadrează în limita de ${fmt(b)}`):e(`${t} total este ${fmt(a)} și depășește limita de ${fmt(b)} din certificatul de urbanism`)};
  lim(S.pot,n('pot_max'),'POT');lim(S.cut,n('cut_max'),'CUT');
  if(x)x<azi?e(`Certificatul de urbanism a expirat la ${dz(x)}`):o(`Certificatul de urbanism este valabil până la ${dz(x)}`);
  if(['c','d','u'].some(k=>S.ds[k]>S.ex[k]))e('Suprafața desființată este mai mare decât cea existentă');
  if(interv(V)&&!desf(V))w('La intervenții, nivelurile din memoriu trebuie să descrie situația finală, nu doar partea nouă');
  if(interv(V)&&!desf(V)&&['ace_hc','ace_hm','ace_vol','ace_sis','ace_mat','ace_stab'].some(k=>!V[k]))w('La fișa clădirii lipsesc unele date existente. Unde e scrisă o singură valoare, ea este cea propusă');
  if(!V.ac_v_rez)w('Nu e trecut verificatorul pentru rezistență mecanică și stabilitate');
  const an=String(V.ac_anexe??'');if(V.ac_anexe===undefined)w('Anexele sunt bifate automat. Verifică lista: cererea e o declarație pe propria răspundere');
  if(V.ac_avize===undefined&&V.avize)w('Avizele anexate sunt preluate din lista cerută prin CU. Lasă doar ce ai obținut');
  if(V.sol_calitate==='împuternicit al titularului')w('Solicitantul este împuternicit. Formularul nu are rubrică pentru împuternicire, deci adaug-o la dosar');
  w('„Dreapta” și „stânga” terenului sunt socotite privind dinspre stradă');
  if(P.imob.length)w('Formularul cere câte o anexă tehnică pentru fiecare imobil. Aici se completează cea pentru imobilul 1');
  if(V.c_incadrare==='lucrări inginerești')w('Punctele 10-13, pentru lucrări inginerești, rămân de completat în Word')}
 if(doc==='memcu'&&V.c_operatie!=='DESFIINȚARE'){if(st&&n('cu_sc')>st)e('Aria construită este mai mare decât terenul');if(n('cu_sd')<n('cu_sc'))e('Aria desfășurată este mai mică decât cea construită')}
 if(doc==='pud'){const sb=st-(P.ind?.baza?num(P.ind.ced)||0:0);
  const cmp=(a,b,t)=>{if(isFinite(a)&&isFinite(b))a<=b+1e-9?o(`${t} se încadrează în limita de ${fmt(b)}`):e(`${t}: ${fmt(a)} depășește limita de ${fmt(b)} din documentația în vigoare`)};
  cmp(n('p_pot'),n('pot_max'),'POT');cmp(n('p_cut'),n('cut_max'),'CUT');cmp(n('p_h'),n('h_max'),'Înălțimea');
  if(st&&n('p_verde')&&isFinite(n('verde_min')))n('p_verde')/sb*100+1e-9>=n('verde_min')?o('Spațiul verde respectă minimul cerut'):e(`Spațiul verde este ${fmt(n('p_verde')/sb*100)} %, sub minimul de ${V.verde_min} %`);
  const nou=V.p_regim!==VECHI,pud=V.p_fel!=='PUZ';
  if(nou&&pud&&n('p_loturi')>12)e('Noul Cod permite prin PUD o parcelare de cel mult 12 loturi (art. 82). Verifică dacă e nevoie de PUZ');
  if(nou&&pud)w('După noul Cod, PUD se aprobă prin dispoziția primarului, nu prin HCL (art. 85)');
  if(nou&&pud&&!/ilustrar|variante/i.test(V.p_planse||''))w('Ordinul 1.022/2026 cere la PUD și planșa de ilustrare urbanistică, cu cel puțin două variante');
  if(nou&&!/utilitate publică/i.test(V.p_planse||''))w('Din lista de planșe lipsește cea cu obiectivele de utilitate publică, cerută de Ordinul 1.022/2026');
  if(nou&&!/topogr/i.test(V.p_studii+' '+V.p_surse)||nou&&!/geotehn/i.test(V.p_studii+' '+V.p_surse))w('La studii trebuie să apară cel puțin studiul topografic și cel geotehnic');
  if(nou&&!pud)w('Regulamentul din aplicație este simplificat. Pentru PUZ, Ordinul 1.022/2026 cere prevederi separate pentru fiecare zonă funcțională');
  if(!nou)w('Confirmă că procedura a început înainte de 25.08.2026');
  if(V.p_lot){const s=randuri(V.p_lot).reduce((t,r)=>t+(num(r[1])||0),0),k=randuri(V.p_lot).length;if(sb&&Math.abs(s-sb)>1)e(`Loturile însumează ${fmt(s)} mp, iar terenul de împărțit are ${fmt(sb)} mp`);if(n('p_loturi')&&k!==n('p_loturi'))e(`Tabelul are ${k} loturi, dar în memoriu sunt scrise ${V.p_loturi}`)}
  const tr=String(V.p_terenuri||'').match(/([\d.,]+)\s*mp/g);if(tr&&tr.length>1&&st){const s=tr.reduce((a,x)=>a+num(x.replace(/\s*mp/,'')),0);Math.abs(s-st)>1?e(`Terenurile însumează ${fmt(s)} mp, dar suprafața reglementată este ${fmt(st)} mp`):o('Suma terenurilor corespunde cu suprafața reglementată')}
  for(const[k,t]of[['ex','existent'],['pr','propus']]){const s=suma(P.bil,b=>b[k]);if(s&&st&&Math.abs(s-st)>1)e(`Bilanțul ${t} însumează ${fmt(s)} mp, iar terenul are ${fmt(st)} mp`)}}
 if(['arh','ac'].includes(doc)&&V.c_operatie!=='DESFIINȚARE'&&num(V.s_alei)>0&&calc(P).pot>0){const q=calc(P),t=(q.ac+num(V.s_alei))/q.st*100;w(`POT este calculat doar din clădire: ${fmt(q.pot)} %. Textul publicat al Legii nr. 169/2026 e neclar în privința aleilor, parcajelor și teraselor. Cu ele incluse ar fi ${fmt(t)} %. Cere primăriei punctul de vedere în scris`)}
 const L=lipsa(P,doc);if(L.length)w(`${L.length} date obligatorii lipsesc și apar marcate în document`);else o('Toate datele obligatorii sunt completate');
 return R.sort((a,b)=>['err','warn','ok'].indexOf(a.c)-['err','warn','ok'].indexOf(b.c))}
