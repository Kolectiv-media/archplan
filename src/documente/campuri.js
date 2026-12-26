// Câmpurile documentelor. Un câmp se scrie o dată și apare în toate documentele care îl folosesc.
// k: tip control; r: obligatoriu; ty: doar pentru aceste tipuri; ex: doar la intervenții pe construcții existente;
// cand: condiție; sug: text propus. În secțiuni, un text simplu trimite la un câmp definit în altă parte.
import {citesteInd} from './ind-date.js';
import {citesteProf} from './profil.js';
import {citesteCant} from './cantitati.js';
import {ARH_DET} from './detaliu-arh.js';
import {PUD_DET} from './detaliu-pud.js';
import {AUTO,LUCRARI_AC,ANEXE_AC,UTIL_AC,areEx,interv} from './autorizare-auto.js';
export const FOC_NOU='P 118/1-2025',FOC_VECHI='P 118-1999, proiect exceptat';
export const TIPURI={locuinta:'Locuință',hala:'Hală',birouri:'Birouri',comercial:'Spațiu comercial / alt tip'};
export const NOU='Construire nouă';
const ARH=[
{id:'proiect',t:'Proiect',f:[
 {id:'denumire',l:'Denumirea investiției',k:'area',r:1,cu:1,h:'Identică cu cea din certificatul de urbanism'},
 {id:'lucrare',l:'Felul lucrării',k:'sel',o:[NOU,'Extindere','Modificare / consolidare','Schimbare de destinație','Amenajare spațiu existent'],v:NOU},
 {id:'nr',l:'Număr proiect',k:'text',r:1},
 {id:'faza',l:'Faza',k:'sel',o:['PAC','PT','PAC + PT'],v:'PAC',h:'PAC înlocuiește fostul DTAC'},
 {id:'data',l:'Data memoriului',k:'date',r:1},
 {id:'beneficiar',l:'Beneficiar',k:'text',r:1,cu:1},
 {id:'proiectant',l:'Proiectant general',k:'text',r:1,v:'Studio Office Kolectiv SRL'},
 {id:'arhitect',l:'Întocmit (arhitect)',k:'text',r:1},
 {id:'sef',l:'Șef de proiect',k:'text'},
 {id:'a_scrise',l:'Borderou: piese scrise (câte una pe rând)',k:'area',sug:'Memoriu tehnic de arhitectură\nCertificatul de urbanism și documentele anexă\nAvize și acorduri\nStudiu geotehnic\nReferate de verificare\nDeviz general'},
 {id:'a_planse',l:'Borderou: piese desenate (câte una pe rând)',k:'area',sug:v=>['A01 Plan de încadrare în zonă','A02 Plan de situație, scara 1:500 sau 1:200',...(/^\s*(s|d)\b/i.test(v.regim||'')?['A03 Plan subsol, scara 1:100']:[]),'Planuri de nivel, scara 1:100','Plan învelitoare, scara 1:100','Secțiuni, scara 1:100','Fațade, scara 1:100','Plan și detalii împrejmuire'].join('\n')}]},
{id:'cu',t:'Certificat de urbanism',f:[
 {g:'Identificare'},
 {id:'cu_nr',l:'Număr CU',k:'text',r:1,cu:1},
 {id:'cu_data',l:'Data CU',k:'date',r:1,cu:1},
 {id:'cu_emitent',l:'Emitent',k:'text',r:1,cu:1},
 {id:'cu_luni',l:'Valabilitate (luni)',k:'num',r:1,cu:1},
 {id:'cu_verdict',l:'Investiția se poate realiza?',k:'sel',r:1,cu:1,o:['','Da, cu respectarea documentației de urbanism','Parțial, cu condiționări','Condiționat de PUD','Condiționat de PUZ','Nu','Necompletat în certificat']},
 {id:'cu_conditii',l:'Condiționări din CU',k:'area',cu:1},
 {g:'Imobil și regim juridic'},
 {id:'adresa',l:'Adresa',k:'text',r:1,cu:1},
 {id:'localitate',l:'Localitate / sector',k:'text',r:1,cu:1},
 {id:'judet',l:'Județ',k:'text',cu:1},
 {id:'cadastral',l:'Număr cadastral',k:'text',r:1,cu:1},
 {id:'cf',l:'Carte funciară',k:'text',r:1,cu:1},
 {id:'s_teren',l:'Suprafața terenului (mp)',k:'num',r:1,cu:1},
 {id:'act',l:'Act de proprietate sau contract',k:'text',r:1,cu:1},
 {id:'sarcini',l:'Servituți, sarcini, interdicții',k:'area',cu:1},
 {id:'protectie',l:'Monument, zonă protejată, sit arheologic',k:'area',r:1,cu:1,h:'Dacă nu este cazul, scrie asta explicit',sug:'Imobilul nu este monument istoric și nu se află într-o zonă construită protejată sau în zona de protecție a unui monument'},
 {g:'Regim economic'},
 {id:'folosinta',l:'Folosința actuală',k:'text',r:1,cu:1},
 {id:'destinatie',l:'Destinația admisă, relevantă pentru proiect',k:'area',r:1,cu:1},
 {g:'Regim tehnic'},
 {id:'doc_urb',l:'Documentația de urbanism și hotărârea',k:'area',r:1,cu:1},
 {id:'utr',l:'Zona / subzona / UTR',k:'text',r:1,cu:1},
 {id:'pot_max',l:'POT maxim (%)',k:'num',r:1,cu:1},
 {id:'cut_max',l:'CUT maxim',k:'num',r:1,cu:1},
 {id:'limite_cond',l:'POT sau CUT depind de o condiție?',k:'text',cu:1,h:'De exemplu canalizare publică sau proprie'},
 {id:'regim_max',l:'Regim de înălțime maxim',k:'text',r:1,cu:1},
 {id:'h_max',l:'Înălțime maximă (m)',k:'num',cu:1},
 {id:'h_cor_max',l:'Înălțime maximă la cornișă (m)',k:'num',cu:1},
 {id:'ret_al',l:'Retragere minimă la stradă (m)',k:'num',cu:1},
 {id:'ret_lat',l:'Retragere minimă laterală (m)',k:'num',cu:1},
 {id:'ret_sp',l:'Retragere minimă posterioară (m)',k:'num',cu:1},
 {id:'ret_obs',l:'Alte reguli de amplasare',k:'area',cu:1,h:'De exemplu: jumătate din înălțimea clădirii'},
 {id:'parc_min',l:'Locuri de parcare cerute',k:'num',cu:1,h:'Numărul rezultat pentru proiect'},
 {id:'verde_min',l:'Spațiu verde minim (%)',k:'num',cu:1},
 {id:'reg_gard',l:'Reguli pentru împrejmuire',k:'area',cu:1},
 {id:'reg_aspect',l:'Reguli pentru aspectul exterior',k:'area',cu:1},
 {id:'reg_edil',l:'Condiții de echipare edilitară',k:'area',cu:1},
 {g:'Cerințe pentru autorizare'},
 {id:'avize',l:'Avize și acorduri cerute (câte unul pe rând)',k:'area',r:1,cu:1},
 {id:'studii',l:'Studii, expertize și verificări (câte unul pe rând)',k:'area',cu:1}]},
{id:'teren',t:'Amplasament',f:[
 {id:'forma',l:'Forma și relieful terenului',k:'area',r:1},
 {id:'initial',l:'Starea inițială a terenului',k:'area',r:1,h:'Construcții, vegetație, rețele existente',sug:'Terenul este liber de construcții și nu este traversat de rețele cunoscute'},
 {k:'vecini'},
 {id:'acces',l:'Accesul din drumul public',k:'area',r:1,h:'Strada, lățimea accesului sau servitutea de trecere'},
 {id:'geo',l:'Studiu geotehnic: număr, autor, concluzii',k:'area',r:1},
 {id:'ag',l:'Accelerația terenului ag',k:'text',r:1,h:'Din proiectul de structură, de exemplu 0,30 g'},
 {id:'tc',l:'Perioada de colț Tc',k:'text',r:1},
 {id:'cota0',l:'Cota ±0,00 (absolută)',k:'text',r:1},
 {id:'cta',l:'Cota terenului amenajat',k:'text'}]},
{id:'existent',t:'Construcția existentă',ex:1,f:[
 {id:'ex_desc',l:'Descrierea construcției existente',k:'area',r:1,h:'An, regim de înălțime, funcțiune, arie, structură'},
 {id:'ex_stare',l:'Diagnostic: starea actuală',k:'area',r:1},
 {id:'ex_expertiza',l:'Expertiza tehnică: număr, expert, concluzii',k:'area',r:1},
 {id:'ex_releveu',l:'Releveu: autor și dată',k:'text',r:1},
 {id:'ex_pastrat',l:'Ce se păstrează',k:'area',r:1},
 {id:'ex_desf',l:'Ce se desființează',k:'area'}]},
{id:'propus',t:'Construcția propusă',f:[
 {id:'functiune',l:'Funcțiunea propusă',k:'text',r:1},
 {id:'lucrari',l:'Lucrările care se execută',k:'area',r:1},
 {id:'concept',l:'Conceptul de arhitectură',k:'area',r:1,h:'Volum, orientare, relația cu strada'},
 {id:'functional',l:'Organizarea funcțională',k:'area',r:1},
 {id:'regim',l:'Regim de înălțime propus',k:'text',r:1},
 {id:'h_cor',l:'Înălțime la cornișă (m)',k:'num',r:1},
 {id:'h_tot',l:'Înălțime maximă (m)',k:'num',r:1},
 {id:'ac',l:'Aria construită la sol (mp)',k:'num',h:'Gol = aria nivelului Parter. Respectă definiția POT din PUG sau PUZ'},
 {k:'niveluri'},
 {id:'cat_imp',l:'Categoria de importanță',k:'text',r:1},
 {id:'cls_imp',l:'Clasa de importanță / de consecințe',k:'text',r:1},
 {id:'verticala',l:'Circulația verticală',k:'text'}]},
{id:'specific',t:'Specific tipului',f:[
 {id:'l_unitati',l:'Număr de locuințe',k:'num',r:1,ty:['locuinta']},
 {id:'l_camere',l:'Dormitoare și camere de zi',k:'text',r:1,ty:['locuinta'],h:'De exemplu: 3 dormitoare și o cameră de zi'},
 {id:'l_insorire',l:'Însorire și orientarea camerelor',k:'area',r:1,ty:['locuinta']},
 {id:'l_tehnic',l:'Spațiu tehnic și depozitare',k:'text',ty:['locuinta']},
 {id:'h_activ',l:'Activitatea și fluxul tehnologic',k:'area',r:1,ty:['hala']},
 {id:'h_libera',l:'Înălțime liberă utilă (m)',k:'num',r:1,ty:['hala']},
 {id:'h_trame',l:'Deschideri și travee',k:'text',r:1,ty:['hala']},
 {id:'h_utilaje',l:'Utilaje, poduri rulante, încărcări pe pardoseală',k:'area',ty:['hala']},
 {id:'h_depozit',l:'Materiale depozitate și înălțimea de stivuire',k:'area',r:1,ty:['hala']},
 {id:'h_logistica',l:'Docuri, porți și manevra camioanelor',k:'area',r:1,ty:['hala']},
 {id:'h_personal',l:'Angajați pe schimb, vestiare, birouri',k:'area',r:1,ty:['hala']},
 {id:'h_emisii',l:'Ape tehnologice, emisii, zgomot',k:'area',r:1,ty:['hala']},
 {id:'b_util',l:'Număr maxim de utilizatori',k:'num',r:1,ty:['birouri']},
 {id:'b_spatii',l:'Tipul spațiilor de lucru și de întâlnire',k:'area',r:1,ty:['birouri']},
 {id:'b_flux',l:'Accesul personalului și al vizitatorilor',k:'area',r:1,ty:['birouri']},
 {id:'b_lumina',l:'Lumină naturală și protecție solară',k:'area',r:1,ty:['birouri']},
 {id:'b_lift',l:'Ascensoare',k:'text',ty:['birouri']},
 {id:'b_tehnic',l:'Climatizare, date și spații tehnice',k:'area',ty:['birouri']},
 {id:'c_activ',l:'Activitatea',k:'area',r:1,ty:['comercial']},
 {id:'c_util',l:'Număr maxim de clienți și personal',k:'text',r:1,ty:['comercial']},
 {id:'c_flux',l:'Fluxul clienților și al personalului',k:'area',r:1,ty:['comercial']},
 {id:'c_aprov',l:'Aprovizionare și depozitare',k:'area',r:1,ty:['comercial']},
 {id:'c_firma',l:'Firmă și semnalistică',k:'area',ty:['comercial']}]},
{id:'solutii',t:'Soluții tehnice',f:[
 {id:'structura',l:'Sistemul structural',k:'area',r:1},
 {id:'fundatii',l:'Fundații',k:'area',r:1},
 {id:'p_ext',l:'Pereți exteriori: straturi și grosimi',k:'area',r:1,h:'Aceeași descriere apare și la izolarea termică'},
 {id:'p_int',l:'Pereți interiori',k:'area',r:1},
 {id:'acoperis',l:'Acoperiș și învelitoare',k:'area',r:1},
 {id:'tamplarie',l:'Tâmplărie exterioară',k:'area',r:1},
 {id:'fin_per',l:'Finisaje interioare: pereți',k:'text',r:1},
 {id:'fin_tav',l:'Finisaje interioare: tavane',k:'text',r:1},
 {id:'fin_par',l:'Finisaje interioare: pardoseli',k:'text',r:1},
 {id:'fin_fat',l:'Finisaje exterioare: fațade și culori',k:'text',r:1},
 {id:'fin_soc',l:'Finisaje exterioare: soclu',k:'text'},
 {id:'fin_ter',l:'Finisaje exterioare: terase și trepte',k:'text'}]},
{id:'utilitati',t:'Utilități',f:[
 {id:'apa',l:'Alimentare cu apă',k:'area',r:1},
 {id:'canal',l:'Canalizare menajeră',k:'sel',r:1,o:['','Racord la rețeaua publică','Bazin vidanjabil etanș','Stație proprie de epurare','Racord existent, menținut'],h:'O singură soluție'},
 {id:'pluvial',l:'Ape pluviale',k:'area',r:1},
 {id:'electric',l:'Energie electrică',k:'area',r:1},
 {id:'gaz',l:'Gaze naturale',k:'text'},
 {id:'incalzire',l:'Încălzire și răcire',k:'area',r:1,h:'Soluția aleasă, fără variante'},
 {id:'ventilare',l:'Ventilare',k:'area',r:1},
 {id:'regenerabile',l:'Surse regenerabile',k:'area'},
 {id:'iluminat',l:'Iluminat exterior',k:'area',r:1}]},
{id:'exterior',t:'Amenajări exterioare',f:[
 {id:'parcare',l:'Locuri de parcare propuse',k:'num',r:1},
 {id:'parc_desc',l:'Dispunerea parcării',k:'area'},
 {id:'s_verde',l:'Spațiu verde propus (mp)',k:'num',r:1},
 {id:'s_alei',l:'Alei, platforme, parcări (mp)',k:'num',r:1},
 {id:'vegetatie',l:'Vegetație propusă și păstrată',k:'area',r:1},
 {id:'gard_str',l:'Împrejmuire la stradă',k:'area',r:1},
 {id:'gard_lat',l:'Împrejmuire laterală și posterioară',k:'area',r:1},
 {id:'mobilier',l:'Mobilier exterior',k:'area'},
 {id:'gunoi',l:'Colectarea selectivă a deșeurilor',k:'area',r:1,sug:'Deșeurile se colectează separat pe categorii, în recipiente închise, pe o platformă dedicată din incintă, și sunt preluate de un operator autorizat'},
 {id:'vecini_rel',l:'Relația cu proprietățile vecine',k:'area',r:1,h:'Vederi, umbrire, scurgerea apelor, calcane, acorduri',sug:'Apele pluviale sunt reținute sau dirijate în limita proprietății, fără scurgere către parcelele vecine'}]},
{id:'cerinte',t:'Cerințe de calitate',f:[
 {id:'q_rez',l:'Rezistență mecanică și stabilitate',k:'area',r:1,sug:'Cerința este tratată în memoriul de rezistență. Soluția de arhitectură respectă alcătuirea structurală stabilită de proiectantul de specialitate'},
 {id:'foc_reg',l:'Normativul de incendiu aplicat',k:'sel',o:[FOC_NOU,FOC_VECHI],v:FOC_NOU,h:'Cel din 1999 se folosește doar la proiectele exceptate, începute înainte de mai 2025'},
 {id:'foc_nivel',l:'Nivel de stabilitate la incendiu',k:'text',r:1,cand:v=>v.foc_reg!==FOC_VECHI,h:'Se stabilește după tabelele 2 și 3 din P 118/1-2025. Nu este același lucru cu vechiul grad'},
 {id:'foc_grad',l:'Grad de rezistență la foc',k:'text',r:1,cand:v=>v.foc_reg===FOC_VECHI},
 {id:'foc_risc',l:'Risc de incendiu',k:'text',r:1},
 {id:'foc_comp',l:'Compartimente de incendiu',k:'area',r:1,ty:['hala','birouri','comercial']},
 {id:'foc_evac',l:'Evacuare: persoane, căi, uși, lungimi',k:'area',r:1},
 {id:'foc_inst',l:'Instalații și mijloace de stingere',k:'area',r:1,ty:['hala','birouri','comercial']},
 {id:'foc_aviz',l:'Aviz de securitate la incendiu',k:'sel',r:1,o:['','Necesar','Nu este necesar, conform analizei proiectantului']},
 {id:'q_ig',l:'Igienă și sănătate',k:'area',r:1,sug:'Încăperile sunt iluminate și ventilate corespunzător destinației. Grupurile sanitare sunt racordate la apă rece, apă caldă și canalizare'},
 {id:'q_sig',l:'Siguranță în exploatare',k:'area',r:1,sug:'Pardoselile din zonele umede și de acces sunt antiderapante, iar scările și diferențele de nivel sunt protejate cu balustrade'},
 {id:'q_acc',l:'Accesibilitate',k:'area',r:1},
 {id:'q_zg',l:'Protecție la zgomot',k:'area',r:1},
 {id:'q_en',l:'Economie de energie și izolare termică',k:'area',r:1,h:'Trimite la calculul energetic, cu număr și autor'},
 {id:'q_res',l:'Utilizarea sustenabilă a resurselor',k:'area',r:1},
 {id:'mediu_ex',l:'Protecția mediului în execuție',k:'area',r:1,sug:'Materialele și substanțele periculoase se depozitează fără contact direct cu solul, iar deșeurile din construcții se sortează și se predau unui operator autorizat'},
 {id:'mediu_f',l:'Protecția mediului în funcțiune',k:'area',r:1},
 {id:'santier',l:'Organizarea de șantier',k:'area',r:1,sug:'Organizarea de șantier se face în limita proprietății. Incinta se împrejmuiește, iar accesul este controlat'},
 {id:'pciv',l:'Protecție civilă',k:'area',r:1,h:'Adăpost necesar sau exceptare, cu temeiul'},
 {id:'acte',l:'Acte normative (câte unul pe rând)',k:'area',r:1,v:'Legea nr. 169/2026, Codul amenajării teritoriului, urbanismului și construcțiilor'},
 {id:'acte_ok',l:'Am verificat că actele citate sunt în vigoare la data memoriului',k:'chk'}]}
];

const PF='Persoană fizică',PJ='Firmă';
export const VECHI='Începută înainte de 25.08.2026 (Legea nr. 350/2001)',NOUL='Nouă (Legea nr. 169/2026)';
const RLU=['r_adm','r_cond','r_int','r_regim','r_gard','r_aspect','r_parc','r_verde','r_alte'];
const nouUrb=v=>v.p_regim!==VECHI,pudNou=v=>nouUrb(v)&&v.p_fel!=='PUZ',puzNou=v=>nouUrb(v)&&v.p_fel==='PUZ';
// La PUD nou, Ordinul 1.022/2026 nu cere regulament propriu: intră doar dacă e bifat sau dacă era deja completat
export const areRlu=v=>!pudNou(v)||!!(v.p_rlu??RLU.some(k=>String(v[k]||'').trim()));
const desf=v=>v.c_operatie==='DESFIINȚARE',propune=v=>!desf(v);
// Grupele și ordinea din formularul oficial F_CU_04; textul din dreapta este cel din document, după casetă
export const F_CU_04={
 'A. Lucrări de construcții noi':{'clădiri civile':'clădiri civile','clădiri industriale':'clădiri industriale','clădiri agricole':'clădiri agricole','construcții cu caracter special':'construcții cu caracter special'},
 'A. Unde se află construcția nouă':{'în afara zonei de protecție a monumentelor':'în afara zonei de protecție a monumentelor','în zona de protecție a monumentelor':'în zona de protecție a monumentelor','în afara zonelor construite protejate':'în afara zonelor construite protejate','în zone construite protejate':'în zone construite protejate','nu sunt cunoscute astfel de informații':'nu sunt cunoscute solicitantului'},
 'B. Intervenții asupra construcțiilor existente':{'B.1. la alte clădiri decât cele de la B.2 și B.3':'B.1.','B.2. monument istoric':'monument istoric stabilite','B.2. în zona de protecție a monumentelor istorice':'aflate în zona de protecție','B.2. în zone construite protejate':'aflate în zone construite protejate','B.2. cu valoare arhitecturală sau istorică deosebită':'cu valoare arhitecturală','B.3. cu caracter special, altele decât cele de la B.2':'altele decât cele stabilite','B.3. cu caracter special, din categoria celor de la B.2':'din categoria celor stabilite'},
 'C. Amenajări':{'amenajări civile':'amenajări civile','amenajări și îmbunătățiri funciare':'amenajări și îmbunătățiri funciare','construcții provizorii / cu caracter temporar':'construcții provizorii','cercetarea / prospectarea terenurilor, foraje, excavări':'cercetarea / prospectarea','cercetări pentru zăcăminte naturale':'cercetări pentru zăcăminte','spații verzi, plantate':'spații verzi','spații publice':'spații publice','organizare de șantier':'organizare de șantier'},
 'D. Lucrări inginerești':{'infrastructură de transport':'infrastructură de transport','infrastructură energetică':'infrastructură energetică','rețele de comunicații electronice':'rețele de comunicații','gospodărirea apelor':'gospodărirea apelor','hidrotehnice':'hidrotehnice','miniere':'miniere','alte lucrări de interes public':'alte lucrări inginerești necesare'}};
export const LUCRARI=Object.fromEntries(Object.entries(F_CU_04).map(([g,o])=>[g,Object.keys(o)]));
const IMP='împuternicit al titularului';
const ALTE=[
{id:'sol',t:'Solicitant',f:[
 {id:'sol_tip',l:'Solicitantul este',k:'sel',o:[PF,PJ],v:PF},
 'beneficiar',
 {id:'sol_cui',l:'CUI / CIF',k:'text',r:1,cand:v=>v.sol_tip===PJ},
 {id:'sol_reprez',l:'Reprezentant legal',k:'text',r:1,cand:v=>v.sol_tip===PJ},
 {id:'sol_calitate',l:'Calitatea',k:'sel',o:['titular al dreptului de proprietate','împuternicit al titularului'],v:'titular al dreptului de proprietate'},
 {id:'sol_imput',l:'Împuternicitul: nume și prenume',k:'text',r:1,cand:v=>v.sol_calitate===IMP},
 {id:'sol_tel',l:'Telefon',k:'text',r:1},
 {id:'sol_email',l:'E-mail',k:'text',r:1},
 {k:'act'},
 {g:'Domiciliul celui care semnează cererea'},
 {id:'d_judet',l:'Județul',k:'text',r:1},{id:'d_loc',l:'Municipiul, orașul sau comuna',k:'text',r:1},{id:'d_sat',l:'Satul sau sectorul',k:'text'},
 {id:'d_str',l:'Strada',k:'text',r:1},{id:'d_nr',l:'Numărul',k:'text',r:1},{id:'d_sc',l:'Scara',k:'text'},{id:'d_et',l:'Etajul',k:'text'},{id:'d_ap',l:'Apartamentul',k:'text'},
 {id:'sol_cp',l:'Codul poștal',k:'text'},{id:'d_tara',l:'Țara',k:'text',v:'România'}]},
{id:'imob',t:'Imobil',f:[
 {id:'imob_tip',l:'Cererea privește',k:'sel',o:['Teren','Construcții','Teren și construcții'],v:'Teren'},
 'judet','localitate',{id:'sat',l:'Satul sau sectorul',k:'text'},'adresa',{id:'cod_postal',l:'Codul poștal al imobilului',k:'text'},
 'cadastral','cf','s_teren',{id:'s_ex',l:'Suprafața construită existentă (mp)',k:'num',h:'Gol dacă terenul este liber'},
 'act','folosinta','sarcini','forma','initial',{k:'vecini'},'acces']},
{id:'cerere',t:'Cererea',f:[
 {id:'c_catre',l:'Autoritatea către care se depune',k:'text',r:1,h:'De exemplu: Primăria Comunei Cernica'},
 {id:'c_operatie',l:'Certificatul se cere pentru',k:'sel',o:['CONSTRUIRE','DESFIINȚARE'],v:'CONSTRUIRE'},
 {id:'c_incadrare',l:'Categoria',k:'sel',o:['clădiri și amenajări','lucrări inginerești','construcții cu caracter special'],v:'clădiri și amenajări'},
 'denumire',
 {id:'c_lucrari',l:'Încadrarea lucrărilor',k:'multi',grupe:LUCRARI,r:1},
 {id:'c_anexe',l:'Se anexează',k:'multi',grupe:{'':['extras de carte funciară actualizat','plan de situație propus','plan de încadrare în zonă în sistem Stereo 70','descrierea succintă a investiției','împuternicirea, dacă este cazul']},r:1},
 {id:'c_raspuns',l:'Comunicarea răspunsului',k:'sel',o:['în format digital, la adresa de e-mail indicată','în format scris, prin poștă','ridicare de la sediul autorității'],v:'în format digital, la adresa de e-mail indicată'},
 'data']},
{id:'ac_cer',t:'Cererea de autorizație',f:[
 'c_catre',{id:'c_operatie',ref:1,l:'Autorizația se cere pentru'},'c_incadrare','denumire',
 {id:'ac_oe',l:'Cer și autorizația de amenajare a organizării execuției',k:'chk'},
 {id:'ac_titular',l:'Solicitantul este titular al',k:'sel',o:['dreptului de proprietate asupra imobilului','unui alt drept real corespunzător proprietății publice','dreptului de creanță','unui alt drept potrivit art. 248'],v:'dreptului de proprietate asupra imobilului'},
 {id:'ac_pr',l:'Proiect pentru',k:'sel',o:['autorizarea construirii','autorizarea desființării','intervenții asupra clădirilor existente','autorizarea amenajării'],auto:AUTO.proiect},
 {id:'ac_val_l',l:'Valoarea lucrărilor supuse autorizării (lei)',k:'num',r:1,h:'Din devizul general'},
 {id:'ac_val_o',l:'Valoarea obiectivului (lei)',k:'num',r:1},
 {id:'ac_durata',l:'Durata estimată de execuție (luni)',k:'num',r:1},
 {id:'ac_anexe',l:'Anexez la cerere',k:'multi',grupe:{'':Object.entries(ANEXE_AC).map(([k,t])=>k+') '+t)},r:1,auto:AUTO.anexe,h:'Lasă bifat numai ce depui la dosar'},
 {id:'ac_avize',l:'Avizele și acordurile anexate (câte unul pe rând)',k:'area',auto:AUTO.avize,h:'Pornește de la cele cerute prin CU. Șterge ce nu ai obținut'},
 {id:'ac_data',l:'Data cererii',k:'date',r:1},
 {k:'imobile'}]},
{id:'ac_ech',t:'Echipa și verificatorii',f:[
 'nr','data','proiectant',{id:'ac_sediu',l:'Sediul proiectantului general',k:'text',r:1},'arhitect',
 {id:'ac_tna',l:'Nr. TNA al arhitectului',k:'text',r:1},
 {id:'ac_ing',l:'Ingineri, pe specialități (câte unul pe rând)',k:'area',r:1,h:'De exemplu: rezistență – nume și prenume'},
 {id:'ac_cc',l:'Clasa de consecințe',k:'sel',r:1,o:['','CC 1 / NVP 1','CC 2 / NVP 2','CC 3 / NVP 3','CC 4 / NVP 4']},
 ...[['rez','Rezistență mecanică și stabilitate'],['foc','Securitate la incendiu'],['ig','Igienă, sănătate și mediu'],['sig','Siguranță și accesibilitate'],['zg','Protecție împotriva zgomotului'],['en','Economie de energie și izolare termică']].flatMap(([k,t])=>[{g:t},{id:'ac_v_'+k,l:'Verificator: nume, nr. atestat',k:'text'},{id:'ac_r_'+k,l:'Referat: nr. și dată',k:'text'}])]},
{id:'ac_mem',t:'Date din memoriu',f:[
 'lucrare','cu_nr','cu_data','cu_emitent','functiune','regim','h_cor','h_tot','ac',{k:'niveluri'},{k:'vecini'},'cta','l_unitati','parcare','s_verde','gunoi']},
{id:'ac_anx',t:'Anexa tehnică: lucrări și teren',f:[
 {id:'ac_lucrari',l:'Categoriile de lucrări',k:'multi',grupe:LUCRARI_AC,r:1,auto:AUTO.lucrari},
 {id:'ac_strada',l:'Acces carosabil din strada',k:'text',r:1,auto:AUTO.strada},
 {id:'ac_acces',l:'Accesul este',k:'sel',r:1,o:['','direct','prin drum privat']},
 {id:'ac_ampl',cand:propune,l:'Tip amplasare',k:'sel',r:1,o:['','izolat','cuplat','înșiruit']},
 {id:'ac_morf',l:'Tipologie / morfologie urbană',k:'text'},{id:'ac_front',l:'Front construit',k:'text'},{id:'ac_curte',l:'Curte interioară',k:'text'},
 {id:'ac_ex_d',l:'Clădiri existente: suprafața desfășurată (mp)',k:'num',r:1,cand:areEx},
 {id:'ac_ex_u',l:'Clădiri existente: suprafața utilă (mp)',k:'num',r:1,cand:areEx},
 {id:'ac_ds_c',l:'Din care se desființează: construită (mp)',k:'num',cand:areEx,h:'Gol dacă nu se desființează nimic'},
 {id:'ac_ds_d',l:'Din care se desființează: desfășurată (mp)',k:'num',cand:areEx},
 {id:'ac_ds_u',l:'Din care se desființează: utilă (mp)',k:'num',cand:areEx}]},
{id:'ac_fisa',t:'Anexa tehnică: fișa clădirii',f:[
 {id:'ac_den',l:'Denumirea clădirii',k:'text',r:1,auto:AUTO.denumire},{id:'ac_desc',l:'Descriere',k:'area',r:1,auto:AUTO.descriere},
 {id:'ac_obiect',l:'Tipul obiectului',k:'sel',o:['clădire','corp de clădire','unități locative'],v:'clădire'},
 {id:'ac_sec',l:'Funcțiuni secundare',k:'text'},
 {id:'ac_rj',l:'Regim juridic',k:'text',r:1,h:'De exemplu: proprietate privată'},{id:'ac_zf',l:'Zonă fiscală',k:'text',r:1},
 {id:'ac_viata',cand:propune,l:'Durata de viață estimată (ani)',k:'num',r:1},{id:'ac_vol',l:'Volum construit propus (mc)',k:'num',r:1,cand:v=>!desf(v)},
 {id:'ac_ctn',l:'Cota terenului natural (m)',k:'text'},
 {id:'ac_sis',cand:propune,l:'Sistem structural',k:'text',r:1,auto:AUTO.sistem},{id:'ac_mat',cand:propune,l:'Material structural',k:'text',r:1,auto:AUTO.material},
 {id:'ac_acop',cand:propune,l:'Acoperiș: șarpantă sau terasă',k:'text',r:1,auto:AUTO.acoperis},{id:'ac_inv',cand:propune,l:'Învelitoare: material, culoare',k:'text',r:1,auto:AUTO.invelitoare},
 {id:'ac_fin',cand:propune,l:'Finisaj și tâmplărie exterioară',k:'area',r:1,auto:AUTO.finisaj},{id:'ac_inc',cand:propune,l:'Sistem de încălzire',k:'text',r:1,auto:AUTO.incalzire},
 {id:'ac_stab',cand:propune,l:'Nivel de stabilitate la incendiu',k:'text',r:1,auto:AUTO.stabilitate},{id:'ac_utiliz',cand:propune,l:'Număr maxim de utilizatori',k:'num',r:1,auto:AUTO.utilizatori},
 {g:'Dacă este deja înregistrată'},
 {id:'ac_nis',l:'NIS, din Registrul Național al Clădirilor',k:'text'},{id:'ac_cadc',l:'Nr. cadastral al clădirii (123456-C1)',k:'text'},{id:'ac_ie',l:'Identificator e-Terra (IE)',k:'text'},
 ...[['ac_an','Anul construirii'],['ac_renov','Anul ultimei renovări'],['ac_rs','Clasa de risc seismic existentă'],['ac_rsp','Clasa de risc seismic după lucrări'],['ace_fn','Existent: funcțiunea'],['ace_regim','Existent: regim de înălțime'],['ace_hc','Existent: înălțime la cornișă (m)'],['ace_hm','Existent: înălțime maximă (m)'],['ace_vol','Existent: volum (mc)'],['ace_sis','Existent: sistem structural'],['ace_mat','Existent: material structural'],['ace_acop','Existent: acoperiș'],['ace_inv','Existent: învelitoare'],['ace_fin','Existent: finisaj și tâmplărie'],['ace_inc','Existent: încălzire'],['ace_stab','Existent: nivel de stabilitate la incendiu'],['ace_util','Existent: număr maxim de utilizatori']].map(([id,l])=>({id,l,k:'text',cand:interv,r:id==='ace_fn'||id==='ace_regim'?1:0}))]},
{id:'ac_cap',t:'Anexa tehnică: capacități și exterior',f:[
 {id:'ac_loc',cand:propune,l:'Felul locuințelor',k:'multi',ty:['locuinta'],r:1,grupe:{'':['principale','sezoniere','pentru închiriere','sociale','de serviciu','de necesitate','de intervenție','de protocol']}},
 ...[1,2,3,4,5].map(k=>({id:'ac_c'+k,cand:propune,l:k===1?'Apartamente cu 1 cameră':`Apartamente cu ${k===5?'5 sau mai multe':k} camere`,k:'num',ty:['locuinta'],auto:AUTO.camere(k)})),
 ...[['adm','Administrative și financiare: personal',['birouri','comercial']],['srv','Servicii: personal',['birouri','comercial']],['com','Comerț: personal',['comercial']],['ali','Alimentație publică: locuri / personal',['comercial']],['hot','Hoteliere: camere / locuri',['comercial']],['san','Sănătate: paturi',['comercial']],['inv','Învățământ: săli / locuri / grupe',['comercial']],['cul','Cultură: locuri',['comercial']],['clt','Culte: locuri',['comercial']],['spo','Sport sau recreere: locuri',['comercial']],['agr','Agricole: capete / capacitate',['hala']],['pro','Producție: personal',['hala']],['dep','Depozitare: personal / capacitate',['hala']]].map(([k,l,ty])=>({id:'ac_k_'+k,cand:propune,l,k:'text',ty})),
 {id:'ac_alte',cand:propune,l:'Alte caracteristici ale capacităților',k:'text'},
 {id:'ac_utilit',cand:propune,l:'Utilități',k:'multi',grupe:{'':UTIL_AC},r:1,auto:AUTO.utilitati},{id:'ac_alteut',cand:propune,l:'Alte utilități',k:'text'},
 {id:'ac_garaje',cand:propune,l:'Garaje: locuri',k:'num'},{id:'ac_bici',cand:propune,l:'Parcaje pentru biciclete: locuri',k:'num'},
 {id:'ac_caros',cand:propune,l:'Alei carosabile, cu parcaje la sol (mp)',k:'num',r:1},{id:'ac_piet',cand:propune,l:'Alei pietonale (mp)',k:'num',r:1},{id:'ac_platf',cand:propune,l:'Alte platforme (mp)',k:'num'},
 {id:'ac_arbori',cand:propune,l:'Arbori tăiați / menținuți / plantați',k:'text',r:1,h:'De exemplu: 0 / 2 / 5'},
 {id:'ac_foc',l:'Măsuri de securitate la incendiu și protecție civilă',k:'area',r:1,auto:AUTO.foc},{id:'ac_mediu',l:'Măsuri de protecție a mediului',k:'area',r:1,auto:AUTO.mediu},{id:'ac_masuri',l:'Alte măsuri specifice',k:'area',auto:AUTO.masuri}]},
{id:'inv',t:'Investiția',f:[
 'denumire','lucrari','functiune',
 {id:'ex_scurt',l:'Construcțiile existente: funcțiune, arie, sistem constructiv, stare',k:'area',r:1,cand:v=>desf(v)||(v.s_ex&&v.s_ex!=='0')},
 {id:'d_motiv',l:'Motivul desființării',k:'area',r:1,cand:desf},
 {id:'d_mod',l:'Modul de desființare și gestionarea molozului',k:'area',r:1,cand:desf},
 {id:'regim',ref:1,cand:v=>!desf(v)},
 {id:'cu_sc',l:'Aria construită propusă, totală (mp)',k:'num',r:1,cand:v=>!desf(v),h:'Estimare la faza CU'},
 {id:'cu_sd',l:'Aria desfășurată propusă, totală (mp)',k:'num',r:1,cand:v=>!desf(v)},
 {id:'cu_h',l:'Înălțimea maximă estimată (m)',k:'num',cand:v=>!desf(v)},
 {id:'cu_struct',l:'Sistem constructiv și materiale',k:'area',cand:v=>!desf(v)},
 {id:'cu_util',l:'Utilități: existente și propuse',k:'area',r:1},
 {id:'cu_parc',l:'Parcare și circulații în incintă',k:'area',r:1,cand:v=>!desf(v)},
 {id:'cu_verde',l:'Spațiu verde estimat (mp)',k:'num',cand:v=>!desf(v)},
 {id:'cu_santier',l:'Organizarea de șantier',k:'area',sug:'Organizarea de șantier se face în limita proprietății, fără ocuparea domeniului public'},
 {id:'cu_solicit',l:'Ce se cere să precizeze certificatul',k:'area',sug:'Regimul juridic, economic și tehnic al imobilului, indicatorii urbanistici, retragerile, avizele și studiile necesare'}]},
{id:'pud_gen',t:'Date documentație',f:[
 {id:'p_fel',l:'Documentația',k:'sel',o:['PUD','PUZ'],v:'PUD'},
 {id:'p_regim',l:'Procedura',k:'sel',o:[NOUL,VECHI],v:NOUL,h:'De aici depind baza legală și modul de aprobare'},
 'denumire','nr','data','beneficiar','proiectant',
 {id:'p_sef',l:'Șef de proiect (urbanist RUR)',k:'text',r:1},
 {id:'p_colectiv',l:'Colectiv de elaborare (câte unul pe rând)',k:'area'},
 {id:'p_terenuri',l:'Terenurile: număr cadastral și suprafață (câte unul pe rând)',k:'area',r:1},
 's_teren','act',
 {id:'p_delim',l:'Delimitarea zonei reglementate și a zonei studiate',k:'area',r:1,cand:puzNou},
 {id:'p_obiect',l:'Obiectul lucrării și solicitările temei-program',k:'area',r:1},
 {id:'p_surse',l:'Surse documentare și studii (câte unul pe rând)',k:'area',r:1},
 {id:'p_baza',l:'Baza legală (câte unul pe rând)',k:'area',r:1,h:'Verifică la fiecare proiect',sug:v=>v.p_regim===VECHI?'Legea nr. 350/2001 privind amenajarea teritoriului și urbanismul, cu modificările și completările ulterioare\nHG nr. 525/1996 pentru aprobarea Regulamentului general de urbanism\nOrdinul MDRT nr. 2701/2010, metodologia de informare și consultare a publicului':'Legea nr. 169/2026, Codul amenajării teritoriului, urbanismului și construcțiilor\nOrdinul MDLPA nr. 1.022/2026, procedura de elaborare și aprobare a documentațiilor de urbanism\nHG nr. 525/1996 pentru aprobarea Regulamentului general de urbanism, în măsura în care nu contravine Codului'}]},
{id:'pud_ex',t:'Situația existentă',f:[
 {id:'p_context',l:'Contextul general',k:'area',cand:puzNou},
 {id:'p_evolutie',l:'Evoluția zonei și tendințe',k:'area',r:1},
 {id:'p_incadrare',l:'Încadrarea în localitate și în documentațiile aprobate',k:'area',r:1},
 {k:'vecini'},
 'forma',
 {id:'p_clima',l:'Condiții climatice ale localității',k:'area',r:1,h:'Pentru localitatea proiectului, cu sursa datelor'},
 {id:'p_hidro',l:'Rețeaua hidrografică',k:'area'},
 'geo','ag','tc',
 {id:'p_riscuri',l:'Riscuri naturale și antropice',k:'area',r:1},
 {id:'p_circ_ex',l:'Circulația existentă',k:'area',r:1},
 {id:'p_constr_ex',l:'Fondul construit și ocuparea terenurilor',k:'area',r:1},
 {id:'p_edil_ex',l:'Echiparea edilitară existentă',k:'area',r:1},
 {id:'p_mediu_ex',l:'Starea mediului',k:'area',r:1},
 'protectie',
 {id:'p_jur',l:'Tipul de proprietate și circulația juridică a terenurilor',k:'area',r:1},
 {id:'p_disf',l:'Disfuncționalități',k:'area',r:1},
 {id:'p_morf',l:'Analiza morfologică: funcțiuni, ocupare, rezerve de teren, spații verzi',k:'area',r:1,cand:puzNou},
 {id:'p_sw_s',l:'SWOT: puncte tari',k:'area',r:1,cand:puzNou},{id:'p_sw_w',l:'SWOT: puncte slabe',k:'area',r:1,cand:puzNou},{id:'p_sw_o',l:'SWOT: oportunități',k:'area',r:1,cand:puzNou},{id:'p_sw_t',l:'SWOT: amenințări',k:'area',r:1,cand:puzNou},
 {id:'p_diag',l:'Diagnostic prospectiv: evoluție, nevoi, prognoze',k:'area',r:1,cand:puzNou}]},
{id:'pud_prop',t:'Propunerea',f:[
 {id:'p_studii',l:'Concluziile studiilor de fundamentare',k:'area',r:1,h:'Obligatorii: topografic și geotehnic. După caz: istoric, arheologic, inundabilitate, utilități, însorire, peisaj, trafic'},
 {id:'p_prevederi',l:'Prevederile documentațiilor în vigoare',k:'area',r:1},
 {id:'p_paralel',l:'Documentații elaborate în același timp cu PUD',k:'area',cand:pudNou},
 {id:'p_pr_cadru',l:'Valorificarea cadrului natural',k:'area',cand:puzNou},{id:'p_pr_geo',l:'Condiții de fundare',k:'area',r:1,cand:puzNou},{id:'p_pr_hidro',l:'Lucrări hidrotehnice propuse',k:'area',cand:puzNou},{id:'p_pr_patr',l:'Protejarea patrimoniului: propuneri',k:'area',r:1,cand:puzNou,h:'Dacă nu e cazul, scrie asta'},
 {id:'p_concept',l:'Soluția urbanistică și justificarea ei',k:'area',r:1},
 {id:'p_variante',l:'Variantele studiate și motivul alegerii',k:'area',r:1,cand:v=>v.p_regim!==VECHI,h:'Noul Cod cere cel puțin două variante la PUD'},
 {id:'p_functiuni',l:'Funcțiunile propuse și compatibilitatea cu vecinătățile',k:'area',r:1},
 {id:'p_loturi',l:'Numărul de loturi rezultate',k:'num'},
 {id:'p_parcelare',l:'Parcelarea: dimensiuni și condiții',k:'area',cand:v=>+v.p_loturi>1},
 {id:'p_circ',l:'Accese și circulații propuse',k:'area',r:1},
 {id:'p_parcari',l:'Parcaje: număr și mod de asigurare',k:'area',r:1},
 {id:'p_amplasare',l:'Principii de amplasare și compoziție',k:'area',r:1},
 {id:'p_ral',l:'Retragere față de aliniament',k:'text',r:1},
 {id:'p_rlat',l:'Retrageri laterale',k:'text',r:1},
 {id:'p_rsp',l:'Retragere posterioară',k:'text',r:1},
 {id:'p_pot',l:'POT propus (%)',k:'num',r:1},
 {id:'p_cut',l:'CUT propus',k:'num',r:1},
 {id:'p_rh',l:'Regim de înălțime propus',k:'text',r:1},
 {id:'p_h',l:'Înălțime maximă propusă (m)',k:'num',r:1},
 {id:'p_verde',l:'Spații verzi propuse (mp)',k:'num',r:1},
 {k:'bilant'},
 {id:'p_ed_apa',l:'Alimentare cu apă și incendiu',k:'area',r:1},
 {id:'p_ed_can',l:'Canalizare și ape pluviale',k:'area',r:1},
 {id:'p_ed_ee',l:'Energie electrică și iluminat',k:'area',r:1},
 {id:'p_ed_gaz',l:'Gaze naturale și încălzire',k:'area'},
 {id:'p_ed_tc',l:'Telecomunicații',k:'area'},
 {id:'p_gosp',l:'Gospodărie comunală și deșeuri',k:'area',r:1},
 {id:'p_zone',l:'Zone de protecție și restricții de construire',k:'area',r:1,h:'De exemplu magistrale de gaze, LEA, drumuri. Dacă nu există, scrie asta'},
 {id:'p_mediu',l:'Protecția mediului și spații verzi',k:'area',r:1},
 {id:'p_public',l:'Obiective de utilitate publică și cedări de teren',k:'area',r:1},
 {id:'p_consult',l:'Consultarea publicului: propuneri și recomandări primite',k:'area',r:1},
 {id:'p_consecinte',l:'Consecințele lucrărilor propuse',k:'area',r:1,cand:nouUrb},
 {id:'p_concl',l:'Concluzii și măsuri în continuare',k:'area',r:1},
 {id:'p_dimens',l:'Dimensionarea stațiilor de apă și de epurare',k:'area',cand:pudNou,h:'Doar dacă e cazul'}]},
{id:'pud_rlu',t:'Regulament și planșe',f:[
 {id:'p_rlu',l:'Adaugă regulament local de urbanism',k:'chk',auto:P=>areRlu(P.v),cand:pudNou,h:'Ordinul 1.022/2026 nu cere regulament propriu la PUD'},
 {id:'r_adm',cand:areRlu,l:'Utilizări admise (câte una pe rând)',k:'area',r:1},
 {id:'r_cond',cand:areRlu,l:'Utilizări admise cu condiții (câte una pe rând)',k:'area'},
 {id:'r_int',cand:areRlu,l:'Utilizări interzise (câte una pe rând)',k:'area',r:1},
 {id:'r_regim',cand:areRlu,l:'Regim de construire',k:'text',r:1},
 {id:'r_gard',cand:areRlu,l:'Împrejmuiri',k:'area',r:1},
 {id:'r_aspect',cand:areRlu,l:'Aspectul exterior',k:'area',r:1},
 {id:'r_parc',cand:areRlu,l:'Parcaje: normă',k:'area',r:1},
 {id:'r_verde',cand:areRlu,l:'Spații verzi: minim și plantare',k:'area',r:1},
 {id:'r_edil',cand:areRlu,l:'Echipare edilitară',k:'area',r:1,sug:'Racordarea la utilități se realizează conform avizelor operatorilor de rețele'},
 {id:'r_alte',cand:areRlu,l:'Alte prevederi',k:'area'},
 {id:'p_planse',l:'Piese desenate (câte una pe rând)',k:'area',r:1,sug:v=>puzNou(v)?'1 Încadrare în PUG\n2 Situația existentă și disfuncționalități\n3 Reglementări urbanistice\n4 Reglementări privind echiparea edilitară\n5 Proprietatea asupra terenurilor și obiective de utilitate publică\nDocumentar fotografic':pudNou(v)?'1 Încadrare, scara 1:5.000 sau 1:10.000\n2 Situația existentă, scara 1:500 sau 1:1.000\n3 Reglementări urbanistice, scara 1:500 sau 1:1.000\n4 Reglementări edilitare, scara 1:500 sau 1:1.000\n5 Obiective de utilitate publică, scara 1:500 sau 1:1.000\n6 Ilustrare urbanistică, cu cel puțin două variante la faza preliminară':'U01 Încadrare în PUG\nU02 Situația existentă\nU03 Reglementări urbanistice\nU04 Regim juridic și circulația terenurilor\nU05 Echipare edilitară\nU06 Plan de situație'}]}
];
ALTE.push(...PUD_DET.map(x=>({...x,cand:pudNou})));
const ARHD=[...ARH,...ARH_DET];
const def=x=>typeof x==='object'&&x.id&&!x.ref;
const BAZA=new Map([...ARHD.flatMap(s=>s.f.filter(def).map(f=>({...f,ex:s.ex}))),...ALTE.flatMap(s=>s.f.filter(def))].map(f=>[f.id,f]));
export const CAMP=Object.fromEntries(BAZA);
const rez=(x,s)=>typeof x==='string'?CAMP[x]:x.ref?{...CAMP[x.id],...x}:x.id?{...x,ex:s.ex}:x;
export const SECTIUNI=[...ARHD,...ALTE].map(s=>({...s,f:s.f.map(x=>rez(x,s))}));
const S=Object.fromEntries(SECTIUNI.map(s=>[s.id,s]));
export const DOCUMENTE={
 cerere:{t:'Cerere certificat de urbanism',d:'Formularul oficial F_CU_04, completat în Word',s:['sol','imob','cerere'],titlu:'CERERE'},
 memcu:{t:'Memoriu pentru certificatul de urbanism',d:'Descrierea investiției, anexă la cerere',s:['proiect','imob','inv'],titlu:'MEMORIU JUSTIFICATIV PENTRU OBȚINEREA CERTIFICATULUI DE URBANISM'},
 arh:{t:'Memoriu tehnic de arhitectură',d:'Pentru autorizația de construire',s:ARHD.map(s=>s.id),titlu:'MEMORIU TEHNIC DE ARHITECTURĂ'},
 ac:{t:'Cerere autorizație de construire și anexă',d:'Formularul oficial F_A_01, completat din memoriul de arhitectură',s:['ac_mem','ac_cer','ac_ech','ac_anx','ac_fisa','ac_cap','sol','imob'],titlu:'CERERE'},
 pud:{t:'Memoriu general de urbanism',d:'PUD sau PUZ, după Ordinul 1.022/2026',s:['pud_gen','cu','pud_ex','pud_prop',...PUD_DET.map(x=>x.id),'pud_rlu'],titlu:'MEMORIU GENERAL'}};
export const CATEGORII={arhitectura:{t:'Arhitectură',d:['cerere','memcu','arh','ac']},urbanism:{t:'Urbanism',d:['cerere','memcu','pud']},design:{t:'Design interior',d:[]}};
export const activ=(f,P)=>(!f.ty||f.ty.includes(P.tip))&&(!f.ex||P.v.lucrare!==NOU)&&(!f.cand||f.cand(P.v));
// Datele imobilului care apar în memoriu, dar nu și în formularul cererii
export const OFICIALE=['cerere','ac'];
const DOAR_PROPUS=['lucrare','functiune','regim','h_cor','h_tot','ac','cta','l_unitati','parcare','s_verde','niveluri','vecini'];
const DOAR_MEMORIU=['act','folosinta','sarcini','forma','initial','acces'];
export const sectiuni=(doc,P)=>DOCUMENTE[doc].s.map(id=>OFICIALE.includes(doc)&&id==='imob'?{...S[id],f:S[id].f.filter(f=>f.k!=='vecini'&&(!DOAR_MEMORIU.includes(f.id)||doc==='ac'&&f.id==='sarcini'))}:doc==='ac'&&id==='ac_mem'&&desf(P.v)?{...S[id],f:S[id].f.filter(f=>!DOAR_PROPUS.includes(f.id||f.k))}:S[id]).filter(s=>(!s.ex||P.v.lucrare!==NOU)&&(!s.cand||s.cand(P.v)));
const gol=x=>!String(x??'').trim();
// Valoarea scrisă sau, dacă nu e scrisă, cea dedusă din memoriu
export const val=(f,P)=>P.v[f.id]??(f.auto?f.auto(P):'');
export const lipsa=(P,doc,sid)=>{const vaz=new Set();return sectiuni(doc,P).filter(s=>!sid||s.id===sid).flatMap(s=>s.f.filter(f=>f.id&&f.r&&!vaz.has(f.id)&&activ(f,P)&&gol(val(f,P))&&vaz.add(f.id)).map(f=>({...f,sect:s.id})))};
const VEC=['Nord','Sud','Est','Vest'],arr=v=>!v?[]:Array.isArray(v)?v:Object.values(v);
export const IMOBIL={tip:'Teren',cad:'',cf:'',judet:'',loc:'',sat:'',str:'',nr:'',sc:'',et:'',ap:'',cp:''};
export function fisa(project){
 const d=project.documente||{},v={...(d.v||{})};
 if(v.sol_dom&&!v.d_str)v.d_str=v.sol_dom;delete v.sol_dom;
 if(v.c_lucrari)v.c_lucrari=String(v.c_lucrari).split('|').filter(x=>Object.entries(LUCRARI).some(([g,o])=>o.some(y=>g+': '+y===x))).join('|');
 for(const f of Object.values(CAMP))if(f.v&&v[f.id]===undefined)v[f.id]=f.v;
 const pre={denumire:project.name,beneficiar:project.client,localitate:project.location};
 for(const k in pre)if(v[k]===undefined&&pre[k])v[k]=pre[k];
 return{tip:d.tip||'locuinta',cat:CATEGORII[d.cat]?d.cat:CATEGORII[project.type]?project.type:'arhitectura',ind:citesteInd(d.ind),sg:d.sg||{},prof:citesteProf(d.prof),cant:citesteCant(d.cant),v,
  vecini:VEC.map((n,i)=>({c:'',l:'',d:'',r:n==='Sud'?'stradă':n==='Nord'?'spate':'lateral',...(arr(d.vecini)[i]||{}),n})),
  niv:arr(d.niv).length?arr(d.niv).map(n=>({n:n.n||'',a:n.a||'',cut:!!n.cut,...(n.per||n.hn||n.hl||n.ext||n.li?{per:n.per||'',hn:n.hn||'',hl:n.hl||'',ext:n.ext||'',li:arr(n.li)}:{}),inc:arr(n.inc).map(x=>({n:'',a:'',p:'',...x}))})):[{n:'Parter',a:'',cut:true,inc:[{n:'',a:'',p:''}]}],
  bil:arr(d.bil).length?arr(d.bil).map(b=>({n:'',ex:'',pr:'',...b})):['Construcții','Circulații carosabile și parcaje','Circulații pietonale','Spații verzi','Teren cedat domeniului public'].map(n=>({n,ex:'',pr:''})),
  imob:arr(d.imob).map(m=>({...IMOBIL,...m})),
  src:{},ok:{},nec:[],mod:d.mod||0}}

export const titluDoc=(doc,P)=>doc==='pud'&&pudNou(P.v)?'MEMORIU JUSTIFICATIV':DOCUMENTE[doc].titlu;

// Textul propus pentru un câmp, pornind de la datele proiectului
export const propus=(f,P)=>String((typeof f.sug==='function'?f.sug(P.v,P):f.sug)||'');
export const randuri=x=>String(x||'').split('\n').map(r=>r.split('|')).filter(r=>r.some(c=>c.trim()));
