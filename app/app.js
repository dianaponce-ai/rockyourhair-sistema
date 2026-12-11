
/* ============ utilidades ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => (n<0?"−$":"$") + Math.abs(Math.round(n)).toLocaleString("es-MX");
const pct = n => (isFinite(n) ? (n*100).toFixed(1).replace(".", ",") : "0") + "%";
const pad = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d); };
const hm = m => pad(Math.floor(m/60))+":"+pad(m%60);
const mins = s => { const [h,m] = s.split(":").map(Number); return h*60+m; };
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const addDias = (f,n) => { const d=parse(f); d.setDate(d.getDate()+n); return ymd(d); };
const lunes = f => { const d=parse(f); d.setDate(d.getDate()-((d.getDay()+6)%7)); return ymd(d); };
const COLORES = ["#8A5A3B","#C08A2E","#4F7A72","#7A6F9B","#B0555E","#5A6E9B"];
const fechaLarga = s => { const d = parse(s); return DIAS[d.getDay()]+" "+d.getDate()+" de "+MESES[d.getMonth()]; };
const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd = mulberry32(2191);
const pick = a => a[Math.floor(rnd()*a.length)];
let seq = 1; const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),2200); }

const NOW = new Date();
const HOY = ymd(NOW);
const NOW_MIN = NOW.getHours()*60 + NOW.getMinutes();
const APERTURA = 10*60, CIERRE = 20*60, HORA_MIN_MANUAL = 9*60, HORA_MAX_MANUAL = 22*60;   // el turnero ofrece de 10 a 20; la carga manual puede empezar desde las 9 y hasta las 22
/* ===== datos del salón (todo lo que cambia de un salón a otro está acá) ===== */
const SALON = {
  nombre:"Rock Your Hair", completo:"Rock Your Hair Studio", corto:"RYH",
  dir:"Michoacán 65, Condesa", dirLarga:"Michoacán 65, Condesa, CDMX", calle:"Michoacán 65",
  mapa:"https://www.google.com/maps/search/?api=1&query=Michoac%C3%A1n+65,+Condesa,+CDMX",
  horario:"Martes a sábado de 10:00 a 20:00", tz:"America/Mexico_City",
  wa:"525547543945", pais:"MX", codigo:"RYH",
};
const CMG_WA = SALON.wa;
const FOTOS_SERV = {"corte": "/app/media/corte.jpg", "color": "/app/media/color.jpg", "peinado": "/app/media/peinado.jpg", "balayage": "/app/media/balayage.jpg", "fleco": "/app/media/fleco.jpg", "tratamiento": "/app/media/tratamiento.jpg", "salon": "/app/media/salon.jpg", "color_antes": "/app/media/color-antes.jpg", "tratamiento_antes": "/app/media/tratamiento-antes.jpg"};
const FOTO_CAT = {Cortes:"corte",Color:"color",Peinados:"peinado",Tratamientos:"tratamiento"};
const CAROL_VIDEO = "/app/media/carolina.mp4", CAROL_POSTER = "/app/media/carolina-poster.jpg";
const WEB_IMG = "https://www.rockyourhairstudio.com/wp-content/uploads/";
const LOGO_HTML = `<span class="ryh ryh-logo" role="img" aria-label="Rock Your Hair"><i class="rl-marca"></i></span>`;
const SENA_CFG = {alias:"Celia1202", titular:"Celia Mabel Gaona", banco:"Banco Santander", horas:2};
const TRANSF = "Transferencia SPEI", TARJ = "Tarjeta", ONLINE = "Tarjeta en línea (Banorte)";
const PAGOS = ["Efectivo", TARJ, TRANSF];   // terminal Banorte en el salón: débito y crédito
const MEDIOS_CAJA = [...PAGOS, ONLINE];      // + anticipos cobrados con tarjeta en el turnero
const RECARGO_CUOTAS = 0;   // las 3 cuotas se cobran a precio de lista
/* comisión que se queda el banco / el posnet según cómo paga la clienta (% de lo cobrado) */
/* comisión que cobra el banco por cada cobro con tarjeta (% de lo cobrado). Ajustar con el contrato de Banorte. */
const COM_BANCO = {[TARJ]:3.5, [ONLINE]:3.5};
const RECARGO_3C = 15, COM_3C_RECARGO = 15;   // 3 cuotas con recargo a la clienta: +15% y la comisión del posnet baja a 15%
/* los cobros viejos con "Mercado Pago" se cuentan como Posnet */
/* canje con Nifty (servicios a cambio de videos): se cobra "con canje", no entra a la caja pero cuenta para las comisiones */
const CANJE = "Canje Nifty";
/* nombres claros para elegir cómo se pagó (lo guardado sigue siendo "Posnet" y "Crédito N cuotas") */
const ROT = {};
const rot = m => ROT[m]||m;
const medioN = m => m==="Mercado Pago"||m==="Posnet" ? TARJ : m==="Transferencia" ? TRANSF : m;
const esComBanco = g => g.auto==="banco" || g.auto==="mp";

/* ============ datos de ejemplo ============ */
const SM=(id,nombre,cat,dur,ef,lista,extra)=>Object.assign({id,nombre,cat,dur,ef,precio:lista,receta:[]},extra||{});
const SE=(id,nombre,cat,dur,ef,lista,extra)=>Object.assign({id,nombre,cat,dur,receta:[],escalaEf:{corto:ef[0],medio:ef[1],largo:ef[2]},escala:{corto:lista[0],medio:lista[1],largo:lista[2]},ef:ef[1],precio:lista[1]},extra||{});
/* Rock Your Hair: servicios y precios de su lista actual (lo que hoy cobra como anticipo del 50%, por 2).
   porPro = precio de quien cobra distinto (Danny es Director: cobra más). */
const DIR="danny", esc125=e=>({corto:Math.round(e[0]*1.25/50)*50, medio:Math.round(e[1]*1.25/50)*50, largo:Math.round(e[2]*1.25/50)*50});
const S = {
  servicios:[
    SM("corte_h","Corte hombre","Cortes",60,660,660,{porPro:{[DIR]:1000}, retoque:28, desc:"Corte a tijera o máquina, con lavado y peinado."}),
    SM("corte_m","Corte mujer","Cortes",90,660,660,{porPro:{[DIR]:1000}, retoque:56, desc:"Diagnóstico, lavado, corte y secado."}),
    SM("corte_nina","Corte niña","Cortes",90,660,660,{porPro:{[DIR]:1000}}),
    SM("corte_nino","Corte niño","Cortes",60,660,660,{porPro:{[DIR]:1000}}),
    SM("fleco","Fleco","Cortes",30,330,330,{porPro:{[DIR]:500}}),
    SE("color","Color completo","Color",120,[1500,1800,2200],[1500,1800,2200],{desde:true, porPro:{[DIR]:esc125([1500,1800,2200])}, pose:{desde:40,dur:35}, retoque:35, test:true, desc:"Tinte de raíz a puntas. El precio final depende del largo y la cantidad de producto."}),
    SM("raiz","Retoque de raíz","Color",120,1300,1300,{porPro:{[DIR]:1600}, pose:{desde:35,dur:35}, retoque:35}),
    SE("balayage","Balayage","Color",210,[3800,4600,5600],[3800,4600,5600],{desde:true, porPro:{[DIR]:esc125([3800,4600,5600])}, pose:{desde:60,dur:45}, retoque:90, desc:"Ven con tiempo y sin prisa 🖤 Incluye diagnóstico y matiz.", incluye:["Diagnóstico","Matiz","Secado"]}),
    SE("platinado","Rubio platinado","Color",240,[4200,5200,6400],[4200,5200,6400],{desde:true, porPro:{[DIR]:esc125([4200,5200,6400])}, pose:{desde:60,dur:60}, retoque:42}),
    SE("fantasia","Color fantasía","Color",180,[2600,3300,4100],[2600,3300,4100],{desde:true, pose:{desde:45,dur:40}, retoque:42}),
    SE("matiz","Matiz / tonalizante","Color",45,[900,1100,1300],[900,1100,1300],{retoque:35}),
    SM("blowdry","Peinado suelto / blow-dry","Peinados",90,500,500,{porPro:{[DIR]:700}}),
    SM("blowdry_ext","Secado con extensiones","Peinados",120,600,600,{porPro:{[DIR]:850}}),
    SM("abc_glow","ABC Glow Treatment","Tratamientos",60,650,650),
    SM("abc_replenish","ABC Replenish Treatment","Tratamientos",60,650,650),
    SM("av_nutri","AVEDA Nutriplenish Treatment","Tratamientos",60,650,650),
    SM("av_botanical","AVEDA Botanical Repair Treatment","Tratamientos",60,800,800),
    SM("av_flash","AVEDA Flash Treatment","Tratamientos",60,700,700),
    SM("av_curly","AVEDA Be Curly Advanced Treatment","Tratamientos",60,650,650),
    SM("av_scalp","AVEDA Exfoliation Scalp Solutions","Tratamientos",60,650,650),
    SM("bnb_color","BnB Illuminated Color Treatment","Tratamientos",90,500,500),
    SM("bnb_triple","BnB Triplebond Treatment","Tratamientos",60,500,500),
    SM("nioxin_deep","NIOXIN Deep Protect Treatment","Tratamientos",60,500,500),
    SM("tigi","TIGI Boosters Treatment","Tratamientos",60,700,700),
    SM("nioxin_derma","NIOXIN Dermabrasion","Tratamientos",60,1100,1100),
    SM("barba","Barba","Barba",60,660,660,{porPro:{[DIR]:1000}, retoque:21, desc:"Perfilado, rebajado y toalla caliente."}),
    SE("antifrizz","Tratamiento progresivo anti-frizz","Anti-frizz",180,[3600,4200,5000],[3600,4200,5000],{desde:true, retoque:120, desc:"Alisado progresivo que quita el frizz por meses. Recomendamos un diagnóstico antes."}),
    SM("diag_af","Diagnóstico anti-frizz","Diagnóstico",30,0,0,{desc:"Revisamos tu cabello y te decimos qué tratamiento conviene. Sin costo."}),
    SM("diag","Diagnóstico de color","Diagnóstico",30,0,0,{desc:"Antes de un cambio grande de color. Sin costo."}),
    SM("diag_micro","Diagnóstico con microcámara","Diagnóstico",30,0,0,{desc:"Vemos tu cuero cabelludo con microcámara. Sin costo."}),
  ],
  personal:[
    {id:"danny", nombre:"Danny Rodríguez", rol:"Director creativo", especialidad:"Director creativo · cortes y color", color:"#C62828", horario:{2:[600,1200],3:[600,1200],4:[600,1200],5:[600,1200],6:[600,1200]}, nac:"1988-03-14", tel:"525511112222", email:"", dir:"", ingreso:"2019-05-01", com:.50, base:0, servs:[]},
    {id:"valeria", nombre:"Valeria Soto", rol:"Estilista", especialidad:"Colorista · rubios y balayage", color:"#C9A46A", horario:{2:[600,1200],3:[600,1200],4:[600,1200],5:[600,1200],6:[600,1200]}, nac:"1994-10-29", tel:"525522223333", email:"", dir:"", ingreso:"2022-02-07", com:.45, base:0, servs:[]},
    {id:"emiliano", nombre:"Emiliano Vega", rol:"Estilista", especialidad:"Cortes y barbería", color:"#5A8FA0", horario:{2:[660,1200],3:[660,1200],4:[660,1200],5:[660,1200],6:[600,1200]}, nac:"1997-06-02", tel:"525533334444", email:"", dir:"", ingreso:"2023-08-15", com:.40, base:0, servs:[]},
    {id:"renata", nombre:"Renata Cruz", rol:"Estilista", especialidad:"Cortes, color fantasía y tratamientos", color:"#8E6BB8", horario:{3:[600,1200],4:[600,1200],5:[600,1200],6:[600,1200]}, nac:"1999-11-21", tel:"525544445555", email:"", dir:"", ingreso:"2024-03-04", com:.40, base:0, servs:[]},
    {id:"mariana", nombre:"Mariana Ríos", rol:"Recepción", acceso:"recepcion", especialidad:"Recepción", color:"#7D7468", horario:{2:[570,1230],3:[570,1230],4:[570,1230],5:[570,1230],6:[570,1230]}, nac:"1996-02-08", tel:"525555556666", email:"", dir:"", ingreso:"2024-09-01", com:0, base:9000, servs:[]},
  ],
  productos:[
    {id:"p1", nombre:"AVEDA Nutriplenish Shampoo 250 ml", cat:"Venta", provId:"pv1", precio:780, costo:430, stock:6, min:3},
    {id:"p2", nombre:"AVEDA Nutriplenish Acondicionador 250 ml", cat:"Venta", provId:"pv1", precio:820, costo:450, stock:5, min:3},
    {id:"p3", nombre:"AVEDA Botanical Repair Mascarilla 150 ml", cat:"Venta", provId:"pv1", precio:1150, costo:640, stock:2, min:3},
    {id:"p4", nombre:"AVEDA Blue Malva Shampoo matizador", cat:"Venta", provId:"pv1", precio:760, costo:420, stock:4, min:2},
    {id:"p5", nombre:"BnB Triplebond Leave-in", cat:"Venta", provId:"pv2", precio:690, costo:360, stock:7, min:3},
    {id:"p6", nombre:"NIOXIN Sistema 2 Kit", cat:"Venta", provId:"pv2", precio:1350, costo:780, stock:3, min:2},
    {id:"p7", nombre:"TIGI Bed Head Protector térmico", cat:"Venta", provId:"pv2", precio:520, costo:280, stock:1, min:3},
    {id:"p8", nombre:"Cera mate para peinar 85 g", cat:"Venta", provId:"pv2", precio:390, costo:190, stock:9, min:4},
    {id:"p9", nombre:"Aceite para barba 30 ml", cat:"Venta", provId:"pv2", precio:360, costo:170, stock:5, min:3},
  ],
  turnos:[], ventas:[], gastos:[], cuentas:[], clientes:[], cliQ:"", cliFiltro:"todas", cliOrigen:"", cliTag:"", cliLim:25, provFiltro:"Todos",
  proveedores:[
    {id:"pv1", nombre:"Distribuidora AVEDA", rubro:"Productos", provee:"AVEDA", contacto:"Lucía", tel:"525566667777", email:"", cond:"30 días", notas:"Pedido mínimo $5,000. Entrega en 3 días hábiles."},
    {id:"pv2", nombre:"Beauty Supply CDMX", rubro:"Productos", provee:"BnB, NIOXIN, TIGI", contacto:"Jorge", tel:"525577778888", email:"", cond:"Contado", notas:""},
  ],
  categorias:[{nombre:"Cortes",area:"Peluquería",grupo:"Cabello"},{nombre:"Color",area:"Peluquería",grupo:"Cabello"},{nombre:"Peinados",area:"Peluquería",grupo:"Cabello"},{nombre:"Tratamientos",area:"Peluquería",grupo:"Cabello"},{nombre:"Anti-frizz",area:"Peluquería",grupo:"Cabello"},{nombre:"Barba",area:"Peluquería",grupo:"Barbería"},{nombre:"Diagnóstico",area:"Peluquería",grupo:"Cabello"}],
  view:"resumen", user:"admin", galeria:[   {id:"gej1", antes:FOTOS_SERV.color_antes, despues:FOTOS_SERV.color, servId:"color", proId:"valeria", fecha:"2026-11-02", visible:true, destacado:true, ejemplo:true},   {id:"gej2", antes:FOTOS_SERV.tratamiento_antes, despues:FOTOS_SERV.tratamiento, servId:"bnb_triple", proId:"renata", fecha:"2026-10-30", visible:true, destacado:true, ejemplo:true},   {id:"gej3", antes:null, despues:FOTOS_SERV.balayage, servId:"balayage", proId:"valeria", fecha:"2026-10-28", visible:true, ejemplo:true},   {id:"gej4", antes:null, despues:FOTOS_SERV.corte, servId:"corte_m", proId:"danny", fecha:"2026-10-25", visible:true, ejemplo:true},   {id:"gej5", antes:null, despues:FOTOS_SERV.fleco, servId:"fleco", proId:"renata", fecha:"2026-10-22", visible:true, ejemplo:true},   {id:"gej6", antes:null, despues:FOTOS_SERV.peinado, servId:"blowdry", proId:"renata", fecha:"2026-10-18", visible:true, ejemplo:true} ], giftcards:[], comProd:15, espera:[], cambios:[], paquetes:[], ventasPaq:[], bloqueos:[], retiros:[], cierres:{}, fondo:1500, ntExcl:null, semana:lunes(HOY), filtroPro:"todas", fechaCaja:HOY, stockFiltro:"Todos", personalVista:"tarjetas", gastoCat:"Todas", cxpTab:"pend", sueldosPagados:false,
};
const serv = id => S.servicios.find(s=>s.id===id) || (S.serviciosBaja||[]).find(s=>s.id===id);
const LARGOS = [["corto","Corto","Arriba de los hombros"],["medio","Medio","Hasta los omóplatos"],["largo","Largo","Debajo de los omóplatos"]];
/* precio de lista: el propio del servicio, o el de la profesional si cobra distinto (s.porPro[proId]) */
const precioBase = (s,l) => s.escala ? s.escala[l||"medio"] : s.precio;
function precioLargo(s,l,pid){ if(!s) return 0; const o=pid&&s.porPro?s.porPro[pid]:null;
  if(o!=null&&o!==""){ if(typeof o==="object") return +(o[l||"medio"]??o.medio)||0; return +o||0; }
  return s.escala && l ? s.escala[l] : (s.escala ? s.escala.medio : s.precio); }
const precioDe = (sid,l,pid) => precioLargo(serv(sid),l,pid);
/* todos los precios posibles del servicio (para mostrar "desde" o un rango) */
function preciosServ(s){ const v=[]; const add=o=>{ if(o==null||o==="") return; if(typeof o==="object") ["corto","medio","largo"].forEach(k=>o[k]>0&&v.push(+o[k])); else if(+o>0) v.push(+o); };
  if(s.escala) add(s.escala); else add(s.precio); Object.values(s.porPro||{}).forEach(add); return v.length?v:[+s.precio||0]; }
const cobraDistinto = s => !!(s && s.porPro && Object.values(s.porPro).some(o=>o!=null&&o!==""));
/* precio en efectivo: siempre el de lista menos 15% (redondeado a $100) */
const DESC_EF = 0;   // Rock Your Hair no tiene precio distinto en efectivo
function efForm(){ const sd=$("#es-sd")&&$("#es-sd").checked, f=v=>+v>0?fmt(sd?+v:efDe(v)):"–"; if($("#es-ef")) $("#es-ef").textContent=f($("#es-p").value); LARGOS.forEach(([k])=>{ const e=$("#es-ef"+k); if(e) e.textContent=f($("#es-"+k).value); }); }
const efDe = v => DESC_EF ? Math.round((+v||0)*(100-DESC_EF)/100/10)*10 : (+v||0);   // lista − 15%, redondeado al mil más cercano (21.499 → 21.000; 21.500 → 22.000)
/* manos, pies, uñas, cejas y pestañas: mismo precio en efectivo que de lista (sin descuento). Se puede cambiar por servicio. */
const SIN_DESC_RE = /manos?\b|manicu|pies?\b|pedicu|uñas?|esmalt|semiperm|kapping|soft ?gel|acr[ií]lic|ceja|pestañ|lifting|perfilad|laminad/i;
const sinDescEf = s => !s ? false : (s.sinDescEf!=null ? !!s.sinDescEf : SIN_DESC_RE.test(`${s.nombre||""} ${catDe(s)} ${s.zona||""}`));
/* precio en efectivo: lista − 15%, redondeado al mil más cercano (menos de $500 baja, $500 o más sube) */
const precioLargoEf = (s,l,pid) => { const v=precioLargo(s,l||"medio",pid); return sinDescEf(s) ? (+v||0) : efDe(v); };
const efMin = s => { const v=Math.min(...preciosServ(s)); return sinDescEf(s) ? (+v||0) : efDe(v); };
const listaMin = s => Math.min(...preciosServ(s));
const desdeTxt = s => (s.escala||s.desde||cobraDistinto(s)) ? "desde " : "";
function precioDoble(s){ if(s.consultar) return "Valor según diagnóstico"; if(s.precio===0&&!cobraDistinto(s)) return "Sin cargo"; if(cobraDistinto(s)) return `<span class="pd-ef">${(s.desde&&!rangoPrecio(s).includes(" a ")?"desde ":"")+rangoPrecio(s)}</span><small class="pd-l">${S.personal.filter(p=>s.porPro[p.id]!=null&&s.porPro[p.id]!=="").map(p=>esc(p.nombre.split(" ")[0])+" "+fmt(precioLargo(s,"medio",p.id))).join(" · ")}</small>`; const r=(o)=>o?`${fmt(o.corto)}${o.largo!==o.corto?" a "+fmt(o.largo).replace("$ ","$"):""}`:null; const ef=s.escala?r({corto:precioLargoEf(s,"corto"),medio:precioLargoEf(s,"medio"),largo:precioLargoEf(s,"largo")}):(s.desde?"desde ":"")+fmt(efMin(s)), li=s.escala?r(s.escala):(s.desde?"desde ":"")+fmt(s.precio); return `<span class="pd-ef">${li}</span>${ef!==li?`<small class="pd-l">Efectivo ${ef}</small>`:""}`; }
function precioTurnoTxt(t, conEf){ const ef=t.precioEf, l=t.precio; if(!l) return "sin cargo"; return conEf&&ef&&ef<l ? `${fmt(l)} (pagando en efectivo: ${fmt(ef)})` : fmt(l); }
const rangoPrecio = s => { const v=preciosServ(s), a=Math.min(...v), b=Math.max(...v); return a===b ? fmt(a) : `${fmt(a)} a ${fmt(b)}`; };
const costoUnit = p => p.costo/(p.contenido||1);
const costoLista = l => (l||[]).reduce((a,[pid,c])=>{ const p=S.productos.find(x=>x.id===pid); return a+(p?c*costoUnit(p):0); },0);
const costoServ = s => costoPromServ(s.id);
const costoItem = i => costoPromServ(i.servId);
const num = n => (Math.round(n*10)/10).toLocaleString("es-MX");
const fmtCant = (n,u) => `${Math.round(n).toLocaleString("es-MX")} ${u||"unid."}`;
/* "*" = turno sin profesional asignada ("cualquiera libre"): se define al llegar la clienta o al cerrar la comanda */
const SIN="*", SIN_ASIG={id:"*", nombre:"Sin asignar", color:"#b9b2a8", servs:[], horario:null, roles:[]};
const pro = id => id===SIN ? SIN_ASIG : (S.personal.find(p=>p.id===id) || (S.personalBaja||[]).find(p=>p.id===id));
const prod = id => S.productos.find(p=>p.id===id);

const NOM1=["Sofía","Valentina","Camila","Martina","Lucía","Julieta","Florencia","Agustina","Micaela","Rocío","Paula","Carolina","Belén","Antonella","Victoria","Daniela","Natalia","Josefina","Milagros","Catalina","Andrea","Gabriela","Luciana","Candela","Abril","Mercedes","Brenda","Guadalupe","Sabrina","Julia","Lorena","Silvina","Marina","Verónica","Carla","Noelia","Romina","Eugenia","Pilar","Delfina","Ailén","Magalí","Jimena","Tamara","Celeste","Mora","Renata","Emilia","Clara","Inés"];
const NOM2=["Paz","Ríos","Ortiz","Gómez","Fernández","Sosa","Díaz","Romero","Torres","Álvarez","Medina","Suárez","Castro","Ruiz","Molina","Herrera","Rojas","Acosta","Benítez","Vega","López","Silva","Paredes","Ferreyra","Domínguez","Luna","Quiroga","Ponce","Giménez","Navarro","Vidal","Correa","Aguirre","Peralta","Méndez","Ibáñez","Cabrera","Sánchez","Moreno","Pereyra"];
const _set=new Set(); const _gen=n=>{const out=[]; while(out.length<n){ const x=pick(NOM1)+" "+pick(NOM2); if(!_set.has(x)){_set.add(x); out.push(x);} } return out;};
const BASE22=["Sofía Paz","Valentina Ríos","Camila Ortiz","Martina Gómez","Lucía Fernández","Julieta Sosa","Florencia Díaz","Agustina Romero","Micaela Torres","Rocío Álvarez","Paula Medina","Carolina Suárez","Belén Castro","Antonella Ruiz","Victoria Molina","Daniela Herrera","Natalia Rojas","Josefina Acosta","Milagros Benítez","Catalina Vega","Andrea López","Gabriela Silva"];
BASE22.forEach(x=>_set.add(x));
const REGULARES = BASE22.concat(_gen(150));
const NUEVAS = _gen(14);
const DORMIDAS = _gen(34);
const NOMBRES = [...REGULARES, ...NUEVAS, ...DORMIDAS];
const telDe = {}; NOMBRES.forEach(n => telDe[n] = "54911" + String(Math.floor(20000000 + rnd()*69999999)));

function weighted(list){ const tot=list.reduce((a,[,w])=>a+w,0); let r=rnd()*tot; for(const [id,w] of list){ if((r-=w)<0) return id; } return list[0][0]; }
function genDia(fecha, gapProb, modo, pool){
  const dow=parse(fecha).getDay();
  for(const p of S.personal.filter(p=>p.servs.length)){
    const h=p.horario&&p.horario[dow]; if(!h) continue;
    let t = h[0] + 30*Math.floor(rnd()*3);
    for(let guard=0; guard<20; guard++){
      if(rnd()<gapProb) t += 30*(1+Math.floor(rnd()*4));
      const s = serv(weighted(p.servs));
      if(t + s.dur > h[1]) break;
      if(modo!=="pasado" && !trabaja(p.id,fecha,t,s.dur)){ t+=30; continue; }
      const cliente = pick(pool || REGULARES.concat(NUEVAS));
      let estado = "realizado", origen = pick(["WhatsApp","WhatsApp","Online","Mostrador"]);
      if(modo==="hoy") estado = t < NOW_MIN ? "realizado" : (rnd()<.72 ? "confirmado" : "pendiente");
      if(modo==="futuro") estado = rnd()<.8 ? "confirmado" : "pendiente";
      if(modo==="pasado"){ const r=rnd(); if(r<.03) estado="cancelado"; else if(r<.05) estado="ausente"; }
      S.turnos.push({id:uid("t"), fecha, hora:hm(t), dur:s.dur, proId:p.id, servId:s.id, precio:s.precio, cliente, tel:telDe[cliente], estado, origen, pago: estado==="realizado" ? pick(["Efectivo","Transferencia","Transferencia","Mercado Pago","Tarjeta"]) : null});
      t += s.dur;
    }
  }
}
(function seed(){
  const QUIEN={
    danny:["corte_h","corte_m","corte_nina","corte_nino","fleco","color","raiz","balayage","platinado","barba","blowdry","blowdry_ext","diag","diag_af","diag_micro"],
    valeria:["color","raiz","balayage","platinado","matiz","fantasia","blowdry","blowdry_ext","abc_glow","abc_replenish","av_nutri","av_botanical","av_flash","av_curly","bnb_color","bnb_triple","antifrizz","diag","diag_af"],
    emiliano:["corte_h","corte_nino","fleco","barba","blowdry","av_scalp","nioxin_deep","nioxin_derma","tigi","diag_micro"],
    renata:["corte_m","corte_nina","corte_nino","fleco","fantasia","matiz","raiz","blowdry","abc_glow","av_nutri","av_curly","bnb_triple","antifrizz","tigi","diag_af"]};
  S.personal.forEach(p=>p.servs=(QUIEN[p.id]||[]).map(id=>[id,1]));
  const FIJOS=[["Renta",45000,"Renta y mantenimiento"],["Luz (CFE)",3800,"Servicios"],["Agua",900,"Servicios"],["Internet y teléfono",1200,"Servicios"],["Contador",4500,"Honorarios"],["Publicidad en redes",6000,"Marketing"]];
  S.gastosPlantilla = FIJOS.reduce((a,x)=>a+x[1],0);
  const finMes = ymd(new Date(NOW.getFullYear(), NOW.getMonth()+1, 0));
  const prox5 = (()=>{ const d=new Date(NOW.getFullYear(), NOW.getMonth()+(NOW.getDate()>5?1:0), 5); return ymd(d); })();
})();
/* ===== guardado de datos (para la migración) ===== */
const STORE_KEY="ryh-sistema-datos-v1";
const DATA_KEYS=["servicios","serviciosBaja","personal","personalBaja","productos","turnos","ventas","gastos","cuentas","clientes","proveedores","galeria","giftcards","espera","cambios","paquetes","ventasPaq","bloqueos","retiros","cierres","fondo","comProd","sueldosPagados","canje","log","retirosStock","aperturas","fotoEquipo","comBaseLista","categorias"];
function datosActuales(){ const d={version:1, exportado:new Date().toISOString(), seq}; DATA_KEYS.forEach(k=>d[k]=S[k]); return d; }
function aplicarDatos(d){ DATA_KEYS.forEach(k=>{ if(d[k]!==undefined) S[k]=d[k]; }); if(d.seq) seq=Math.max(seq,d.seq); }
let _gT=null, _gAviso=false;
function guardarDatos(){ clearTimeout(_gT); _gT=setTimeout(()=>{ try{ localStorage.setItem(STORE_KEY, JSON.stringify(datosActuales())); const el=document.getElementById("guardado"); if(el) el.textContent="Guardado ✓ en este navegador"; }catch(e){ if(!_gAviso){ _gAviso=true; toast("No se pudo guardar: hay demasiadas fotos. Exporta los datos para no perderlos."); } } },400); }

/* ============ cálculos ============ */
const mesActual = f => f.slice(0,7) === HOY.slice(0,7);
function diasHabiles(){ const y=NOW.getFullYear(), m=NOW.getMonth(); const tot=new Date(y,m+1,0).getDate(); let pas=0, all=0; for(let d=1; d<=tot; d++){ if(new Date(y,m,d).getDay()===0) continue; all++; if(d<=NOW.getDate()) pas++; } return {pas, all}; }
/* margen de los últimos 3 meses cerrados (lo que queda de cada $ vendido después de comisiones, insumos y productos) */
/* cuánto se cobra en promedio por servicio: del mes si ya hay varios, si no de los últimos 3 meses, si no de la lista de precios */
function ticketServ(){
  const m0=HOY.slice(0,7), desde=ymd(new Date(NOW.getFullYear(), NOW.getMonth()-3, 1)).slice(0,7);
  const vals = filtro => S.turnos.filter(t=>t.estado==="realizado"&&filtro(t.fecha)).flatMap(t=>its(t)).map(i=>+i.precio||0).filter(v=>v>0);
  const mes=vals(f=>f.slice(0,7)===m0); if(mes.length>=10) return {v:mes.reduce((a,b)=>a+b,0)/mes.length, de:"mes", n:mes.length};
  const h=vals(f=>f.slice(0,7)>=desde&&f.slice(0,7)<=m0); if(h.length>=5) return {v:h.reduce((a,b)=>a+b,0)/h.length, de:"3 meses", n:mes.length};
  const l=S.servicios.map(x=>listaMin(x)).filter(v=>v>0); return {v:l.length?l.reduce((a,b)=>a+b,0)/l.length:0, de:"lista", n:mes.length};
}
/* cómo se reparte lo que falta vender, según la mezcla de servicios que suele hacer el salón (ej. 5 balayages, 12 cortes…) */
function mezclaServ(pesos){
  if(!(pesos>0)) return null;
  const m0=HOY.slice(0,7), desde=ymd(new Date(NOW.getFullYear(), NOW.getMonth()-3, 1)).slice(0,7);
  const tomar = filtro => S.turnos.filter(t=>t.estado==="realizado"&&filtro(t.fecha)).flatMap(t=>its(t)).filter(i=>+i.precio>0&&serv(i.servId));
  let it=tomar(f=>f.slice(0,7)===m0), de="mes"; if(it.length<10){ it=tomar(f=>f.slice(0,7)>=desde&&f.slice(0,7)<=m0); de="3 meses"; }
  if(it.length>=5){ const g={}; it.forEach(i=>{ const x=g[i.servId]=g[i.servId]||{n:0,v:0}; x.n++; x.v+=+i.precio; });
    const tot=it.reduce((a,i)=>a+(+i.precio),0);
    const l=Object.entries(g).map(([id,x])=>({s:serv(id), n:Math.round(pesos*(x.v/tot)/(x.v/x.n))})).filter(x=>x.n>=1).sort((a,b)=>b.n-a.n).slice(0,8);
    if(l.length) return {tipo:"mezcla", de, l}; }
  // sin historial: cuántos de cada servicio principal harían falta si fuera solo ese
  // un servicio representativo (precio del medio) de cada categoría principal de peluquería
  const cats=[...new Set(S.servicios.filter(x=>esPeluServ(x.id)&&listaMin(x)>0).map(catDe))];
  let pick=cats.map(c=>{ const l=S.servicios.filter(x=>catDe(x)===c&&listaMin(x)>0).sort((a,b)=>listaMin(a)-listaMin(b)); return l[Math.floor(l.length/2)]; }).filter(Boolean).sort((a,b)=>listaMin(b)-listaMin(a)).slice(0,5);
  if(!pick.length) pick=S.servicios.filter(x=>listaMin(x)>0).sort((a,b)=>listaMin(b)-listaMin(a)).slice(0,4);
  return {tipo:"solo", l:pick.map(x=>({s:x, n:Math.ceil(pesos/listaMin(x))}))};
}
const plural = (n, nom) => { const w=nom.toLowerCase(); return n===1?w:(/[aeiouáéó]$/i.test(w.split(" ")[0])?w.replace(/^(\S+)/,"$1s"):w.replace(/^(\S+)/,"$1es")); };
function margenHistorico(){
  const m0=HOY.slice(0,7), desde=(()=>{ const d=new Date(NOW.getFullYear(), NOW.getMonth()-3, 1); return ymd(d).slice(0,7); })();
  const enRango = f => f && f.slice(0,7)>=desde && f.slice(0,7)<m0;
  const items=S.turnos.filter(t=>t.estado==="realizado"&&enRango(t.fecha)).flatMap(t=>its(t).map(i=>({...i,t})));
  const vs=S.ventas.filter(v=>enRango(v.fecha));
  const ing=items.reduce((a,i)=>a+(+i.precio||0),0)+S.ventasPaq.filter(v=>enRango(v.fecha)).reduce((a,v)=>a+v.monto,0)+vs.reduce((a,v)=>a+v.precio*v.cant,0);
  if(ing<=0) return 0;
  const partes=expandir(items);
  const comis=S.personal.reduce((a,p)=>a+comisDe(partes,p.id),0)+vs.reduce((a,v)=>a+comProdDe(v),0);
  const cmv=vs.reduce((a,v)=>a+v.costo*v.cant,0), mp=S.gastos.filter(g=>enRango(g.fecha)&&esComBanco(g)).reduce((a,g)=>a+g.monto,0);
  const ins=S.gastos.filter(g=>enRango(g.fecha)&&g.cat==="Compra de insumos").reduce((a,g)=>a+g.monto,0);
  const r=(ing-comis-cmv-mp-ins)/ing; return r>0.05?r:0;
}
function calcMes(){
  const tr = S.turnos.filter(t=>t.estado==="realizado" && mesActual(t.fecha));
  const items = tr.flatMap(t=>its(t).map(i=>({...i, t})));
  const ingServ = items.reduce((a,i)=>a+i.precio,0) - tr.reduce((a,t)=>a+canjeDe(t),0) + S.ventasPaq.filter(v=>mesActual(v.fecha)).reduce((a,v)=>a+v.monto,0);
  const partesMes = expandir(items);
  const insumos = valorRetirosMes();
  const comis = S.personal.reduce((a,p)=>a+comAPagar(partesMes,p.id,baseDe(p)),0) + S.ventas.filter(v=>mesActual(v.fecha)).reduce((a,v)=>a+comProdDe(v),0);
  const vs = S.ventas.filter(v=>mesActual(v.fecha));
  const ingProd = vs.reduce((a,v)=>a+v.precio*v.cant,0);
  const cmv = vs.reduce((a,v)=>a+v.costo*v.cant,0);
  const sueldos = S.personal.reduce((a,p)=>a+baseDe(p),0);
  const gm = S.gastos.filter(g=>mesActual(g.fecha) && g.auto!=="recargo" && !esComBanco(g));
  const comMP = S.gastos.filter(g=>mesActual(g.fecha) && esComBanco(g)).reduce((a,g)=>a+g.monto,0);
  const fijos = gm.filter(g=>g.cat!=="Compra de insumos"&&g.cat!=="Sueldos").reduce((a,g)=>a+g.monto,0);
  const compras = gm.filter(g=>g.cat==="Compra de insumos").reduce((a,g)=>a+g.monto,0);
  const ing = ingServ + ingProd;
  const variables = insumos + cmv + comis + comMP;
  const ganancia = ing - variables - sueldos - fijos;
  const {pas, all} = diasHabiles();
  const factor = pas ? all/pas : 1;
  const ingProy = ing*factor;
  const fijosProy = Math.max(fijos, S.gastosPlantilla);
  const ganProy = ingProy - variables*factor - sueldos - fijosProy;
  // margen: de cada $ que se vende, cuánto queda después de los costos que crecen con la venta.
  // Si este mes todavía hay pocas ventas (o se retiró mucho del depósito), se usa el margen de los últimos 3 meses.
  const ratioMes = ing ? (ing-variables)/ing : 0;
  let ratio=ratioMes, ratioDe="mes";
  if(ing < (sueldos+fijosProy)*0.15 || ratioMes<=0.05){ const h=margenHistorico(); if(h){ ratio=h; ratioDe="historico"; } else if(ratioMes<=0.05){ ratio=0; ratioDe="sin"; } }
  const base = sueldos + fijosProy;
  const equilibrio = ratio>0.05 ? base/ratio : base;
  return {tr, items, partes:partesMes, ingServ, insumos, comis, comMP, ingProd, cmv, sueldos, fijos, compras, ing, variables, ganancia, ingProy, ganProy, ratio, ratioDe, equilibrio, pas, all, fijosProy};
}
function solapa(proId, fecha, ini, dur, excluirId, servId){
  const cand = servId ? segmentos(servId, ini, dur) : [[ini, ini+dur]];
  return turnosDelDia(fecha).some(t => t.id!==excluirId && t.estado!=="cancelado" && t.estado!=="ausente" && its(t).some(i => { if(i.proId!==proId) return false; const a=mins(t.hora)+(i.ini||0), d=i.dur||serv(i.servId).dur;
    return segmentos(i.servId, a, d).some(([x1,y1]) => cand.some(([x2,y2]) => x2 < y1 && x1 < y2)); }));
}
/* WhatsApp de México: queda como 52 + 10 dígitos (lada + número).
   Acepta 55 1234 5678, +52 55 1234 5678, 52 1 55... (el 1 viejo de celulares se quita). */
/* ---------- teléfonos: país detectado solo y ciudad según la lada ---------- */
const PAISES = [
  {iso:"MX", n:"México", f:"🇲🇽", c:"52", len:[10], ej:"55 1234 5678", wa:"52"},
  {iso:"US", n:"Estados Unidos", f:"🇺🇸", c:"1", len:[10], ej:"212 555 0123", wa:"1"},
  {iso:"CA", n:"Canadá", f:"🇨🇦", c:"1", len:[10], ej:"416 555 0123", wa:"1"},
  {iso:"AR", n:"Argentina", f:"🇦🇷", c:"54", len:[10], ej:"11 2345 6789", wa:"549"},
  {iso:"CO", n:"Colombia", f:"🇨🇴", c:"57", len:[10], ej:"300 123 4567", wa:"57"},
  {iso:"VE", n:"Venezuela", f:"🇻🇪", c:"58", len:[10], ej:"412 123 4567", wa:"58"},
  {iso:"ES", n:"España", f:"🇪🇸", c:"34", len:[9], ej:"612 34 56 78", wa:"34"},
  {iso:"CL", n:"Chile", f:"🇨🇱", c:"56", len:[9], ej:"9 1234 5678", wa:"56"},
  {iso:"PE", n:"Perú", f:"🇵🇪", c:"51", len:[9], ej:"912 345 678", wa:"51"},
  {iso:"GT", n:"Guatemala", f:"🇬🇹", c:"502", len:[8], ej:"5123 4567", wa:"502"},
];
const TZ_PAIS = {"America/Mexico_City":"MX","America/Cancun":"MX","America/Monterrey":"MX","America/Merida":"MX","America/Chihuahua":"MX","America/Tijuana":"MX","America/Hermosillo":"MX","America/Mazatlan":"MX","America/Matamoros":"MX","America/Bahia_Banderas":"MX",
  "America/New_York":"US","America/Chicago":"US","America/Denver":"US","America/Los_Angeles":"US","America/Phoenix":"US","America/Anchorage":"US","Pacific/Honolulu":"US","America/Toronto":"CA","America/Vancouver":"CA",
  "America/Argentina/Buenos_Aires":"AR","America/Buenos_Aires":"AR","America/Argentina/Cordoba":"AR","America/Argentina/Mendoza":"AR","America/Bogota":"CO","America/Caracas":"VE","Europe/Madrid":"ES","America/Santiago":"CL","America/Lima":"PE","America/Guatemala":"GT"};
function paisDetectado(){
  try{ const tz=Intl.DateTimeFormat().resolvedOptions().timeZone; if(TZ_PAIS[tz]) return TZ_PAIS[tz]; }catch(e){}
  try{ const r=(navigator.languages||[navigator.language]).map(l=>(l.split("-")[1]||"").toUpperCase()).find(x=>PAISES.some(p=>p.iso===x)); if(r) return r; }catch(e){}
  return "MX";
}
let TEL_PAIS = paisDetectado();
const paisDe = iso => PAISES.find(p=>p.iso===iso)||PAISES[0];
/* ladas de México y códigos de área de otros países → ciudad */
const LADAS = {MX:{"55":"Ciudad de México y área metropolitana","56":"Ciudad de México","33":"Guadalajara, Jal.","81":"Monterrey, N.L.","222":"Puebla, Pue.","442":"Querétaro, Qro.","998":"Cancún, Q. Roo","999":"Mérida, Yuc.","664":"Tijuana, B.C.","477":"León, Gto.","614":"Chihuahua, Chih.","656":"Ciudad Juárez, Chih.","449":"Aguascalientes, Ags.","444":"San Luis Potosí, S.L.P.","722":"Toluca, Edomex","777":"Cuernavaca, Mor.","662":"Hermosillo, Son.","667":"Culiacán, Sin.","669":"Mazatlán, Sin.","871":"Torreón, Coah.","844":"Saltillo, Coah.","833":"Tampico, Tamps.","229":"Veracruz, Ver.","228":"Xalapa, Ver.","951":"Oaxaca, Oax.","961":"Tuxtla Gutiérrez, Chis.","443":"Morelia, Mich.","322":"Puerto Vallarta, Jal.","624":"Los Cabos, B.C.S.","612":"La Paz, B.C.S.","744":"Acapulco, Gro.","984":"Playa del Carmen, Q. Roo","686":"Mexicali, B.C.","899":"Reynosa, Tamps.","618":"Durango, Dgo.","492":"Zacatecas, Zac.","771":"Pachuca, Hgo.","246":"Tlaxcala, Tlax.","311":"Tepic, Nay.","312":"Colima, Col.","993":"Villahermosa, Tab.","981":"Campeche, Camp.","983":"Chetumal, Q. Roo","415":"San Miguel de Allende, Gto.","473":"Guanajuato, Gto."},
  AR:{"11":"Buenos Aires (AMBA)","351":"Córdoba","341":"Rosario","261":"Mendoza","221":"La Plata","223":"Mar del Plata","381":"San Miguel de Tucumán","294":"Bariloche","299":"Neuquén","387":"Salta","342":"Santa Fe","376":"Posadas"},
  US:{"212":"Nueva York, NY","646":"Nueva York, NY","718":"Nueva York, NY","917":"Nueva York, NY","213":"Los Ángeles, CA","310":"Los Ángeles, CA","323":"Los Ángeles, CA","312":"Chicago, IL","305":"Miami, FL","786":"Miami, FL","713":"Houston, TX","832":"Houston, TX","210":"San Antonio, TX","214":"Dallas, TX","512":"Austin, TX","915":"El Paso, TX","602":"Phoenix, AZ","619":"San Diego, CA","415":"San Francisco, CA","702":"Las Vegas, NV","404":"Atlanta, GA","206":"Seattle, WA","303":"Denver, CO"},
  CO:{"300":"Celular Claro","310":"Celular Claro","315":"Celular Movistar","320":"Celular Claro","601":"Bogotá","604":"Medellín","602":"Cali"},
  VE:{"412":"Celular Digitel","414":"Celular Movistar","424":"Celular Movistar","416":"Celular Movilnet","426":"Celular Movilnet","212":"Caracas"},
  ES:{"91":"Madrid","93":"Barcelona","96":"Valencia","95":"Sevilla / Andalucía"}};
function ladaDe(iso, nac){ const m=LADAS[iso]; if(!m) return ""; for(const k of [3,2]){ const v=m[nac.slice(0,k)]; if(v) return v; } return ""; }
/* reconoce el país si escriben el número con código internacional */
function paisPorPrefijo(d){
  const orden=[...PAISES].sort((a,b)=>b.c.length-a.c.length);
  for(const p of orden){ if(d.startsWith(p.c) && p.len.includes(d.length-p.c.length - (p.iso==="AR"&&d.startsWith("549")?1:0) - (p.iso==="MX"&&d.startsWith("521")&&d.length===13?1:0))) return p; }
  return null;
}
/* devuelve el número completo para WhatsApp (solo dígitos), o "" si no está completo */
function telAR(raw, iso){
  let d=String(raw||"").replace(/\D/g,""); if(!d) return "";
  const conMas=/^\s*(\+|00)/.test(String(raw||"")); if(String(raw).trim().startsWith("00")) d=d.slice(2);
  let p=paisDe(iso||TEL_PAIS);
  if(p.len.includes(d.length)) {
    if(p.iso==="MX"||p.iso==="US"||p.iso==="CA"){ /* número nacional */ }
    return p.wa+d;
  }
  if(p.iso==="AR" && d.length===11 && d.startsWith("0")) return "549"+d.slice(1);
  if(p.iso==="MX"&&d.length===13&&d.startsWith("521")) return "52"+d.slice(3);
  const q=paisPorPrefijo(d); if(q){ let nac=d.slice(q.c.length); if(q.iso==="AR"&&nac.length===11&&nac.startsWith("9")) nac=nac.slice(1); if(q.iso==="MX"&&nac.length===11&&nac.startsWith("1")) nac=nac.slice(1); return q.wa+nac; }
  if(!conMas && (p.iso==="MX"||p.iso==="US") && d.length===11 && d.startsWith("1")) return p.wa+d.slice(1);
  return "";
}
const telMX = telAR;
function telInfo(full){
  const d=String(full||"").replace(/\D/g,""); if(!d) return null;
  const orden=[...PAISES].sort((a,b)=>b.wa.length-a.wa.length);
  const p=orden.find(x=>d.startsWith(x.wa)&&x.len.includes(d.length-x.wa.length)) || orden.find(x=>d.startsWith(x.c)&&x.len.includes(d.length-x.c.length));
  if(!p) return null; const nac=d.slice(d.startsWith(p.wa)?p.wa.length:p.c.length); return {p, nac, ciudad:ladaDe(p.iso,nac)};
}
const telLocal = t => { const i=telInfo(t); return i ? (i.p.iso===TEL_PAIS||i.p.iso==="MX"?i.nac:"+"+i.p.c+" "+i.nac) : (t||""); };
const telLindo = t => { const i=telInfo(t); if(!i) return String(t||""); const r=i.nac;
  if(i.p.iso==="MX"){ const a=/^(55|56|33|81)/.test(r)?2:3; return `+52 ${r.slice(0,a)} ${r.slice(a,r.length-4)} ${r.slice(-4)}`; }
  if(i.p.iso==="AR"){ const a=r.startsWith("11")?2:3; return `+54 9 ${r.slice(0,a)} ${r.slice(a,r.length-4)}-${r.slice(-4)}`; }
  if(r.length===10) return `+${i.p.c} ${r.slice(0,3)} ${r.slice(3,6)} ${r.slice(6)}`;
  return `+${i.p.c} ${r.replace(/(\d{3})(?=\d)/g,"$1 ")}`; };
const telConPais = t => telAR(t) || String(t||"").replace(/\D/g,"");
const TEL_PRE="+52", TEL_EJ="55 1234 5678";
const ERR_TEL="Revisa el WhatsApp: el número no está completo para el país elegido (con la lada o código de área).";
function telPreSel(){
  const p=paisDe(TEL_PAIS);
  return `<label class="tel-pais" title="País detectado automáticamente — puedes cambiarlo"><span class="tel-flag">${p.f}</span><span class="tel-cod">+${p.c}</span><select aria-label="País del WhatsApp" onchange="cambiarPaisTel(this)">${PAISES.map(x=>`<option value="${x.iso}" ${x.iso===p.iso?"selected":""}>${x.f} ${x.n} (+${x.c})</option>`).join("")}</select></label>`;
}
function cambiarPaisTel(sel){ TEL_PAIS=sel.value; const p=paisDe(TEL_PAIS), box=sel.closest(".tel-pre"); box.querySelector(".tel-flag").textContent=p.f; box.querySelector(".tel-cod").textContent="+"+p.c; const inp=box.querySelector("input"); if(inp){ inp.placeholder=p.ej; ayudaTel(inp); inp.focus(); } }
function ayudaTel(inp){
  const box=inp.closest(".tel-pre"), raw=inp.value, d=raw.replace(/\D/g,"");
  /* si escriben con +código, cambia el país solo */
  if(/^\s*(\+|00)/.test(raw) && box){ const q=paisPorPrefijo(raw.trim().startsWith("00")?d.slice(2):d); if(q&&q.iso!==TEL_PAIS){ TEL_PAIS=q.iso; const s=box.querySelector("select"); if(s){ s.value=q.iso; box.querySelector(".tel-flag").textContent=q.f; box.querySelector(".tel-cod").textContent="+"+q.c; } } }
  const h=(inp.closest(".f")||inp.parentNode.parentNode).querySelector(".tel-ok"); if(!h) return;
  const t=telAR(raw), i=t&&telInfo(t), p=paisDe(TEL_PAIS);
  if(!raw.trim()){ h.textContent=""; h.classList.remove("mal"); return; }
  if(t){ h.innerHTML=`📍 ${i&&i.ciudad?esc(i.ciudad)+", ":""}${i?i.p.n:p.n} · se va a escribir al ${telLindo(t)}`; h.classList.remove("mal"); }
  else { const lad=ladaDe(p.iso,d); h.textContent=(lad?"📍 "+lad+" · ":"")+(d.length<Math.min(...p.len)?`Faltan números (son ${p.len[0]} dígitos en ${p.n})`:"Sobra algún número o el código no corresponde"); h.classList.toggle("mal", d.length>=Math.min(...p.len)); }
}
function waLink(tel, texto){ if(String(tel||"").startsWith("ref:")) return "/api/?a=wa&r="+encodeURIComponent(tel.slice(4))+"&t="+encodeURIComponent(texto); return "https://wa.me/"+tel+"?text="+encodeURIComponent(texto); }
function msgConfirmacion(t){ return waConfirmacion(t); }
/* "hoy", "mañana" o el día con fecha, según cuándo se manda el recordatorio */
function cuandoRel(f){ const n=-diasDesde(f); if(n===0) return "de hoy"; if(n===1) return "de mañana"; const d=parse(f); return `del ${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`; }
/* turno con servicios en horarios separados (ej. lavado 11:00 y corte 16:00) */
const separado = t => { let o=0; return its(t).some(i=>{ const a=+i.ini||0, r=a!==o; o=a+(+i.dur||0); return r; }); };
const yLista = l => l.length>1 ? l.slice(0,-1).join(", ")+" y "+l[l.length-1] : (l[0]||"");
const horasServTxt = t => { const g={}; its(t).forEach(i=>{ const h=hm(mins(t.hora)+(+i.ini||0)); (g[h]=g[h]||[]).push(serv(i.servId).nombre.toLowerCase()); });
  return yLista(Object.entries(g).sort((a,b)=>a[0].localeCompare(b[0])).map(([h,l])=>`${yLista(l)} a las ${h} hs${l.length>1?" (al mismo tiempo)":""}`)); };
function msgRecordatorio(t){ return `Hola ${t.cliente.split(" ")[0]}! Te recordamos tu cita ${cuandoRel(t.fecha)}${separado(t)?": "+horasServTxt(t):` a las ${t.hora} h`} (${nombresServ(t)} con ${nombresPros(t)}) en ${SALON.calle}. ¿Nos confirmas que vienes? CMG Hair Studio`; }

/* ============ usuarios y permisos ============ */
const PERMISOS = {
  admin:["resumen","turnos","clientes","caja","libro","servicios","galeria","stock","proveedores","personal","gastos","porpagar","rentabilidad","micuenta","historial","turnero","crm_bandeja","crm_bot","crm_auto","crm_wa","usuarios","config"],
  recepcion:["turnos","crm_bandeja","caja","servicios","galeria","stock","micuenta","turnero"],
  profesional:["turnos","micuenta"],
};
function rolDe(uid_){ if(uid_==="admin") return "admin"; const p=pro(uid_); if(!p) return "profesional"; const a=accesoDe(p); return a==="ambos"?"recepcion":a; }
/* atiende clientas (profesional) y además hace recepción */
const esAmbos = () => { const p=S.user!=="admin"&&pro(S.user); return !!(p&&accesoDe(p)==="ambos"); };
const atiende = () => rolActual()==="profesional" || esAmbos();
const rolActual = () => rolDe(S.user);
const esAdmin = () => rolActual()==="admin";
const puedeCobrar = () => rolActual()!=="profesional";
/* modificar, cancelar o eliminar turnos: solo recepción y administración. Las profesionales solo agendan y reprograman. */
const puedeModificarTurnos = () => rolActual()!=="profesional";
const puede = v => PERMISOS[rolActual()].includes(v);
function renderWho(){
  const opts=[["admin","Administración"], ...S.personal.map(p=>[p.id, `${p.nombre} (${p.rol.toLowerCase()})`])];
  $("#whoami").innerHTML = `<label for="who-s">Entrar como</label><select id="who-s" onchange="cambiarUsuario(this.value)">${opts.map(([k,l])=>`<option value="${k}" ${S.user===k?"selected":""}>${l}</option>`).join("")}</select>`;
}
function cambiarUsuario(u){
  S.user=u; S.miCuenta=null; S.mcMes=null; S.filtroPro = atiende() ? u : "todas";
  S.view = PERMISOS[rolActual()][0]; closeModal(); render(); window.scrollTo(0,0);
  toast(u==="admin" ? "Viendo todo el sistema" : `Así lo ve ${pro(u).nombre}`);
}

/* vistas del equipo (sin costos ni ganancias) */
/* servicios ordenados: por categoría (en el orden de Categorías) y alfabético adentro */
function servGrupos(lista){ const l=lista||S.servicios, cats=ordenarCats([...new Set(l.map(catDe))]);
  return cats.map(c=>[c, l.filter(x=>catDe(x)===c).sort((a,b)=>(a.zona||"").localeCompare(b.zona||"","es")||a.nombre.localeCompare(b.nombre,"es"))]); }
function opcionesServ(sel, extra){ return servGrupos().map(([c,l])=>`<optgroup label="${esc(c)}">${l.map(x=>`<option value="${x.id}" ${x.id===sel?"selected":""}>${esc(x.nombre)}${extra?extra(x):""}</option>`).join("")}</optgroup>`).join(""); }
function barraServ(){ const cats=servGrupos().map(([c])=>c);
  return `<div class="sv-barra"><div class="pb-buscar"><input id="sv-q" type="search" placeholder="Busca un servicio" value="${esc(S.servQ||"")}" oninput="S.servQ=this.value;filtrarServ()" aria-label="Buscar servicio"></div>
    <select id="sv-c" onchange="S.servCat=this.value;filtrarServ()" aria-label="Categoría"><option value="">Todas las categorías</option>${cats.map(c=>`<option ${S.servCat===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>`; }
function filtrarServ(){
  const q=sinTilde(S.servQ||""), c=S.servCat||"";
  document.querySelectorAll("#main tr[data-q]").forEach(tr=>{ tr.hidden = !((!q||tr.dataset.q.includes(q)) && (!c||tr.dataset.cat===c)); });
  document.querySelectorAll("#main tr.sv-cat").forEach(tr=>{ let n=tr.nextElementSibling, vis=0; while(n&&!n.classList.contains("sv-cat")){ if(!n.hidden) vis++; n=n.nextElementSibling; } tr.hidden=!vis; });
  const v=document.querySelector("#sv-vacio"); if(v) v.hidden=!!document.querySelector("#main tr[data-q]:not([hidden])");
}
const filaServAttrs = s => `data-q="${esc(sinTilde(s.nombre+" "+catDe(s)+" "+(s.zona||"")))}" data-cat="${esc(catDe(s))}"`;
function serviciosEquipo(){
  $("#main").innerHTML = `
  <div class="head"><div><h1>Servicios</h1><div class="sub">Precios, duración y qué productos lleva cada servicio.</div></div>${puedeCobrar()?`<div class="row"><button class="btn sm" onclick="verCategorias()">Categorías</button>${esAdmin()?`<button class="btn sm" onclick="catAConsultar()">Precios a consultar</button>`:""}<button class="btn dark sm" onclick="formServicio()">Nuevo servicio</button></div>`:""}</div>
  ${barraServ()}
  <div class="panel"><div class="tw"><table>
    <thead><tr><th>Servicio</th><th>Lo hace</th><th class="n">Duración</th><th class="n">Precio</th><th></th></tr></thead>
    <tbody>${servGrupos().map(([cat,l])=>l.map(s=>{ const quienes=S.personal.filter(p=>p.servs.some(([id])=>id===s.id));
      return `<tr ${filaServAttrs(s)}><td><b>${esc(s.nombre)}</b>${s.zona?`<div class="muted" style="font-size:12px">${esc(s.zona)}</div>`:""}</td><td>${quienes.map(p=>`<span class="who"><span class="pdot" style="background:${p.color}"></span>${p.nombre}</span>`).join("")||"–"}</td><td class="n">${s.dur} min</td><td class="n">${precioDoble(s)}</td><td>${puedeCobrar()?`<button class="btn sm" onclick="event.stopPropagation();formServicio('${s.id}')">Editar</button>`:""}</td></tr>`; }).join("")).join("")}</tbody>
  </table><p class="muted" id="sv-vacio" hidden>No hay servicios con ese nombre.</p></div><p class="note">Toca un servicio para ver la cantidad de cada producto que se usa. Si un día usas más, lo corriges en la comanda.</p></div>`;
  filtrarServ();
}
function verReceta(id){
  const s=serv(id);
  openModal(`<h3>${esc(s.nombre)}</h3><p class="muted" style="margin-top:-8px">${s.dur} minutos · ${fmt(s.precio)}</p>
    <h2 style="font-size:14px;margin-bottom:4px">Productos que se usan</h2>
    ${(s.receta||[]).map(([pid,c])=>{ const p=prod(pid); return `<div class="list-item"><div class="grow"><b>${esc(p.nombre)}</b></div><b>${fmtCant(c,p.unidad)}</b></div>`; }).join("")||'<p class="muted">No tiene productos cargados.</p>'}
    <div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`);
}
function stockEquipo(){
  const fl=S.stockFiltro;
  const grupos=[["Venta","Productos para venta"],["Uso interno","Insumos del salón"]].filter(([k])=>fl==="Todos"||fl===k);
  $("#main").innerHTML = `
  <div class="head"><div><h1>Stock</h1><div class="sub">Qué hay en el salón. Si algo está por terminarse, avísale a la dueña.</div></div>
    <div class="seg">${[["Todos","Todos"],["Venta","Para venta"],["Uso interno","Uso interno"]].map(([k,l])=>`<button class="${fl===k?"on":""}" onclick="S.stockFiltro='${k}';render()">${l}</button>`).join("")}</div></div>
  <div class="stack">${grupos.map(([k,titulo])=>`<div class="panel"><h2>${titulo}</h2><div class="tw"><table>
    <thead><tr><th>Producto</th><th>Hay</th>${k==="Venta"?'<th class="n">Precio de venta</th>':""}<th></th></tr></thead>
    <tbody>${S.productos.filter(p=>p.cat===k&&!p.tint).map(p=>{ const low=p.stock<p.min; return `<tr><td><b>${esc(p.nombre)}</b></td>
      <td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="meter ${low?"low":""}"><div style="width:${Math.min(100,p.stock/(p.min*2)*100)}%"></div></div><span>${p.contenido?num(p.stock)+` <small class="muted">env. (${fmtCant(p.stock*p.contenido,p.unidad)})</small>`:p.stock}</span></div></td>
      ${k==="Venta"?`<td class="n">${fmt(p.precio)}</td>`:""}<td style="text-align:right">${low?'<span class="chip alert">Se está terminando</span>':""}</td></tr>`; }).join("")}</tbody>
  </table></div></div>`).join("")}${fl!=="Venta"?tinturasPanel():""}</div>`;
}

/* ============ navegación ============ */
const VISTAS = [
  ["resumen","Resumen"],["turnos","Agenda"],["turnero","Turnero online"],["crm_bandeja","Bandeja de mensajes"],["crm_bot","Asistente IA"],["crm_auto","Automatizaciones"],["crm_wa","Canales"],["clientes","Clientes"],["caja","Caja"],["libro","Libro diario"],["servicios","Servicios"],["galeria","Trabajos"],["stock","Productos"],["proveedores","Proveedores"],["personal","Personal"],["gastos","Gastos"],["porpagar","Por pagar"],["rentabilidad","Ganancias"],["nifty","Control Nifty"],["historial","Historial"],["micuenta","Mi cuenta"],["usuarios","Usuarios"],["config","Configuración"]
];
/* orden del menú a gusto de cada persona (se guarda en este dispositivo) */
const _mk = () => "ryh_menu_"+(S.user||"x");
function menuGuardado(){ try{ const v=JSON.parse(localStorage.getItem(_mk())||"null"); return Array.isArray(v)?v:null; }catch(e){ return null; } }
const MENU_GRUPOS = [["",["resumen"]],["Turnos",["turnos","turnero","servicios","galeria"]],["CRM",["crm_bandeja","crm_bot","crm_auto","crm_wa","clientes"]],["Administración",["caja","libro","stock","proveedores","personal","gastos","porpagar","rentabilidad","nifty","historial","micuenta"]],["Configuración",["usuarios","config"]]];
const grupoDe = id => (MENU_GRUPOS.find(g=>g[1].includes(id))||["Otros"])[0];
function menuOrden(){
  const ok=VISTAS.map(v=>v[0]).filter(id=>id!=="sep"&&puede(id)), g=menuGuardado();
  if(!g) return ok;
  return [...g.filter(id=>ok.includes(id)), ...ok.filter(id=>!g.includes(id))];
}
const nombreVista = id => id==="micuenta" ? (esAdmin() ? "Cuentas del equipo" : "Mi perfil") : ((VISTAS.find(v=>v[0]===id)||[])[1]||id);
function renderNav(){
  const venc = cuentasPendientes().filter(c=>c.vence<HOY).length;
  const l=menuOrden(), gs=[...MENU_GRUPOS.map(g=>g[0]),"Otros"];
  $("#nav").innerHTML = gs.map(g=>{ const ids=l.filter(id=>grupoDe(id)===g); if(!ids.length) return ""; return (g?`<div class="nav-g">${g}${g==="CRM"?'<span class="nav-new">Nuevo</span>':""}</div>`:"")+ids.map(id => `<button class="${S.view===id?"on":""}" onclick="${id==='turnero'?'abrirTurnero()':`go('${id}')`}">${nombreVista(id)}${id==="porpagar"&&venc?` <span class="badge">${venc}</span>`:""}</button>`).join(""); }).join("")+`<button class="nav-ord" onclick="ordenarMenu()" title="Cambiar el orden de los botones">⇅ Ordenar menú</button>`;
}
let _mDrag=null;
function ordenarMenu(){
  const l=menuOrden();
  openModal(`<h3>Ordenar el menú</h3><p class="muted" style="margin-top:-8px">Arrastra los botones o usa las flechas. ${innerWidth<760?"Los primeros 4 quedan en la barra de abajo.":"Así los ves en el menú de la izquierda."}</p>
    <div class="ord-l" id="ord-l">${l.map((id,k)=>`<div class="ord-i" draggable="true" data-id="${id}" ondragstart="_mDrag='${id}';this.classList.add('arr')" ondragend="this.classList.remove('arr')" ondragover="event.preventDefault()" ondrop="moverMenuA('${id}')"><span class="ord-h" aria-hidden="true">⋮⋮</span><b class="grow">${nombreVista(id)}</b><button class="btn sm ghost" aria-label="Subir" ${k===0?"disabled":""} onclick="moverMenu('${id}',-1)">▲</button><button class="btn sm ghost" aria-label="Bajar" ${k===l.length-1?"disabled":""} onclick="moverMenu('${id}',1)">▼</button></div>`).join("")}</div>
    <div class="mfoot"><button class="btn" onclick="try{localStorage.removeItem(_mk())}catch(e){};renderNav();renderTabbar();ordenarMenu()">Volver al orden original</button><button class="btn dark" onclick="closeModal()">Listo</button></div>`);
}
function guardarMenu(l){ try{ localStorage.setItem(_mk(), JSON.stringify(l)); }catch(e){} renderNav(); renderTabbar(); const sc=$("#modal").scrollTop; ordenarMenu(); $("#modal").scrollTop=sc; }
function moverMenu(id,d){ const l=menuOrden(), i=l.indexOf(id), j=i+d; if(j<0||j>=l.length) return; [l[i],l[j]]=[l[j],l[i]]; guardarMenu(l); }
function moverMenuA(destino){ if(!_mDrag||_mDrag===destino) return; const l=menuOrden().filter(x=>x!==_mDrag); l.splice(l.indexOf(destino),0,_mDrag); _mDrag=null; guardarMenu(l); }
/* barra de pestañas abajo (celular) */
const TAB_IC={usuarios:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 8.5l1.5 1.5 3-3"/>',config:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',crm_bandeja:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',crm_bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',crm_auto:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',crm_wa:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',turnero:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',resumen:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',turnos:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',caja:'<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 10v5M18 10v5"/>',clientes:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2A5 5 0 0 1 21.5 19"/>',servicios:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1L20 20M8.1 15.9L20 4"/>',stock:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',deposito:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',galeria:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',mas:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',proveedores:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',personal:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',gastos:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',porpagar:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',rentabilidad:'<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 16V5"/>',libro:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',historial:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>'};
function tabsRol(){
  const ok=menuOrden();
  const pref=menuGuardado()?ok:esAdmin()?["resumen","turnos","caja","clientes"]:["turnos","caja","servicios","stock","deposito","galeria"];
  let main=pref.filter(id=>ok.includes(id)).slice(0,4); let resto=ok.filter(id=>!main.includes(id));
  if(resto.length===1){ main.push(resto[0]); resto=[]; }
  return {main, resto};
}
function renderTabbar(){
  const el=document.getElementById("tabbar"); if(!el) return;
  const {main,resto}=tabsRol(), nom=id=>(VISTAS.find(v=>v[0]===id)||[])[1]||id;
  const ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_IC[k]||TAB_IC.mas}</svg>`;
  const actual=S.view==="turnero"?"turnos":S.view, enResto=resto.includes(actual);
  el.innerHTML=main.map(id=>`<button class="${actual===id?"on":""}" onclick="${id==='turnero'?'abrirTurnero()':`go('${id}')`}">${ic(id)}<span>${nom(id)}</span></button>`).join("")
    +(resto.length?`<button class="${enResto?"on":""}" onclick="menuMas()">${ic("mas")}<span>${enResto?nom(actual):"Más"}</span></button>`:"");
}
function menuMas(){
  const {resto}=tabsRol(), venc=cuentasPendientes().filter(c=>c.vence<HOY).length;
  openModal(`<h3>Más</h3><div class="m-grid">${resto.map(id=>`<button class="m-item ${S.view===id?"on":""}" onclick="closeModal();${id==='turnero'?'abrirTurnero()':`go('${id}')`}"><span class="m-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TAB_IC[id]||'<circle cx="12" cy="12" r="8"/>'}</svg></span>${(VISTAS.find(v=>v[0]===id)||[])[1]}${id==="porpagar"&&venc?` <span class="badge">${venc}</span>`:""}</button>`).join("")}</div>
    <div class="mfoot"><button class="btn" onclick="ordenarMenu()">⇅ Ordenar menú</button><button class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
/* botón "atrás" del celular dentro del sistema: cierra la ventana abierta, vuelve a la pantalla anterior y no cierra la app de golpe */
let _hInit=false, _hModal=false, _hIgn=false, _hRoot=0, _vPrev=[];
const enSistema = () => window.MODO==="sistema";
function histInit(){ if(_hInit||!enSistema()||!S.user) return; _hInit=true; try{ history.replaceState({k:"root"},""); history.pushState({k:"v",v:S.view},""); }catch(e){} }
function histModalAbre(){ histInit(); if(!_hInit||_hModal) return; _hModal=true; try{ history.pushState({k:"m"},""); }catch(e){} }
function histModalCierra(){ if(!_hModal) return; setTimeout(()=>{ if(_hModal && !$("#ov").classList.contains("show")){ _hModal=false; _hIgn=true; try{ history.back(); }catch(e){ _hIgn=false; } } },0); }
function atrasVista(){ if(_hInit&&_vPrev.length) history.back(); }
addEventListener("popstate",e=>{
  if(!enSistema()||!_hInit) return;
  if(_hIgn){ _hIgn=false; return; }
  const st=e.state||{}, abierto=$("#ov").classList.contains("show");
  if(abierto){ if(_mPila.length){ modalVolver(); try{ history.pushState({k:"m"},""); }catch(x){} } else { _hModal=false; $("#ov").classList.remove("show"); _mPila=[]; } return; }
  _hModal=false;
  if(st.k==="v"){ if(st.v!==S.view && puede(st.v)){ _vPrev.pop(); S.view=st.v; render(); window.scrollTo(0,0); } return; }
  const ahora=Date.now();
  if(ahora-_hRoot<2500){ _hRoot=0; history.back(); return; }
  _hRoot=ahora; toast("Toca atrás otra vez para salir"); try{ history.pushState({k:"v",v:S.view},""); }catch(x){}
});
function go(v){
  if(_hInit&&v!==S.view&&v!=="turnero"){ _vPrev.push(S.view); if(_vPrev.length>20) _vPrev.shift();
    try{ if(_hModal){ history.replaceState({k:"v",v},""); _hModal=false; } else history.pushState({k:"v",v},""); }catch(e){} }
  S.view=v; render(); window.scrollTo(0,0); }
function render(){ histInit(); guardarDatos(); S._tv=(S._tv||0)+1; if(soloMio()) S.filtroPro=S.user; document.body.classList.toggle("solo-mio", soloMio()); if(!puede(S.view)) S.view=PERMISOS[rolActual()][0]; document.body.classList.toggle("pub", S.view==="turnero"); renderWho(); renderNav(); ({resumen,turnos,clientes,caja,libro,proveedores,galeria:galeriaAdmin,deposito,historial,servicios,stock,personal,gastos,porpagar,rentabilidad,turnero,micuenta,nifty,crm_bandeja,crm_bot,crm_auto,crm_wa,config,usuarios})[S.view](); carolFront(); }

/* ============ CRM (maqueta): bandeja de WhatsApp, asistente IA, automatizaciones y conexión ============ */
const CAROL_AV = "/app/media/carolina-avatar.jpg";
const botNom = () => (S.crm&&S.crm.bot&&S.crm.bot.nombre)||"Carolina";
const CRM_G = () => { S.crm = S.crm || {conv:0, filtro:"todas", tomadas:{}, sim:null, bot:{activo:true, modo:"siempre", nombre:"Carolina", tono:"amable"}, auto:{}, numero:"nuevo"}; if(S.crm.bot.nombre==="Roxy") S.crm.bot.nombre="Carolina"; return S.crm; };
const crmRibbon = t => `<div class="crm-rib"><span>Maqueta</span>${t||"Así va a funcionar el módulo CRM. Se activa al contratarlo y conectar el WhatsApp Business del salón."}</div>`;
const crmNombres = () => { const l=(S.clientes||[]).filter(c=>c.nombre).slice(0,8).map(c=>({n:c.nombre, tel:c.tel})); const f=["Fernanda López","Ximena Duarte","Sofía Ramírez","Paola Herrera","Daniela Ortiz","Regina Flores","Camila Torres","Andrea Muñoz"]; while(l.length<8) l.push({n:f[l.length], tel:""}); return l; };
function crmConvs(){
  const c=crmNombres(), b=serv("balayage"), co=serv("corte_m"), af=serv("antifrizz");
  const r1=primerLibre("balayage"), r2=primerLibre("corte_m");
  return [
    {cli:c[0], hora:"02:14", etq:"Fuera de horario", est:"bot-agendo", msgs:[
      ["c","Hola! quería saber cuánto sale un balayage y si tienen lugar esta semana 🙏","02:14"],
      ["b",`¡Hola ${c[0].n.split(" ")[0]}! Soy ${CRM_G().bot.nombre}, la asistente de ${SALON.nombre} ✨ El balayage está desde ${fmt(listaMin(b))} y el valor final depende del largo de tu cabello. ${r1?`Tengo lugar ${cuandoTxt(r1)} h con ${r1.pro.nombre.split(" ")[0]}.`:""} ¿Te lo reservo?`,"02:14"],
      ["c","sii porfa","02:16"],
      ["b",`¡Listo! Te reservé el turno ✅ Para confirmarlo se pide una seña. Te dejo el link de pago seguro (Banorte): pago.rockyourhair.mx/s/8F2KQ\nTambién te llegó la confirmación a tu correo.`,"02:16"],
      ["s","Turno creado por el asistente · seña pagada con Banorte","02:19"]]},
    {cli:c[1], hora:"09:41", etq:"Necesita una persona", est:"humano", msgs:[
      ["c","Hola, ayer me hice el color y me quedó una mancha en la nuca, ¿me pueden ver?","09:38"],
      ["b","Lamento mucho lo que pasó 😔 Le paso tu mensaje a recepción para que te den un horario prioritario y lo revisen sin costo. En unos minutos te escriben.","09:38"],
      ["s","Derivado a recepción: reclamo por servicio realizado","09:38"]]},
    {cli:c[2], hora:"08:05", etq:"Reprogramó", est:"bot-agendo", msgs:[
      ["s","Recordatorio 24 h enviado (plantilla aprobada)","ayer 10:00"],
      ["c","Hola! no voy a poder mañana, ¿se puede pasar al viernes?","08:03"],
      ["b",`¡Claro! El viernes tengo 11:00 o 16:30 con la misma estilista. ¿Cuál te queda mejor?`,"08:03"],
      ["c","16:30","08:05"],
      ["b","Hecho ✅ Tu cita quedó el viernes a las 16:30. Te mando el recordatorio el día anterior.","08:05"]]},
    {cli:c[3], hora:"Feriado", etq:"Consulta", est:"bot", msgs:[
      ["c","¿Hacen keratina? tengo mucho frizz","23:52"],
      ["b",`Hacemos el ${af?af.nombre.toLowerCase():"tratamiento anti-frizz"}, que quita el frizz por meses. Está desde ${af?fmt(listaMin(af)):"$3,600"} y te recomendamos primero un diagnóstico sin costo (30 min). ¿Quieres que te agende el diagnóstico?`,"23:52"],
      ["c","mañana veo y les escribo, gracias!","23:55"],
      ["b","¡Con gusto! Aquí estoy cuando quieras 💛","23:55"]]},
    {cli:c[4], hora:"07:30", etq:"Confirmó", est:"bot", msgs:[
      ["s","Recordatorio 24 h enviado · botones Confirmar / Reprogramar","ayer 18:00"],
      ["c","✅ Confirmo","07:30"],
      ["b","¡Gracias! Te esperamos. Recuerda llegar 5 minutos antes 😊","07:30"]]},
    {cli:c[5], hora:"Ayer", etq:"Precios", est:"bot", msgs:[
      ["c","precio corte mujer?","21:10"],
      ["b",`El corte de mujer está en ${fmt(listaMin(co))} e incluye diagnóstico, lavado, corte y secado. ${r2?`El próximo lugar es ${cuandoTxt(r2)} h.`:""} ¿Te lo reservo?`,"21:10"]]},
    {cli:{n:"Valentina Ruiz",tel:""}, canal:"ig", hora:"01:47", etq:"Vio un reel", est:"bot-agendo", msgs:[
      ["s","Mensaje directo de Instagram · respondió a tu reel de balayage","01:46"],
      ["c","Holaa 😍 quiero ese color, cuánto sale??","01:46"],
      ["b",`¡Hola, qué gusto! 💛 Ese es un balayage de Valeria. Está desde ${fmt(listaMin(b))} según el largo. ¿Me mandas una foto de tu cabello para decirte si se logra en una sola sesión?`,"01:46"],
      ["c","(foto)","01:49"],
      ["b","¡Gracias! Tienes una base castaña sana, así que se logra en una sesión ✨ Te sugiero sumar el BnB Triplebond para proteger el cabello. ¿Te busco lugar?","01:49"],
      ["s","Cita creada desde Instagram · seña pagada con Banorte","01:55"]]},
    {cli:{n:"Mónica Salgado",tel:""}, canal:"fb", hora:"Ayer", etq:"Horarios", est:"bot", msgs:[
      ["s","Facebook Messenger · página Rock Your Hair Studio","18:20"],
      ["c","Buenas tardes, ¿abren los domingos?","18:20"],
      ["b","¡Hola! 😊 Los domingos descansamos; atendemos de martes a sábado de 10:00 a 20:00. Yo te puedo agendar a cualquier hora por aquí. ¿Qué servicio te gustaría?","18:20"]]},
    {cli:c[1], canal:"sms", hora:"10:02", etq:"Confirmó por SMS", est:"bot", msgs:[
      ["s","SMS de respaldo enviado: la clienta no tiene WhatsApp","ayer 10:00"],
      ["c","SI CONFIRMO","10:02"],
      ["b","¡Gracias! Tu cita quedó confirmada. Te esperamos 💛","10:02"]]},
  ];
}
const CANALES={wa:{n:"WhatsApp",c:"#1F9D55",i:'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 20 12z"/>'},ig:{n:"Instagram",c:"#C13584",i:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/>'},fb:{n:"Messenger",c:"#1877F2",i:'<path d="M12 3C7 3 3 6.7 3 11.3c0 2.6 1.3 4.9 3.3 6.4V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.7 9-8.3S17 3 12 3z"/><path d="M7.5 13.5l3-3.2 2 2 3-3.2"/>'},sms:{n:"SMS",c:"#6B6B6B",i:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'}};
const icCanal=(k,sz)=>{ const x=CANALES[k||"wa"]; return `<span class="crm-canal" style="background:${x.c};width:${sz||18}px;height:${sz||18}px" title="${x.n}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${x.i}</svg></span>`; };
function crm_bandeja(){
  const g=CRM_G(), cs=crmConvs(), F=[["todas","Todas"],["humano","Necesitan una persona"],["bot-agendo","Agendadas por el bot"]];
  g.canal=g.canal||"todos"; const ls=cs.map((c,i)=>({...c,i})).filter(c=>(g.filtro==="todas"||c.est===g.filtro)&&(g.canal==="todos"||(c.canal||"wa")===g.canal)), sel=cs[g.conv]||cs[0], tomada=g.tomadas[g.conv];
  const chipE={humano:'<span class="chip alert">Necesita una persona</span>',"bot-agendo":'<span class="chip conf">Agendó el bot</span>',bot:'<span class="chip">Resuelto por el bot</span>'};
  $("main").innerHTML=`${crmRibbon()}
  <div class="head"><div><h1>Bandeja de mensajes</h1><div class="sub">WhatsApp, Instagram, Facebook Messenger y SMS en un solo lugar. Carolina contesta en todos los canales; el equipo toma el control cuando quiere.</div></div>
    <div class="row"><button class="btn" onclick="go('crm_bot')">Configurar asistente</button></div></div>
  <div class="kpis">
    <div class="kpi"><div class="l">Conversaciones hoy</div><div class="v">23</div><div class="d">8 fuera de horario · 4 canales</div></div>
    <div class="kpi"><div class="l">Resueltas por el asistente</div><div class="v">81%</div><div class="d">sin intervención del equipo</div></div>
    <div class="kpi"><div class="l">Citas agendadas por el bot</div><div class="v">6</div><div class="d">esta semana · 4 con seña cobrada</div></div>
    <div class="kpi"><div class="l">Tiempo de respuesta</div><div class="v">&lt; 10 s</div><div class="d">las 24 h, también feriados</div></div>
  </div>
  <div class="fchips crm-canales">${[["todos","Todos los canales"],...Object.entries(CANALES).map(([k,x])=>[k,x.n])].map(([k,l])=>`<button class="${g.canal===k?"on":""}" onclick="CRM_G().canal='${k}';render()">${k==="todos"?"":icCanal(k,16)}${l}<small>${k==="todos"?cs.length:cs.filter(c=>(c.canal||"wa")===k).length}</small></button>`).join("")}</div>
  <div class="fchips">${F.map(([k,l])=>`<button class="${g.filtro===k?"on":""}" onclick="CRM_G().filtro='${k}';render()">${l}<small>${k==="todas"?cs.length:cs.filter(c=>c.est===k).length}</small></button>`).join("")}</div>
  <div class="crm-inbox">
    <div class="crm-list">${ls.map(c=>`<button class="crm-ci ${c.i===g.conv?"on":""}" onclick="CRM_G().conv=${c.i};render()"><span class="crm-avw"><span class="crm-av">${esc(c.cli.n[0])}</span>${icCanal(c.canal)}</span><span class="grow"><b>${esc(c.cli.n)}</b><small>${esc(c.msgs.filter(m=>m[0]!=="s").slice(-1)[0][1].slice(0,58))}…</small></span><span class="crm-ct"><em>${c.hora}</em>${c.est==="humano"?'<i class="crm-dot"></i>':""}</span></button>`).join("")||'<p class="muted" style="padding:16px">Nada por aquí.</p>'}</div>
    <div class="crm-chat">
      <div class="crm-ch"><div><b>${esc(sel.cli.n)}</b><small>${icCanal(sel.canal,16)} ${CANALES[sel.canal||"wa"].n} · ${sel.canal==="ig"?"@"+esc(sel.cli.n.split(" ")[0].toLowerCase())+".hair":sel.canal==="fb"?esc(sel.cli.n):sel.cli.tel?telLindo(sel.cli.tel):""} · ${chipE[sel.est]} <span class="chip">${sel.etq}</span></small></div>
        <button class="btn sm ${tomada?"":"dark"}" onclick="CRM_G().tomadas[${g.conv}]=!CRM_G().tomadas[${g.conv}];render()">${tomada?"Devolver al asistente":"Tomar conversación"}</button></div>
      <div class="crm-msgs">${sel.msgs.map(([q,t,h])=>q==="s"?`<div class="crm-sys">${esc(t)} · ${h}</div>`:`<div class="crm-m ${q}">${q==="b"?`<span class="crm-who"><img src="${CAROL_AV}" alt=""> ${esc(g.bot.nombre)} · asistente IA</span>`:""}${esc(t).replace(/\n/g,"<br>")}<small>${h}</small></div>`).join("")}
        ${tomada?'<div class="crm-sys">El asistente está en pausa en esta conversación: responde una persona del equipo.</div>':""}</div>
      <div class="crm-in"><input placeholder="${tomada?"Escribe tu respuesta…":"Toma la conversación para responder tú"}" ${tomada?"":"disabled"} onkeydown="if(event.key==='Enter')toast('Maqueta: así se responde desde el sistema')"><button class="btn sm dark" ${tomada?"":"disabled"} onclick="toast('Maqueta: así se responde desde el sistema')">Enviar</button></div>
    </div>
  </div>`;
}
/* simulador del asistente: responde con datos reales del sistema (servicios, precios y lugares libres) */
function crmBotResponde(txt){
  const t=txt.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""), n=botNom();
  const s=S.servicios.find(x=>{ const m=x.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""); return t.includes(m)||m.split(/[ /]+/).some(w=>w.length>4&&t.includes(w)); });
  if(/humano|persona|queja|reclamo|\bmal\b|mancha|alergi|ardor|irrit/.test(t)) return ["Ay, cuánto lo siento 💛 Quiero que lo resuelvas con alguien del equipo, así que ya les pasé tu mensaje. Te van a escribir prontito por aquí para ayudarte, y la revisión es sin costo.","Derivado a recepción"];
  if(/cancel/.test(t)) return ["Claro que sí, no te preocupes 😊 Puedo cancelar tu cita. Si lo haces con más de 24 h, tu seña queda guardada para la próxima. ¿Quieres que la cancele o prefieres que te busque otro día?","Usa: cancelar_turno"];
  if(/pago|tarjeta|sena|transfer|efectivo/.test(t)) return ["¡Buena pregunta! Aceptamos tarjeta, transferencia y efectivo en el salón 💳 Para reservar se pide una seña chiquita que pagas con un link seguro de Banorte. Si cancelas con tiempo, queda a tu favor.","Usa: base de conocimiento"];
  if(/donde|direccion|ubica|estacion|llego/.test(t)) return [`¡Te esperamos con mucho gusto! Estamos en ${SALON.dirLarga||SALON.dir} 📍 Hay estacionamientos públicos a una cuadra.`,"Usa: base de conocimiento"];
  if(/horario|abren|cierran|abierto/.test(t)) return ["Atendemos de martes a sábado 🕙 Y yo estoy aquí las 24 horas, todos los días, así que puedo agendarte cuando quieras, aunque sea de madrugada 😊","Usa: base de conocimiento"];
  if(s){ const r=primerLibre(s.id), pr=s.consultar?"el valor lo definimos con un diagnóstico sin costo":s.precio===0?"¡no tiene costo!":`está desde ${fmt(listaMin(s))}`;
    return [`¡Qué lindo plan! 💇‍♀️ ${s.nombre} ${pr}. ${r?`El próximo lugar es ${cuandoTxt(r)} h con ${r.pro.nombre.split(" ")[0]}, que lo hace precioso. ¿Te lo aparto?`:"Déjame revisar la agenda y te paso opciones en un ratito."}`,`Usa: consultar_disponibilidad(${s.id})`, r?s.id:null]; }
  if(/^(si|sii+|dale|ok|va|claro)\b|reserv|agend|apart/.test(t)) return ["¡Me encanta! ✨ Para dejarla confirmada solo necesito tu nombre y tu correo, y te mando el link de la seña. Es rapidísimo.","Usa: reservar_turno"];
  if(/gracias/.test(t)) return ["¡Gracias a ti! 💛 Aquí estoy para lo que necesites, a cualquier hora.",""];
  if(/hola|buen|hey/.test(t)) return [`¡Hola, hermosa! 💛 Soy ${n}, la asistente de ${SALON.nombre}. Me encanta que estés por aquí. ¿Qué te gustaría hacerte? Te ayudo a encontrar lugar.`,""];
  return ["Mmm, esa no la sé con certeza y no te quiero decir algo que no es 🙈 Le paso tu pregunta al equipo y te responden muy pronto por aquí. ¿Te ayudo mientras con algún servicio?","Sin dato en la base → deriva a una persona"];
}
/* ---------- Carolina con Claude: experta de Rock Your Hair, siempre activa ---------- */
/* ---------- Carolina en el hosting: el servidor habla con Claude (api/?a=carolina) y las herramientas corren acá ---------- */
async function carolFoto64(blob){
  const url=URL.createObjectURL(blob), img=new Image();
  await new Promise((ok,mal)=>{ img.onload=ok; img.onerror=mal; img.src=url; });
  const k=Math.min(1,1200/Math.max(img.width,img.height)), c=document.createElement("canvas"); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); return c.toDataURL("image/jpeg",.82).split(",")[1];
}
async function carolServidor(turns, opts){
  opts=opts||{}; const system=String(turns[0].content||"");
  let msgs=[]; turns.slice(1).forEach(t=>{ const l=msgs[msgs.length-1]; if(l&&l.role===t.role&&typeof l.content==="string") l.content+="\n\n"+t.content; else msgs.push({role:t.role, content:t.content}); });
  if(!msgs.length||msgs[0].role!=="user") msgs.unshift({role:"user", content:"Hola"});
  if(opts.images&&opts.images.length){ const u=msgs[msgs.length-1]; u.content=[{type:"image", source:{type:"base64", media_type:"image/jpeg", data:await carolFoto64(opts.images[0])}},{type:"text", text:String(u.content||"Te mando una foto de mi cabello")}]; }
  let escrito="";
  for(let vuelta=0; vuelta<6; vuelta++){
    let r, j=null;
    try{ r=await fetch("/api/?a=carolina",{method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({system, messages:msgs}), signal:opts.signal}); j=await r.json().catch(()=>null); }
    catch(e){ if(e&&e.name==="AbortError") throw {code:"cancelled", text:escrito}; throw {code:"red", text:""}; }
    if(r.status===503&&!escrito) throw {code:"not_granted", text:""};   // sin clave de Claude: Carolina responde en modo básico
    if(!r.ok){ const msg=(j&&j.error)||"Perdón, se me cortó la conexión 💛 ¿Me lo repites?"; throw {code:r.status===429?"rate_limited":"servidor", text:msg}; }
    const content=j.content||[], txt=content.filter(c=>c.type==="text").map(c=>c.text).join("\n").trim();
    if(txt){ escrito=(escrito?escrito+"\n\n":"")+txt; if(opts.onText) opts.onText({text:escrito, delta:txt}); }
    if(j.stop_reason!=="tool_use") return {text:escrito, truncated:j.stop_reason==="max_tokens"};
    msgs.push({role:"assistant", content});
    const res=[];
    for(const c of content.filter(c=>c.type==="tool_use")){
      const tool=(opts.tools||CAROL_TOOLS()).find(t=>t.name===c.name); let out, err=false;
      try{ if(!tool) throw new Error("Herramienta desconocida"); out=await tool.execute(c.input||{}); }catch(e){ out=String((e&&e.message)||e); err=true; }
      res.push({type:"tool_result", tool_use_id:c.id, content:typeof out==="string"?out:JSON.stringify(out), ...(err?{is_error:true}:{})});
    }
    msgs.push({role:"user", content:res});
  }
  return {text:escrito||"Perdón, me enredé un poco 🙈 ¿Me lo repites?"};
}
carolServidor.limits=async()=>({tools:{maxCount:6}, images:true});

const carolTxt = t => esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g,"<br>");
function carolCatalogo(){
  return S.servicios.filter(s=>!s.soloExtra&&prosPara(s.id).length).map(s=>{
    const pr=s.consultar?"precio según diagnóstico":s.precio===0?"sin cargo":(s.escala?`desde ${fmt(listaMin(s))} (corto) — sube con el largo`:fmt(listaMin(s)));
    return `- ${s.id} | ${s.nombre} | ${catDe(s)} | ${durTxt(s.dur)} | ${pr}${s.desc?" | "+s.desc:""}${(s.incluye||[]).length?" | incluye: "+s.incluye.join(", "):""}${s.retoque?` | retoque sugerido cada ~${Math.round(s.retoque/7)} semanas`:""}`; }).join("\n");
}
function carolEquipo(){ return S.personal.filter(p=>p.servs&&p.servs.length&&p.id!=="sol").map(p=>`- ${p.id} | ${p.nombre} | ${p.especialidad||p.rol}`).join("\n"); }
function carolReglas(){
  const n=botNom(), d=parse(HOY);
  return `Eres ${n}, la asistente virtual de ${SALON.completo}, un estudio privado de peluquería en ${SALON.dirLarga}. Hablas con clientas por el chat del sitio de reservas.

PERSONALIDAD: eres una estilista experta con años de experiencia en corte, color (balayage, rubios, platinados, cobrizos, fantasía), alisados anti-frizz y tratamientos (AVEDA, Nioxin, BnB, TIGI). Eres MUY amable, cálida y cercana, como la mejor recepcionista del salón: haces sentir bienvenida a la clienta, la elogias con naturalidad y le das confianza. Hablas en español de México, tuteando. Respuestas cortas para chat (2 a 5 frases), con algún emoji ocasional (💛 ✨ 💇‍♀️), sin títulos ni markdown pesado; puedes usar **negrita** y listas cortas con "•".

QUÉ HACES:
1. Asesoras: escuchas qué quiere la clienta y sugieres el servicio correcto del catálogo, más complementos que de verdad convienen (ej.: matiz después de decolorar, BnB Triplebond para proteger en procesos con decoloración, tratamiento de hidratación si el cabello está seco, retoque de raíz en vez de color completo si solo le crecieron raíces).
2. Evalúas su caso antes de recomendar un proceso químico: pregunta largo del cabello (corto/medio/largo), qué se hizo en los últimos 6 meses (tinte, decoloración, alisado, henna), color actual y color deseado, y si puede mandarte una foto. Si te mandan foto, describe lo que ves (largo, tono, porosidad o daño aparente, frizz) y di qué sugieres. Explica con honestidad si un cambio grande (ej. de negro a rubio platinado) puede requerir más de una sesión, y sugiere el diagnóstico de color sin costo cuando haga falta.
3. Ves lugares libres con la herramienta lugares_libres y ofreces 2 o 3 opciones concretas.
4. Reservas con reservar_turno. Antes de reservar necesitas: servicio, fecha y hora elegidas, nombre y apellido, WhatsApp (10 dígitos) y correo (obligatorio). Si falta algo, pídelo con amabilidad. Antes de llamar la herramienta, confirma en una frase el resumen y espera el "sí".
5. Al reservar, la herramienta devuelve el link de pago de la seña (Banorte). Comparte el monto de la seña, explica que con el pago la cita queda confirmada y que la confirmación también llega a su correo. El link aparece como botón debajo de tu mensaje, no hace falta copiarlo.

REGLAS:
- Nunca inventes precios, servicios, horarios ni estilistas: usa solo el catálogo y las herramientas. Los precios son aproximados; el final se confirma en el salón según largo y estado del cabello.
- Si no sabes algo, dilo y ofrece pasar la consulta al equipo por WhatsApp.
- Temas de salud (alergias, cuero cabelludo irritado o lastimado, embarazo con químicos): no des diagnóstico; recomienda prueba de alergia/diagnóstico en el salón y que lo consulte con su médico si aplica.
- Reclamos por un servicio: discúlpate de corazón, ofrece revisión sin costo y di que el equipo le escribe por WhatsApp.
- No hables de otros salones ni de temas ajenos a la belleza del cabello; regresa con amabilidad a lo que necesita.

DATOS DEL SALÓN:
Hoy es ${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()} (${HOY}). Horario: ${SALON.horario}. Dirección: ${SALON.dirLarga}. Estacionamientos públicos a una cuadra.
Pagos: tarjeta, transferencia y efectivo. Para reservar se pide una seña con link seguro de Banorte. Cancelando con más de 24 h la seña queda a favor para la próxima cita.
Niñas y niños: cortamos desde los 3 años, con un adulto.

EQUIPO (id | nombre | especialidad):
${carolEquipo()}

CATÁLOGO (id | nombre | categoría | duración | precio | detalle):
${carolCatalogo()}`;
}
/* lugares libres reales de la agenda */
function carolLibres(servId, desde, proId, dias){
  const s=serv(servId); if(!s) throw new Error("No existe el servicio "+servId+". Usa un id del catálogo.");
  const bak={servId:TW.servId, proId:TW.proId, extras:TW.extras}; TW.servId=servId; TW.proId=proId&&pro(proId)?proId:"cualquiera"; TW.extras=[];
  const out=[]; let f=desde&&/^\d{4}-\d{2}-\d{2}$/.test(desde)&&desde>=HOY?desde:HOY;
  for(let i=0;i<21&&out.length<(dias||4);i++){ const l=libres(f); if(l.length){ const hs=[...new Set(l)].slice(0,8).map(m=>{ const it=planTW(f,m); return {hora:hm(m), estilista:it?pro(it[0].proId).nombre:null}; }); out.push({fecha:f, dia:DIAS[parse(f).getDay()]+" "+parse(f).getDate(), horas:hs}); } f=addDias(f,1); }
  Object.assign(TW,bak); return out;
}

async function carolReservarSrv(x){
  const s=serv(String(x.servicio_id||"")); if(!s) throw new Error("Servicio inexistente. Usa un id del catálogo.");
  const fecha=String(x.fecha||""), hora=String(x.hora||"").slice(0,5), nombre=String(x.nombre||"").trim(), mail=String(x.correo||"").trim(), telF=telAR(String(x.whatsapp||""));
  if(nombre.length<3) throw new Error("Falta el nombre y apellido.");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new Error("Falta un correo válido (es obligatorio).");
  if(!telF) throw new Error("El WhatsApp no es válido: deben ser 10 dígitos con lada.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!/^\d{1,2}:\d{2}$/.test(hora)) throw new Error("Fecha u hora con formato inválido (usa YYYY-MM-DD y HH:MM).");
  const bak={servId:TW.servId, proId:TW.proId, extras:TW.extras, largo:TW.largo};
  TW.servId=s.id; TW.proId=x.estilista_id&&pro(String(x.estilista_id))?String(x.estilista_id):"cualquiera"; TW.extras=[]; TW.largo=["corto","medio","largo"].includes(x.largo)?x.largo:"medio";
  let t, sena, cli;
  try{
    if(!libres(fecha).includes(mins(hora))) throw new Error("Ese horario ya no está libre. Consulta lugares_libres y ofrece otro.");
    const items=planTW(fecha, mins(hora)); if(!items) throw new Error("Ese horario ya no está libre.");
    const existe=S.clientes.find(c=>c.tel===telF);
    t={id:uid("t"), fecha, hora:hm(mins(hora)), dur:Math.max(...items.map(i=>(+i.ini||0)+i.dur)), items:items.map(i=>({...i})), largo:s.escala?TW.largo:null, email:mail, cliente:existe?existe.nombre:nombre, tel:telF, estado:"pendiente", origen:"Online", canal:"Asistente "+botNom(), pago:null, tratPrev:[], tratNota:String(x.notas||"").slice(0,300)};
    sincronizar(t); sena=senaTW();
    if(sena) t.sena={monto:sena, pagada:false, medio:ONLINE, fecha:HOY, aPagar:sena};
    cli=existe?null:{id:uid("cl"), nombre, tel:telF, email:mail, cumple:"", alta:HOY, notas:"", origen:"Asistente "+botNom(), acepta:true, fotos:[]};
  } finally { Object.assign(TW,bak); }
  const r=await window.apiCMG("pub_guardar",{cambios:[...(cli?[{c:"clientes", id:cli.id, datos:cli}]:[]), {c:"turnos", id:t.id, datos:t}]});
  if(!r.tokens||!r.tokens[t.id]) throw new Error((r.errores&&r.errores[0])||"No se pudo reservar ese horario. Ofrece otro.");
  t.token=r.tokens[t.id]; S.turnos.push(t); if(cli) S.clientes.push(cli);
  try{ window.cmgTrack&&cmgTrack("turno_agendado",{valor:t.precio, id:t.id, servicio:s.nombre, conSena:!!t.sena, canal:"carolina"}); }catch(e){}
  try{ const l=JSON.parse(localStorage.getItem("ryh-mis-turnos")||"[]").filter(y=>y.id!==t.id); l.unshift({id:t.id, token:t.token}); localStorage.setItem("ryh-mis-turnos", JSON.stringify(l.slice(0,8))); }catch(e){}
  return {tid:t.id, monto:sena||0, link:location.origin+"/?turno="+t.token, codigo:codigoReserva(t), servicio:s.nombre, fecha:cap(fechaLarga(fecha)), hora:t.hora, estilista:pro(t.proId)?pro(t.proId).nombre:"", total:t.precio};
}
function carolPagarSrv(tid){ const t=S.turnos.find(x=>x.id===tid); if(!t) return;
  openModal(`<h3>Pagar la seña</h3><p class="muted" style="margin-top:-6px">${esc(serv(t.servId)?serv(t.servId).nombre:"")} · ${cap(fechaLarga(t.fecha))}, ${t.hora} h</p>
    <div class="pb-card"><div class="pb-anticipo"><b>Seña</b><b>${fmt(t.sena?t.sena.monto:0)}</b></div>${tarjetaFormTW(t.cliente||"")}</div>
    <div class="err" id="err"></div><div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" id="carol-pg" onclick="carolCobrarSrv('${tid}')">Pagar seña</button></div>`); }
function carolCobrarSrv(tid){ const t=S.turnos.find(x=>x.id===tid); if(!t) return; const tj=leerTarjetaTW(); if(tj.error) return $("#err").textContent=tj.error;
  const b=$("#carol-pg"); if(b){ b.disabled=true; b.textContent="Procesando…"; }
  cobrarAnticipo(t.sena.monto, tj, t).then(r=>{ t.sena.pagada=true; t.sena.aut=r.aut; t.sena.tarjeta=r.tarjeta; t.estado="confirmado"; TW.tcnum=TW.tcv=TW.tcc=TW.tcn=null; carolPagoOk(tid); })
    .catch(e=>{ if(b){ b.disabled=false; b.textContent="Pagar seña"; } const x=$("#err"); if(x) x.textContent=(e&&e.message)||"El banco no aprobó el pago."; }); }
function carolReservar(x){
  const s=serv(String(x.servicio_id||"")); if(!s) throw new Error("Servicio inexistente. Usa un id del catálogo.");
  const fecha=String(x.fecha||""), hora=String(x.hora||"").slice(0,5), nombre=String(x.nombre||"").trim(), mail=String(x.correo||"").trim(), tel=String(x.whatsapp||"").replace(/\D/g,"");
  if(nombre.length<3) throw new Error("Falta el nombre y apellido.");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new Error("Falta un correo válido (es obligatorio).");
  const telF=telAR(tel); if(!telF) throw new Error("El WhatsApp no es válido: deben ser 10 dígitos.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!/^\d{1,2}:\d{2}$/.test(hora)) throw new Error("Fecha u hora con formato inválido (usa YYYY-MM-DD y HH:MM).");
  const bak={servId:TW.servId, proId:TW.proId, extras:TW.extras, largo:TW.largo};
  TW.servId=s.id; TW.proId=x.estilista_id&&pro(String(x.estilista_id))?String(x.estilista_id):"cualquiera"; TW.extras=[]; TW.largo=["corto","medio","largo"].includes(x.largo)?x.largo:"medio";
  try{
    if(!libres(fecha).includes(mins(hora))) throw new Error("Ese horario ya no está libre. Consulta lugares_libres y ofrece otro.");
    const items=planTW(fecha, mins(hora)); if(!items) throw new Error("Ese horario ya no está libre.");
    const existe=S.clientes.find(c=>c.tel===telF), token=Math.random().toString(36).slice(2,10);
    const t={id:uid("t"), fecha, hora:hm(mins(hora)), dur:Math.max(...items.map(i=>(+i.ini||0)+i.dur)), items:items.map(i=>({...i})), largo:s.escala?TW.largo:null, email:mail, cliente:existe?existe.nombre:nombre, tel:telF, estado:"pendiente", origen:"Online", canal:"Asistente "+botNom(), pago:null, token, tratPrev:[], tratNota:String(x.notas||"").slice(0,300)};
    sincronizar(t);
    const sena=senaTW();
    if(!existe){ asegurarCliente(nombre, telF); const c=S.clientes.find(y=>y.tel===telF); if(c){ c.email=mail; c.origen="Asistente "+botNom(); } } else if(!existe.email) existe.email=mail;
    S.turnos.push(t); guardarDatos();
    const pago={tid:t.id, monto:sena, link:`https://pagos.banorte.com/rockyourhair/sena/${token}`, codigo:codigoReserva(t), servicio:s.nombre, fecha:cap(fechaLarga(fecha)), hora:t.hora, estilista:pro(t.proId).nombre, total:t.precio};
    return pago;
  } finally { Object.assign(TW,bak); }
}
const CAROL_TOOLS = () => [
  {name:"lugares_libres", description:"Devuelve los próximos días con horarios libres REALES de la agenda para un servicio (y qué estilista atendería). Úsala siempre antes de ofrecer horarios.",
   inputSchema:{type:"object", properties:{servicio_id:{type:"string",description:"id del catálogo"}, desde:{type:"string",description:"fecha YYYY-MM-DD desde la que buscar (opcional)"}, estilista_id:{type:"string",description:"id del equipo si la clienta prefiere a alguien (opcional)"}}, required:["servicio_id"]},
   execute:x=>{ carolEstado("Revisando la agenda…"); return carolLibres(String(x.servicio_id), x.desde?String(x.desde):"", x.estilista_id?String(x.estilista_id):"", 4); }},
  {name:"reservar_turno", description:"Crea la cita en la agenda y genera el link de pago de la seña (Banorte). Llamar solo después de que la clienta confirmó el resumen. Devuelve código, monto de la seña y link de pago.",
   inputSchema:{type:"object", properties:{servicio_id:{type:"string"}, fecha:{type:"string",description:"YYYY-MM-DD"}, hora:{type:"string",description:"HH:MM, uno de los horarios libres"}, estilista_id:{type:"string"}, nombre:{type:"string"}, whatsapp:{type:"string",description:"10 dígitos"}, correo:{type:"string"}, largo:{type:"string",enum:["corto","medio","largo"]}, notas:{type:"string",description:"resumen del caso evaluado para la estilista"}}, required:["servicio_id","fecha","hora","nombre","whatsapp","correo"]},
   execute:async x=>{ carolEstado("Reservando tu cita…"); const p=window.apiCMG&&window.MODO!=="sistema"?await carolReservarSrv(x):carolReservar(x); CRM_G().front.pagoNuevo=p; return {ok:true, codigo:p.codigo, servicio:p.servicio, fecha:p.fecha, hora:p.hora, estilista:p.estilista, total_aprox:fmt(p.total), sena:fmt(p.monto), link_pago:p.link}; }},
];
let _carolSample, _carolCtl=null;
if(window.MODO==="sistema"||window.MODO==="publico"||window.MODO==="demo") _carolSample=carolServidor;
else window.claude?.use?.("sample")?.then(s=>{ _carolSample=s||null; },()=>{ _carolSample=null; });
function carolEstado(t){ const e=document.querySelectorAll(".carol-pensando"); e.forEach(x=>x.textContent=t); }
async function carolEnvia(txt){
  txt=(txt||"").trim(); const f=CRM_G().front; const img=f.foto||null;
  if(!txt&&!img) return; if(f.ocupada) return;
  f.teaser=false; f.msgs.push(["c",txt||"Te mando una foto de mi cabello 📷",null,img?img.url:null]); f.foto=null; f.ocupada=true;
  const sample=_carolSample;
  if(!sample){ carolPinta(); setTimeout(()=>{ const [r,,id]=crmBotResponde(txt); f.msgs.push(["b",r,id||null]); f.ocupada=false; carolPinta(); },550); return; }
  f.msgs.push(["b","",null]); const k=f.msgs.length-1; carolPinta(); carolEstado("Escribiendo…");
  const turns=[{role:"user",content:carolReglas()+"\n\nA continuación, la conversación con la clienta."}];
  f.msgs.slice(0,k).slice(-20).forEach(([q,t])=>{ if(t) turns.push({role:q==="c"?"user":"assistant",content:t}); });
  if(turns[turns.length-1].role!=="user") turns.push({role:"user",content:txt||"(foto)"});
  if(img) turns[turns.length-1].content+="\n\n[La clienta adjuntó una foto de su cabello: evalúala.]";
  _carolCtl=new AbortController(); f.pagoNuevo=null;
  try{
    const lim=await sample.limits().catch(()=>null);
    const opts={signal:_carolCtl.signal, cache:false, modelTier:"quick", onText:({text})=>{ f.msgs[k][1]=text; carolBurbuja(k); }};
    if(lim&&lim.tools){ opts.tools=CAROL_TOOLS(); delete opts.cache; }
    if(img&&lim&&lim.images){ opts.images=[img.blob]; opts.modelTier="default"; }
    const r=await sample(turns, opts); f.msgs[k][1]=r.text;
  }catch(e){
    if(e&&e.code==="cancelled"){ f.msgs[k][1]=e.text||"(pausado)"; }
    else if(e&&["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"].includes(e.code)){ _carolSample=null; const [r,,id]=crmBotResponde(txt); f.msgs[k]=["b",r,id||null]; }
    else if(e&&e.code==="rate_limited"){ f.msgs[k][1]=(e.text?e.text+"\n\n":"")+"Uy, recibí muchos mensajes seguidos 🙈 Dame un momentito y vuelve a escribirme."; }
    else { f.msgs[k][1]=(e&&e.text)||"Perdón, se me cortó la conexión 💛 ¿Me lo repites?"; }
  }
  if(f.pagoNuevo){ f.msgs[k][4]=f.pagoNuevo; f.pagoNuevo=null; }
  f.ocupada=false; _carolCtl=null; carolPinta();
}
function carolFoto(inp){ const file=inp.files&&inp.files[0]; if(!file) return; const f=CRM_G().front; f.foto={blob:file, url:URL.createObjectURL(file)}; carolPinta(); }
function carolPagar(tid){ if(window.apiCMG&&window.MODO!=="sistema") return carolPagarSrv(tid); const t=S.turnos.find(x=>x.id===tid), f=CRM_G().front; if(!t) return;
  openModal(`<h3>Pago de seña · Banorte</h3><p class="muted" style="margin-top:-6px">Vista de maqueta de la pasarela. En producción aquí abre el checkout seguro de Banorte.</p>
    <div class="carol-pay-sum"><b>${esc(serv(t.servId).nombre)}</b><span>${cap(fechaLarga(t.fecha))}, ${t.hora} h</span></div>
    <div class="f"><label>Tarjeta</label><input value="4152 3138 •••• 0427" readonly></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="carolPagoOk('${tid}')">Pagar seña</button></div>`); }
function carolPagoOk(tid){ const t=S.turnos.find(x=>x.id===tid), f=CRM_G().front; if(t){ t.estado="confirmado"; t.senaPagada=true; } closeModal(); if(window.apiCMG&&window.MODO!=="sistema"){ f.msgs.forEach(m=>{ if(m[4]&&m[4].tid===tid) m[4].pagado=true; }); f.msgs.push(["b","¡Pago recibido! 🎉 Tu cita quedó **confirmada**. Te llega la confirmación a tu correo y te escribimos un día antes para recordártela. ¡Te va a quedar hermoso! 💛"]); carolPinta(); return; }
  f.msgs.forEach(m=>{ if(m[4]&&m[4].tid===tid) m[4].pagado=true; });
  f.msgs.push(["b",`¡Pago recibido! 🎉 Tu cita quedó **confirmada**. Te mandé todos los detalles a tu correo y te escribo un día antes para recordártela. ¡Te va a quedar hermoso! 💛`]); guardarDatos(); carolPinta(); }
function carolBurbuja(k){ document.querySelectorAll(`[data-cm="${k}"]`).forEach(el=>{ const t=CRM_G().front.msgs[k][1]; el.innerHTML=t?carolTxt(t):'<span class="carol-pensando">Escribiendo…</span>'; }); document.querySelectorAll(".carol-msgs").forEach(m=>m.scrollTop=m.scrollHeight); }
function carolMsgsHTML(){ const f=CRM_G().front;
  return f.msgs.map(([q,t,id,img,pago],k)=>`<div class="crm-m ${q==="b"?"c":"b"}">${img?`<img class="carol-img" src="${img}" alt="Foto enviada">`:""}<div data-cm="${k}">${t?carolTxt(t):'<span class="carol-pensando">Escribiendo…</span>'}</div>${id?`<button class="carol-res" onclick="carolIr('${id}')">Reservar ${esc(serv(id).nombre)} →</button>`:""}${pago?`<div class="carol-pay"><div><b>${esc(pago.codigo)}</b> · ${esc(pago.servicio)}<br>${esc(pago.fecha)}, ${esc(pago.hora)} h · ${esc(pago.estilista)}</div>${pago.pagado?'<span class="chip real">Seña pagada ✓</span>':`<button onclick="carolPagar('${pago.tid}')">Pagar seña ${fmt(pago.monto)} · Banorte</button>`}</div>`:""}</div>`).join("");
}
function carolIr(id){ const f=CRM_G().front; f.open=false; if(S.view!=="turnero"){ go("turnero"); } carolPinta(); elegirServ(id); }
function carolCuerpo(){ const f=CRM_G().front, n=botNom(), sug=["Quiero aclararme el pelo, ¿qué me recomiendas?","Tengo mucho frizz","¿Tienen lugar para corte?","Quiero un balayage"];
  return `<div class="carol-msgs">${carolMsgsHTML()}</div>
    ${f.msgs.length<3?`<div class="carol-sug">${sug.map(x=>`<button onclick="carolEnvia(this.textContent)">${x}</button>`).join("")}</div>`:""}
    ${f.foto?`<div class="carol-adj"><img src="${f.foto.url}" alt=""><span>Foto lista para enviar</span><button aria-label="Quitar foto" onclick="CRM_G().front.foto=null;carolPinta()">×</button></div>`:""}
    <div class="crm-in"><label class="carol-clip" title="Mandar foto de tu cabello"><input type="file" accept="image/*" hidden onchange="carolFoto(this)">📷</label><input class="carol-in" placeholder="${f.ocupada?n+" está escribiendo…":"Escríbele a "+n+"…"}" onkeydown="if(event.key==='Enter'&&!event.isComposing)carolEnvia(this.value)">${f.ocupada?`<button class="btn sm" onclick="_carolCtl&&_carolCtl.abort()">Parar</button>`:`<button class="btn sm dark" onclick="carolEnvia(this.parentNode.querySelector('.carol-in').value)">Enviar</button>`}</div>`; }
function carolFront(){
  let w=document.getElementById("carol");
  if(S.view!=="turnero"){ if(w) w.remove(); if(document.getElementById("carol-inline")) carolPinta(); return; }
  if(!w){ w=document.createElement("div"); w.id="carol"; document.body.appendChild(w); }
  carolPinta();
}
function carolPinta(){
  const g=CRM_G(), f=g.front=g.front||{open:false,msgs:null,teaser:true}, n=botNom();
  if(!f.msgs) f.msgs=[["b",`¡Hola! Soy ${n} 💛 Soy la asesora de ${SALON.nombre} y estoy aquí las 24 horas. Cuéntame qué te gustaría hacerte en el cabello (o mándame una foto 📷) y te recomiendo, te busco lugar y te dejo la cita reservada.`]];
  const w=document.getElementById("carol");
  if(w){ w.innerHTML=`${f.open?`<div class="carol-win" role="dialog" aria-label="Chat con ${n}">
      <div class="carol-top"><img src="${CAROL_AV}" alt=""><div><b>${n}</b><small><i></i>En línea · siempre activa</small></div><button aria-label="Cerrar" onclick="CRM_G().front.open=false;carolPinta()">×</button></div>
      ${carolCuerpo()}</div>`:(f.teaser?`<button class="carol-teaser" onclick="CRM_G().front.open=true;carolPinta()">¡Hola! Soy ${n} 💛 ¿Te ayudo a elegir y reservar?</button>`:"")}
    <button class="carol-fab ${f.open?"on":""}" aria-label="Chatear con ${n}" onclick="const f=CRM_G().front;f.open=!f.open;f.teaser=false;carolPinta()"><img src="${CAROL_AV}" alt=""><i></i></button>`; }
  const inl=document.getElementById("carol-inline"); if(inl) inl.innerHTML=carolCuerpo();
  document.querySelectorAll(".carol-msgs").forEach(m=>m.scrollTop=m.scrollHeight);
  if(!f.ocupada&&innerWidth>760){ const i=(w&&f.open?w:inl)?.querySelector(".carol-in"); if(i&&document.activeElement?.tagName!=="INPUT") i.focus(); }
}
function crmSim(txt){ const g=CRM_G(); txt=(txt||"").trim(); if(!txt) return; g.sim=g.sim||[]; const [r,h]=crmBotResponde(txt); g.sim.push(["c",txt],["b",r,h]); render(); const el=document.querySelector(".crm-sim .crm-msgs"); if(el) el.scrollTop=el.scrollHeight; const i=document.getElementById("crm-sim-in"); if(i) i.focus(); }
function crm_bot(){
  const g=CRM_G(), b=g.bot, sim=g.sim||[];
  const tools=[["Consultar lugares libres","Mira la agenda real de cada estilista"],["Reservar, reprogramar y cancelar","Crea el turno en el sistema, igual que el turnero"],["Informar servicios y precios","Toma los precios de Servicios, nunca los inventa"],["Cobrar la seña","Manda el link de pago de Banorte y marca la seña"],["Evaluar el caso de cada clienta","Pregunta historial químico, largo y objetivo, y analiza la foto del cabello"],["Sugerir servicios y complementos","Matiz, Triplebond, tratamientos: lo que de verdad le conviene"],["Derivar a una persona","Reclamos, temas de salud o si la clienta lo pide"]];
  const faq=[["Cambios y cancelaciones","Con más de 24 h la seña queda a favor. Con menos, se pierde."],["Estacionamiento","Hay estacionamientos públicos a una cuadra."],["Medios de pago","Tarjeta, transferencia, efectivo. Seña online con Banorte."],["Niñas y niños","Cortamos a partir de 3 años, con una persona adulta."]];
  const sug=["¿Cuánto sale un balayage?","¿Tienen lugar para corte mujer?","¿Dónde están?","Me quedó mal el color","¿Hacen uñas?"];
  $("main").innerHTML=`${crmRibbon()}
  <div class="head"><div><h1>Asistente IA</h1><div class="sub">Responde por WhatsApp con la información del salón y agenda en el sistema. Reemplaza al bot de GoHighLevel.</div></div>
    <label class="crm-sw"><input type="checkbox" ${b.activo?"checked":""} onchange="CRM_G().bot.activo=this.checked;render()"><span></span>${b.activo?"Asistente activo":"Asistente apagado"}</label></div>
  <div class="grid2">
    <div class="stack">
      <div class="panel"><h2>Cuándo responde</h2>
        <div class="seg" style="flex-wrap:wrap">${[["siempre","Siempre"],["fuera","Fuera de horario y feriados"],["nunca","Solo sugiere respuestas"]].map(([k,l])=>`<button class="${b.modo===k?"on":""}" onclick="CRM_G().bot.modo='${k}';render()">${l}</button>`).join("")}</div>
        <p class="muted" style="font-size:13.5px;margin:10px 0 0">${b.modo==="fuera"?"En horario de atención contesta el equipo; de noche, domingos y feriados contesta el asistente.":b.modo==="siempre"?"Contesta todo al instante. El equipo ve la conversación y puede tomarla cuando quiera.":"El asistente redacta la respuesta y una persona la revisa antes de enviarla."}</p>
        <div class="f2" style="margin-top:14px"><div class="f"><label>Nombre del asistente</label><input value="${esc(b.nombre)}" onchange="CRM_G().bot.nombre=this.value||'Carolina';render()"></div>
        <div class="f"><label>Tono</label><select onchange="CRM_G().bot.tono=this.value">${[["amable","Muy amable y cálida"],["cercano","Cercano, con emojis"],["formal","Formal"],["rockstar","Rockstar, divertido"]].map(([k,l])=>`<option value="${k}" ${b.tono===k?"selected":""}>${l}</option>`).join("")}</select></div></div>
      </div>
      <div class="panel"><h2>Qué puede hacer</h2>${tools.map(([t,d])=>`<div class="list-item"><span class="crm-ok">✓</span><div class="grow"><b>${t}</b><small>${d}</small></div></div>`).join("")}</div>
      <div class="panel"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Lo que sabe del salón</h2><button class="btn sm" onclick="toast('Maqueta: aquí se agregan preguntas frecuentes')">+ Agregar</button></div>
        <p class="muted" style="font-size:13.5px;margin:10px 0 4px">Servicios, precios, horarios y equipo se toman solos del sistema. Aquí van las políticas y respuestas propias.</p>
        ${faq.map(([q,a])=>`<div class="list-item"><div class="grow"><b>${q}</b><small>${a}</small></div><button class="btn sm ghost" onclick="toast('Maqueta')">Editar</button></div>`).join("")}</div>
    </div>
    <div class="stack">
      <div class="panel crm-sim"><h2>Pruébala</h2><p class="muted" style="font-size:13.5px;margin:-4px 0 10px">Es la misma ${esc(b.nombre)} que ven las clientas en el turnero, conectada con Claude: asesora, evalúa fotos, busca lugares reales, reserva y manda el link de la seña.</p>
        <div class="crm-phone"><div class="crm-ph-top"><img class="crm-av" src="${CAROL_AV}" alt=""><div><b>${esc(b.nombre)} · ${SALON.nombre}</b><small>en línea · siempre activa</small></div></div>
          <div id="carol-inline" class="carol-inline"></div></div>
        <div class="crm-sug"><button onclick="CRM_G().front.msgs=null;carolPinta()">↺ Empezar de nuevo</button></div>
      </div>
      <div class="panel"><h2>Reglas de seguridad</h2>
        <div class="list-item"><div class="grow"><b>Nunca inventa precios ni lugares</b><small>Si un dato no está en el sistema, deriva a una persona.</small></div></div>
        <div class="list-item"><div class="grow"><b>Confirma solo turnos reales</b><small>El turno se crea en la agenda antes de avisar que está listo.</small></div></div>
        <div class="list-item"><div class="grow"><b>Temas sensibles van al equipo</b><small>Reclamos, alergias o reacciones al producto.</small></div></div>
        <div class="list-item"><div class="grow"><b>Aviso de privacidad</b><small>En el primer mensaje, con enlace al aviso del salón (LFPDPPP).</small></div></div>
      </div>
    </div>
  </div>`;
}
const CRM_AUTOS = [
  {id:"conf", t:"Confirmación al reservar", cu:"Al instante", ca:["WhatsApp","Correo"], tx:"¡Hola {nombre}! Tu cita en Rock Your Hair quedó para el {fecha} a las {hora} con {estilista}. Te esperamos en Michoacán 65, Condesa.", n:142},
  {id:"r24", t:"Recordatorio con botones", cu:"24 h antes", ca:["WhatsApp","SMS","Correo"], tx:"Hola {nombre}, te recordamos tu cita de mañana a las {hora}. [Confirmar] [Reprogramar]", n:131},
  {id:"r2", t:"Recordatorio del día", cu:"2 h antes", ca:["WhatsApp"], tx:"¡Hoy nos vemos a las {hora}! Si se te complica, avísanos por aquí.", n:118},
  {id:"noconf", t:"Aviso a recepción si no confirma", cu:"6 h antes", ca:["Sistema"], tx:"Las citas sin confirmar aparecen en Resumen para que recepción llame.", n:9},
  {id:"post", t:"¿Cómo te fue? + reseña en Google", cu:"Al día siguiente", ca:["WhatsApp"], tx:"¡Gracias por venir, {nombre}! ¿Cómo te sentiste con tu {servicio}? Si te gustó, nos ayuda mucho tu reseña: {link_google}", n:96},
  {id:"ret", t:"Te toca el retoque", cu:"Según cada servicio", ca:["WhatsApp","Correo"], tx:"Hola {nombre}, ya pasaron {semanas} semanas de tu {servicio}. ¿Te agendamos el retoque? Responde y te paso horarios.", n:37},
  {id:"cump", t:"Cumpleaños", cu:"El día", ca:["WhatsApp","Correo"], tx:"¡Feliz cumpleaños, {nombre}! 🎉 Este mes tienes un regalo en tu próxima visita.", n:12},
  {id:"dorm", t:"Reactivar clientas dormidas", cu:"90 días sin venir", ca:["WhatsApp"], tx:"¡Te extrañamos, {nombre}! Hace un tiempo que no te vemos. ¿Te reservamos un lugar?", n:21},
  {id:"espera", t:"Se liberó un lugar (lista de espera)", cu:"Al cancelar una cita", ca:["WhatsApp"], tx:"¡Se liberó un lugar el {fecha} a las {hora}! ¿Lo quieres? Responde SÍ y es tuyo.", n:5},
];
function crm_auto(){
  const g=CRM_G(), on=a=>g.auto[a.id]!==false;
  $("main").innerHTML=`${crmRibbon()}
  <div class="head"><div><h1>Automatizaciones</h1><div class="sub">Los mensajes que hoy manda GoHighLevel, ahora salen del sistema con los datos reales de cada cita.</div></div></div>
  <div class="kpis">
    <div class="kpi"><div class="l">Mensajes este mes</div><div class="v">${CRM_AUTOS.reduce((a,x)=>a+x.n,0)}</div><div class="d">WhatsApp y correo</div></div>
    <div class="kpi"><div class="l">Citas confirmadas por botón</div><div class="v">74%</div><div class="d">sin llamar a nadie</div></div>
    <div class="kpi"><div class="l">Inasistencias</div><div class="v">3%</div><div class="d">antes 11% · maqueta</div></div>
    <div class="kpi"><div class="l">Reseñas pedidas</div><div class="v">96</div><div class="d">18 dejaron reseña</div></div>
  </div>
  <div class="panel" style="padding:6px 20px">${CRM_AUTOS.map(a=>`<div class="crm-auto ${on(a)?"":"off"}">
      <label class="crm-sw sm"><input type="checkbox" ${on(a)?"checked":""} onchange="CRM_G().auto['${a.id}']=this.checked;render()"><span></span></label>
      <div class="grow"><b>${a.t}</b><small>${a.cu} · ${a.ca.map(c=>`<span class="chip ${c==="WhatsApp"?"wa":""}">${c==="SMS"?"SMS (si no tiene WhatsApp)":c}</span>`).join(" ")}${a.ca.includes("WhatsApp")?' <span class="chip real">Plantilla aprobada por Meta</span>':""}</small>
        <div class="crm-tpl">${esc(a.tx).replace(/\{(\w+)\}/g,'<i>{$1}</i>')}</div></div>
      <div class="crm-n"><b>${a.n}</b><small>este mes</small></div></div>`).join("")}</div>
  <p class="muted" style="font-size:13px;margin-top:12px">Los mensajes que inicia el salón usan plantillas aprobadas por Meta, que se cobran por envío. Las respuestas dentro de las 24 h de que la clienta escribió no tienen costo de plantilla.</p>`;
}
function crm_wa(){
  const g=CRM_G(), nuevo=g.numero==="nuevo";
  const pasos=nuevo?[
    ["Conseguir un número nuevo","Una línea solo para el salón (chip o fijo). Nunca se instala en la app de WhatsApp del celular."],
    ["Verificar la empresa en Meta","Meta Business Manager con los datos fiscales del salón. Puede tardar unos días."],
    ["Registrar el número en WhatsApp Business Platform","Con el nombre visible «Rock Your Hair Studio» y la foto del logo."],
    ["Aprobar las plantillas","Confirmación, recordatorios, retoque, cumpleaños y reseña. Meta las revisa en horas."],
    ["Conectar con el sistema","El número queda enlazado a la Bandeja, el Asistente y las Automatizaciones."],
    ["Avisar a las clientas","Mensaje de difusión desde el número actual, bio de Instagram, Google y la web."]]:[
    ["Sacar el número de GoHighLevel","Desconectarlo de GHL o cancelar esa integración."],
    ["Borrar la cuenta de WhatsApp de ese número en el celular","Se pierde el historial de chats del teléfono (conviene exportarlo antes)."],
    ["Verificar la empresa en Meta","Meta Business Manager con los datos fiscales del salón."],
    ["Registrar el mismo número en WhatsApp Business Platform","Desde ese momento ya no se usa en la app del celular."],
    ["Aprobar las plantillas","Confirmación, recordatorios, retoque, cumpleaños y reseña."],
    ["Conectar con el sistema","Bandeja, Asistente y Automatizaciones."]];
  $("main").innerHTML=`${crmRibbon("Pasos para dejar listo el canal antes de encender el CRM.")}
  <div class="head"><div><h1>Canales</h1><div class="sub">Por dónde escriben las clientas. Todo llega a la Bandeja y Carolina responde en cada canal.</div></div><span class="chip pend" style="font-size:13px;padding:6px 12px">Pendiente de conexión</span></div>
  <div class="crm-cgrid">${[["wa","WhatsApp Business","Número oficial del salón. Carolina responde, agenda y cobra la seña. Recordatorios con plantillas.","Paso a paso abajo"],["ig","Instagram Direct","Mensajes directos y respuestas a historias y reels. Se conecta con la misma cuenta de Meta Business.","Requiere cuenta profesional de IG"],["fb","Facebook Messenger","Mensajes a la página de Facebook del salón, con Carolina contestando las 24 h.","Requiere la página vinculada"],["sms","SMS","Respaldo para clientas sin WhatsApp: recordatorios y confirmaciones con «SI CONFIRMO». Número local de México.","Se cobra por mensaje enviado"]].map(([k,t,d,n])=>`<div class="crm-cc">${icCanal(k,34)}<div><b>${t}</b><small>${d}</small><em>${n}</em></div><button class="btn sm" onclick="toast('Maqueta: aquí se conecta ${t}')">Conectar</button></div>`).join("")}</div>
  <h2 style="margin:26px 0 12px">WhatsApp Business</h2>
  <div class="grid2">
    <div class="panel"><h2>¿Qué número usamos?</h2>
      <div class="crm-opts">
        <button class="${nuevo?"on":""}" onclick="CRM_G().numero='nuevo';render()"><b>Número nuevo <span class="chip conf">Recomendado</span></b><small>Se arranca limpio y sin cortar la atención: el número actual sigue funcionando mientras se avisa del cambio.</small></button>
        <button class="${nuevo?"":"on"}" onclick="CRM_G().numero='actual';render()"><b>Pasar el número actual</b><small>Las clientas no cambian de contacto, pero hay que sacarlo de GHL y del celular, y se pierde el historial del teléfono.</small></button>
      </div>
      <h2 style="margin-top:22px">Pasos</h2>
      <ol class="crm-steps">${pasos.map(([t,d],i)=>`<li class="${i===0?"now":""}"><b>${t}</b><small>${d}</small></li>`).join("")}</ol>
    </div>
    <div class="stack">
      <div class="panel"><h2>Lo que necesitamos del salón</h2>
        ${["Razón social y RFC","Comprobante de domicilio o constancia fiscal","Un correo de la empresa para Meta","El número que se va a usar","Logo en cuadrado"].map(x=>`<div class="list-item"><span class="crm-box"></span><div class="grow">${x}</div></div>`).join("")}</div>
      <div class="panel"><h2>Bueno saber</h2>
        <div class="list-item"><div class="grow"><b>Ventana de 24 h</b><small>Cuando la clienta escribe, el asistente responde libre por 24 h. Fuera de esa ventana, el salón escribe con plantillas aprobadas.</small></div></div>
        <div class="list-item"><div class="grow"><b>Costo por mensaje</b><small>Meta cobra cada plantilla enviada (recordatorios, retoque, cumpleaños). Las respuestas a la clienta dentro de la ventana no.</small></div></div>
        <div class="list-item"><div class="grow"><b>Consentimiento</b><small>Al reservar, la clienta acepta recibir avisos por WhatsApp y correo. El correo ya es obligatorio en el turnero.</small></div></div>
      </div>
    </div>
  </div>`;
}

/* el turnero online se abre en una pestaña nueva */
if(window.MODO==="demo") document.documentElement.classList.add("maqueta");
function abrirTurnero(){
  if(window.MODO==="sistema"){ window.open("/","_blank"); return; }
  if(window.MODO==="demo"&&location.protocol.startsWith("http")&&!/claude/.test(location.hostname)){ window.open("/demo/#turnero","_blank"); return; }
  TW.paso="inicio"; go("turnero");
}
addEventListener("load",()=>{ let pide=location.hash==="#turnero"; try{ const t=+localStorage.getItem("ryh_abrir_turnero")||0; if(Date.now()-t<30000){ pide=true; localStorage.removeItem("ryh_abrir_turnero"); } }catch(e){} if(pide){ TW.paso="inicio"; S.view="turnero"; render(); window.scrollTo(0,0); } });
/* ============ Configuración (solo administración): pagos, WhatsApp, Meta, SMS, medición, Carolina y correo ============
   Los valores se guardan en el servidor (tabla config_sistema). Las claves secretas nunca vuelven al navegador:
   solo se ve que están cargadas y sus últimos 4 caracteres. */
const CONFIG_SECCIONES = [
  {id:"pago", t:"Pagos en línea (seña)", d:"Cobro de la seña con tarjeta en el turnero y en el chat de Carolina. El dinero entra a la cuenta Banorte del salón.", campos:[
    ["pago_modo","Modo","select",[["prueba","Prueba: aprueba sin cobrar (para probar el sistema)"],["produccion","Producción: cobra de verdad"],["apagado","Apagado: no pide seña con tarjeta"]],"En producción se cobra con las credenciales de abajo. Nifty lo activa al recibirlas de Banorte."],
    ["pago_proveedor","Pasarela","select",[["payworks","Banorte · Payworks 2.0 (3D Secure)"],["mpgs","Banorte · Mastercard Gateway"],["nuvei","Nuvei (liquida en Banorte)"]]],
    ["pago_merchant","Merchant ID / Afiliación","text","","Lo da el ejecutivo de Banorte."],
    ["pago_usuario","Usuario de la API","text"],
    ["pago_clave","Contraseña o llave de la API","secret"],
    ["pago_terminal","ID de terminal","text"],
  ]},
  {id:"wa", t:"WhatsApp Business (API de Meta)", d:"Número oficial del salón para Carolina, recordatorios y la Bandeja de mensajes.", campos:[
    ["wa_numero","Número de WhatsApp del salón","text","5255…","Con código de país, solo números. Se usa en los botones de WhatsApp del turnero."],
    ["wa_phone_id","Phone Number ID","text","","Meta Business → WhatsApp → Configuración de la API."],
    ["wa_waba_id","WhatsApp Business Account ID","text"],
    ["wa_token","Token de acceso permanente","secret","","Usuario del sistema de Meta Business con permiso whatsapp_business_messaging."],
    ["wa_app_secret","App Secret de la app de Meta","secret"],
    ["wa_verify","Token de verificación del webhook","secret","","Inventa una palabra larga y pégala también en Meta al configurar el webhook."],
  ]},
  {id:"meta", t:"Instagram y Facebook Messenger", d:"Mensajes directos de Instagram y de la página de Facebook en la misma Bandeja.", campos:[
    ["meta_page_id","ID de la página de Facebook","text"],
    ["meta_ig_id","ID de la cuenta profesional de Instagram","text"],
    ["meta_page_token","Token de la página","secret","","Si usas el mismo usuario del sistema que WhatsApp, puede ser el mismo token."],
  ]},
  {id:"sms", t:"SMS (Twilio)", d:"Respaldo para clientas sin WhatsApp: recordatorios y confirmaciones por mensaje de texto.", campos:[
    ["tw_sid","Account SID","text","AC…"],
    ["tw_token","Auth Token","secret"],
    ["tw_from","Número de envío","text","+52…","El número de Twilio con el que salen los SMS."],
  ]},
  {id:"medicion", t:"Medición y anuncios", d:"Se cargan solo en el turnero de clientas. Cada cita agendada se envía como conversión con su valor en MXN.", campos:[
    ["gtm","Google Tag Manager","text","GTM-XXXXXXX"],
    ["ga4","Google Analytics 4 (ID de medición)","text","G-XXXXXXXXXX"],
    ["ads_id","Google Ads · ID de conversión","text","AW-123456789"],
    ["ads_label","Google Ads · etiqueta de la conversión «Cita agendada»","text","AbCdEfGhIj"],
    ["pixel","Meta Pixel (ID)","text","123456789012345"],
  ]},
  {id:"carolina", t:"Carolina (asistente IA)", d:"Carolina usa Claude, de Anthropic. Sin clave responde en modo básico.", campos:[
    ["anthropic_key","Clave de la API de Claude","secret","sk-ant-…","console.anthropic.com → API Keys. El consumo se paga directo a Anthropic."],
    ["carolina_modelo","Modelo","select",[["claude-sonnet-5-5","Claude Sonnet 5.5 (recomendado)"],["claude-haiku-5-5","Claude Haiku 5.5 (más económico)"],["claude-opus-5-5","Claude Opus 5.5 (máxima calidad)"]]],
  ]},
  {id:"correo", t:"Correo de confirmaciones", d:"Desde dónde salen los correos de reserva y confirmación de citas.", campos:[
    ["mail_desde","Correo remitente","text","citas@tudominio.com","Tiene que ser una casilla creada en Hostinger → Correos."],
    ["mail_nombre","Nombre del remitente","text","Rock Your Hair Studio"],
  ]},
];
const CFG_UI = {datos:null, cargando:false, err:"", abierto:"pago", demo:{}};
function configCargar(){
  if(!window.apiCMG){ CFG_UI.datos=CFG_UI.datos||{}; return; }
  if(CFG_UI.cargando) return; CFG_UI.cargando=true;
  window.apiCMG("config_leer").then(r=>{ CFG_UI.datos=r.valores||{}; CFG_UI.err=""; }).catch(e=>{ CFG_UI.err=e.message; CFG_UI.datos={}; }).finally(()=>{ CFG_UI.cargando=false; if(S.view==="config") render(); });
}
function cfgEstado(sec){
  const v=CFG_UI.datos||{}, llenos=sec.campos.filter(([k,,ti])=>ti==="secret"?v[k]&&v[k].set:(v[k]!=null&&String(v[k]).trim()!==""&&ti!=="select")).length, textos=sec.campos.filter(([,,ti])=>ti!=="select").length;
  if(sec.id==="pago") return (v.pago_modo||"prueba")==="produccion"?(llenos>=3?["ok","Cobrando"]:["mal","Faltan credenciales"]):(v.pago_modo||"prueba")==="apagado"?["off","Apagado"]:["pend","Modo prueba"];
  return llenos===0?["off","Sin configurar"]:llenos<textos?["pend","Incompleto"]:["ok","Completo"];
}
function config(){
  if(!esAdmin()){ $("main").innerHTML=`<div class="panel"><h2>Solo administración</h2></div>`; return; }
  if(CFG_UI.datos===null) configCargar();
  if(CFG_UI.datos===null){ $("main").innerHTML=`<div class="head"><div><h1>Configuración</h1><div class="sub">Cargando…</div></div></div>`; return; }
  const v=CFG_UI.datos, demo=!window.apiCMG, wh=location.origin+"/api/?a=meta_webhook";
  $("main").innerHTML=`<div class="head"><div><h1>Configuración</h1><div class="sub">Datos de conexión del sistema: pasarela de pago, WhatsApp, redes, SMS, medición, Carolina y correo.</div></div></div>
  ${demo?`<div class="crm-rib"><span>Demo</span>En la demo los datos no se guardan. En el sistema real quedan en el servidor del salón.</div>`:""}
  ${CFG_UI.err?`<div class="cfg-err">${esc(CFG_UI.err)}</div>`:""}
  <div class="cfg-lista">${CONFIG_SECCIONES.map(sec=>{ const [cl,tx]=cfgEstado(sec), ab=CFG_UI.abierto===sec.id;
    return `<section class="panel cfg-sec ${ab?"open":""}"><button class="cfg-h" aria-expanded="${ab}" onclick="CFG_UI.abierto=CFG_UI.abierto==='${sec.id}'?null:'${sec.id}';render()"><span><b>${sec.t}</b><small>${sec.d}</small></span><em class="cfg-st ${cl}">${tx}</em></button>
    ${ab?`<div class="cfg-body">${sec.campos.map(([k,l,ti,op,ay])=>{ const val=v[k];
      if(ti==="select") return `<div class="f"><label for="cf-${k}">${l}</label><select id="cf-${k}">${op.map(([o,ol])=>`<option value="${o}" ${(val||op[0][0])===o?"selected":""}>${esc(ol)}</option>`).join("")}</select>${ay?`<small class="cfg-ay">${esc(ay)}</small>`:""}</div>`;
      if(ti==="secret") return `<div class="f"><label for="cf-${k}">${l}</label><div class="cfg-sec-in"><input id="cf-${k}" type="password" autocomplete="new-password" placeholder="${val&&val.set?"Guardada · termina en "+esc(val.fin||"••••")+" (escribe para reemplazarla)":esc(op||"Pega aquí la clave")}">${val&&val.set?`<button class="btn sm" type="button" onclick="configBorrar('${k}')">Quitar</button>`:""}</div>${ay?`<small class="cfg-ay">${esc(ay)}</small>`:""}</div>`;
      return `<div class="f"><label for="cf-${k}">${l}</label><input id="cf-${k}" value="${esc(val||"")}" placeholder="${esc(op||"")}" autocomplete="off" spellcheck="false">${ay?`<small class="cfg-ay">${esc(ay)}</small>`:""}</div>`; }).join("")}
      ${sec.id==="wa"?`<div class="cfg-nota">URL del webhook para Meta (se usa al conectar la Bandeja de mensajes): <code>${esc(wh)}</code></div>`:""}
      <div class="err" id="cf-err-${sec.id}"></div>
      <div class="mfoot"><button class="btn dark" onclick="configGuardar('${sec.id}')">Guardar ${sec.t.split(" (")[0].toLowerCase()}</button></div></div>`:""}</section>`; }).join("")}</div>
  <p class="muted" style="font-size:13px;margin-top:14px">Las claves secretas se guardan cifradas en el servidor y nunca se muestran completas. Solo administración puede ver y cambiar esta pantalla.</p>`;
}
function configGuardar(id){
  const sec=CONFIG_SECCIONES.find(x=>x.id===id), cambios={}, e=$("#cf-err-"+id);
  for(const [k,l,ti] of sec.campos){ const el=$("#cf-"+k); if(!el) continue; const val=el.value.trim();
    if(ti==="secret"){ if(val) cambios[k]=val; continue; }
    const bad={gtm:/^(GTM-[A-Z0-9]{4,12})?$/, ga4:/^(G-[A-Z0-9]{6,14})?$/, ads_id:/^(AW-\d{6,14})?$/, pixel:/^(\d{10,20})?$/, wa_numero:/^(\d{10,15})?$/, mail_desde:/^([^@\s]+@[^@\s]+\.[^@\s]+)?$/, tw_sid:/^(AC[a-f0-9]{32})?$/i};
    if(bad[k]&&!bad[k].test(val)) return e.textContent=`Revisa «${l}»: el formato no parece correcto.`;
    cambios[k]=val; }
  if(!window.apiCMG){ Object.assign(CFG_UI.datos, Object.fromEntries(Object.entries(cambios).map(([k,x])=>[k, sec.campos.find(c=>c[0]===k)[2]==="secret"?{set:true,fin:x.slice(-4)}:x]))); toast("Guardado (solo en esta demo)"); render(); return; }
  e.textContent="Guardando…";
  window.apiCMG("config_guardar",{valores:cambios}).then(r=>{ CFG_UI.datos=r.valores||CFG_UI.datos; toast("Configuración guardada ✓"); render(); }).catch(x=>{ e.textContent=x.message; });
}
function configBorrar(k){
  if(!window.apiCMG){ delete CFG_UI.datos[k]; render(); return; }
  window.apiCMG("config_guardar",{valores:{[k]:""}, borrar:[k]}).then(r=>{ CFG_UI.datos=r.valores||CFG_UI.datos; toast("Clave quitada"); render(); }).catch(x=>toast(x.message));
}

/* ============ usuarios: quién entra al sistema y qué ve cada rol ============ */
const ROL_USR = {
  admin:{t:"Administrador", d:"Ve y cambia todo: agenda, caja, números, sueldos, gastos, ganancias, CRM y configuración."},
  recepcion:{t:"Caja", d:"Agenda las citas, cobra y maneja la caja y los productos. No ve sueldos, gastos ni ganancias."},
  ambos:{t:"Estilista y caja", d:"Atiende a sus clientas y además cobra y maneja la caja. No ve sueldos, gastos ni ganancias."},
  profesional:{t:"Estilista", d:"Ve solo su perfil, sus citas y sus comisiones. Puede subir su foto, que aparece en el sitio de reservas."},
};
/* la estilista ve solo lo suyo (no aplica a quien además hace caja) */
const soloMio = () => S.user!=="admin" && rolActual()==="profesional";
function usuarios(){
  if(!esAdmin()){ $("#main").innerHTML=`<div class="panel"><h2>Solo administración</h2></div>`; return; }
  const activos=S.personal.filter(p=>!p.baja), acc=p=>accesoDe(p);
  const grupos=[
    ["admin","Administradores", activos.filter(p=>acc(p)==="admin")],
    ["recepcion","Caja", activos.filter(p=>acc(p)==="recepcion"||acc(p)==="ambos")],
    ["profesional","Estilistas", activos.filter(p=>acc(p)==="profesional")],
  ];
  const sinPin=activos.filter(p=>!p.tienePin&&!p.pin).length, demo=!window.apiCMG;
  const fila=p=>{ const a=acc(p), pin=p.tienePin||p.pin;
    return `<div class="us-row"><div class="us-av">${avHTML(p,"avatar")}</div>
      <div class="grow"><b>${esc(p.nombre)}</b><small>${esc(p.rol||"")}${p.email?" · "+esc(p.email):""}</small></div>
      <span class="us-badge us-${a}">${ROL_USR[a].t}</span>
      <span class="us-pin ${pin||demo?"ok":"no"}">${demo?"Demo":pin?"Con PIN":"Sin PIN"}</span>
      <button class="btn sm ghost" onclick="formPersona('${p.id}')">Editar</button></div>`; };
  $("#main").innerHTML=`
  <div class="head"><div><h1>Usuarios</h1><div class="sub">Quién entra al sistema y qué puede ver cada quien. Cada persona entra con su nombre y su PIN.</div></div>
    <button class="btn dark sm" onclick="formPersona()">Agregar usuario</button></div>
  ${!demo&&sinPin?`<div class="crm-rib"><span>Ojo</span>${sinPin===1?"Hay 1 persona sin PIN: todavía no puede entrar.":`Hay ${sinPin} personas sin PIN: todavía no pueden entrar.`} Toca <b>Editar</b> y asígnale uno.</div>`:""}
  <div class="us-roles">${["admin","recepcion","profesional"].map(k=>`<div class="panel us-rol"><span class="us-badge us-${k}">${ROL_USR[k].t}</span><p>${ROL_USR[k].d}</p></div>`).join("")}</div>
  ${grupos.map(([k,t,l])=>`<div class="panel us-g"><h2>${t} <small class="muted">${l.length+(k==="admin"?1:0)}</small></h2>
    ${k==="admin"?`<div class="us-row"><div class="us-av"><span class="avatar us-main">${LOGO_ISO_HTML}</span></div><div class="grow"><b>Administración</b><small>Cuenta principal del salón · su PIN se configura en el servidor</small></div><span class="us-badge us-admin">Administrador</span><span class="us-pin ok">Principal</span><span class="us-sp"></span></div>`:""}
    ${l.length?l.map(fila).join(""):k!=="admin"?`<p class="muted" style="margin:6px 0 0">Todavía no hay nadie con este rol.</p>`:""}</div>`).join("")}
  <p class="note">Para cambiar el rol de alguien, toca <b>Editar</b> y elige <b>Qué ve en el sistema</b>. Si alguien deja el salón, elimínalo desde su ficha y ya no podrá entrar.</p>`;
}
const LOGO_ISO_HTML = `<i class="rl-iso" style="height:22px"></i>`;

/* ---------- Mi perfil: foto, citas y comisiones por fechas ---------- */
const mcRango = () => { const ini=HOY.slice(0,8)+"01", fin=ymd(new Date(+HOY.slice(0,4), +HOY.slice(5,7), 0)); return [S.mcDesde||ini, S.mcHasta||fin]; };
function mcAtajo(k){
  const d=new Date(HOY+"T12:00:00");
  if(k==="hoy"){ S.mcDesde=S.mcHasta=HOY; }
  else if(k==="semana"){ const l=lunes(HOY); S.mcDesde=l; S.mcHasta=addDias(l,6); }
  else if(k==="mes"){ S.mcDesde=null; S.mcHasta=null; }
  else if(k==="pasado"){ const a=new Date(d.getFullYear(), d.getMonth()-1, 1), b=new Date(d.getFullYear(), d.getMonth(), 0); S.mcDesde=ymd(a); S.mcHasta=ymd(b); }
  render();
}
function misCitasHTML(quien){
  const [desde,hasta]=mcRango(), enR=f=>f&&f>=desde&&f<=hasta;
  const calc=()=>{ const ts=S.turnos.filter(t=>enR(t.fecha)&&tieneA(t,quien)).sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora));
    return ts.map(t=>{ const mios=expandir(its(t).map(i=>({...i,t}))).filter(i=>i.proId===quien);
      const base=mios.reduce((a,i)=>a+valorCom(i)*i.factor,0), com=t.estado==="realizado"?mios.reduce((a,i)=>a+valorCom(i)*i.factor*comDe(i.proId,i.servId),0):0;
      return {t, servs:[...new Set(mios.map(i=>(serv(i.servId)||{}).nombre||""))].join(", "), base:t.estado==="realizado"?base:0, com}; }); };
  const l=(esAdmin()?calc():conMisDatos(calc))||[];
  const hechas=l.filter(x=>x.t.estado==="realizado"), prox=l.filter(x=>x.t.fecha>=HOY&&!["cancelado","ausente","realizado"].includes(x.t.estado));
  const fact=hechas.reduce((a,x)=>a+x.base,0), com=hechas.reduce((a,x)=>a+x.com,0);
  const EST={pendiente:"Por confirmar",confirmado:"Confirmada",realizado:"Atendida",cancelado:"Cancelada",ausente:"No vino"};
  return `<div class="panel mc-citas"><div class="mc-ch"><h2>Mis citas y comisiones</h2>
      <div class="mc-f"><div class="seg">${[["hoy","Hoy"],["semana","Esta semana"],["mes","Este mes"],["pasado","Mes pasado"]].map(([k,t])=>`<button onclick="mcAtajo('${k}')">${t}</button>`).join("")}</div>
      <label>Del <input type="date" value="${desde}" onchange="S.mcDesde=this.value||null;render()"></label><label>al <input type="date" value="${hasta}" onchange="S.mcHasta=this.value||null;render()"></label></div></div>
    <div class="kpis mc-k"><div class="kpi"><div class="l">Citas</div><div class="v">${l.filter(x=>x.t.estado!=="cancelado").length}</div><div class="d">${prox.length} por venir</div></div>
      <div class="kpi"><div class="l">Atendidas</div><div class="v">${hechas.length}</div></div>
      <div class="kpi"><div class="l">Servicios cobrados</div><div class="v">${fmt(Math.round(fact))}</div></div>
      <div class="kpi"><div class="l">Comisión generada</div><div class="v pos">${fmt(Math.round(com))}</div></div></div>
    ${l.length?`<div class="tw"><table class="cm-t"><thead><tr><th>Día</th><th>Hora</th><th>Clienta</th><th>Servicio</th><th>Estado</th><th class="n">Comisión</th></tr></thead><tbody>
      ${l.map(x=>`<tr><td>${fCorta(x.t.fecha)}</td><td>${esc(x.t.hora||"")}</td><td>${esc(x.t.cliente||"")}</td><td>${esc(x.servs)}</td><td><span class="mc-e mc-${x.t.estado}">${EST[x.t.estado]||esc(x.t.estado||"")}</span></td><td class="n">${x.com?`<b>${fmt(Math.round(x.com))}</b>`:"–"}</td></tr>`).join("")}
    </tbody></table></div>`:`<p class="muted" style="margin:6px 0 0">No hay citas en esas fechas.</p>`}
    <p class="muted" style="font-size:12.5px;margin:10px 0 0">La comisión se calcula sobre lo cobrado de cada servicio atendido. Si tienes sueldo fijo, abajo ves cuánto te toca cobrar en el mes.</p></div>`;
}
function perfilHTML(yo){
  return `<div class="panel mc-perfil">${avHTML(yo,"avatar","width:88px;height:88px;font-size:30px")}
    <div class="grow"><h2 style="margin:0">${esc(yo.nombre)}</h2><p class="muted" style="margin:2px 0 10px">${[...new Set([yo.rol||"Estilista", ROL_USR[accesoDe(yo)].t])].map(esc).join(" · ")}</p>
      <label class="btn sm" style="cursor:pointer">${yo.foto?"Cambiar mi foto":"Subir mi foto"}<input type="file" accept="image/*" hidden onchange="miFoto(this)"></label>
      <p class="muted" style="font-size:12.5px;margin:6px 0 0">Tu foto aparece en el sitio de reservas, para que las clientas sepan quién las atiende.</p></div></div>`;
}
/* achica la foto (máx. 480 px) antes de guardarla */
function achicarFoto(file, max){ return new Promise((ok,mal)=>{ const r=new FileReader(); r.onerror=mal; r.onload=()=>{ const im=new Image(); im.onerror=mal; im.onload=()=>{ const k=Math.min(1,max/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext("2d").drawImage(im,0,0,c.width,c.height); ok(c.toDataURL("image/jpeg",.85)); }; im.src=r.result; }; r.readAsDataURL(file); }); }
async function miFoto(input){
  const f=input.files&&input.files[0], p=pro(S.user); if(!f||!p) return;
  try{ const src=await achicarFoto(f,480);
    if(window.apiCMG) await window.apiCMG("mi_foto",{foto:src});
    p.foto=src; if(window.cmgMarcar) window.cmgMarcar("personal",p);
    toast("¡Listo! Tu foto ya se ve en el sitio de reservas"); render();
  }catch(e){ toast(e.message||"No se pudo subir la foto. Intenta con otra imagen."); }
}
micuenta = (orig => function(){
  orig(); const adm=esAdmin(), quien=adm?(S.mcPro||(S.personal.find(p=>!p.baja&&(p.servs.length||baseDe(p)>0))||{}).id):S.user, yo=quien&&pro(quien), head=$("#main .head");
  if(!yo||!head||!$("#main .kpis")) return;
  if(!adm){ const h=head.querySelector("h1"); if(h) h.textContent="Mi perfil"; head.insertAdjacentHTML("afterend", perfilHTML(yo)); }
  ($("#main .mc-perfil")||head).insertAdjacentHTML("afterend", misCitasHTML(quien));
})(micuenta);

/* ============ resumen ============ */
function resumen(){
  const c = calcMes();
  const mes = MESES[NOW.getMonth()];
  const hoy = S.turnos.filter(t=>t.fecha===HOY && t.estado!=="cancelado").sort((a,b)=>a.hora.localeCompare(b.hora));
  const cajaHoy = ingresosDia(HOY);
  const alertas = S.productos.filter(p=>p.stock<p.min);
  const pend = hoy.filter(t=>t.estado==="pendiente").length;
  const en7 = addDias(HOY,7);
  const proximas = cuentasPendientes().filter(x=>x.vence<=en7).sort((a,b)=>a.vence.localeCompare(b.vence));
  const totProx = proximas.reduce((a,x)=>a+x.monto,0);
  const y=NOW.getFullYear(), m=NOW.getMonth(), tot=new Date(y,m+1,0).getDate();
  const porDia = []; for(let d=1; d<=tot; d++){ const f=ymd(new Date(y,m,d)); const v = S.turnos.filter(t=>t.fecha===f && t.estado==="realizado").reduce((a,t)=>a+t.precio,0) + S.ventas.filter(x=>x.fecha===f).reduce((a,x)=>a+x.precio*x.cant,0); porDia.push({d, v, dom:new Date(y,m,d).getDay()===0, fut:d>NOW.getDate()}); }
  const max = Math.max(...porDia.map(x=>x.v),1);

  $("#main").innerHTML = `
  <div class="head"><div><h1>${cap(fechaLarga(HOY))}</h1><div class="sub">Lo que pasa hoy en el salón.</div></div>
    <div class="row">${puedeCobrar()?`<button class="btn" onclick="venderProducto()">Vender producto</button>`:""}<button class="btn dark" onclick="nuevoTurno()">Nueva cita</button></div></div>

  <div class="kpis">
    <button class="kpi clk" onclick="detalleCobrado(HOY,HOY,'Cobrado hoy')"><div class="l">Cobrado hoy</div><div class="v">${fmt(cajaHoy)}</div><div class="d">${hoy.filter(t=>t.estado==="realizado").length} servicios${S.ventas.filter(v=>v.fecha===HOY).length?" y "+S.ventas.filter(v=>v.fecha===HOY).length+" productos":""}</div></button>
    <button class="kpi clk" onclick="S.semana=lunes(HOY);go('turnos')"><div class="l">Turnos de hoy</div><div class="v">${hoy.length}</div><div class="d">${hoy.filter(t=>t.estado==="realizado").length} atendidos${pend ? ", "+pend+" sin confirmar" : ""}</div></button>
    <button class="kpi clk" onclick="detalleCobrado(HOY.slice(0,7)+'-01',HOY,'Cobrado en el mes')"><div class="l">Vendido en el mes</div><div class="v">${fmt(c.ing)}</div><div class="d">del 1 al ${NOW.getDate()} de ${mes} · ver lo cobrado</div></button>
    <button class="kpi clk" onclick="go('porpagar')"><div class="l">Pagos de esta semana</div><div class="v">${fmt(totProx)}</div><div class="d">${proximas.length} ${proximas.length===1?"pago":"pagos"}${proximas.filter(x=>x.vence<HOY).length?`, ${proximas.filter(x=>x.vence<HOY).length} ya vencido${proximas.filter(x=>x.vence<HOY).length>1?"s":""}`:""}</div></button>
  </div>

  <div class="grid2">
    <div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:4px"><h2 style="margin:0">Turnos de hoy${hoy.filter(t=>t.llego&&(t.estado==="confirmado"||t.estado==="pendiente")).length?` <span class="chip llego" style="vertical-align:2px">${hoy.filter(t=>t.llego&&(t.estado==="confirmado"||t.estado==="pendiente")).length} en el salón</span>`:""}</h2><button class="btn sm ghost" onclick="go('turnos')">Abrir agenda</button></div>
      ${hoy.length ? hoy.map(t=>`<div class="list-item" style="cursor:pointer" onclick="verTurno('${t.id}')"><div class="t">${t.hora}</div><span class="pdot" style="background:${pro(t.proId).color}"></span><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)} con ${nombresPros(t)}</small>${chipLlegada(t)?`<div style="margin-top:3px">${chipLlegada(t)}</div>`:""}</div>${botonesLlegada(t)||chipEstado(t.estado)}</div>`).join("") : '<p class="muted">No hay turnos para hoy.</p>'}
    </div>
    <div class="stack">
      ${(()=>{ const l=S.turnos.filter(senaAVerificar), gv=S.giftcards.filter(g=>g.estado==="verificar"); return l.length||gv.length?`<div class="panel falta"><h2>Pagos para verificar (${l.length+gv.length})</h2>${gv.map(g=>`<div class="list-item"><div class="grow"><b>Gift card para ${esc(g.para)}</b><small>${fmt(g.monto)} · de ${esc(g.de||"–")}</small></div><button class="btn sm dark" onclick="verCompGC('${g.id}')">Ver comprobante</button></div>`).join("")}<p class="muted" style="margin:-6px 0 6px;font-size:13.5px">Revisa que la transferencia esté en la cuenta y confirma el turno.</p>${l.map(t=>`<div class="list-item"><div class="grow"><b>${esc(t.cliente)}</b><small>${fmt(t.sena.monto)} · turno del ${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1} a las ${t.hora}</small></div><button class="btn sm dark" onclick="verComprobante('${t.id}')">Ver comprobante</button></div>`).join("")}</div>`:""; })()}
      ${panelEscribir()}
      <div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:4px"><h2 style="margin:0">Próximos pagos</h2><button class="btn sm ghost" onclick="go('porpagar')">Ver todo</button></div>
        ${proximas.length ? proximas.map(x=>`<div class="list-item"><div class="grow"><b>${esc(x.prov)}</b><small>${esc(x.desc)}</small></div><div style="text-align:right"><b>${fmt(x.monto)}</b><div>${chipVence(x.vence)}</div></div></div>`).join("") : '<p class="muted">No hay pagos en los próximos 7 días.</p>'}
      </div>
      <div class="panel"><h2>Reponer stock</h2>
        ${alertas.length ? alertas.map(p=>`<div class="list-item"><div class="grow"><b>${esc(p.nombre)}</b><small>Quedan ${p.stock}, el mínimo es ${p.min}</small></div>${chipTipo(p.cat)}</div>`).join("") : '<p class="muted">Todo el stock está por encima del mínimo.</p>'}
      </div>
      ${panelSemana()}
    </div>
  </div>`;
}
function cobradoDia(f){ return ingresosDia(f); }
function panelSemana(){
  const lun=lunes(HOY);
  const dias=Array.from({length:6},(_,i)=>{ const f=addDias(lun,i), fp=addDias(f,-7); const fut=f>HOY;
    return {f, d:parse(f), v:fut?0:cobradoDia(f), vp:cobradoDia(fp), fut, hoy:f===HOY,
      agenda:S.turnos.filter(t=>t.fecha===f&&t.estado!=="cancelado").length}; });
  const max=Math.max(...dias.map(x=>Math.max(x.v,x.vp)),1);
  const hasta=dias.filter(x=>!x.fut), tot=hasta.reduce((a,x)=>a+x.v,0), totp=hasta.reduce((a,x)=>a+x.vp,0);
  const dif=totp?(tot-totp)/totp:0;
  const y=NOW.getFullYear(), m=NOW.getMonth();
  let mejor=null; for(let d=1; d<=NOW.getDate(); d++){ const f=ymd(new Date(y,m,d)); const v=cobradoDia(f); if(!mejor||v>mejor.v) mejor={f,v}; }
  const diasTrab=diasHabiles().pas, prom=calcMes().ing/Math.max(diasTrab,1);
  return `<div class="panel"><h2>¿Cómo viene la semana?</h2>
    <p class="sem-res">Esta semana llevan <b>${fmt(tot)}</b> cobrados. ${totp?`La semana pasada, a esta altura, llevaban ${fmt(totp)}: <b class="${dif>=0?"pos":"neg"}">${dif>=0?"vienen "+Math.round(dif*100)+"% mejor":"vienen "+Math.round(-dif*100)+"% abajo"}</b>.`:""}</p>
    <div class="sem">${dias.map(x=>`<button class="sem-row ${x.hoy?"hoy":""}" ${x.fut?"disabled":`onclick="S.fechaCaja='${x.f}';go('caja')"`} title="${x.fut?"":"Ver la caja de ese día"}">
      <span class="sem-d">${cap(DIAS[x.d.getDay()].slice(0,3))} ${x.d.getDate()}${x.hoy?"<small>hoy</small>":""}</span>
      <span class="sem-bars">
        ${x.fut?`<span class="sem-fut">${x.agenda} ${x.agenda===1?"turno agendado":"turnos agendados"}</span>`:`<span class="sb now"><i style="width:${x.v/max*100}%"></i><em>${fmt(x.v)}</em></span>`}
        <span class="sb prev"><i style="width:${x.vp/max*100}%"></i><em>${fmt(x.vp)}</em></span>
      </span></button>`).join("")}</div>
    <div class="sem-leg"><span><i class="c1"></i>Esta semana</span><span><i class="c2"></i>Semana pasada, mismo día</span></div>
    <p class="note" style="margin-top:10px">Este mes cobran en promedio ${fmt(prom)} por día. El mejor día fue el ${fechaLarga(mejor.f)}, con ${fmt(mejor.v)}. Toca un día para ver su caja.</p>
  </div>`;
}
function chipEstado(e){ const map={pendiente:["pend","Sin confirmar"],confirmado:["conf","Confirmado"],porcobrar:["cobrar","Falta cobrar"],realizado:["real","Cobrado"],cancelado:["canc","Cancelado"],ausente:["aus","No vino"]}; return `<span class="chip ${map[e][0]}">${map[e][1]}</span>`; }

/* ============ turnos (semana) ============ */
function cardTurnoHTML(t){
        const p=pro(t.proId), sv=serv(t.servId);
  return `<button class="wcard ${t.estado}" onclick="verTurno('${t.id}')" style="--pc:${p.color}">
          <div class="wc-top"><span class="wc-h" title="Hasta las ${hm(mins(t.hora)+t.dur)}">${t.hora}</span>${senaAVerificar(t)?'<span class="chip pend">Verificar anticipo</span>':t.estado==="ausente"?'<span class="chip aus">No vino</span>':t.estado==="porcobrar"?'<span class="chip cobrar">Falta cobrar</span>':t.estado==="pendiente"?'<span class="chip pend">Pendiente</span>':t.estado==="realizado"?'<span class="wc-ok">Cobrado</span>':t.estado==="cancelado"?'<span class="chip canc">Cancelado</span>':""}</div>
          <b>${esc(t.cliente)}</b>${chipLlegada(t)?`<div style="margin:2px 0">${chipLlegada(t)}</div>`:""}
          <div class="wc-s" title="${nombresServ(t)}">${nombresServ(t)}${its(t).length===1?` · ${t.dur>=60?(t.dur/60+" h").replace(".",","):t.dur+" min"}`:""}</div>
          ${its(t).length===1&&sv.pose&&t.estado!=="realizado"&&t.estado!=="cancelado"?`<div class="wc-pose">Pose ${hm(mins(t.hora)+sv.pose.desde)} a ${hm(mins(t.hora)+sv.pose.desde+sv.pose.dur)}: ${p.nombre} libre</div>`:""}
          <div class="wc-p">${prosDe(t).map(q=>`<span class="pdot" style="background:${q.color}"></span>`).join("")}${prosDe(t).every(q=>q.id===SIN)?"<i>Sin asignar</i>":nombresPros(t).replace("quien esté disponible","sin asignar")}${t.origen==="Online"?' <em>Online</em>':""}${t.sobreturno?' <em>Sobreturno</em>':""}</div>
        </button>`;
}
function extrasDiaHTML(f, fp){ const d=parse(f);
  return `${S.bloqueos.filter(b=>f>=b.desde&&f<=b.hasta&&(fp==="todas"||!b.proId||b.proId===fp)).map(b=>`<div class="wblock ${b.proId?"":"salon"}" style="${b.proId?"--pc:"+pro(b.proId).color:""}"><b>${b.proId?pro(b.proId).nombre:"Salón cerrado"}</b><span>${esc(b.motivo)}${b.todoDia?"":` · ${hm(b.hIni)} a ${b.hFin>=1440?"cierre":hm(b.hFin)}`}</span>${esAdmin()?`<button onclick="quitarBloqueo('${b.id}')" aria-label="Quitar bloqueo">×</button>`:""}</div>`).join("")}${fp!=="todas"&&pro(fp)&&!(pro(fp).horario||{})[d.getDay()]?'<div class="wblock off"><b>No trabaja este día</b></div>':""}`;
}

/* ---------- agenda en el celular: tira de días + lista del día elegido ---------- */
const esMovil = () => matchMedia("(max-width:760px)").matches;
function menuTurnos(){
  const esp=S.espera.filter(e=>e.estado==="esperando").length;
  const it=(ic,l,fn)=>`<button class="m-item" onclick="${fn}"><span class="m-ic">${ic}</span>${l}</button>`;
  openModal(`<h3>Más opciones</h3><div class="m-lista">
    ${it("💬","Recordatorios de mañana","recordatorios()")}
    ${it("⏳",`Lista de espera${esp?` (${esp})`:""}`,"listaEspera()")}
    ${it("🔎","Buscar reserva por código","buscarCodigo()")}
    ${it("⛔","Bloquear horario","bloquearHorario()")}
    ${it("▦","Ver por profesional (columnas)","closeModal();S.vistaAgenda='dia';S.movilCols=true;render()")}
    <a class="m-item" href="/" target="_blank" rel="noopener" onclick="closeModal()"><span class="m-ic">↗</span>Ver turnero de clientas</a>
    ${esAdmin()?it("🗑","Borrar turnos de prueba","borrarTurnosPrueba()"):""}
  </div><div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
function turnosMovil(){
  const dias=Array.from({length:6},(_,i)=>addDias(S.semana,i));
  if(!dias.includes(S.diaAgenda)) S.diaAgenda = dias.includes(HOY) ? HOY : dias[0];
  const sel=S.diaAgenda, area=S.filtroArea||"", fp=S.filtroPro, fe=S.filtroEstado||"todos";
  const pros=S.personal.filter(p=>p.servs.length && proEnArea(p,area));
  const EST=[["todos","Todos"],["pendiente","Sin confirmar"],["sena","Verificar anticipo"],["confirmado","Confirmados"],["porcobrar","Falta cobrar"],["realizado","Cobrados"],["ausente","No vinieron"],["cancelado","Cancelados"]];
  const cumple=(t,k)=>k==="todos"?true:k==="sena"?senaAVerificar(t):k==="pendiente"?t.estado==="pendiente"&&!senaAVerificar(t):t.estado===k;
  const filtro=t=>(fp==="todas"||tieneA(t,fp)) && turnoEnArea(t,area) && cumple(t,fe);
  const delDia=f=>S.turnos.filter(t=>t.fecha===f && filtro(t));
  const d0=parse(dias[0]), d5=parse(dias[5]);
  const mes = d0.getMonth()===d5.getMonth() ? cap(MESES[d0.getMonth()]) : cap(MESES[d0.getMonth()]).slice(0,3)+" – "+cap(MESES[d5.getMonth()]).slice(0,3);
  const lista=delDia(sel).sort((a,b)=>a.hora.localeCompare(b.hora)), activos=lista.filter(t=>t.estado!=="cancelado");
  let ahoraPuesto = sel!==HOY || NOW_MIN<APERTURA || NOW_MIN>=CIERRE;
  const items=lista.map(t=>{ let pre=""; if(!ahoraPuesto && mins(t.hora)>=NOW_MIN){ pre=`<div class="ahora"><span>Ahora, ${hm(NOW_MIN)}</span></div>`; ahoraPuesto=true; } return pre+cardTurnoHTML(t); }).join("");
  const mover=n=>`S.semana=addDias(S.semana,${7*n});S.diaAgenda=addDias(S.diaAgenda,${7*n});render()`;
  $("#main").innerHTML = `
  <div class="mt-head"><h1>Agenda</h1><button class="mt-mas" onclick="menuTurnos()" aria-label="Más opciones">•••</button></div>
  <div class="mt-sem">
    <div class="mt-mes"><button onclick="${mover(-1)}" aria-label="Semana anterior">‹</button><b>${mes} ${d5.getFullYear()}</b>${dias.includes(HOY)?"":`<button class="mt-hoy" onclick="S.semana=lunes(HOY);S.diaAgenda=HOY;render()">Hoy</button>`}<button onclick="${mover(1)}" aria-label="Semana siguiente">›</button></div>
    <div class="mt-dias">${dias.map(f=>{ const d=parse(f), n=delDia(f).filter(t=>t.estado!=="cancelado").length;
      return `<button class="mt-d ${f===sel?"on":""} ${f===HOY?"hoy":""}" onclick="S.diaAgenda='${f}';render()"><span>${DIAS[d.getDay()].slice(0,3)}</span><b>${d.getDate()}</b><i>${n||""}</i></button>`; }).join("")}</div>
  </div>
  <div class="mt-filtros">
    <select aria-label="Profesional" onchange="S.filtroPro=this.value;render()"><option value="todas">Todo el equipo</option>${pros.map(p=>`<option value="${p.id}" ${fp===p.id?"selected":""}>${p.id===S.user?"Mis citas":esc(p.nombre)}</option>`).join("")}</select>
    <select aria-label="Estado" onchange="S.filtroEstado=this.value;render()">${EST.map(([k,l])=>`<option value="${k}" ${fe===k?"selected":""}>${l}</option>`).join("")}</select>
    ${areasUsadas().length>1?`<select aria-label="Área" onchange="S.filtroArea=this.value;render()"><option value="">Todas las áreas</option>${areasUsadas().map(a=>`<option ${area===a?"selected":""}>${a}</option>`).join("")}</select>`:""}
  </div>
  <div class="mt-dia-t"><b>${cap(fechaLarga(sel))}</b><span>${activos.length?activos.length+(activos.length===1?" turno":" turnos"):"Sin turnos"}</span></div>
  <div class="wday-b mt-lista">${extrasDiaHTML(sel,fp)}${items||'<p class="mt-vacio">No hay turnos este día.<br>Toca <b>+ Nueva cita</b> para agendar.</p>'}${!ahoraPuesto?`<div class="ahora"><span>Ahora, ${hm(NOW_MIN)}</span></div>`:""}</div>`;
}
function turnos(){
  const lun = S.semana;
  const dias = Array.from({length:6},(_,i)=>addDias(lun,i));
  const slots = (CIERRE-APERTURA)/30, H = 40;
  const area = S.filtroArea||"";
  const pros = S.personal.filter(p=>p.servs.length && proEnArea(p,area));
  const fp = S.filtroPro;
  const deSemana = S.turnos.filter(t=>t.fecha>=dias[0] && t.fecha<=dias[5]);
  const porPro = deSemana.filter(t=>(fp==="todas"||tieneA(t,fp)) && turnoEnArea(t,area));
  const fe = S.filtroEstado||"todos";
  const EST = [["todos","Todos"],["pendiente","Sin confirmar"],["sena","Verificar anticipo"],["confirmado","Confirmados"],["porcobrar","Falta cobrar"],["realizado","Cobrados"],["ausente","No vinieron"],["cancelado","Cancelados"]];
  const cumple = (t,k) => k==="todos" ? true : k==="sena" ? senaAVerificar(t) : k==="pendiente" ? t.estado==="pendiente" && !senaAVerificar(t) : t.estado===k;
  const visibles = porPro.filter(t=>cumple(t,fe));
  const pendientes = visibles.filter(t=>t.estado==="pendiente").length;
  const d0=parse(dias[0]), d5=parse(dias[5]);
  const rango = d0.getMonth()===d5.getMonth() ? `${d0.getDate()} al ${d5.getDate()} de ${MESES[d5.getMonth()]}` : `${d0.getDate()} de ${MESES[d0.getMonth()]} al ${d5.getDate()} de ${MESES[d5.getMonth()]}`;
  const estaSemana = lun===lunes(HOY);

  $("#main").innerHTML = `
  <div class="head"><div><h1>Agenda</h1><div class="sub">Semana del ${rango} · ${visibles.filter(t=>t.estado!=="cancelado").length} turnos${pendientes?", "+pendientes+" sin confirmar":""}</div></div>
    <div class="row">
      ${S.vistaAgenda==="mes"?"":`<button class="btn sm" onclick="moverSemana(-1)">Semana anterior</button>
      ${estaSemana?"":'<button class="btn sm" onclick="S.semana=lunes(HOY);render()">Esta semana</button>'}
      <button class="btn sm" onclick="moverSemana(1)">Semana siguiente</button>`}
      ${window.MODO==="sistema"?`<a class="btn sm" href="/" target="_blank" rel="noopener" style="text-decoration:none">Ver turnero de clientas ↗</a>`:`<button class="btn sm" onclick="abrirTurnero()">Ver turnero de clientas</button>`}
      <button class="btn sm wa" onclick="recordatorios()">Recordatorios de mañana</button>
      <button class="btn sm" onclick="listaEspera()">Lista de espera${S.espera.filter(e=>e.estado==="esperando").length?` (${S.espera.filter(e=>e.estado==="esperando").length})`:""}</button>
      <button class="btn sm" onclick="buscarCodigo()">Buscar por código</button>
      <button class="btn sm" onclick="bloquearHorario()">Bloquear horario</button>
      ${esAdmin()?`<button class="btn sm" onclick="borrarTurnosPrueba()">Borrar turnos de prueba</button>`:""}
      ${puedeCobrar()?`<button class="btn sm" onclick="venderProducto()">Vender producto</button>`:""}<button class="btn dark sm" onclick="nuevoTurno()">Nueva cita</button>
    </div></div>
  <div class="pb-buscar tq-buscar"><input id="tq" type="search" placeholder="Busca una clienta por nombre" value="${esc(S.tq||"")}" oninput="S.tq=this.value;buscarTurnosCli()" aria-label="Buscar clienta"></div>
  <div id="tq-res"></div>
  <div class="row" style="justify-content:space-between;margin-bottom:10px;gap:8px">
    <div class="seg">${[["semana","Semana"],["dia","Día"],["mes","Mes"]].map(([k,l])=>`<button class="${(S.vistaAgenda||"semana")===k?"on":""}" onclick="S.vistaAgenda='${k}';if('${k}'==='dia'&&!S.diaAgenda)S.diaAgenda=HOY;if('${k}'==='mes'&&!S.mesAg)S.mesAg=HOY.slice(0,7);render()">${l}</button>`).join("")}</div>
    ${areasUsadas().length>1?`<div class="seg">${[["","Todas las áreas"],...areasUsadas().map(a=>[a,a])].map(([k,l])=>`<button class="${area===k?"on":""}" onclick="S.filtroArea='${k}';render()">${l}</button>`).join("")}</div>`:""}
  </div>
  <div class="fchips est">${EST.map(([k,l])=>{ const n=porPro.filter(t=>cumple(t,k)).length; return (k==="todos"||n)?`<button class="${fe===k?"on":""}" onclick="S.filtroEstado='${k}';render()">${l}<small>${n}</small></button>`:""; }).join("")}</div>
  <div class="fchips">
    <button class="${fp==="todas"?"on":""}" onclick="S.filtroPro='todas';render()">Todo el equipo</button>
    ${pros.map(p=>`<button class="${fp===p.id?"on":""}" onclick="S.filtroPro='${p.id}';render()"><span class="pdot" style="background:${p.color}"></span>${p.id===S.user?"Mis citas":p.nombre}<small>${deSemana.filter(t=>tieneA(t,p.id)&&t.estado!=="cancelado").length}</small></button>`).join("")}
  </div>
  <div class="wlist">
    ${dias.map(f=>{
      const d=parse(f); const lista=visibles.filter(t=>t.fecha===f).sort((a,b)=>a.hora.localeCompare(b.hora));
      const activos=lista.filter(t=>t.estado!=="cancelado");
      let ahoraPuesto = f!==HOY || NOW_MIN<APERTURA || NOW_MIN>=CIERRE;
      const items = lista.map(t=>{
        let pre="";
        if(!ahoraPuesto && mins(t.hora)>=NOW_MIN){ pre=`<div class="ahora"><span>Ahora, ${hm(NOW_MIN)}</span></div>`; ahoraPuesto=true; }
        return pre+cardTurnoHTML(t); }).join("");
      return `<div class="wday ${f===HOY?"hoy":""}">
        <div class="wday-h"><span>${cap(DIAS[d.getDay()])}</span><b>${d.getDate()}</b><small>${activos.length?activos.length+(activos.length===1?" turno":" turnos"):"Sin turnos"}</small></div>
        <div class="wday-b">${extrasDiaHTML(f,fp)}${items || '<p class="muted" style="font-size:13px;padding:6px 2px">Libre</p>'}${!ahoraPuesto?`<div class="ahora"><span>Ahora, ${hm(NOW_MIN)}</span></div>`:""}</div>
      </div>`; }).join("")}
  </div>
  <p class="note">Cada color es una profesional. Toca un turno para confirmarlo por WhatsApp, cobrarlo o cancelarlo. Los que llegan del turnero online entran como "sin confirmar".</p>`;
  if(S.vistaAgenda==="dia"){ const w=document.querySelector(".wlist"); if(w) w.outerHTML=vistaDia(); const est=document.querySelector(".fchips.est"); if(est) est.style.display="none"; }
  if(S.vistaAgenda==="mes"){ const w=document.querySelector(".wlist"); if(w) w.outerHTML=vistaMes(); const sb=document.querySelector(".head .sub"); if(sb) sb.textContent=""; const est=document.querySelector(".fchips.est"); if(est) est.style.display="none"; const nt=document.querySelector("#main > .note"); if(nt) nt.style.display="none"; }
  if(S.tq) buscarTurnosCli();
}
/* ---------- agenda del mes: calendario con la cantidad de turnos de cada día ---------- */
function mesAgMover(n){ const [a,m]=(S.mesAg||HOY.slice(0,7)).split("-").map(Number), d=new Date(a,m-1+n,1); S.mesAg=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; render(); }
function mesAgDia(f){ S.diaAgenda=f; S.semana=lunes(f); S.vistaAgenda="dia"; render(); }
function vistaMes(){
  const ym=S.mesAg||HOY.slice(0,7), [a,m]=ym.split("-").map(Number), area=S.filtroArea||"", fp=S.filtroPro, fe=S.filtroEstado||"todos";
  const cumple=(t,k)=>k==="todos"?true:k==="sena"?senaAVerificar(t):k==="pendiente"?t.estado==="pendiente"&&!senaAVerificar(t):t.estado===k;
  const cuenta={}; let total=0;
  S.turnos.forEach(t=>{ if(!t.fecha||t.fecha.slice(0,7)!==ym||t.estado==="cancelado") return; if(!((fp==="todas"||tieneA(t,fp))&&turnoEnArea(t,area)&&cumple(t,fe))) return;
    const c=cuenta[t.fecha]=cuenta[t.fecha]||{n:0,pend:0,cobrar:0}; c.n++; total++; if(t.estado==="pendiente") c.pend++; if(t.estado==="porcobrar") c.cobrar++; });
  const max=Math.max(1,...Object.values(cuenta).map(c=>c.n));
  const ini=lunes(`${ym}-01`), ultimo=`${ym}-${String(new Date(a,m,0).getDate()).padStart(2,"0")}`;
  const semanas=[]; for(let l=ini; l<=ultimo; l=addDias(l,7)) semanas.push(Array.from({length:6},(_,i)=>addDias(l,i)));
  return `<div class="mes-ag">
    <div class="mes-nav"><button onclick="mesAgMover(-1)" aria-label="Mes anterior">‹</button><b>${cap(MESES[m-1])} ${a}</b>${ym===HOY.slice(0,7)?"":`<button class="mes-hoy" onclick="S.mesAg=HOY.slice(0,7);render()">Hoy</button>`}<button onclick="mesAgMover(1)" aria-label="Mes siguiente">›</button></div>
    <div class="mes-sub">${total} ${total===1?"turno":"turnos"} en el mes · toca un día para verlo</div>
    <div class="mes-g"><div class="mes-cab">${["Lun","Mar","Mié","Jue","Vie","Sáb"].map(x=>`<span>${x}</span>`).join("")}</div>
    ${semanas.map(sem=>`<div class="mes-s">${sem.map(f=>{ const d=parse(f), fuera=f.slice(0,7)!==ym, c=cuenta[f], nv=c?Math.max(1,Math.ceil(c.n/max*4)):0;
      return `<button type="button" class="mes-d ${fuera?"fuera":""} ${f===HOY?"hoy":""} ${c?"n"+nv:""}" onclick="mesAgDia('${f}')" aria-label="${cap(fechaLarga(f))}${c?`, ${c.n} turnos`:", sin turnos"}"><b>${d.getDate()}</b>${c?`<span class="mes-n">${c.n}</span>${c.pend||c.cobrar?`<i class="mes-av" title="Hay turnos sin confirmar o sin cobrar"></i>`:""}`:""}</button>`; }).join("")}</div>`).join("")}</div>
    <p class="note" style="margin-top:10px">El punto rojo marca días con turnos sin confirmar o sin cobrar.</p>
  </div>`;
}
function acomodar(lista){
  const ts = lista.slice().sort((a,b)=>mins(a.hora)-mins(b.hora) || b.dur-a.dur);
  let grupo=[], fin=-1, carriles=[];
  const cerrar = () => { grupo.forEach(t=>t._n=carriles.length); grupo=[]; carriles=[]; };
  for(const t of ts){
    const ini=mins(t.hora);
    if(ini>=fin && grupo.length) cerrar();
    let l = carriles.findIndex(e=>e<=ini);
    if(l===-1){ l=carriles.length; carriles.push(0); }
    carriles[l]=ini+t.dur; t._l=l; grupo.push(t); fin=Math.max(fin,ini+t.dur);
  }
  if(grupo.length) cerrar();
  return ts;
}
function moverSemana(n){ S.semana=addDias(S.semana,7*n); render(); }
/* ============ turnos: varios servicios y comanda ============ */
function its(t){ if(!t.items) t.items=[{servId:t.servId, proId:t.proId, precio:t.precio, ini:0, dur:t.dur}]; return t.items; }
function nombresServ(t){ return its(t).map(i=>serv(i.servId).nombre).join(" + "); }
function prosDe(t){ return [...new Set(its(t).map(i=>i.proId))].map(pro); }
function nombresPros(t){ const n=prosDe(t).map(p=>p.id===SIN?"quien esté disponible":p.nombre); return n.length>1 ? n.slice(0,-1).join(", ")+" y "+n[n.length-1] : n[0]; }
function tieneA(t, proId){ return its(t).some(i=>i.proId===proId); }
function sincronizar(t){ const l=its(t); t.servId=l[0].servId; t.proId=l[0].proId; t.precio=l.reduce((a,i)=>a+(+i.precio||0),0); }
/* productos que se llevó la clienta en este turno: si ya se cobró, son las ventas del turno; si no, lo que quedó cargado en la comanda */
function prodsTurno(t){
  if(t.estado==="realizado") return S.ventas.filter(v=>v.turnoId===t.id&&prod(v.prodId)).map(v=>({nombre:prod(v.prodId).nombre, cant:v.cant, monto:v.precio*v.cant}));
  return (t.cmdProds||[]).filter(x=>prod(x.prodId)).map(x=>({nombre:prod(x.prodId).nombre, cant:x.cant, monto:prod(x.prodId).precio*x.cant}));
}
const totProdsT = t => prodsTurno(t).reduce((a,x)=>a+x.monto,0);
const puedeEditarFormula = t => t.estado==="realizado" && (puedeCobrar() || tieneA(t,S.user));
function verTurno(id){
  const t = S.turnos.find(x=>x.id===id);
  const cambio = t.agendado && JSON.stringify(t.agendado.map(i=>i.servId+i.precio))!==JSON.stringify(its(t).map(i=>i.servId+i.precio));
  openModal(`<h3>${esc(t.cliente)}${t.canje||canjeDe(t)?' <span class="chip pend" style="vertical-align:4px">Canje Nifty</span>':""}</h3>${t.consultaPrecio&&t.estado!=="realizado"&&t.estado!=="cancelado"?`<p class="cmd-alerta amarilla"><b>Precio a consultar.</b> La clienta reservó con anticipo fija y tiene que mandar la foto de su pelo para estimar el precio. ${(S.galeria||[]).some(f=>f.turno===t.id)||t.foto?"La foto ya está cargada en el turno.":"Todavía no hay foto cargada."} Pasale el valor por WhatsApp antes del turno.</p>`:""}${codigoReserva(t)?`<div class="cod-res">Código de reserva <b>${codigoReserva(t)}</b></div>`:""}
    <div class="kv"><span>Cuándo</span><div>${cap(fechaLarga(t.fecha))}, ${t.hora} a ${hm(mins(t.hora)+t.dur)}${separado(t)?`<br><small class="muted">${cap(horasServTxt(t))}</small>`:""}</div><span>Reservó por</span><div>${t.origen}${t.viene?` · ${esc(t.viene)}`:""}${t.sobreturno?` <span class="chip alert">Sobreturno</span>`:""}</div>${t.llego?`<span>Llegada</span><div>${t.llego}${t.tarde>10?` <span class="chip alert">${t.tarde} min tarde</span>`:""}${t.enCurso?` · empezó ${t.enCurso}`:""}</div>`:""}${t.largo?`<span>Largo de pelo</span><div>${cap(t.largo)} (según la clienta)</div>`:""}${t.email&&veContacto()?`<span>Mail</span><div>${esc(t.email)}</div>`:""}${(t.estado==="pendiente"||t.estado==="confirmado"||t.estado==="porcobrar")&&(necesitaTest(t)||testReaccion(t))?`<span>Prueba de alergia</span><div>${testReaccion(t)?'<span class="chip alert">Tuvo reacción: no aplicar tintura</span>':`<span class="chip alert">Falta</span> <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="registrarTest('${(cliDe(t)||{}).id}','turno','${t.id}')">Registrar</button><div class="muted" style="font-size:12.5px">Hacela al menos 48 h antes del color.</div>`}</div>`:""}${t.origen==="Online"&&pideTrat(t)?`<span>Últimos tratamientos</span><div>${t.tratPrev&&t.tratPrev.length?esc(t.tratPrev.join(", ")):"No indicó"}${t.tratNota?`<div class="muted" style="font-size:13px">"${esc(t.tratNota)}"</div>`:""}</div><span>Foto del pelo</span><div>${t.foto?'<span class="chip real">Recibida</span>':`<span class="chip pend">Pendiente</span> <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="S.turnos.find(x=>x.id==='${t.id}').foto=true;verTurno('${t.id}')">Marcar recibida</button>`}</div>`:""}<span>Estado</span><div>${chipEstado(t.estado)}${t.estado==="realizado"?" · "+pagosDe(t).map(p=>p.medio+(pagosDe(t).length>1?" "+fmt(p.monto):"")).join(", "):""}</div>${t.sena&&senaAVerificar(t)?`<span>Anticipo</span><div><span class="chip pend">Verificar transferencia</span> ${fmt(t.sena.monto)} <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="verComprobante('${t.id}')">Ver comprobante</button></div>`:t.sena?`<span>Anticipo</span><div>${t.sena.pagada?`<span class="chip real">Pagada</span> ${fmt(t.sena.monto)} por ${t.sena.medio} el ${parse(t.sena.fecha).getDate()}/${parse(t.sena.fecha).getMonth()+1}${t.sena.calculada&&t.sena.calculada!==t.sena.monto?` <small class="muted">(el sistema había calculado ${fmt(t.sena.calculada)})</small>`:""}${puedeModificarTurnos()&&t.estado!=="realizado"&&t.sena.medio!=="Crédito a favor"?` <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="corregirSena('${t.id}')">Corregir monto</button>`:""}`:'<span class="chip pend">Sin pagar</span>'}</div>`:""}${veContacto()||rolActual()==="recepcion"?`<span>WhatsApp</span><div>${veContacto()?esc(telLindo(t.tel)||"Sin cargar"):""}${t.telMal||(veContacto()&&!/^549\d{10}$/.test(t.tel||""))?' <span class="chip alert">Número incompleto</span>':""}${t.origen==="Online"?(t.waVerif?' <span class="chip real">✓ Verificado</span>':` <span class="chip pend">Sin verificar</span> <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="marcarWaVerif('${t.id}')">Marcar verificado</button>`):""} <button class="back" style="margin:0 0 0 6px;color:var(--caramel)" onclick="corregirTel('${t.id}')">Corregir</button></div>`:""}</div>
    <h2 style="font-size:14px;margin-bottom:4px">${t.estado==="realizado"?"Lo que se hizo":"Servicios agendados"}</h2>
    ${its(t).map((i,k)=>`<div class="list-item"><span class="pdot" style="background:${pro(i.proId).color}"></span><div class="grow"><b>${serv(i.servId).nombre}</b>${i.proId===SIN&&editable(t)&&puedeModificarTurnos()?`<select class="inl asig" aria-label="Quién lo hace" onchange="asignarPro('${t.id}',${k},this.value)"><option value="" selected>Sin asignar · elige quién lo hace</option>${(()=>{ const ok=sugerirPro(t,k); return prosPara(i.servId).map(p=>`<option value="${p.id}">${p.nombre}${ok.includes(p.id)?" (libre)":" (ocupada)"}</option>`).join(""); })()}</select>`:`<small>con ${pro(i.proId).nombre}</small>`}</div><span style="font-variant-numeric:tabular-nums">${fmt(i.precio)}</span></div>`).join("")}
    ${prodsTurno(t).length?`<h2 style="font-size:14px;margin:12px 0 4px">${t.estado==="realizado"?"Productos que se llevó":"Productos para cobrar"}</h2>${prodsTurno(t).map(x=>`<div class="list-item"><div class="grow"><b>${esc(x.nombre)}</b>${x.cant>1?`<small>x${x.cant}</small>`:""}</div><span style="font-variant-numeric:tabular-nums">${fmt(x.monto)}</span></div>`).join("")}`:""}
    <div class="list-item"><div class="grow"><b>${t.estado==="realizado"?"Total cobrado":"Total aproximado"}</b>${prodsTurno(t).length?`<small>Servicios ${fmt(t.precio)} + productos ${fmt(totProdsT(t))}</small>`:""}</div><b>${fmt(t.precio+totProdsT(t))}</b></div>
    ${+t.deuda>0?`<div class="list-item"><div class="grow"><b style="color:var(--alert)">${deudaSaldo(t)>0?"Saldo pendiente":"Cuenta saldada"}</b><small>Quedó debiendo ${fmt(t.deuda)} al cobrar${(t.cobrosDeuda||[]).map(x=>`<br>${fCorta(x.fecha)} · pagó ${fmt(x.monto)} con ${esc(medioN(x.medio))}${puedeCobrar()?` <button class="back" style="margin:0;font-size:12px" onclick="quitarCobroCuenta('${t.id}','${x.id}')">quitar</button>`:""}`).join("")}</small></div><b>${fmt(deudaSaldo(t))}</b></div>`:""}
    ${t.estado==="realizado"?(()=>{ const pg=(t.pagos&&t.pagos.length?t.pagos:[{medio:t.pago||"",monto:t.precio}]).filter(x=>x.medio); return pg.length?`<div class="list-item"><div class="grow"><b>Pagó con</b></div><span style="text-align:right">${pg.map(x=>`${esc(medioN(x.medio))}${pg.length>1?" · "+fmt(+x.monto||0):""}`).join("<br>")}</span></div>`:""; })():""}
    ${t.estado!=="cancelado"&&t.estado!=="ausente"&&cliDe(t)?`<h2 style="font-size:14px;margin:14px 0 6px">Fotos de este turno</h2><p class="muted" style="margin:-2px 0 8px;font-size:13px">Sube la de antes al empezar y la de después al terminar. Se eligen de la galería o se sacan en el momento.</p>${bloqueFotosTurno(t,"turno")}`:""}
    ${historialDe(t.id).length?`<details class="hist-t"><summary>Historial de este turno (${historialDe(t.id).length})</summary>${historialDe(t.id).map(x=>`<div><span>${parse(x.fecha).getDate()}/${parse(x.fecha).getMonth()+1} ${x.hora}</span> <b>${esc(x.quien)}</b> · ${esc(x.accion.toLowerCase())}</div>`).join("")}</details>`:""}
    ${t.notaVisita?`<div class="formula" style="margin-top:10px"><b>Fórmula / notas:</b> ${esc(t.notaVisita)}</div>`:""}${t.encuesta&&t.encuesta.estado==="respondida"?`<p class="note">Encuesta: <span class="est">${estrellas(t.encuesta.nota)}</span></p>`:""}${encuestaTurnoHTML(t)}
    ${opcionesDeshacer(t).length?`<button class="back" style="margin:12px 14px 0 0" onclick="menuDeshacer('${t.id}')">↩ Deshacer algo</button>`:""}${puedeCobrar()&&t.estado!=="cancelado"?`<button class="back" style="margin:12px 14px 0 0" onclick="venderProducto('${t.id}')">Vender un producto a ${esc(t.cliente.split(" ")[0])}</button>`:""}${puedeModificarTurnos()?`<button class="back" style="margin:12px 0 0;color:var(--alert)" onclick="confirmarEliminarTurnos(['${t.id}'])">Eliminar este turno</button>`:""}
    ${t.descuento?`<p class="note">Se aplicó un descuento de ${fmt(t.descuento.monto)} (${t.descuento.motivo.toLowerCase()}).</p>`:""}${its(t).some(i=>i.bono)?`<p class="note">Se usó una sesión de paquete.</p>`:""}
    ${cambio?`<p class="note">Se había agendado: ${t.agendado.map(i=>serv(i.servId).nombre+" ("+fmt(i.precio)+")").join(" + ")}. La comanda se actualizó con lo que se hizo.</p>`:""}
    <div class="mfoot">
      ${t.fecha===HOY&&(t.estado==="pendiente"||t.estado==="confirmado")&&!t.enCurso?`<button class="btn" onclick="${t.llego?"marcarEnCurso":"marcarLlego"}('${t.id}')">${t.llego?"Empezar servicio":"Llegó"}</button>`:""}
      ${t.estado==="pendiente"||t.estado==="confirmado"?`${puedeModificarTurnos()?`<button class="btn" onclick="editarTurno('${t.id}')">Editar turno</button>`:""}<button class="btn" onclick="verConfirmacion('${t.id}')">Ver confirmación</button><button class="btn" onclick="reprogramar('${t.id}')">Reprogramar</button>${puedeModificarTurnos()?`<button class="btn" onclick="marcarCanje('${t.id}')">${t.canje?"Quitar canje Nifty":"Es canje Nifty"}</button>`:""}${t.fecha<=HOY&&puedeModificarTurnos()?`<button class="btn" onclick="marcarAusente('${t.id}')">No vino</button>`:""}`:""}
      ${t.estado==="pendiente"?(senaAVerificar(t)?`<button class="btn wa" onclick="verComprobante('${t.id}')">Verificar anticipo y confirmar</button>`:`<a class="btn wa" href="${waLink(t.tel,msgConfirmacion({...t,estado:"confirmado",sena:t.sena&&t.sena.pagada?t.sena:null}))}" target="_blank" rel="noopener" onclick="logT('${t.id}','Confirmación');confirmarTurno('${t.id}')" style="text-decoration:none">Confirmar por WhatsApp</a>`):""}
      ${t.estado==="confirmado"?`<a class="btn" href="${waLink(t.tel,msgRecordatorio(t))}" target="_blank" rel="noopener" onclick="logT('${t.id}','Recordatorio')" style="text-decoration:none">Enviar recordatorio</a>`:""}
      ${t.estado==="porcobrar" ? (puedeCobrar()?`<button class="btn dark" onclick="abrirComanda('${t.id}')">Cobrar</button>`:`<button class="btn" onclick="abrirComanda('${t.id}')">Corregir lo que se hizo</button><button class="btn dark" onclick="closeModal()">Cerrar</button>`)
        : t.estado!=="realizado"&&t.estado!=="cancelado"?`${puedeModificarTurnos()?`<button class="btn" onclick="cancelarTurno('${t.id}')">Cancelar turno</button>`:""}<button class="btn dark" onclick="abrirComanda('${t.id}')">${puedeCobrar()?"Cerrar comanda y cobrar":"Terminé: cargar lo que se hizo"}</button>`:`${puedeEditarFormula(t)?`<button class="btn" onclick="editarFormula('${t.id}')">Editar fórmula</button>`:""}${t.estado==="realizado"&&deudaSaldo(t)>0&&puedeCobrar()?`<button class="btn dark" onclick="cobrarCuenta('${t.id}')">Registrar pago de la cuenta</button>`:""}${t.estado==="realizado"&&puedeModificarTurnos()?`<button class="btn" onclick="corregirPago('${t.id}')">Corregir pago o cuenta</button>`:""}${t.estado==="realizado"&&puedeModificarTurnos()?`<button class="btn" onclick="corregirPago('${t.id}','canje')">${t.canje||canjeDe(t)?"Editar canje Nifty":"Pasar a canje Nifty"}</button>`:""}<button class="btn dark" onclick="closeModal()">Cerrar</button>`}
    </div>`);
}
function cobrarCuenta(id){ const t=S.turnos.find(x=>x.id===id); if(!t||!puedeCobrar()) return;
  const sal=deudaSaldo(t); if(!(sal>0)) return toast("Esa cuenta ya está saldada");
  const f=S.view==="caja"&&S.fechaCaja?S.fechaCaja:HOY;
  openModal(`<h3>Registrar pago de la cuenta</h3><p class="muted" style="margin-top:-8px">${esc(t.cliente)} · ${nombresServ(t)} del ${fCorta(t.fecha)}. Debe ${fmt(sal)}.</p>
    <div class="f2"><div class="f"><label for="cc-m">Cuánto pagó</label><input id="cc-m" type="number" inputmode="numeric" value="${sal}"></div><div class="f"><label for="cc-p">Medio</label><select id="cc-p">${PAGOS.map(x=>`<option value="${x}">${rot(x)}</option>`).join("")}</select></div></div>
    <div class="f"><label for="cc-f">Fecha del pago</label><input id="cc-f" type="date" value="${f}" max="${HOY}"></div>
    <p class="note">Entra a la caja del día que elijas. Si paga menos de lo que debe, el resto sigue en cuentas por cobrar.</p>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button><a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel||(cliDe(t)||{}).tel||"",`Hola ${t.cliente.split(" ")[0]}! Te escribimos de CMG Hair Studio. Te quedó pendiente ${fmt(sal)} del turno del ${fechaLarga(t.fecha)}. Cuando puedas, avísanos y coordinamos. ¡Gracias!`)}">Recordarle por WhatsApp</a><button class="btn dark" onclick="guardarCobroCuenta('${id}')">Registrar pago</button></div>`); }
function guardarCobroCuenta(id){ const t=S.turnos.find(x=>x.id===id), sal=deudaSaldo(t), m=Math.round(+$("#cc-m").value), f=$("#cc-f").value||HOY, medio=$("#cc-p").value;
  if(!(m>0)) return $("#err").textContent="Escribe cuánto pagó."; if(m>sal) return $("#err").textContent=`Debe ${fmt(sal)}: no puede pagar más que eso.`; if(f>HOY) return $("#err").textContent="La fecha no puede ser futura.";
  const cid=uid("cd"); t.cobrosDeuda=[...(t.cobrosDeuda||[]),{id:cid, fecha:f, medio, monto:m, por:S.user}];
  const pct=COM_BANCO[medioN(medio)]; if(pct){ const fee=Math.round(m*pct/100); if(fee>0) S.gastos.push({id:uid("g"), fecha:f, cat:"Comisiones bancarias", desc:`${medioN(medio)} ${pct}% · cuenta de ${t.cliente}`, monto:fee, pago:medio, turnoId:t.id, cdId:cid, auto:"banco"}); }
  logA("Cobró una cuenta pendiente", `${t.cliente}: ${fmt(m)} con ${medioN(medio)}${deudaSaldo(t)>0?` · todavía debe ${fmt(deudaSaldo(t))}`:" · quedó saldada"}`, t.id);
  closeModal(); render(); toast(deudaSaldo(t)>0?`Registrado. Todavía debe ${fmt(deudaSaldo(t))}`:"Cuenta saldada"); }
function quitarCobroCuenta(tid,cid){ const t=S.turnos.find(x=>x.id===tid); if(!t||!puedeCobrar()) return; const x=(t.cobrosDeuda||[]).find(y=>y.id===cid); if(!x) return;
  t.cobrosDeuda=t.cobrosDeuda.filter(y=>y.id!==cid); S.gastos=S.gastos.filter(g=>g.cdId!==cid);
  logA("Quitó un pago de cuenta pendiente", `${t.cliente}: ${fmt(x.monto)} del ${fCorta(x.fecha)}`, t.id); render(); verTurno(tid); toast("Pago quitado"); }
function editarFormula(id){ const t=S.turnos.find(x=>x.id===id); if(!t||!puedeEditarFormula(t)) return toast("No puedes editar la fórmula de este turno");
  openModal(`<h3>Editar fórmula</h3><p class="muted" style="margin-top:-8px">${esc(t.cliente)} · ${fCorta(t.fecha)}. Solo se cambia la fórmula y las notas: el cobro, los productos y la caja no se tocan.</p>
    <div class="f"><label for="ef-n">Fórmula y notas de esta visita</label><textarea id="ef-n" rows="5" placeholder="Ej: 7.1 + 8.1 (1:1), oxidante 20 vol, 35 min">${esc(t.notaVisita||"")}</textarea></div>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button><button class="btn dark" onclick="guardarFormula('${id}')">Guardar</button></div>`); }
function guardarFormula(id){ const t=S.turnos.find(x=>x.id===id), nv=($("#ef-n").value||"").trim(), antes=t.notaVisita||"";
  if(nv===antes){ return verTurno(id); }
  t.notaVisita=nv; logA("Corrigió la fórmula", `${turnoTxt(t)}: antes decía “${antes||"vacío"}” y ahora dice “${nv||"vacío"}”`, t.id);
  render(); verTurno(id); toast("Fórmula guardada"); }
function confirmarTurno(id){ const t=S.turnos.find(x=>x.id===id); t.estado="confirmado"; mailConfirmado(t); closeModal(); render(); toast("Turno confirmado"); }
function borrarRetiro(id){
  const r=S.retiros.find(x=>x.id===id); if(!r) return;
  const que=r.proId?`el adelanto de ${fmt(r.monto)} a ${pro(r.proId).nombre}`:`el retiro de ${fmt(r.monto)}`;
  openModal(`<h3>¿Eliminar ${que}?</h3><p class="muted" style="margin-top:-6px">Del ${fCorta(r.fecha)}${r.motivo?` · ${esc(r.motivo)}`:""}. Se saca de la caja de ese día${r.proId?" y deja de descontarse de su sueldo":""}. Queda registrado en el historial.</p>
    ${S.cierres&&S.cierres[r.fecha]?`<p class="pb-aviso">Ojo: la caja de ese día ya está cerrada. El efectivo esperado va a cambiar.</p>`:""}
    <div class="mfoot"><button class="btn" onclick="closeModal()">← Volver</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="confirmarBorrarRetiro('${id}')">Eliminar</button></div>`);
}
function confirmarBorrarRetiro(id){ const r=S.retiros.find(x=>x.id===id); if(!r) return closeModal();
  S.retiros=S.retiros.filter(x=>x.id!==id); logA(r.proId?"Eliminó un adelanto":"Eliminó un retiro", `${r.proId?pro(r.proId).nombre+" · ":""}${fmt(r.monto)} del ${fCorta(r.fecha)}`, null);
  closeModal(); render(); toast(r.proId?"Adelanto eliminado":"Retiro eliminado"); }
function cancelarTurno(id){ if(!puedeModificarTurnos()) return toast("Solo recepción puede cancelar turnos"); const t=S.turnos.find(x=>x.id===id); t.estado="cancelado"; closeModal(); render(); toast("Turno cancelado"); if(t.fecha>=HOY) avisarEspera(t); }

function abrirComanda(id){
  const t=S.turnos.find(x=>x.id===id); { const c=cliDe(t); if(c&&c.nifty&&t.canje===undefined) t.canje=true; }
  const sug=its(t).map((i,k)=>i.proId===SIN?sugerirPro(t,k):[]);
  S.cmd={id, items:its(t).map((i,k)=>({comp:i.comp?i.comp.map(x=>({...x})):null, servId:i.servId, proId:i.proId===SIN?(atiende()&&(sug[k]||[]).includes(S.user)?S.user:""):i.proId, precio:i.precio, ref:i.ref, bono:i.bono||null, uso:(i.uso||serv(i.servId).receta||[]).map(r=>[...r]), largo:i.largo||t.largo||null})), prods:(t.cmdProds||[]).map(x=>({...x})), desc:null, fotos:[], nota:t.notaVisita||"", tarifa:"lista", pagos:[{medio:(t.canje||(cliDe(t)&&cliDe(t).nifty))?CANJE:"Transferencia",monto:0}], aCuenta:false, canjeOk:!!(t.canje||(cliDe(t)&&cliDe(t).nifty))};
  openModal(`<h3>Comanda de ${esc(t.cliente.split(" ")[0])}</h3>${t.canje?`<div class="pb-aviso" style="margin:-4px 0 12px"><b>Canje Nifty:</b> abajo, en el pago, ponés cuánto pagó y con qué medio. Lo que no pague va por canje. Lo del canje queda en Control Nifty y no entra en la caja; las comisiones se calculan igual. <button class="btn sm" onclick="marcarCanje('${t.id}');closeModal();abrirComanda('${t.id}')">No es canje</button></div>`:""}
    <p class="muted" style="margin:-8px 0 12px">Carga lo que realmente se hizo. Si se agregó un servicio o cambió el precio, se corrige acá y la comisión se calcula sobre esto.</p>
    <div id="cmd-body"></div>
    <div class="f" style="margin-top:14px"><label for="cmd-nota">Fórmula y notas de esta visita</label><textarea id="cmd-nota" rows="2" oninput="S.cmd.nota=this.value" placeholder="${(()=>{ const prev=S.turnos.filter(o=>o.cliente===t.cliente&&o.estado==="realizado"&&o.notaVisita&&o.id!==t.id).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0]; return prev?esc("La última vez ("+parse(prev.fecha).getDate()+"/"+(parse(prev.fecha).getMonth()+1)+"): "+prev.notaVisita):"Ej: 7.1 + 8.1 (1:1), oxidante 20 vol, 35 min"; })()}">${esc(t.notaVisita||"")}</textarea></div>
    <div class="cmd-tots"><div id="cmd-sv-row" style="display:none"><span>Servicios</span><b id="cmd-sv"></b></div><div id="cmd-pr-row" style="display:none"><span>Productos</span><b id="cmd-pr"></b></div><div><span>Total</span><b id="cmd-tot"></b></div><div id="cmd-desc-row" style="display:none"><span id="cmd-desc-l">Descuento</span><b id="cmd-desc"></b></div>${senaDe(t)?`<div><span>Anticipo ya pagada</span><b>− ${fmt(senaDe(t))}</b></div>`:""}<div class="big"><span>${senaDe(t)?"Falta cobrar":"A cobrar"}</span><b id="cmd-falta"></b></div></div>
    ${puedeCobrar()?`<div class="f" id="cmd-tarifa" style="margin-top:12px"></div><div class="f" style="margin-top:6px"><label>Detalle del pago</label><div id="cmd-pagos"></div></div>`:""}
    ${puedeCobrar()?"":'<p class="note" style="margin-top:0">Al guardar, el turno queda como "Falta cobrar" y lo cobra la recepción o la dueña.</p>'}
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button><button class="btn dark" id="cmd-ok" onclick="${puedeCobrar()?"cerrarComanda()":"guardarLoHecho()"}">${puedeCobrar()?"Cobrar":"Guardar, pasar a cobrar"}</button></div>`, true);
  renderComanda();
}
function renderComanda(){
  const c=S.cmd, t=S.turnos.find(x=>x.id===c.id);
  const agendados=its(t).map(i=>i.servId);
  const prosPara = sid => S.personal.filter(p=>p.servs.some(([x])=>x===sid));
  const cli=cliDe(t), bonos=bonosActivos(cli);
  $("#cmd-body").innerHTML = `
    ${testReaccion(t)?'<div class="cmd-alerta">Esta clienta tuvo reacción en la prueba de alergia. No aplicar tintura.</div>':necesitaTest(t)?'<div class="cmd-alerta amarilla">No tiene prueba de alergia registrada para el color.</div>':""}
    <div class="cmd-sec">Servicios</div>
    <div class="cmd-row cmd-h"><span>Servicio</span><span>Hecho por</span><span style="text-align:right">Precio</span><span></span></div>
    ${c.items.map((i,k)=>{ const ps=prosPara(i.servId); const nuevo=!agendados.includes(i.servId);
      return `<div class="cmd-row">
        <select aria-label="Servicio" onchange="S.cmd.items[${k}].servId=this.value;S.cmd.items[${k}].precio=precioDe(this.value,S.cmd.items[${k}].largo,S.cmd.items[${k}].proId);S.cmd.items[${k}].uso=(serv(this.value).receta||[]).map(r=>[...r]);const ps=S.personal.filter(p=>p.servs.some(([x])=>x===this.value));if(!ps.some(p=>p.id===S.cmd.items[${k}].proId)&&ps[0])S.cmd.items[${k}].proId=ps[0].id;renderComanda()">${opcionesServ(i.servId)}</select>
        <select aria-label="Profesional" class="${i.proId?"":"falta"}" onchange="S.cmd.items[${k}].proId=this.value;if(S.cmd.items[${k}].comp)S.cmd.items[${k}].comp[0].proId=this.value;if(!S.cmd.items[${k}].manual&&!S.cmd.items[${k}].bono)S.cmd.items[${k}].precio=precioDe(S.cmd.items[${k}].servId,S.cmd.items[${k}].largo,this.value);renderComanda()">${i.proId?"":'<option value="" selected disabled>¿Quién lo hizo?</option>'}${(ps.length?ps:S.personal.filter(p=>p.servs.length)).map(p=>`<option value="${p.id}" ${p.id===i.proId?"selected":""}>${p.nombre}</option>`).join("")}</select>
        <input aria-label="Precio" type="number" value="${i.precio}" ${i.bono?"disabled":""} oninput="S.cmd.items[${k}].precio=+this.value||0;S.cmd.items[${k}].manual=true;totalComanda()">
        <button class="x" aria-label="Quitar servicio" onclick="S.cmd.items.splice(${k},1);renderComanda()" ${c.items.length===1?"disabled":""}>×</button>
        ${(()=>{ const b=i.bono?(cli.bonos||[]).find(x=>x.id===i.bono):bonos.find(x=>paq(x.paqId).servId===i.servId&&!c.items.some((o,j)=>j!==k&&o.bono===x.id)); if(!b) return ""; const pq=paq(b.paqId);
          return `<div class="cmd-largo"><button class="${i.bono?"on":""}" onclick="usarBono(${k},'${b.id}')">${i.bono?"✓ ":""}Usar sesión del paquete · quedan ${b.total-b.usadas} de ${b.total}</button></div>`; })()}
        ${serv(i.servId).escala&&!i.bono?`<div class="cmd-largo">Largo: ${LARGOS.map(([lk,l])=>`<button class="${i.largo===lk?"on":""}" onclick="S.cmd.items[${k}].largo='${lk}';S.cmd.items[${k}].precio=precioDe(S.cmd.items[${k}].servId,'${lk}',S.cmd.items[${k}].proId);S.cmd.items[${k}].manual=false;renderComanda()">${l} ${fmt(precioDe(i.servId,lk,i.proId))}</button>`).join("")}</div>`:""}${nuevo?'<span class="chip venta cmd-tag">Agregado</span>':""}${!i.bono&&!serv(i.servId).escala&&!serv(i.servId).consultar&&i.precio!==serv(i.servId).precio?`<button class="chip cmd-tag" style="border:1px solid var(--caramel);color:var(--caramel);background:none;cursor:pointer" onclick="S.cmd.items[${k}].precio=serv(S.cmd.items[${k}].servId).precio;S.cmd.items[${k}].manual=false;renderComanda()">Precio de lista ${fmt(serv(i.servId).precio)} · toca para usarlo</button>`:""}
        <div class="cmd-comp">${i.comp?`<div class="comp-row"><span class="muted">Lo hicieron:</span>${i.comp.map((pt,j)=>`<select aria-label="Profesional ${j+1}" onchange="setComp(${k},${j},'pro',this.value)">${S.personal.filter(q=>q.servs.length||q.id===pt.proId).map(q=>`<option value="${q.id}" ${q.id===pt.proId?"selected":""}>${q.nombre}</option>`).join("")}</select><span class="inu"><input aria-label="Porcentaje" type="number" min="0" max="100" value="${Math.round(pt.pct*100)}" onchange="setComp(${k},${j},'pct',this.value)"><span>%</span></span>`).join("")}<button class="back" style="margin:0" onclick="toggleCompartido(${k})">No fue compartido</button></div>`:`<button class="back" style="margin:0;color:var(--caramel)" onclick="toggleCompartido(${k})">⇄ Servicio compartido</button>`}</div>
      </div>`; }).join("")}
    <button class="sug-new" style="margin-top:4px" onclick="agregarItemCmd()">+ Agregar servicio</button>
    ${extrasCmdHTML()}
    <div class="cmd-sec" style="margin-top:16px">Productos vendidos</div>
    ${c.prods.map((p,k)=>{ if(p.vendidoPor===undefined) p.vendidoPor=c.items[0]?c.items[0].proId:null; return `<div class="cmd-row prod">
        <select aria-label="Producto" onchange="S.cmd.prods[${k}].prodId=this.value;totalComanda()">${S.productos.filter(x=>x.cat==="Venta").map(x=>`<option value="${x.id}" ${x.id===p.prodId?"selected":""}>${esc(x.nombre)} · ${fmt(x.precio)}</option>`).join("")}</select>
        <input aria-label="Cantidad" type="number" min="1" value="${p.cant}" oninput="S.cmd.prods[${k}].cant=Math.max(1,+this.value||1);totalComanda()">
        <button class="x" aria-label="Quitar producto" onclick="S.cmd.prods.splice(${k},1);renderComanda()">×</button>
        <div class="cmd-largo">Lo vendió: <select class="inl" style="width:auto" onchange="S.cmd.prods[${k}].vendidoPor=this.value||null">${S.personal.map(q=>`<option value="${q.id}" ${p.vendidoPor===q.id?"selected":""}>${q.nombre}</option>`).join("")}<option value="" ${!p.vendidoPor?"selected":""}>Nadie en especial</option></select> <span class="muted">· comisión ${S.comProd}%</span></div>
      </div>`; }).join("") || '<p class="muted" style="font-size:13px;margin:4px 0">Ninguno.</p>'}
    <button class="sug-new" style="margin-top:4px" onclick="if(!S.productos.some(x=>x.cat==='Venta')){toast('Primero carga productos para venta en Stock');return;}S.cmd.prods.push({prodId:S.productos.find(x=>x.cat==='Venta').id,cant:1});renderComanda()">+ Agregar producto</button>
    ${puedeCobrar()?`<div class="cmd-sec" style="margin-top:16px">Descuento</div>${c.desc?`<div class="cmd-row desc">
        <select aria-label="Motivo" onchange="S.cmd.desc.motivo=this.value;const m={'Cumpleaños':15,'Clienta frecuente':10}[this.value];if(m){S.cmd.desc.tipo='pct';S.cmd.desc.valor=m;}renderComanda()">${["Cumpleaños","Clienta frecuente","Promoción","Otro"].map(x=>`<option ${c.desc.motivo===x?"selected":""}>${x}</option>`).join("")}</select>
        <div class="seg"><button class="${c.desc.tipo==="pct"?"on":""}" onclick="S.cmd.desc.tipo='pct';renderComanda()">%</button><button class="${c.desc.tipo==="monto"?"on":""}" onclick="S.cmd.desc.tipo='monto';renderComanda()">$</button></div>
        <input aria-label="Valor" type="number" value="${c.desc.valor}" oninput="S.cmd.desc.valor=+this.value||0;totalComanda()">
        <button class="x" aria-label="Quitar descuento" onclick="S.cmd.desc=null;renderComanda()">×</button></div><p class="note" style="margin:0">Se aplica sobre los servicios, no sobre los productos.</p>`
      :`<div class="row" style="gap:6px">${cli&&cli.cumple&&cli.cumple.slice(0,2)===pad(NOW.getMonth()+1)?`<button class="chip venta" style="border:0;cursor:pointer" onclick="S.cmd.desc={motivo:'Cumpleaños',tipo:'pct',valor:15};renderComanda()">Es su mes de cumpleaños: aplicar 15%</button>`:""}<button class="back" style="margin:0;color:var(--caramel)" onclick="S.cmd.desc={motivo:'Promoción',tipo:'pct',valor:10};renderComanda()">+ Aplicar descuento</button></div>`}`:""}
    <div class="cmd-sec" style="margin-top:16px">Fotos (opcional)</div>
    ${bloqueFotosTurno(t,"cmd")}`;
  totalComanda();
}
function precioEfItem(i){ const s=serv(i.servId); if(!s) return +i.precio||0; const base=s.escala?s.escala[i.largo||"medio"]:s.precio, ef=precioLargoEf(s,i.largo); if(+i.precio===base||!base) return ef; return Math.round((+i.precio||0)*ef/base/100)*100; }
function aplicado(i){ const c=S.cmd; if(i.bono) return 0; const t=c.tarifa||"lista"; return t==="efectivo"?precioEfItem(i):t==="cuotasRec"?Math.round((+i.precio||0)*(1+RECARGO_3C/100)/100)*100:(+i.precio||0); }
const TARIFAS=[["lista","Precio de lista",TARJ]];   // un solo precio: el medio de pago se elige abajo
function setTarifa(k){ const t=S.turnos.find(x=>x.id===S.cmd.id); S.cmd.tarifa=k; S.cmd.pagos=[{medio:t&&t.canje?CANJE:TARIFAS.find(x=>x[0]===k)[2], monto:0}]; S.cmd.aCuenta=false; renderComanda(); }
function descCmd(){ const c=S.cmd; if(!c.desc) return 0; const sub=c.items.reduce((a,i)=>a+aplicado(i),0); c.desc.tipo==="pct" ? (c.tarifa==="efectivo" ? Math.round(sub*Math.min(100,c.desc.valor)/100/1000)*1000 : Math.round(sub*Math.min(100,c.desc.valor)/100/100)*100) : Math.min(sub, c.desc.valor||0); }
function usarBono(k, bonoId){ const it=S.cmd.items[k]; const t=S.turnos.find(x=>x.id===S.cmd.id), cli=cliDe(t), b=(cli.bonos||[]).find(x=>x.id===bonoId), pq=paq(b.paqId);
  if(it.bono){ it.bono=null; it.precio=it.prevPrecio||precioDe(it.servId,it.largo,it.proId); it.ref=0; } else { it.bono=b.id; it.prevPrecio=it.precio; it.precio=0; it.ref=Math.round(pq.precio/pq.sesiones); }
  renderComanda(); }
function totalComanda(){
  const c=S.cmd; const bruto=c.items.reduce((a,i)=>a+aplicado(i),0)+c.prods.reduce((a,p)=>a+prod(p.prodId).precio*p.cant,0);
  const tb=$("#cmd-tarifa"); if(tb&&TARIFAS.length<2){ tb.innerHTML=""; tb.style.display="none"; } else if(tb&&puedeCobrar()){ const pr=c.prods.reduce((a,p)=>a+prod(p.prodId).precio*p.cant,0), tot=k=>{ const prev=c.tarifa; c.tarifa=k; const v=c.items.reduce((a,i)=>a+aplicado(i),0)+pr; c.tarifa=prev; return v; };
    tb.innerHTML=`<label>¿Cómo paga? <small class="muted" style="font-weight:500">Rige el precio de lista. Si paga en efectivo, se aplica el descuento.</small></label><div class="tarifas">${TARIFAS.map(([k,l])=>`<button type="button" class="${(c.tarifa||"efectivo")===k?"on":""}" onclick="setTarifa('${k}')"><span>${l}</span><b>${fmt(tot(k))}</b></button>`).join("")}</div>${c.tarifa==="cuotas"?`<p class="note" style="margin:8px 0 0">3 cuotas sin interés: la clienta paga el precio de lista y el salón absorbe la comisión del posnet (${COM_BANCO["Crédito 3 cuotas"]}%).</p>`:c.tarifa==="cuotasRec"?`<p class="note" style="margin:8px 0 0">Se le cobran ${fmt(tot("cuotasRec"))} (lista + ${RECARGO_3C}%). La comisión del posnet en este caso es del ${COM_3C_RECARGO}%.</p>`:""}`; }
  const d=descCmd(), tot=bruto-d;
  const t=S.turnos.find(x=>x.id===c.id), falta0=tot-senaDe(t), falta=Math.max(0,falta0);
  { const pr=c.prods.reduce((a,p)=>a+prod(p.prodId).precio*p.cant,0); $("#cmd-sv-row").style.display=$("#cmd-pr-row").style.display=pr?"":"none"; if(pr){ $("#cmd-sv").textContent=fmt(bruto-pr); $("#cmd-pr").textContent=fmt(pr); } }
  $("#cmd-tot").textContent=fmt(bruto); $("#cmd-desc-row").style.display=d?"":"none"; if(d){ $("#cmd-desc").textContent="− "+fmt(d); $("#cmd-desc-l").textContent="Descuento ("+c.desc.motivo.toLowerCase()+")"; }
  $("#cmd-falta").textContent=fmt(falta); 
  { const nb=$("#cmd-sobra"); if(nb) nb.remove(); if(falta0<0){ const e=document.createElement("p"); e.id="cmd-sobra"; e.className="note"; e.style.margin="6px 0 0"; e.textContent=`El anticipo (${fmt(senaDe(t))}) es más que el total: ${fmt(-falta0)} quedan a favor de la clienta para su próxima cita.`; $("#cmd-falta").closest(".cmd-tots").after(e); } }
  if(puedeCobrar()){ $("#cmd-ok").textContent=falta?"Cobrar "+fmt(falta):"Cerrar comanda"; renderPagosCmd(falta); }
}
function guardarLoHecho(){
  const c=S.cmd, t=S.turnos.find(x=>x.id===c.id);
  if(c.items.some(i=>!i.proId||i.proId===SIN)) return $("#err").textContent="Elige quién hizo cada servicio.";
  if(c.items.some(i=>!i.bono && !(i.precio>0) && (serv(i.servId).precio!==0||serv(i.servId).consultar))) return $("#err").textContent="Todos los servicios necesitan un precio.";
  if(!t.agendado) t.agendado=its(t).map(i=>({...i}));
  let ini=0; t.items=c.items.map(i=>{ const d=serv(i.servId).dur; const it={comp:i.comp||null, servId:i.servId, proId:i.proId, precio:i.precio, ref:i.ref||0, bono:i.bono||null, largo:i.largo||null, uso:(i.uso||[]).map(r=>[...r]), ini, dur:d}; ini+=d; return it; });
  guardarFotosCmd(t); t.notaVisita=(c.nota||"").trim();
  t.cmdProds=c.prods.map(x=>({...x})); sincronizar(t); t.estado="porcobrar";
  closeModal(); render(); toast("Listo. Quedó para cobrar en recepción");
}
function cerrarComanda(){
  const c=S.cmd, t=S.turnos.find(x=>x.id===c.id);
  if(c.items.some(i=>!i.proId||i.proId===SIN)) return $("#err").textContent="Elige quién hizo cada servicio.";
  if(c.items.some(i=>!i.bono && !(i.precio>0) && (serv(i.servId).precio!==0||serv(i.servId).consultar))) return $("#err").textContent="Todos los servicios necesitan un precio.";
  for(const p of c.prods){ const x=prod(p.prodId); const tot=c.prods.filter(q=>q.prodId===p.prodId).reduce((a,q)=>a+q.cant,0); if(tot>x.stock) return $("#err").textContent=`De ${x.nombre} quedan ${x.stock} en stock.`; }
  if(!t.agendado) t.agendado=its(t).map(i=>({...i}));
  const dsc=descCmd();
  let ini=0; t.items=c.items.map(i=>{ const d=serv(i.servId).dur; const it={comp:i.comp||null, servId:i.servId, proId:i.proId, precio:aplicado(i), precioLista:+i.precio||0, precioEfBase:i.bono?null:precioEfItem(i), ref:i.ref||0, bono:i.bono||null, largo:i.largo||null, uso:(i.uso||[]).filter(([,q])=>q>0).map(r=>[...r]), ini, dur:d}; ini+=d; return it; });
  if(dsc){ const sub=t.items.reduce((a,i)=>a+i.precio,0); let resto=dsc; const con=t.items.filter(i=>i.precio>0); con.forEach((i,j)=>{ const q=j===con.length-1?resto:Math.round(dsc*i.precio/sub/100)*100; i.precio-=q; resto-=q; }); t.descuento={motivo:c.desc.motivo, monto:dsc}; }
  t.notaVisita=(c.nota||"").trim(); t.tarifa=c.tarifa||"lista";
  const cli=cliDe(t); t.items.filter(i=>i.bono).forEach(i=>{ const b=(cli.bonos||[]).find(x=>x.id===i.bono); if(b && !b.usadasPor) b.usadas=Math.min(b.total,b.usadas+1); });
  guardarFotosCmd(t);
  t.items.forEach(i=>i.uso.forEach(([pid,q])=>{ const p=prod(pid); if(p&&p.contenido) p.stock=Math.max(0,Math.round((p.stock-q/p.contenido)*100)/100); }));
  sincronizar(t);
  const aCobrar0=t.precio-senaDe(t)+c.prods.reduce((a,p)=>a+prod(p.prodId).precio*p.cant,0), aCobrar=Math.max(0,aCobrar0);
  const filas=(c.pagos||[{medio:"Efectivo",monto:aCobrar}]).filter(p=>+p.monto>0&&p.medio!==CPC).map(p=>({medio:p.medio, monto:+p.monto, ...(p.codigo?{codigo:p.codigo}:{})})), canjeFilas=filas.filter(p=>p.medio===CANJE).reduce((a,p)=>a+p.monto,0);
  const pagos=filas.filter(p=>p.medio!==CANJE), pagado=pagos.reduce((a,p)=>a+p.monto,0), resto=aCobrar-pagado-canjeFilas;
  let canjeTot=canjeFilas, deuda=0;
  if(resto<0) return $("#err").textContent="Los montos del pago superan el total a cobrar.";
  if(resto>0){ if(c.canjeOk) canjeTot+=resto; else if((c.pagos||[]).some(p=>p.medio===CPC)){ deuda=resto; if(!cliDe(t)) return $("#err").textContent="Para dejar una cuenta por cobrar, la clienta tiene que estar cargada en Clientas."; } else return $("#err").textContent="Los montos del pago no suman el total a cobrar."; }
  if(canjeTot>t.precio) return $("#err").textContent="El canje Nifty no puede ser más que los servicios ("+fmt(t.precio)+").";
  for(const pg of (c.pagos||[]).filter(x=>x.medio==="Gift card"&&+x.monto>0)){ const g=S.giftcards.find(x=>x.codigo===pg.codigo&&x.estado==="activa"); if(!g) return $("#err").textContent="El código de la gift card no es válido."; if(g.saldo<+pg.monto) return $("#err").textContent=`La gift card tiene ${fmt(g.saldo)} de saldo.`; }
  (c.pagos||[]).filter(x=>x.medio==="Gift card"&&+x.monto>0).forEach(pg=>{ const g=S.giftcards.find(x=>x.codigo===pg.codigo); g.saldo-=+pg.monto; if(g.saldo<=0) g.estado="usada"; });
  if(canjeTot>0) pagos.unshift({medio:CANJE, monto:canjeTot});   // la parte por canje Nifty no entra a la caja
  t.canje=canjeTot>0;
  if(deuda>0){ t.deuda=deuda; t.cobrosDeuda=[]; logA("Dejó una cuenta por cobrar", `${t.cliente}: ${fmt(deuda)} (pagó ${fmt(pagado)} de ${fmt(aCobrar)})`, t.id); } else { delete t.deuda; delete t.cobrosDeuda; }
  t.estado="realizado"; t.pagos=pagos; t.pago=pagos.length>1?"Dividido":(pagos[0]?pagos[0].medio:(t.sena&&t.sena.medio)||TRANSF); t.cmdProds=null;
  if(aCobrar0<0){ const cl=cliDe(t); if(cl){ cl.credito=(cl.credito||0)-aCobrar0; t.senaAFavor=-aCobrar0; logA("Anticipo a favor de la clienta", `${t.cliente}: el anticipo superó el total por ${fmt(-aCobrar0)}`, t.id); } }
  // (las 3 cuotas ya no generan un egreso de recargo: lo que cobra el posnet va como comisión bancaria)
  // comisiones bancarias: lo que se queda el banco / posnet según el medio (transferencia y débito 15%, 3 y 6 cuotas 20%)
  pagos.forEach(pg=>{ const pct=pg.medio==="Crédito 3 cuotas"&&t.tarifa==="cuotasRec" ? COM_3C_RECARGO : COM_BANCO[medioN(pg.medio)]; if(!pct) return; const fee=Math.round(pg.monto*pct/100); if(fee<=0) return;
    t.comBanco=(t.comBanco||0)+fee; S.gastos.push({id:uid("g"), fecha:t.fecha, cat:"Comisiones bancarias", desc:`${pg.medio==="Crédito 6 cuotas"?"6 cuotas sin interés":pg.medio==="Crédito 3 cuotas"?(t.tarifa==="cuotasRec"?"3 cuotas con recargo":"3 cuotas sin interés"):medioN(pg.medio)} ${pct}% · ${t.cliente}`, monto:fee, pago:pg.medio, turnoId:t.id, auto:"banco"}); });
  c.prods.forEach(p=>{ const x=prod(p.prodId); x.stock-=p.cant; S.ventas.push({id:uid("v"), fecha:t.fecha, prodId:x.id, cant:p.cant, precio:x.precio, costo:x.costo, pago:t.pago, turnoId:t.id, cliente:t.cliente, vendidoPor:p.vendidoPor||null}); });
  const totProd=c.prods.reduce((a,p)=>a+prod(p.prodId).precio*p.cant,0);
  closeModal(); render(); toast(deuda>0?`Cobrado ${fmt(pagado)}. Quedan ${fmt(deuda)} en cuentas por cobrar`:"Cobrado: "+fmt((t.pagos||[]).reduce((a,p)=>a+p.monto,0)));
}
function guardarFotosCmd(t){ const cli=cliDe(t); if(!cli||!S.cmd.fotos.length) return; cli.fotos=cli.fotos||[]; S.cmd.fotos.forEach(f=>cli.fotos.unshift({id:uid("f"), src:f.src, tipo:f.tipo, fecha:t.fecha, turnoId:t.id})); S.cmd.fotos=[]; }
/* extras de uñas en la comanda: decoración y retiro, se suman con la profesional que hizo las uñas */
function extrasCmdHTML(){ const c=S.cmd, un=c.items.find(i=>areaDe(i.servId)==="Uñas"&&!serv(i.servId).soloExtra); if(!un) return "";
  const ex=[["deco1","Decoración por uña",true],["deco10","Decoración 10 uñas"],["retiro","Retiro de otro salón"],["retiroCMG","Retiro (hecho en CMG, sin cargo)"]].map(([k,l,q])=>[extraServ(k),l,q]).filter(x=>x[0]);
  if(!ex.length) return "";
  return `<div class="cmd-extras"><span class="muted">Extras de uñas:</span>${ex.map(([x,l,q])=>`<button type="button" onclick="agregarExtraCmd('${x.id}',${q?"true":"false"})">+ ${l}${x.precio?` <small>${fmt(x.precio)}${q?" c/u":""}</small>`:""}</button>`).join("")}</div>`; }
function agregarExtraCmd(sid, porUnidad){ const c=S.cmd, x=serv(sid), un=c.items.find(i=>areaDe(i.servId)==="Uñas"&&!serv(i.servId).soloExtra);
  let n=1; if(porUnidad){ n=parseInt(prompt("¿Cuántas uñas con decoración?","1"),10); if(!(n>0)) return; }
  c.items.push({servId:sid, proId:un?un.proId:"", precio:x.precio*n, cant:n, uso:[]}); renderComanda(); }
function agregarItemCmd(){ const usados=S.cmd.items.map(i=>i.servId); const s=S.servicios.find(x=>!usados.includes(x.id))||S.servicios[0]; const p=S.personal.find(x=>x.servs.some(([y])=>y===s.id))||S.personal[0]; S.cmd.items.push({servId:s.id, proId:p.id, precio:precioLargo(s,null,p.id), uso:(s.receta||[]).map(r=>[...r])}); renderComanda(); }
function recordatorios(){
  const f=addDias(HOY,1), l=S.turnos.filter(t=>t.fecha===f && (t.estado==="confirmado"||t.estado==="pendiente")).sort((a,b)=>a.hora.localeCompare(b.hora));
  openModal(`<h3>Recordatorios de mañana</h3><p class="muted" style="margin-top:-6px">${cap(fechaLarga(f))}. Toca cada botón: se abre WhatsApp con el mensaje listo para enviar.</p>
  ${l.length ? l.map(t=>`<div class="list-item"><div class="t">${t.hora}</div><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)} con ${nombresPros(t)}</small></div><a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,msgRecordatorio(t))}" onclick="logT('${t.id}','Recordatorio');this.textContent='Enviado';this.classList.remove('wa')">Enviar</a></div>`).join("") : '<p>No hay turnos para mañana.</p>'}
  <div class="mfoot"><button class="btn dark" onclick="closeModal()">Listo</button></div>`);
}
/* cargar turnos que ya pasaron (se atendió y se carga después): recepción y administración */
const cargaPasado = () => puedeCobrar();
const esPasado = (f, ini) => f<HOY || (f===HOY && ini<=NOW_MIN);
function nuevoTurno(clienteId){
  const f = S.semana>HOY ? S.semana : HOY;
  S.ntCli=null; S.ntNueva=false; S.ntHora=null; S.ntExcl=null; S.ntKeep=null; S._stNT=statsClientes(); S.ntPasado=cargaPasado(); S.ntSobre=false;
  openModal(`<h3>Nueva cita</h3>
  <div class="f"><label for="nt-c">Clienta</label><div id="nt-cli"></div></div>
  <div class="f"><label>Servicios</label><div id="nt-items"></div><button type="button" class="sug-new" onclick="agregarNtItem()">+ Agregar otro servicio</button><div class="note" id="nt-res"></div></div>
  <div class="f"><label for="nt-f">Día</label><input type="date" id="nt-f" value="${f}" ${cargaPasado()?`max="${addDias(HOY,400)}"`:`min="${HOY}"`} onchange="S.ntHora=null;renderSlots()">${cargaPasado()?`<small class="muted" style="display:block;margin-top:4px">También puedes cargar un turno que ya pasó (de hoy más temprano o de otro día) para que quede en el historial.</small>`:""}</div>
  ${puedeModificarTurnos()?`<label class="chk" style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 10px;font-size:14px"><input type="checkbox" id="nt-sobre" onchange="S.ntSobre=this.checked;S.ntHora=null;renderSlots()" style="margin-top:3px"><span><b>Es un sobreturno</b><br><small class="muted">Se da a una hora que ya está ocupada o fuera del horario de la profesional. Queda marcado en la agenda.</small></span></label>`:""}
  <div class="f"><label>Horario</label><div class="slot-leg"><span><i class="l1"></i>Libre</span><span><i class="l2"></i>Ocupado</span></div><div id="nt-slots" class="slots nt"></div><div class="note" id="nt-slot-msg" style="margin-top:6px"></div></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarTurno()">Agendar turno</button></div>`);
  S.ntItems=[]; renderNtItems();
  if(clienteId) elegirCli(clienteId); else { renderCliPick(); $("#nt-c").focus(); }
}
function renderCliPick(q){
  const box=$("#nt-cli");
  if(S.ntCli){
    const x=S._stNT.find(s=>s.c.id===S.ntCli) || {c:S.clientes.find(c=>c.id===S.ntCli), n:0};
    box.innerHTML=`<div class="picked"><div class="grow"><b>${esc(x.c.nombre)}</b><small>${veContacto()?telLindo(x.c.tel)+" · ":""}${x.n?`${x.n} ${x.n===1?"visita":"visitas"}`:"Clienta nueva"}${x.serv?` · suele hacerse ${x.serv.nombre.toLowerCase()}`:""}</small>${x.aus?`<small class="neg" style="font-weight:600">Faltó ${x.aus} ${x.aus===1?"vez":"veces"} sin avisar</small>`:""}${bonosActivos(x.c).map(b=>`<small style="color:var(--ok);font-weight:600">Tiene paquete: ${esc(paq(b.paqId).nombre.split(" · ")[0])} (quedan ${b.total-b.usadas})</small>`).join("")}<small id="nt-test" class="neg" style="font-weight:600"></small></div><button class="btn sm ghost" type="button" onclick="S.ntCli=null;renderCliPick();$('#nt-c').focus()">Cambiar</button></div>`;
  } else if(S.ntNueva){
    box.innerHTML=`<div class="subform"><div class="f"><label for="nt-nn">Nombre y apellido</label><input id="nt-nn" value="${esc(q||"")}"></div>
      <div class="f2"><div class="f"><label for="nt-nt">WhatsApp</label><div class="tel-pre">${telPreSel()}<input id="nt-nt" oninput="ayudaTel(this)" inputmode="tel" placeholder="${paisDe(TEL_PAIS).ej}"></div><small class="tel-ok"></small></div><div class="f"><label for="nt-nm">Mail (opcional)</label><input id="nt-nm" type="email"></div></div>
      <button class="back" type="button" onclick="S.ntNueva=false;renderCliPick();$('#nt-c').focus()">Buscar entre las clientas</button></div>`;
    setTimeout(()=>$("#nt-nt").focus(),0);
  } else {
    box.innerHTML=`<input id="nt-c" placeholder="Busca por nombre o teléfono" autocomplete="off" value="${esc(q||"")}" oninput="sugerirCli()"><div id="nt-sug" class="sug"></div>`;
    sugerirCli();
  }
}
function sugerirCli(){
  const q=$("#nt-c").value.trim(), ql=q.toLowerCase(), qd=q.replace(/\D/g,"");
  const st=S._stNT;
  if(!q){
    const frec=st.filter(x=>x.dias!==null&&x.dias<=90).sort((a,b)=>b.n-a.n).slice(0,8);
    $("#nt-sug").innerHTML=`<div class="sug-t">Clientas frecuentes</div><div class="sug-list">${frec.map(x=>filaCli(x)).join("")}</div>
      <button type="button" class="sug-new" onclick="S.ntNueva=true;renderCliPick()">+ Agregar clienta nueva</button>`;
    return;
  }
  const m=st.filter(x=>x.c.nombre.toLowerCase().includes(ql) || (veContacto() && qd.length>=3 && x.c.tel.includes(qd))).sort((a,b)=>b.n-a.n).slice(0,6);
  $("#nt-sug").innerHTML = (m.length?`<div class="sug-list">${m.map(x=>filaCli(x)).join("")}</div>`:"")
    + `<button type="button" class="sug-new" onclick="S.ntNueva=true;renderCliPick($('#nt-c').value)">+ Agregar${m.length?"":` a “${esc(q)}”`} como clienta nueva</button>`;
}
function filaCli(x){ return `<button type="button" class="sug-row" onclick="elegirCli('${x.c.id}')"><span><b>${esc(x.c.nombre)}</b><small>${x.serv?"Suele hacerse "+x.serv.nombre.toLowerCase():veContacto()?telLindo(x.c.tel):"Sin visitas todavía"}</small></span><small>${x.n?`${x.n} ${x.n===1?"visita":"visitas"} · ${haceTexto(x.dias).toLowerCase()}`:"Sin visitas"}</small></button>`; }
function elegirCli(id){
  S.ntCli=id; S.ntNueva=false; renderCliPick();
  const x=S._stNT.find(s=>s.c.id===id);
  renderNtItems();
}
/* "Repetir último servicio": copia lo que se hizo en la última visita realizada (solo servicios que siguen existiendo) */
function ultimoNT(){ const c=S.clientes.find(x=>x.id===S.ntCli); const u=c&&ultimaVisita(c); if(!u) return null;
  const l=its(u).filter(i=>serv(i.servId)&&S.servicios.some(x=>x.id===i.servId)&&!serv(i.servId).soloExtra); return l.length?{u,l}:null; }
function repetirUltimoNT(){ const r=ultimoNT(); if(!r) return; S.ntItems=r.l.map(i=>({servId:i.servId, proId:prosPara(i.servId).some(p=>p.id===i.proId)?i.proId:proDefecto(i.servId)})); S.ntHora=null; renderNtItems(); }
function agregarNtServ(id){ if(!id||!serv(id)) return; S.ntItems.push({servId:id, proId:proDefecto(id)}); S.ntHora=null; renderNtItems(); }
function prosPara(sid){ return S.personal.filter(p=>p.servs.some(([x])=>x===sid)); }
/* por defecto los turnos quedan "cualquiera libre" si hay más de una que hace el servicio */
function proDefecto(sid){ return permiteCualquiera(sid) ? SIN : proPrincipal(sid); }
/* "Cualquiera" es solo para peluquería (varias profesionales). Manos, pies y estética van con quien tiene ese rol (ej: Barbara). */
const permiteCualquiera = sid => esPeluServ(sid) && prosPara(sid).length>1;
function prosArea(sid){ const ps=prosPara(sid); if(esPeluServ(sid)) return ps; const a=areaDe(sid); const r=ps.filter(p=>(p.roles||[]).some(x=>x.area===a)); return r.length?r:ps; }
const prosTW = sid => permiteCualquiera(sid) ? prosPara(sid) : prosArea(sid);
/* "quien esté disponible": primero la de menor precio, así la clienta paga lo que vio como "desde" */
const prosBaratoTW = sid => { const s=serv(sid); return prosTW(sid).slice().sort((a,b)=>precioLargo(s,TW.largo,a.id)-precioLargo(s,TW.largo,b.id)); };
const proPrincipal = sid => (prosArea(sid)[0]||{}).id;
function renderNtItems(){
  $("#nt-items").innerHTML = S.ntItems.map((i,k)=>{ const ps=prosPara(i.servId);
    return `<div class="cmd-row nt">
      <select aria-label="Servicio" onchange="S.ntItems[${k}].servId=this.value;S.ntItems[${k}].proId=proDefecto(this.value);renderNtItems()">${opcionesServ(i.servId)}</select>
      <select aria-label="Profesional" onchange="S.ntItems[${k}].proId=this.value;renderSlots()">${permiteCualquiera(i.servId)?`<option value="*" ${i.proId==="*"?"selected":""}>Cualquiera libre</option>`:""}${ps.length?ps.map(p=>`<option value="${p.id}" ${p.id===i.proId?"selected":""}>${p.nombre}</option>`).join(""):'<option value="">Sin asignar</option>'}</select>
      <button class="x" type="button" aria-label="Quitar servicio" onclick="S.ntItems.splice(${k},1);renderNtItems()" ${S.ntItems.length===1&&S.ntExcl?"disabled":""}>×</button></div>`; }).join("");
  if(!S.ntItems.length){ const r=ultimoNT();
    $("#nt-items").innerHTML=`<select id="nt-ch" aria-label="Servicio" onchange="agregarNtServ(this.value)"><option value="">Elige un servicio…</option>${opcionesServ("")}</select>${r?`<button type="button" class="sug-new" style="margin-top:8px" onclick="repetirUltimoNT()">↻ Repetir último servicio: ${esc(r.l.map(i=>serv(i.servId).nombre).join(" + "))}</button>`:""}`; }
  const dur=S.ntItems.reduce((a,i)=>a+serv(i.servId).dur,0), tot=S.ntItems.reduce((a,i)=>a+precioDe(i.servId,null,i.proId),0);
  renderSlots();
  const tt=$("#nt-test"); if(tt){ const c=S.clientes.find(x=>x.id===S.ntCli); const req=S.ntItems.some(i=>serv(i.servId).test); tt.textContent = req&&c&&!(c.test&&c.test.ok) ? (c.test?"Tuvo reacción en la prueba de alergia: no aplicar tintura":"Sin prueba de alergia: citala 48 h antes del color") : ""; }
  if(!S.ntItems.length){ $("#nt-res").textContent="Elige el servicio para ver los horarios."; return; }
  $("#nt-res").textContent=`Duración total ${dur>=60?(Math.floor(dur/60)+" h"+(dur%60?" "+dur%60+" min":"")):dur+" min"} · Precio estimado ${fmt(tot)}. El precio final se ajusta al cerrar la comanda.`;
}
function estadoSlot(f, ini){ TRAB_FLEX=true; try{ return estadoSlot0(f,ini); } finally{ TRAB_FLEX=false; } }
function estadoSlot0(f, ini){
  const kp=S.ntKeep&&S.ntKeep.fecha===f&&S.ntKeep.hora===ini;   // el horario que ya tenía el turno que se está editando
  if(S.ntPasado && !kp && !S.ntExcl && esPasado(f,ini)) return {ok:true, aviso:[], tarde:[]};   // lo que ya pasó se carga tal cual ocurrió: no hay agenda que respetar
  if(S.ntSobre && !kp){ return (!S.ntPasado && (f<HOY || (f===HOY && ini<=NOW_MIN))) ? {ok:false, por:"Ya pasó"} : {ok:true, aviso:[], tarde:[]}; }
  let off=0, aviso=[], tarde=[]; const extra=[];
  for(const i of S.ntItems){ const d=serv(i.servId).dur;
    if(i.proId && i.proId!==SIN){
      { const h=(pro(i.proId).horario||{})[parse(f).getDay()]; if(h&&ini+off+d>Math.min(h[1],CIERRE)) tarde.push(pro(i.proId).nombre); }
      if(!trabaja(i.proId,f,ini+off,d)){ if(!kp) return {ok:false, por:`${pro(i.proId).nombre} no trabaja en ese horario`, noTrab:true}; aviso.push(pro(i.proId).nombre); }
      if(solapa(i.proId,f,ini+off,d,S.ntExcl,i.servId)) return {ok:false, por:`${pro(i.proId).nombre} está ocupada`};
    }
    if(i.proId) extra.push({servId:i.servId, proId:i.proId, a:ini+off, d});
    off+=d; }
  if(!kp && !S.ntPasado && (f<HOY || (f===HOY && ini<=NOW_MIN))) return {ok:false, por:"Ya pasó"};
  if(!cabenSinAsignar(f,extra,S.ntExcl)) return {ok:false, por:"No queda ninguna profesional libre"};
  return {ok:true, aviso:[...new Set(aviso)], tarde:[...new Set(tarde)]};
}
function renderSlots(){
  const box=$("#nt-slots"); if(!box) return;
  const f=$("#nt-f").value, msg=$("#nt-slot-msg");
  if(!S.ntItems.length){ box.innerHTML=""; S.ntHora=null; msg.textContent="Elige un servicio para ver los horarios."; return; }
  if(!f){ box.innerHTML=""; msg.textContent="Elige un día."; return; }
  if(parse(f).getDay()===0){ box.innerHTML=""; S.ntHora=null; msg.textContent="Los domingos el salón está cerrado. Elige otro día."; return; }
  if(f<HOY && !(S.ntKeep&&S.ntKeep.fecha===f) && !S.ntPasado){ box.innerHTML=""; S.ntHora=null; msg.textContent="Ese día ya pasó."; return; }
  let libres=0, html="";
  const grilla=[], paso=pasoGrilla(S.ntItems.map(i=>i.servId)); for(let m=HORA_MIN_MANUAL; m<HORA_MAX_MANUAL; m+=paso) grilla.push(m);
  if(S.ntKeep&&S.ntKeep.fecha===f&&!grilla.includes(S.ntKeep.hora)){ grilla.push(S.ntKeep.hora); grilla.sort((x,y)=>x-y); }
  for(const m of grilla){
    const e=estadoSlot(f,m); if(e.ok) libres++;
    if(!e.ok && S.ntHora===m) S.ntHora=null;
    if(e.ok||(e.por!=="Ya pasó"&&!e.noTrab)) html+=`<button type="button" class="slot ${e.ok?"":"ocu"} ${S.ntHora===m?"sel":""}" ${e.ok?`onclick="S.ntHora=${m};renderSlots()"`:"disabled"} title="${e.ok?"Libre":e.por}">${hm(m)}</button>`;
  }
  box.innerHTML=html;
  const durTot=S.ntItems.reduce((a,i)=>a+serv(i.servId).dur,0);
  const bl=S.ntItems.flatMap(i=>i.proId&&i.proId!=="*"?bloqueosDe(i.proId,f).map(b=>`${b.proId?pro(b.proId).nombre:"El salón"}: ${b.motivo.toLowerCase()}`):[]);
  const noTrab=S.ntItems.filter(i=>i.proId&&i.proId!=="*"&&!(pro(i.proId).horario||{})[parse(f).getDay()]).map(i=>pro(i.proId).nombre);
  msg.innerHTML = !libres ? (noTrab.length?`${[...new Set(noTrab)].join(" y ")} no trabaja ese día. Prueba otro día o cambia de profesional.`:bl.length?`${[...new Set(bl)].join(", ")}. Prueba otro día.`:"No quedan horarios libres ese día para estos servicios. Prueba otro día o cambia de profesional.")
    : S.ntHora!==null ? `Turno de <b>${hm(S.ntHora)}</b> a <b>${hm(S.ntHora+durTot)}</b>.${esPasado(f,S.ntHora)?` <b>Es un turno que ya pasó:</b> al guardarlo se abre la comanda para cargar lo que se hizo y cómo pagó (queda en la caja de ese día).`:""}${(()=>{ const tr=estadoSlot(f,S.ntHora).tarde||[]; return tr.length?` <span class="neg">Termina después del cierre (${hm(S.ntHora+durTot)}): ${tr.join(" y ")} se queda más tarde.</span>`:""; })()}${(()=>{ const av=estadoSlot(f,S.ntHora).aviso||[]; return av.length?` <span class="neg">${av.join(" y ")} no tiene horario cargado a esa hora, revisalo.</span>`:""; })()}${S.ntItems.some(i=>i.proId===SIN)?" Queda <b>sin asignar</b>: quién lo hace se elige cuando llega la clienta o al cerrar la comanda.":""}` : `${libres} horarios libres. Solo se pueden elegir los que tienen lugar para todo el turno.`;
  const malDia=[...new Set(S.ntItems.filter(i=>!diaPermitido(i.servId,f)).map(i=>i.servId))];
  if(malDia.length){ const r=reglaDia(malDia[0]), px=fechasRegla(r,HOY,1)[0]; msg.innerHTML=`<span class="neg">${esc(serv(malDia[0]).nombre)} se hace solo ${textoRegla(r)}${px?` (próximo: ${DIAS[parse(px).getDay()]} ${parse(px).getDate()}/${parse(px).getMonth()+1})`:""}.</span> `+msg.innerHTML; }
}
function agregarNtItem(){ if(!S.ntItems.length){ const c=$("#nt-ch"); if(c) c.focus(); return; } const usados=S.ntItems.map(i=>i.servId); const s=S.servicios.find(x=>!usados.includes(x.id))||S.servicios[0]; S.ntItems.push({servId:s.id, proId:proDefecto(s.id)}); renderNtItems(); }
function guardarTurno(){
  if(!S.ntItems.length) return $("#err").textContent="Elige al menos un servicio.";
  const f=$("#nt-f").value, h=S.ntHora!==null&&S.ntHora!==undefined ? hm(S.ntHora) : "";
  let nombre, tel;
  if(S.ntCli){ const c=S.clientes.find(x=>x.id===S.ntCli); nombre=c.nombre; tel=c.tel; }
  else if(S.ntNueva){
    nombre=$("#nt-nn").value.trim(); const t=$("#nt-nt").value.replace(/\D/g,"");
    if(nombre.length<3) return $("#err").textContent="Escribe nombre y apellido de la clienta nueva.";
    if(!telAR(t)) return $("#err").textContent=ERR_TEL;
    const dup=S.clientes.find(x=>x.nombre.toLowerCase()===nombre.toLowerCase());
    if(dup) return $("#err").textContent=`${dup.nombre} ya está en la base. Buscala en la lista.`;
    tel=telAR(t);
  } else return $("#err").textContent="Elige una clienta de la lista o agregala como nueva.";
  if(S.ntItems.some(i=>!i.proId)) return $("#err").textContent="Hay un servicio sin profesional. Asignáselo a alguien desde Personal.";
  if(!f||!h) return $("#err").textContent="Elige un día y un horario libre.";
  if(!estadoSlot(f,mins(h)).ok && !(S.ntKeep) && !S.ntSobre) return $("#err").textContent="Ese horario ya no está libre. Elige otro.";
  if(parse(f).getDay()===0) return $("#err").textContent="Los domingos el local está cerrado.";
  let off=0; const items=S.ntItems.map(i=>{ const d=serv(i.servId).dur; const it={comp:i.comp||null, servId:i.servId, proId:i.proId, precio:precioDe(i.servId,null,i.proId), ini:off, dur:d}; off+=d; return it; });
  const ini=mins(h); if(ini<HORA_MIN_MANUAL) return $("#err").textContent=`El turno no puede empezar antes de las ${hm(HORA_MIN_MANUAL)}.`;
  const choca=(S.ntSobre||(S.ntPasado&&esPasado(f,ini)))?null:items.find(i=>i.proId!==SIN&&solapa(i.proId,f,ini+i.ini,i.dur,null,i.servId)); if(choca) return $("#err").textContent=`${pro(choca.proId).nombre} ya tiene un turno a las ${hm(ini+choca.ini)} para ${serv(choca.servId).nombre.toLowerCase()}. Prueba otra hora u otra profesional.`;
  if(S.ntNueva) S.clientes.push({id:uid("cl"), nombre, tel, email:$("#nt-nm").value.trim(), cumple:"", alta:HOY, notas:""});
  const pasado=esPasado(f,ini);
  const cliN=S.ntCli&&S.clientes.find(x=>x.id===S.ntCli);
  const nt={id:uid("t"), fecha:f, hora:hm(ini), dur:off, items, cliente:nombre, tel, ...(cliN&&cliN.nifty?{canje:true}:{}), estado:pasado?"porcobrar":"confirmado", origen:"Mostrador", pago:null, ...(S.ntSobre?{sobreturno:true}:{}), ...(pasado?{llego:hm(ini), cargadoDespues:true}:{})}; sincronizar(nt); S.turnos.push(nt);
  S.semana=lunes(f); closeModal(); if(S.view!=="turnos") go("turnos"); else render();
  if(S.ntSobre) logA("Dio un sobreturno", turnoTxt(nt), nt.id);
  if(pasado){ logA("Cargó un turno pasado", turnoTxt(nt), nt.id); toast("Turno cargado. Ahora completa lo que se hizo y el cobro"); if(puedeCobrar()) setTimeout(()=>abrirComanda(nt.id),150); }
  else toast(S.ntNueva?"Clienta agregada y turno agendado":"Turno agendado");
}

/* ============ caja ============ */
function venderProducto(turnoId){
  if(!S.productos.some(x=>x.cat==="Venta")) return toast("Primero carga productos para venta en Stock");
  const ps=S.productos.filter(p=>p.cat==="Venta"), tt=typeof turnoId==="string"?S.turnos.find(x=>x.id===turnoId):null;
  openModal(`<h3>Vender producto</h3><p class="muted" style="margin:-8px 0 12px">Para cuando la clienta compra un producto sin atenderse, o se lo lleva después. Si se atendió y se lo lleva en ese turno, cargalo en la comanda.</p>
  <div class="f"><label for="vp-cl">¿A quién? <small class="muted" style="font-weight:500">(opcional)</small></label><input id="vp-cl" list="vp-cls" value="${tt?esc(tt.cliente):""}" placeholder="Nombre de la clienta"><datalist id="vp-cls">${S.clientes.slice(0,400).map(c=>`<option value="${esc(c.nombre)}">`).join("")}</datalist></div>
  <div class="f"><label for="vp-p">Producto</label><select id="vp-p">${ps.map(p=>`<option value="${p.id}">${esc(p.nombre)}, ${fmt(p.precio)} (quedan ${p.stock})</option>`).join("")}</select></div>
  <div class="f"><label for="vp-v">Lo vendió</label><select id="vp-v"><option value="">Nadie en especial</option>${S.personal.map(q=>`<option value="${q.id}">${q.nombre}</option>`).join("")}</select></div>
  <div class="f2"><div class="f"><label for="vp-c">Cantidad</label><input id="vp-c" type="number" min="1" value="1"></div><div class="f"><label for="vp-m">Cobrar con</label><select id="vp-m">${PAGOS.map(x=>`<option value="${x}">${rot(x)}</option>`).join("")}</select></div></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarVenta()">Registrar venta</button></div>`);
}
function guardarVenta(){
  const p=prod($("#vp-p").value), c=parseInt($("#vp-c").value,10);
  if(!(c>0)) return $("#err").textContent="La cantidad tiene que ser 1 o más.";
  if(c>p.stock) return $("#err").textContent=`Solo quedan ${p.stock} en stock.`;
  p.stock-=c; S.ventas.push({id:uid("v"), fecha:S.view==="caja"?S.fechaCaja:HOY, prodId:p.id, cant:c, precio:p.precio, costo:p.costo, pago:$("#vp-m").value, vendidoPor:$("#vp-v").value||null, ...(($("#vp-cl").value||"").trim()?{cliente:$("#vp-cl").value.trim()}:{})});
  closeModal(); render(); toast("Venta registrada");
}

/* ============ servicios ============ */
const efMinMedio = s => precioLargoEf(s,"medio");
function comProm(s){ const ps=S.personal.filter(p=>p.servs.some(([id])=>id===s.id)); return ps.length ? ps.reduce((a,p)=>a+comDe(p.id,s.id),0)/ps.length : 0; }
function servicios(){
  if(!esAdmin()) return serviciosEquipo();
  const c=calcMes();
  $("#main").innerHTML = `
  <div class="head"><div><h1>Servicios</h1><div class="sub">Lo que cuesta hacer cada servicio y lo que deja.</div></div><div class="row"><button class="btn sm" onclick="verCategorias()">Categorías</button>${esAdmin()?`<button class="btn sm" onclick="catAConsultar()">Precios a consultar</button>`:""}<button class="btn sm" onclick="actualizarPrecios()">Actualizar precios</button><button class="btn dark sm" onclick="formServicio()">Nuevo servicio</button></div></div>
  ${S.cambios.length?`<p class="note" style="margin:-12px 0 14px">Último cambio de precios: ${S.cambios[0].txt.toLowerCase()} (${parse(S.cambios[0].fecha).getDate()}/${parse(S.cambios[0].fecha).getMonth()+1}).</p>`:""}
  ${(()=>{ const sin=S.servicios.filter(x=>!x.soloExtra&&!S.personal.some(p=>p.servs.some(([id])=>id===x.id))); return sin.length?`<div class="cmd-alerta amarilla" style="margin:0 0 12px"><b>${sin.length} ${sin.length===1?"servicio no sale":"servicios no salen"} en el turnero porque nadie lo hace:</b> ${sin.slice(0,8).map(x=>esc(x.nombre)).join(", ")}${sin.length>8?"…":""}. Entra a cada uno y marca quién lo hace.</div>`:""; })()}
  ${barraServ()}
  <div class="panel"><div class="tw"><table>
    <thead><tr><th>Servicio</th><th>Lo hace</th><th class="n">Duración</th><th class="n">Precio de lista</th><th class="n">Productos (prom.)</th><th class="n">Comisión</th><th class="n">Le queda al salón</th><th class="n">De cada $100</th><th class="n">Este mes</th><th></th></tr></thead>
    <tbody>${servGrupos().map(([cat,l])=>l.map(s=>{ const ins=costoServ(s), com=efMinMedio(s)*comProm(s), queda=s.precio-ins-com, n=c.items.filter(i=>i.servId===s.id).length;
      const quienes=S.personal.filter(p=>p.servs.some(([id])=>id===s.id));
      return `<tr ${filaServAttrs(s)}><td><b>${esc(s.nombre)}</b>${s.zona?`<div class="muted" style="font-size:12px">${esc(s.zona)}</div>`:""}${s.pose?`<div class="muted" style="font-size:12px">Pose de ${s.pose.dur} min</div>`:""}</td><td>${quienes.length?quienes.map(p=>`<span class="who"><span class="pdot" style="background:${p.color}"></span>${p.nombre}</span>`).join(""):'<span class="chip alert">Sin asignar</span>'}</td><td class="n">${s.dur} min</td><td class="n">${precioDoble(s)}</td><td class="n" title="${(s.receta||[]).map(([pid,c])=>prod(pid)?prod(pid).nombre+" "+fmtCant(c,prod(pid).unidad):"").join(", ")}">${fmt(ins)}<div class="muted" style="font-size:12px">${ins?"según lo retirado":"sin datos aún"}</div></td><td class="n">${fmt(com)}</td><td class="n"><b>${fmt(queda)}</b></td><td class="n">${s.precio?"$"+Math.round(queda/s.precio*100):"–"}</td><td class="n">${n}</td><td><button class="btn sm" onclick="formServicio('${s.id}')">Editar</button></td></tr>`; }).join("")).join("")}</tbody>
  </table><p class="muted" id="sv-vacio" hidden>No hay servicios con ese nombre.</p></div>
  <p class="note">Los servicios con tiempo de pose liberan a la profesional durante ese rato, así se puede dar otro turno en el medio. "Le queda al salón" es el precio menos el costo promedio de productos (calculado con lo que se retira del depósito en los últimos 30 días, repartido según la duración de cada servicio) y la comisión de quien lo hace. Con eso se pagan después los sueldos, el alquiler y los demás gastos. Si se cambia un precio, los turnos nuevos ya salen con el valor actualizado. Los servicios aparecen en el turnero online solo si alguien del equipo los tiene asignados.</p></div>${panelPaquetes()}`;
  filtrarServ();
}
/* pasar todos los servicios de una categoría a "consultar precio" (lo toca una persona, no corre solo) */
function catAConsultar(){
  const cats=nombresCat(); const c=S._catCons||(cats.includes("Alisados")?"Alisados":cats[0]);
  const l=S.servicios.filter(x=>catDe(x)===c||x.cat===c), nuevos=l.filter(x=>!x.consultar);
  openModal(`<h3>Precios a consultar</h3>
  <p class="muted" style="margin:0 0 12px">Los servicios de la categoría quedan con "Consultar precio". La clienta paga un anticipo fija para reservar y tiene que subir una foto de su pelo. Los precios anteriores se guardan por si quieres volver atrás.</p>
  <div class="f"><label for="cc-c">Categoría</label><select id="cc-c" onchange="S._catCons=this.value;catAConsultar()">${cats.map(x=>`<option ${x===c?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
  <div class="f"><label for="cc-s">Anticipo fija para reservar</label><input id="cc-s" type="number" value="${SENA_FIJA_DEF}"></div>
  <p style="margin:0 0 4px"><b>${nuevos.length}</b> ${nuevos.length===1?"servicio pasa":"servicios pasan"} a consultar:</p><p class="muted" style="margin:0 0 8px;font-size:14px">${l.map(x=>esc(x.nombre)+(x.consultar?" (ya estaba)":"")).join(", ")||"Esta categoría no tiene servicios."}</p>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" ${l.length?"":"disabled"} onclick="aplicarCatAConsultar(S._catCons||document.getElementById('cc-c').value)">Pasar a consultar</button></div>`);
}
function aplicarCatAConsultar(c){
  const sf=Math.round(+$("#cc-s").value); if(!(sf>0)) return $("#err").textContent="Escribe cuánto es el anticipo fija.";
  const l=S.servicios.filter(x=>catDe(x)===c||x.cat===c); let n=0;
  l.forEach(s=>{ if(!s.consultar && (s.precio>0||s.escala)) s.precioAntes={precio:s.precio, ef:s.ef, escala:s.escala||null, escalaEf:s.escalaEf||null};
    if(!s.consultar) n++; Object.assign(s,{consultar:true, senaFija:sf, precio:0, ef:0, escala:null, escalaEf:null}); });
  logA("Pasó servicios a consultar precio", `${c}: ${n} servicios, anticipo fija ${fmt(sf)}`);
  closeModal(); render(); toast(`${l.length} ${l.length===1?"servicio":"servicios"} a consultar precio`);
}
function formServicio(id){
  const s = id ? serv(id) : {nombre:"", dur:60, precio:"", receta:[]};
  S.recEd = (s.receta||[]).map(r=>[...r]);
  const pros = S.personal.filter(p=>p.rol!=="Recepción" || p.servs.length);
  openModal(`<h3>${id?esc(s.nombre):"Nuevo servicio"}</h3>
  <div class="f"><label for="es-n">Nombre</label><input id="es-n" value="${esc(s.nombre)}" placeholder="Ej: Baño de crema"></div>
  <div class="f" ${DESC_EF?"":"hidden"}><label class="chk"><input type="checkbox" id="es-sd" ${sinDescEf(s.id?s:{nombre:"",cat:s.cat})?"checked":""} onchange="efForm()"> Mismo precio en efectivo <small class="muted" style="font-weight:500">(sin el ${DESC_EF}% de descuento, como manos, pies y cejas)</small></label></div>
  <div class="f"><label class="chk"><input type="checkbox" id="es-cons" ${s.consultar?"checked":""} onchange="$('#es-consw').style.display=this.checked?'':'none';$('#es-precios').style.display=this.checked?'none':'';$('#es-pw').style.display=(this.checked||$('#es-esc').checked)?'none':''"> Precio a consultar <small class="muted" style="font-weight:500">(la clienta sube una foto y paga un anticipo fija)</small></label></div>
  <div id="es-consw" style="${s.consultar?"":"display:none"}"><div class="f"><label for="es-sf">Anticipo fija para reservar</label><input id="es-sf" type="number" value="${s.senaFija||SENA_FIJA_DEF}"></div></div>
  <div id="es-precios" style="${s.consultar?"display:none":""}">
  <div class="f"><label class="chk"><input type="checkbox" id="es-esc" ${s.escala||(s.consultar&&s.precioAntes&&s.precioAntes.escala)?"checked":""} onchange="$('#es-escw').style.display=this.checked?'':'none';$('#es-pw').style.display=this.checked?'none':''"> El precio cambia según el largo del pelo</label></div>
  <div id="es-escw" style="${s.escala?"":"display:none"}"><p class="muted" style="margin:0 0 4px;font-size:13px">Precio de lista</p><div class="f2" style="grid-template-columns:repeat(3,1fr)">${LARGOS.map(([k,l,d])=>`<div class="f"><label for="es-${k}">${l}</label><input id="es-${k}" type="number" value="${s.escala?s.escala[k]:(s.consultar&&s.precioAntes&&s.precioAntes.escala?s.precioAntes.escala[k]:"")}" placeholder="0" title="${d}" oninput="efForm()"></div>`).join("")}</div>
    <p class="muted es-efc" style="margin:0 0 10px;font-size:13px;${DESC_EF?"":"display:none"}">En efectivo: ${LARGOS.map(([k,l])=>`${l.toLowerCase()} <b id="es-ef${k}">${s.escala?fmt(precioLargoEf(s,k)):"–"}</b>`).join(" · ")}</p></div>
  </div>
  <div class="f2"><div class="f" id="es-pw" style="${s.escala||s.consultar?"display:none":""}"><label for="es-p">Precio de lista</label><input id="es-p" type="number" value="${s.consultar&&s.precioAntes?s.precioAntes.precio:s.precio}" placeholder="0" oninput="efForm()"><p class="muted es-efc" style="margin:6px 0 0;font-size:13px;${DESC_EF?"":"display:none"}">En efectivo: <b id="es-ef">${s.precio?fmt(precioLargoEf(s)):"–"}</b></p></div><div class="f"><label for="es-d">Duración</label><select id="es-d">${[15,30,45,60,90,120,150,180,210,240].map(m=>`<option value="${m}" ${m===s.dur?"selected":""}>${m} minutos</option>`).join("")}</select></div></div>
  <div class="f2"><div class="f"><label for="es-ret">Cada cuánto conviene volver</label><select id="es-ret"><option value="0">No aplica</option>${[3,4,5,6,8,9,10,12,16].map(w=>`<option value="${w*7}" ${s.retoque===w*7?"selected":""}>Cada ${w} semanas${w===12?" (3 meses)":""}</option>`).join("")}</select></div>
  <div class="f"><label class="chk" style="margin-top:26px"><input type="checkbox" id="es-test" ${s.test?"checked":""}> Requiere prueba de alergia</label></div></div>
  <div class="f"><label class="chk"><input type="checkbox" id="es-pose" ${s.pose?"checked":""} onchange="$('#es-posew').style.display=this.checked?'':'none'"> Tiene tiempo de pose (la profesional queda libre)</label></div>
  <div class="f2" id="es-posew" style="${s.pose?"":"display:none"}"><div class="f"><label for="es-pd">Empieza a los</label><select id="es-pd">${[30,45,60,90,120].map(v=>`<option value="${v}" ${s.pose&&s.pose.desde===v?"selected":""}>${v} min</option>`).join("")}</select></div><div class="f"><label for="es-pl">Dura</label><select id="es-pl">${[30,45,60].map(v=>`<option value="${v}" ${s.pose&&s.pose.dur===v?"selected":""}>${v} min</option>`).join("")}</select></div></div>
  <p class="muted" style="margin:0 0 10px;font-size:13px">Anticipo al reservar online: ${SENA_DEF}% del precio, con tarjeta (igual para todos los servicios).</p>
  <div class="f"><label for="es-desc">Descripción para el turnero</label><textarea id="es-desc" rows="2" placeholder="Qué es y para quién">${esc(s.desc||"")}</textarea></div>
  <div class="f"><label for="es-inc">Qué incluye (uno por línea)</label><textarea id="es-inc" rows="3">${esc((s.incluye||[]).join("\n"))}</textarea></div>
  <div class="f"><label for="es-cat">Categoría</label><select id="es-cat">${nombresCat(s.cat).map(x=>`<option ${catDe(s.id?s:{})===x||s.cat===x?"selected":""}>${x}</option>`).join("")}</select><p class="muted" style="margin:4px 0 0;font-size:12.5px">Define el área (peluquería, uñas, depilación o estética) para calcular la comisión y filtrar la agenda.</p></div>
  <div class="f"><label>¿Qué días se hace?</label><div class="row" style="gap:6px;flex-wrap:nowrap"><select id="es-rn" style="flex:1" onchange="$('#es-rd').disabled=!this.value"><option value="">Todos los días que atiende</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${s.soloDia&&+s.soloDia.n===n?"selected":""}>Solo el ${ORD[n]}</option>`).join("")}</select><select id="es-rd" style="flex:1" ${s.soloDia&&s.soloDia.n?"":"disabled"}>${[1,2,3,4,5,6].map(d=>`<option value="${d}" ${s.soloDia&&+s.soloDia.dow===d?"selected":(!s.soloDia&&d===2?"selected":"")}>${DIAS[d]} del mes</option>`).join("")}</select></div><p class="muted" style="margin:4px 0 0;font-size:12.5px">Por ejemplo, depilación: solo el tercer martes de cada mes. El turnero muestra solo esas fechas.</p></div>
  <div class="f"><label for="es-zona">Subcategoría <small class="muted" style="font-weight:500">(opcional)</small></label><input id="es-zona" list="es-zonas" value="${esc(s.zona||"")}" placeholder="Ej: Rostro y cuello, Zona superior"><datalist id="es-zonas">${[...new Set(S.servicios.map(x=>x.zona).filter(Boolean))].map(z=>`<option value="${esc(z)}">`).join("")}</datalist><p class="muted" style="margin:4px 0 0;font-size:12.5px">En el turnero, los servicios de una categoría se agrupan y filtran por subcategoría.</p></div>
  <div class="f" style="display:none"><div id="rec-ed"></div></div>
  <div class="f"><label>Quién lo hace y cuánto cobra</label><p class="muted" style="margin:-2px 0 8px;font-size:13px">Si alguien cobra distinto al precio de lista, escribe su precio. Vacío = precio de lista.</p>
    <div class="pp-ed">${pros.map(p=>{ const o=(s.porPro||{})[p.id]; return `<div class="pp-row"><label class="chk"><input type="checkbox" class="pp-chk" value="${p.id}" ${id&&p.servs.some(([x])=>x===id)?"checked":""}><span class="pdot" style="background:${p.color}"></span>${esc(p.nombre)}</label>
      <span class="pp-in pp-uno" ${s.escala?'style="display:none"':""}><input type="number" min="0" data-pp="${p.id}" value="${o!=null&&typeof o!=="object"?o:""}" placeholder="Lista"></span>
      <span class="pp-in pp-esc" ${s.escala?"":'style="display:none"'}>${LARGOS.map(([k,l])=>`<input type="number" min="0" data-ppe="${p.id}" data-l="${k}" value="${o&&typeof o==="object"&&o[k]?o[k]:""}" placeholder="${l}" title="${l}">`).join("")}</span></div>`; }).join("")}</div></div>
  <div class="err" id="err"></div>
  <div class="mfoot">${id?`<button class="btn" style="color:var(--alert);margin-right:auto" onclick="eliminarServicio('${id}')">Eliminar servicio</button>`:""}<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarServicio('${id||""}')">${id?"Guardar cambios":"Agregar servicio"}</button></div>`, true);
  renderRecEd();
}
function renderRecEd(){
  const ins=S.productos.filter(p=>p.cat==="Uso interno");
  $("#rec-ed").innerHTML = S.recEd.map(([pid,c],k)=>{ const p=prod(pid); return `<div class="cmd-row rec">
    <select aria-label="Producto" onchange="S.recEd[${k}][0]=this.value;renderRecEd()">${ins.map(x=>`<option value="${x.id}" ${x.id===pid?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select>
    <div class="inu"><input aria-label="Cantidad" type="number" min="0" value="${c}" oninput="S.recEd[${k}][1]=+this.value||0;costoRecEd()"><span>${p.unidad}</span></div>
    <span class="rec-c">${fmt(c*costoUnit(p))}</span>
    <button class="x" type="button" aria-label="Quitar" onclick="S.recEd.splice(${k},1);renderRecEd()">×</button></div>`; }).join("") +
    `<button type="button" class="sug-new" onclick="S.recEd.push([S.productos.find(x=>x.cat==='Uso interno').id,1]);renderRecEd()">+ Agregar producto</button><div class="rec-tot" id="rec-tot"></div>`;
  costoRecEd();
}
function costoRecEd(){ $("#rec-tot").innerHTML=`Costo de productos por servicio: <b>${fmt(costoLista(S.recEd))}</b>`; document.querySelectorAll("#rec-ed .rec").forEach((r,k)=>{ const [pid,c]=S.recEd[k]; r.querySelector(".rec-c").textContent=fmt(c*costoUnit(prod(pid))); }); }
function guardarServicio(id){
  const nombre=$("#es-n").value.trim(), precio=+$("#es-p").value, dur=+$("#es-d").value, receta=S.recEd.filter(([,c])=>c>0);
  if(!nombre) return $("#err").textContent="Escribe el nombre del servicio.";
  const consultar=$("#es-cons").checked, senaFija=consultar?Math.round(+$("#es-sf").value):0;
  if(consultar && !(senaFija>0)) return $("#err").textContent="Escribe cuánto es el anticipo fija.";
  const conEsc=!consultar&&$("#es-esc").checked; let escala=null, precioF=consultar?0:precio;
  const sd=$("#es-sd").checked, efX=v=>sd?(+v||0):efDe(v); let escalaEf=null, efF=efX(precio);
  if(conEsc){ escala={corto:+$("#es-corto").value, medio:+$("#es-medio").value, largo:+$("#es-largo").value}; if(!(escala.corto>0&&escala.medio>0&&escala.largo>0)) return $("#err").textContent="Completa el precio para corto, medio y largo."; precioF=escala.medio;
    escalaEf={corto:efX(escala.corto), medio:efX(escala.medio), largo:efX(escala.largo)}; efF=escalaEf.medio; }
  else if(!consultar && (!(precio>=0) || $("#es-p").value==="")) return $("#err").textContent="Escribe el precio (0 si es sin cargo).";
  let s = id ? serv(id) : null;
  if(!s){ s={id:uid("s")}; S.servicios.push(s); }
  const pose=$("#es-pose").checked?{desde:+$("#es-pd").value, dur:+$("#es-pl").value}:null;
  if(pose && pose.desde+pose.dur>=dur) return $("#err").textContent="El tiempo de pose tiene que terminar antes de que termine el servicio.";
  s.desc=$("#es-desc").value.trim(); s.incluye=$("#es-inc").value.split("\n").map(x=>x.trim()).filter(Boolean);
  Object.assign(s,{ef:efF!=null?efF:precioF, escalaEf, sinDescEf:sd});
  s.soloDia=$("#es-rn")&&$("#es-rn").value?{n:+$("#es-rn").value, dow:+$("#es-rd").value}:null;
  s.cat=$("#es-cat").value; s.zona=($("#es-zona")?$("#es-zona").value.trim():"")||null;
  if(consultar){ if(!s.consultar && (s.precio>0||s.escala)) s.precioAntes={precio:s.precio, ef:s.ef, escala:s.escala||null, escalaEf:s.escalaEf||null}; s.consultar=true; s.senaFija=senaFija; s.ef=0; s.escalaEf=null; }
  else { delete s.consultar; delete s.senaFija; delete s.precioAntes; }
  Object.assign(s,{nombre,precio:precioF,escala,receta,dur,retoque:+$("#es-ret").value||0, test:$("#es-test").checked, pose});
  const marcados=[...document.querySelectorAll(".pp-chk:checked")].map(x=>x.value);
  const porPro={}; document.querySelectorAll("[data-pp]").forEach(i=>{ if(!escala && i.value!=="" && +i.value>=0 && +i.value!==precioF) porPro[i.dataset.pp]=+i.value; });
  if(escala){ const g={}; document.querySelectorAll("[data-ppe]").forEach(i=>{ if(i.value!==""&&+i.value>0){ (g[i.dataset.ppe]=g[i.dataset.ppe]||{})[i.dataset.l]=+i.value; } });
    Object.entries(g).forEach(([pid,o])=>{ const full={corto:o.corto||o.medio||escala.corto, medio:o.medio||escala.medio, largo:o.largo||o.medio||escala.largo}; if(full.corto!==escala.corto||full.medio!==escala.medio||full.largo!==escala.largo) porPro[pid]=full; }); }
  s.porPro=Object.keys(porPro).length?porPro:null;
  S.personal.forEach(p=>{ const tiene=p.servs.some(([x])=>x===s.id), todo=(p.todos||[]).includes(areaDe(s.id));
    if((marcados.includes(p.id)||(!id&&todo))&&!tiene) p.servs.push([s.id,1]);
    if(id&&!marcados.includes(p.id)&&tiene){ p.servs=p.servs.filter(([x])=>x!==s.id); if(todo) p.todos=p.todos.filter(a=>a!==areaDe(s.id)); } });
  closeModal(); render(); toast(id?"Cambios guardados":"Servicio agregado");
}

function eliminarServicio(id){
  const s=serv(id); const prox=S.turnos.filter(t=>t.fecha>=HOY&&(t.estado==="pendiente"||t.estado==="confirmado")&&its(t).some(i=>i.servId===id)).length;
  openModal(`<h3>¿Eliminar ${esc(s.nombre)}?</h3>
    <p>Deja de aparecer en el turnero, en los turnos nuevos, en la comanda y en las fichas del equipo.</p>
    <p class="muted" style="font-size:14px">Los turnos, cobros y estadísticas que ya tienen este servicio no se tocan. Se borra para siempre: no se puede restaurar.</p>
    ${prox?`<p class="cmd-alerta amarilla">Hay ${prox} ${prox===1?"turno próximo":"turnos próximos"} con este servicio. Se mantienen, pero conviene revisarlos.</p>`:""}
    <div class="mfoot"><button class="btn" onclick="formServicio('${id}')">← Volver</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="confirmarEliminarServicio('${id}')">Sí, eliminar</button></div>`);
}
function servEnUso(id){ const q='"'+id+'"'; return S.turnos.some(t=>JSON.stringify(t).includes(q)) || (S.ventas||[]).some(v=>JSON.stringify(v).includes(q)); }
/* un servicio eliminado se borra para siempre; solo queda un registro mínimo e invisible si hay turnos o cobros viejos que lo nombran */
function borrarServicioParaSiempre(id){
  const i=S.servicios.findIndex(x=>x.id===id); if(i<0) return null;
  const s=S.servicios.splice(i,1)[0]; S.personal.forEach(p=>{ p.servs=p.servs.filter(([x])=>x!==id); });
  S.serviciosBaja=(S.serviciosBaja||[]).filter(x=>x.id!==id);
  if(servEnUso(id)) S.serviciosBaja.push({id:s.id, nombre:s.nombre, cat:s.cat, dur:s.dur, precio:s.precio, ef:s.ef, baja:HOY, oculto:true});
  return s;
}
function purgarServiciosEliminados(){
  if(!esAdmin()||!(S.serviciosBaja||[]).length) return;
  const antes=S.serviciosBaja.length, nuevo=[];
  S.serviciosBaja.forEach(x=>{ if(!servEnUso(x.id)) return; nuevo.push(x.oculto?x:{id:x.id, nombre:x.nombre, cat:x.cat, dur:x.dur, precio:x.precio, ef:x.ef, baja:x.baja||HOY, oculto:true}); });
  if(nuevo.length===antes && nuevo.every(x=>x.oculto)) return;
  S.serviciosBaja=nuevo; logA("Borró para siempre los servicios eliminados", `${antes-nuevo.length} borrados del todo`, null, "Sistema (automático)");
}
function confirmarEliminarServicio(id){
  const s=borrarServicioParaSiempre(id); if(!s) return closeModal();
  logA("Eliminó un servicio", s.nombre); closeModal(); render(); toast("Servicio eliminado para siempre");
}
function restaurarUno(id){
  const i=(S.serviciosBaja||[]).findIndex(s=>s.id===id); if(i<0) return null;
  const s=S.serviciosBaja.splice(i,1)[0], hacian=s.hacian||[]; delete s.baja; delete s.hacian; S.servicios.push(s);
  const ar=areaDe(s.id);
  S.personal.forEach(p=>{ if(p.servs.some(([x])=>x===s.id)) return; if(hacian.includes(p.id)||(p.todos||[]).includes(ar)||rolesDe(p).some(r=>r.area&&r.area===ar)) p.servs.push([s.id,1]); });
  return s;
}
function restaurarServicio(id){ const s=restaurarUno(id); if(!s) return; logA("Restauró un servicio", s.nombre); render(); toast("Servicio restaurado. Revisa quién lo hace."); }
function restaurarCat(cat){ const ids=(S.serviciosBaja||[]).filter(x=>catDe(x)===cat).map(x=>x.id); const n=ids.filter(id=>restaurarUno(id)).length; if(!n) return; logA("Restauró servicios", `${cat} · ${n} ${n===1?"servicio":"servicios"}`); render(); toast(`Se restauraron ${n} de ${cat}. Revisa quién los hace.`); }

/* categorías de servicios */
const GRUPOS_TW=["Cabello","Barbería","Peluquería","Manicura","Pedicura","Estética"];
const ICONOS_TW={"Cabello":'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>', "Barbería":'<path d="M4 14c2.5 0 3.5-3 6-3 1 0 1.6.6 2 1.2.4-.6 1-1.2 2-1.2 2.5 0 3.5 3 6 3-1 2.2-3 3.4-5.2 3-1.3-.2-2.2-1-2.8-2-.6 1-1.5 1.8-2.8 2C7 17.4 5 16.2 4 14z"/>', "Peluquería":'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  "Manicura":'<path d="M9.5 3h5v4h-5z"/><path d="M8 7h8l1 4v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8z"/><path d="M10 12h4"/>',
  "Pedicura":'<path d="M8.5 21C6 21 5 18.5 5 15.5S6.2 9 7.5 7.6c1.4-1.4 3.3-.6 3.8 1.3.6 2.3.2 5.3-.3 7.6-.5 2.4-1 4.5-2.5 4.5z"/><circle cx="13.5" cy="5.2" r="1.4"/><circle cx="16.4" cy="6.8" r="1.2"/><circle cx="18.5" cy="9.4" r="1.1"/><circle cx="10.6" cy="3.6" r="1.5"/>',
  "Estética":'<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'};
const GRUPO_DE_AREA={"Peluquería":"Peluquería","Uñas":"Manicura","Depilación":"Estética","Estética":"Estética"};
const grupoCat = c => { const x=(S.categorias||[]).find(k=>k.nombre===c); return (x&&GRUPOS_TW.includes(x.grupo)) ? x.grupo : (GRUPO_DE_AREA[areaCat(c)]||"Peluquería"); };
const NO_TURNERO=["Dueña","Recepcionista","Recepción","Administración"];
function rolTW(p){
  if(p.roles&&p.roles.length){ const rs=p.roles.filter(r=>r.area&&r.rol); if(rs.length) return nombreRoles(rs); }
  const t=p.especialidad||p.rol||""; if(!NO_TURNERO.includes(t)&&!/^(Dueña|Recepcionista)/.test(t)) return t.replace(/^Dueña y /,"").replace(/^./,c=>c.toUpperCase());
  return "Estilista";
}
/* subcategorías (ej. depilación: rostro y cuello, zona superior, zona inferior) */
const ORDEN_ZONAS=["Rostro y cuello","Zona superior","Zona inferior"];
const ordenZona = z => { const i=ORDEN_ZONAS.indexOf(z); return i<0?99:i; };
function avisoReglaTW(ls){
  const rs=ls.map(x=>reglaDia(x.id)); if(!rs[0]||!rs.every(r=>r&&r.n===rs[0].n&&r.dow===rs[0].dow)) return "";
  const prox=ls.map(x=>primerLibre(x.id)).filter(Boolean).sort((a,b)=>(a.f+hm(a.m)).localeCompare(b.f+hm(b.m)))[0];
  return `<p class="pb-aviso pb-regla">${prox?`Próxima cita disponible: <b>${DIAS[parse(prox.f).getDay()]} ${parse(prox.f).getDate()}/${parse(prox.f).getMonth()+1}, ${hm(prox.m)} h</b>`:"Por ahora no hay lugares libres. Escríbenos y te avisamos cuando abramos fechas."}</p>`;
}
function listaZonasTW(ls){
  const aviso=avisoReglaTW(ls);
  const zs=[...new Set(ls.map(s=>s.zona).filter(Boolean))].sort((a,b)=>ordenZona(a)-ordenZona(b)||a.localeCompare(b));
  if(!zs.length) return aviso+`<div class="pb-list">${ls.map(tarjetaServTW).join("")}</div>`;
  const sin=ls.filter(s=>!s.zona), grupos=[...zs.map(z=>[z,ls.filter(s=>s.zona===z)]), ...(sin.length?[["Otros",sin]]:[])];
  return aviso+`<div class="pb-acc pb-acc-sub">${grupos.map(([z,l],k)=>{ const ab=TW.zonaAb===z, min=Math.min(...l.map(listaMin).filter(v=>v>0));
    return `<div class="pb-acc-cat ${ab?"open":""}"><button class="pb-acc-h" data-z="${esc(z)}" aria-expanded="${ab}" onclick="TW.zonaAb=TW.zonaAb===this.dataset.z?null:this.dataset.z;render()"><span><b>${esc(z)}</b><small>${l.length} ${l.length===1?"servicio":"servicios"}</small></span><i aria-hidden="true">›</i></button>${ab?`<div class="pb-list">${l.map(tarjetaServTW).join("")}</div>`:""}</div>`; }).join("")}</div>`;
}
const sinTilde = t => String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function buscarServTW(q){
  TW.q=q; const res=$("#tw-res"), nav=$("#tw-nav"); if(!res||!nav) return;
  const t=sinTilde(q).trim();
  if(t.length<2){ res.innerHTML=""; nav.hidden=false; return; }
  nav.hidden=true;
  const palabras=t.split(/\s+/);
  const ls=S.servicios.filter(x=>!x.soloExtra && prosPara(x.id).length && palabras.every(w=>sinTilde(x.nombre+" "+catDe(x)+" "+(x.desc||"")).includes(w)));
  res.innerHTML = ls.length ? `<p class="muted" style="margin:0 0 8px;font-size:13.5px">${ls.length} ${ls.length===1?"resultado":"resultados"}</p><div class="pb-list">${ls.map(tarjetaServTW).join("")}</div>`
    : `<p class="pb-aviso" style="margin-top:0">No encontramos "${esc(q.trim())}". Prueba con otra palabra o escríbenos y te asesoramos.</p>`;
}
function tarjetaProTW(){ const p=TW.proId&&TW.proId!=="cualquiera"?pro(TW.proId):null; if(!p) return ""; const r=ratingPro(p.id);
  return `<div class="pb-prosel">${avHTML(p,"pb-av sm")}<div><small>Te atiende</small><b>${esc(p.nombre)}</b><small>${esc(rolTW(p))}${r?` · <span class="est">★</span> ${r.prom.toFixed(1).replace(".",",")}`:""}</small></div></div>`; }
function tarjetaServTW(x){ const r=primerLibre(x.id);
  return `<div class="pb-serv3">
    <div class="pb-s3-top"><b>${esc(x.nombre)}</b><span class="pb-pr2">${x.consultar?"Valor según diagnóstico":x.precio===0?"Sin cargo":`${fmt(listaMin(x))}`}</span></div>
    <small>${durTxt(x.dur)}${x.desc?" · "+esc(x.desc):""}</small>
    ${x.incluye&&x.incluye.length?`<details class="pb-inc2"><summary>Qué incluye</summary><ul>${x.incluye.map(k=>`<li>${esc(k)}</li>`).join("")}</ul>${x.ideal?`<p><b>Ideal para:</b> ${esc(x.ideal)}</p>`:""}</details>`:""}
    <div class="pb-s3-foot">${r?`<span class="pb-prox">Próximo: ${cuandoTxt(r)}</span>`:"<span></span>"}<button class="btn sm dark" onclick="elegirServ('${x.id}')">Reservar</button></div></div>`; }
const nombresCat = extra => { const l=(S.categorias||[]).map(c=>c.nombre); if(extra && !l.includes(extra)) l.push(extra); return l; };
const ordenarCats = l => l.slice().sort((a,b)=>{ const n=nombresCat(), i=n.indexOf(a), j=n.indexOf(b); return (i<0?99:i)-(j<0?99:j); });
function verCategorias(){
  const cs=S.categorias||(S.categorias=[]);
  openModal(`<h3>Categorías</h3><p class="muted" style="margin-top:-8px;font-size:14px">El <b>rubro</b> define qué comisión se paga. <b>En el turnero</b> define en cuál de los cuatro grupos la ve la clienta: Peluquería, Manicura, Pedicura o Estética. El orden es el mismo con el que se ven en el turnero.</p>
    <div id="cat-ed"></div>
    <button type="button" class="sug-new" onclick="S.categorias.push({nombre:'',area:'Peluquería',nueva:true});renderCatEd();setTimeout(()=>{const l=document.querySelectorAll('.cat-n');l[l.length-1].focus()},0)">+ Agregar categoría</button>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn dark" onclick="cerrarCategorias()">Listo</button></div>`, true);
  S._catAntes=cs.map(c=>c.nombre); renderCatEd();
}
function renderCatEd(){
  const cs=S.categorias; guardarDatos();
  $("#cat-ed").innerHTML = cs.map((c,k)=>{ const n=S.servicios.filter(s=>catDe(s)===c.nombre).length;
    return `<div class="cat-row">
      <div class="cat-ord"><button type="button" aria-label="Subir" ${k===0?"disabled":""} onclick="moverCat(${k},-1)">▲</button><button type="button" aria-label="Bajar" ${k===cs.length-1?"disabled":""} onclick="moverCat(${k},1)">▼</button></div>
      <div class="cat-main"><input class="cat-n inl" value="${esc(c.nombre)}" placeholder="Nombre de la categoría" onchange="renombrarCat(${k},this.value)">
        <div class="cat-sub"><label class="cat-l">Rubro<select class="inl" aria-label="Rubro" onchange="S.categorias[${k}].area=this.value;renderCatEd()">${AREAS.map(a=>`<option ${c.area===a?"selected":""}>${a}</option>`).join("")}</select></label>
        <label class="cat-l">En el turnero<select class="inl" aria-label="Grupo en el turnero" onchange="S.categorias[${k}].grupo=this.value;renderCatEd()">${GRUPOS_TW.map(g=>`<option ${grupoCat(c.nombre)===g?"selected":""}>${g}</option>`).join("")}</select></label><span class="muted">${n} ${n===1?"servicio":"servicios"}</span></div></div>
      <button type="button" class="x" aria-label="Borrar categoría" onclick="borrarCat(${k})">×</button></div>`; }).join("") || '<p class="muted">No hay categorías.</p>';
}
function moverCat(k,d){ const cs=S.categorias, j=k+d; if(j<0||j>=cs.length) return; [cs[k],cs[j]]=[cs[j],cs[k]]; renderCatEd(); }
function renombrarCat(k,v){
  const c=S.categorias[k], nuevo=v.trim();
  if(!nuevo){ $("#err").textContent="La categoría necesita un nombre."; return renderCatEd(); }
  if(S.categorias.some((x,i)=>i!==k&&x.nombre.toLowerCase()===nuevo.toLowerCase())){ $("#err").textContent="Ya hay una categoría con ese nombre."; return renderCatEd(); }
  $("#err").textContent=""; const viejo=c.nombre; c.nombre=nuevo; delete c.nueva;
  if(viejo&&viejo!==nuevo){ [...S.servicios,...(S.serviciosBaja||[])].forEach(s=>{ if(catDe(s)===viejo) s.cat=nuevo; }); S.productos.forEach(p=>{ if(p.usoEn) p.usoEn=p.usoEn.map(x=>x===viejo?nuevo:x); }); logA("Renombró una categoría", `${viejo} → ${nuevo}`); }
  else if(!viejo) logA("Agregó una categoría", nuevo);
  renderCatEd();
}
function borrarCat(k){
  const c=S.categorias[k], ls=S.servicios.filter(s=>catDe(s)===c.nombre);
  if(!ls.length){ S.categorias.splice(k,1); if(c.nombre) logA("Borró una categoría", c.nombre); return renderCatEd(); }
  const otras=S.categorias.filter((_,i)=>i!==k);
  if(!otras.length){ $("#err").textContent="Tiene que quedar al menos una categoría."; return; }
  $("#cat-ed").innerHTML += `<div class="cmd-alerta amarilla" style="margin-top:8px">"${esc(c.nombre)}" tiene ${ls.length} ${ls.length===1?"servicio":"servicios"}. ¿A qué categoría los pasamos?
    <div class="row" style="margin-top:8px;gap:6px;flex-wrap:nowrap"><select class="inl" id="cat-dest">${otras.map(o=>`<option>${esc(o.nombre)}</option>`).join("")}</select><button class="btn sm dark" onclick="confirmarBorrarCat(${k})">Pasar y borrar</button><button class="btn sm" onclick="renderCatEd()">No</button></div></div>`;
}
function confirmarBorrarCat(k){ const c=S.categorias[k], dest=$("#cat-dest").value; [...S.servicios,...(S.serviciosBaja||[])].forEach(s=>{ if(catDe(s)===c.nombre) s.cat=dest; }); S.categorias.splice(k,1); logA("Borró una categoría", `${c.nombre} (sus servicios pasaron a ${dest})`); renderCatEd(); }
function cerrarCategorias(){ S.categorias=S.categorias.filter(c=>c.nombre.trim()); S.categorias.forEach(c=>delete c.nueva); closeModal(); render(); toast("Categorías guardadas"); }

/* ============ stock ============ */
function chipTipo(t){ return t==="Venta" ? '<span class="chip venta">Para venta</span>' : '<span class="chip">Uso interno</span>'; }
const TINT_FAM={"1":"#79bdf0","2":"#c99be9","3":"#f6d417","4":"#f0a05a","6":"#ef6a5f","7":"#e2b57c"};
function tintInfo(p){ const m=/^Tintura (Luxury|Yosei)? ?(.+)$/.exec(p.nombre||""); const tono=m?m[2]:p.nombre, marca=m&&m[1]?m[1]:"Otras"; const d=/\.(\d)/.exec(tono); let fam=d?TINT_FAM[d[1]]||"#e2e2e2":"#efefef"; if(/\.14$/.test(tono)) fam=TINT_FAM["4"]; else if(/\.13$/.test(tono)) fam=TINT_FAM["3"]; else if(/amarillo/i.test(tono)) fam="#f7e04a"; return {marca, tono, fam}; }
const tintNum = t => { const n=parseFloat(t); return isNaN(n)?999:n; };
const TINT_NIV={"1":"Negro","4":"Castaño","5":"Castaño claro","6":"Rubio oscuro","7":"Rubio","8":"Rubio claro","9":"Rubio muy claro","10":"Rubio extra claro"};
const TINT_REF={"1":"ceniza","11":"ceniza profundo","13":"ceniza dorado","14":"ceniza cobrizo","2":"malva","21":"malva ceniza","3":"dorado","6":"rojo","60":"rojo","65":"rojo","66":"rojo intenso","73":"marrón dorado"};
function tintNombre(tono){ if(/amarillo/i.test(tono)) return "Corrector amarillo"; const [n,r]=String(tono).split("."); const b=TINT_NIV[n]||""; return b+(r&&TINT_REF[r]?" "+TINT_REF[r]:""); }
function tintCard(p, modo){
  const i=tintInfo(p), low=p.stock<p.min, q=esc(sinTilde(i.marca+" "+i.tono+" "+tintNombre(i.tono))), nom=esc(tintNombre(i.tono))||"&nbsp;";
  if(modo==="dep"){ const n=(window._band||{})[p.id]||0;
    return `<button type="button" class="tc tc-b ${low?"low":""} ${n?"sel":""}" data-q="${q}" onclick="bandejaTint('${p.id}',1)" ${p.stock<=0?"disabled":""}><span class="tc-top" style="background:${i.fam}"><b>${esc(i.tono)}</b>${n?`<em>×${n}</em>`:""}</span><span class="tc-n">${nom}</span><span class="tc-h">Hay <b>${num(p.stock)}</b></span></button>`; }
  const top=`<b>${esc(i.tono)}</b>`;
  return `<div class="tc ${low?"low":""}" data-q="${q}">${esc_admin()?`<button type="button" class="tc-top" style="background:${i.fam}" onclick="formProducto('${p.id}')" title="Corregir ${esc(p.nombre)}">${top}</button>`:`<span class="tc-top" style="background:${i.fam}">${top}</span>`}<div class="tc-n">${nom}</div><div class="tc-h">Hay <b>${num(p.stock)}</b></div>${low?'<div class="tc-low">Reponer</div>':""}</div>`;
}
const esc_admin = () => esAdmin();
function tintMarcas(l){ return [...new Set(l.map(p=>tintInfo(p).marca))].sort((a,b)=>a==="Luxury"?-1:b==="Luxury"?1:a.localeCompare(b)); }
function tintGrid(l, modo){ return tintMarcas(l).map(m=>{ const ps=l.filter(p=>tintInfo(p).marca===m).sort((a,b)=>tintNum(tintInfo(a).tono)-tintNum(tintInfo(b).tono)||tintInfo(a).tono.localeCompare(tintInfo(b).tono));
  return `<h3 class="tint-h">${esc(m)} <span class="muted">· ${ps.reduce((a,p)=>a+p.stock,0)} cajas</span></h3><div class="tint-g">${ps.map(p=>tintCard(p,modo)).join("")}</div>`; }).join(""); }
function tinturasPanel(){
  const l=S.productos.filter(p=>p.tint); if(!l.length) return "";
  const cajas=l.reduce((a,p)=>a+p.stock,0);
  return `<div class="panel"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><div><h2 style="margin:0">Tinturas</h2><div class="note" style="margin-top:2px"><b>${cajas}</b> cajas · ${l.length} tonos${l.some(p=>p.costo>0)?` · valen ${fmt(l.reduce((a,p)=>a+p.stock*(p.costo||0),0))}`:""}. Se descuentan solas cuando se registra la salida en Depósito.</div></div>
  <div class="row" style="gap:8px"><input class="tint-q" type="search" placeholder="Buscar tono (ej: 7.1)" aria-label="Buscar tono" oninput="filtrarTint(this.value)">${esAdmin()?'<button class="btn sm" onclick="formCostoTint()">Costo por caja</button><button class="btn dark sm" onclick="comprarTinturas()">Compré tinturas</button>':""}</div></div>
  ${tintGrid(l,"stock")}</div>`;
}
function formCostoTint(){
  const l=S.productos.filter(p=>p.tint), ms=tintMarcas(l);
  const sug=m=>{ const c=l.filter(p=>tintInfo(p).marca===m&&p.costo>0).map(p=>p.costo); return c.length&&c.every(x=>x===c[0])?c[0]:(c[0]||""); };
  openModal(`<h3>Costo por caja de tintura</h3><p class="muted" style="margin-top:-8px">Cuánto costó cada caja. Se usa para calcular el costo de insumos en Ganancias cada vez que se saca una caja del depósito.</p>
  ${ms.map((m,k)=>`<div class="f"><label for="cx-${k}">${esc(m)} · ${l.filter(p=>tintInfo(p).marca===m).length} tonos</label><input id="cx-${k}" type="number" min="0" inputmode="numeric" value="${sug(m)}" placeholder="Ej: 9800"></div>`).join("")}
  <p class="note" id="err" style="color:var(--bad,#b00)"></p>
  <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCostoTint()">Guardar</button></div>`);
}
function guardarCostoTint(){
  const l=S.productos.filter(p=>p.tint), ms=tintMarcas(l), vs=ms.map((m,k)=>+document.getElementById("cx-"+k).value);
  if(vs.some(v=>!(v>=0))) return $("#err").textContent="Revisa los montos.";
  ms.forEach((m,k)=>{ if(vs[k]>0) l.filter(p=>tintInfo(p).marca===m).forEach(p=>{ p.costo=vs[k]; }); });
  logA("Cargó el costo de las tinturas", ms.map((m,k)=>`${m} ${fmt(vs[k])}`).join(" · "), null, "Sistema (automático)");
  closeModal(); render(); toast("Costo guardado");
}
function filtrarTint(q){ S.tintQ=q; q=sinTilde(q).trim(); document.querySelectorAll(".tc").forEach(c=>{ c.style.display=!q||c.dataset.q.includes(q)?"":"none"; }); }

/* ---- salida de tinturas desde el depósito ---- */
function tintBand(){ return Object.entries(window._band||{}).filter(([,n])=>n>0).map(([id,n])=>({p:prod(id),n})).filter(x=>x.p); }
function bandejaTint(id,d){ const p=prod(id); if(!p) return; window._band=window._band||{}; const n=Math.max(0,Math.min(p.stock,(window._band[id]||0)+d)); if(d>0&&n===(window._band[id]||0)) return toast(`De ${p.nombre} no hay más cargadas`); window._band[id]=n; const y=window.scrollY; render(); window.scrollTo(0,y); }
function bandInfo(k,v){ window._bandInfo=window._bandInfo||{}; window._bandInfo[k]=v; }
function tinturasDeposito(){
  const l=S.productos.filter(p=>p.tint); if(!l.length) return "";
  const b=tintBand(), tot=b.reduce((a,x)=>a+x.n,0), inf=window._bandInfo||{};
  return `<div class="panel dep-tint"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><div><h2 style="margin:0">Tinturas</h2><div class="note" style="margin-top:2px">Toca cada tono que sacas para el stand (cada toque es una caja). Después registra la salida.</div></div><input class="tint-q" type="search" placeholder="Buscar tono (ej: 7.1)" aria-label="Buscar tono" value="${esc(S.tintQ||"")}" oninput="filtrarTint(this.value)"></div>
  <div class="band ${tot?"on":""}">${tot?`<div class="band-l"><b>Estás sacando ${tot} ${tot===1?"caja":"cajas"}:</b> ${b.map(x=>`<span class="band-c">${esc(tintInfo(x.p).marca==="Otras"?"":tintInfo(x.p).marca+" ")}${esc(tintInfo(x.p).tono)} ×${x.n} <button type="button" aria-label="Sacar una de la lista" onclick="bandejaTint('${x.p.id}',-1)">−</button></span>`).join("")}</div>
    <div class="f"><label for="bd-n">Nota <small class="muted">(opcional)</small></label><input id="bd-n" value="${esc(inf.nota||"")}" oninput="bandInfo('nota',this.value)" placeholder="Ej: reposición del stand"></div>
    <div class="row" style="gap:8px"><button class="btn dark" onclick="registrarSalidaTint()">Registrar salida (${tot})</button><button class="btn" onclick="window._band={};render()">Vaciar</button></div>`:`<div class="muted" style="font-size:14px">Todavía no elegiste ninguna.</div>`}</div>
  ${tintGrid(l,"dep")}</div>`;
}
function registrarSalidaTint(){
  const b=tintBand(); if(!b.length) return toast("Toca los tonos que sacas");
  for(const x of b){ if(x.p.stock<x.n) return toast(`De ${x.p.nombre} solo quedan ${num(x.p.stock)}`); }
  const inf=window._bandInfo||{}, nota=(inf.nota||"").trim(), g=uid("sg"), hora=hm(Math.min(NOW_MIN,1439)), ts=Date.now(), quien=quienSoy();
  S.retirosStock=S.retirosStock||[]; let tot=0;
  b.forEach(x=>{ x.p.stock=Math.max(0,Math.round((x.p.stock-x.n)*100)/100); for(let k=0;k<x.n;k++){ S.retirosStock.unshift({id:uid("rs"), fecha:HOY, hora, ts, prodId:x.p.id, quien, grupo:g, nota:nota||undefined}); tot++; } });
  logA("Sacó tinturas del depósito", `${tot} ${tot===1?"caja":"cajas"}: ${b.map(x=>`${tintInfo(x.p).marca==="Otras"?"":tintInfo(x.p).marca+" "}${tintInfo(x.p).tono} ×${x.n}`).join(", ")}${nota?` · ${nota}`:""}`, g);
  window._band={}; window._bandInfo={}; render(); toast(`Registrado: ${tot} ${tot===1?"caja":"cajas"}`);
}
function deshacerSalidaTint(g){
  const rs=(S.retirosStock||[]).filter(r=>r.grupo===g); if(!rs.length) return;
  rs.forEach(r=>{ const p=prod(r.prodId); if(p) p.stock=Math.round((p.stock+1)*100)/100; });
  S.retirosStock=S.retirosStock.filter(r=>r.grupo!==g); logA("Deshizo una salida de tinturas", `${rs.length} cajas`, g); render(); toast("Salida deshecha");
}

/* ---- compra de tinturas ---- */
function comprarTinturas(){ window._ct=[{prodId:"",cant:6}]; formCompraTint(); }
function leerCT(){ document.querySelectorAll(".ct-l").forEach((el,k)=>{ const x=window._ct[k]; if(!x) return; x.prodId=el.querySelector(".ct-p").value; x.cant=parseInt(el.querySelector(".ct-c").value,10)||0; const m=el.querySelector(".ct-m"), t=el.querySelector(".ct-t"); if(m) x.marca=m.value; if(t) x.tono=t.value; }); }
function ctMas(){ leerCT(); window._ct.push({prodId:"",cant:6}); formCompraTint(true); }
function ctMenos(k){ leerCT(); window._ct.splice(k,1); if(!window._ct.length) window._ct.push({prodId:"",cant:6}); formCompraTint(true); }
function formCompraTint(keep){
  const ps=S.productos.filter(p=>p.tint).sort((a,b)=>{ const x=tintInfo(a), y=tintInfo(b); return (x.marca===y.marca?0:x.marca==="Luxury"?-1:y.marca==="Luxury"?1:x.marca.localeCompare(y.marca))||tintNum(x.tono)-tintNum(y.tono); });
  const o=(()=>{ const v=(document.getElementById("ct-m")||{}).value, pv=(document.getElementById("ct-v")||{}).value, pg=(document.getElementById("ct-pg")||{}).value; return {v,pv,pg}; })();
  openModal(`<h3>Compré tinturas</h3><p class="muted" style="margin-top:-8px">Elige qué tonos y cuántas cajas. Se suman al stock.</p>
  ${window._ct.map((x,k)=>`<div class="ct-l"><select class="ct-p" onchange="leerCT();formCompraTint(true)"><option value="">Elige el tono…</option>${ps.map(p=>`<option value="${p.id}" ${x.prodId===p.id?"selected":""}>${esc(p.nombre.replace("Tintura ",""))} (hay ${num(p.stock)})</option>`).join("")}<option value="nuevo" ${x.prodId==="nuevo"?"selected":""}>+ Tono que no está en la lista</option></select>
    <input class="ct-c" type="number" min="1" value="${x.cant||""}" aria-label="Cajas" placeholder="Cajas">${window._ct.length>1?`<button type="button" class="btn sm ghost" onclick="ctMenos(${k})" aria-label="Quitar">✕</button>`:""}
    ${x.prodId==="nuevo"?`<div class="ct-n"><select class="ct-m"><option ${x.marca==="Luxury"?"selected":""}>Luxury</option><option ${x.marca==="Yosei"?"selected":""}>Yosei</option></select><input class="ct-t" placeholder="Tono (ej: 8.3)" value="${esc(x.tono||"")}"></div>`:""}</div>`).join("")}
  <button type="button" class="sug-new" onclick="ctMas()">+ Otra tintura</button>
  <div class="f2" style="margin-top:12px"><div class="f"><label for="ct-m">Total de la compra</label><input id="ct-m" type="number" placeholder="0" value="${esc(o.v||"")}"></div>
  <div class="f"><label for="ct-v">Proveedor</label><select id="ct-v">${S.proveedores.filter(x=>x.rubro==="Productos").map(x=>`<option value="${x.id}" ${o.pv===x.id?"selected":""}>${esc(x.nombre)}</option>`).join("")}<option value="" ${o.pv===""?"selected":""}>Otro / sin cargar</option></select></div></div>
  <div class="f2"><div class="f"><label for="ct-pg">Forma de pago</label><select id="ct-pg" onchange="$('#ct-venc-w').style.display=this.value==='A pagar'?'':'none'">${PAGOS.map(x=>`<option value="${x}" ${o.pg===x?"selected":""}>${rot(x)}</option>`).join("")}<option value="A pagar" ${o.pg==="A pagar"?"selected":""}>Queda a pagar</option></select></div>
  <div class="f" id="ct-venc-w" style="${o.pg==="A pagar"?"":"display:none"}"><label for="ct-venc">Vence el</label><input id="ct-venc" type="date" value="${addDias(HOY,30)}"></div></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCompraTint()">Sumar al stock</button></div>`, true);
}
function guardarCompraTint(){
  leerCT(); const m=+$("#ct-m").value, pvSel=$("#ct-v").value, prov=pvSel?provId(pvSel).nombre:"Proveedor", fp=$("#ct-pg").value;
  const ls=window._ct.filter(x=>x.prodId||x.cant); if(!ls.length||ls.some(x=>!x.prodId||!(x.cant>0))) return $("#err").textContent="Completa el tono y las cajas de cada línea.";
  if(ls.some(x=>x.prodId==="nuevo"&&!(x.tono||"").trim())) return $("#err").textContent="Escribe el tono nuevo.";
  if(!(m>0)) return $("#err").textContent="Escribe el total de la compra.";
  const tot=ls.reduce((a,x)=>a+x.cant,0), costo=Math.round(m/tot), det=[];
  ls.forEach(x=>{ let p=x.prodId==="nuevo"?null:prod(x.prodId);
    if(!p){ const t=x.tono.trim(), marca=x.marca||"Luxury"; p=S.productos.find(y=>y.tint&&y.nombre===`Tintura ${marca} ${t}`); if(!p){ p={id:uid("p"), nombre:`Tintura ${marca} ${t}`, cat:"Uso interno", provId:pvSel||null, costo:0, stock:0, min:3, usoEn:["Todos"], uRet:"pomo", tint:true}; S.productos.push(p); } }
    p.stock=Math.round((p.stock+x.cant)*100)/100; p.costo=costo; det.push(`${tintInfo(p).marca==="Otras"?"":tintInfo(p).marca+" "}${tintInfo(p).tono} ×${x.cant}`); });
  const desc=`Tinturas (${det.join(", ")})`;
  if(fp==="A pagar") S.cuentas.push({id:uid("c"), prov, provId:pvSel||null, desc, cat:"Compra de insumos", monto:m, vence:$("#ct-venc").value||addDias(HOY,30), estado:"pendiente"});
  else S.gastos.push({id:uid("g"), fecha:HOY, cat:"Compra de insumos", desc:`${prov}: ${desc}`, monto:m, pago:fp, provId:pvSel||null});
  logA("Compró tinturas", `${tot} cajas: ${det.join(", ")} · ${fmt(m)}`, null);
  window._ct=null; closeModal(); render(); toast(fp==="A pagar"?"Stock sumado. La compra quedó en Por pagar":`Stock sumado: ${tot} cajas`);
}
function stock(){
  if(!esAdmin()) return stockEquipo();
  const fl=S.stockFiltro;
  const grupos = [["Venta","Productos para venta","Los que se venden a las clientas. Muestra cuánto se gana por cada uno vendido."],["Uso interno","Insumos del salón","Lo que se usa para hacer los servicios. No se venden."]].filter(([k])=>fl==="Todos"||fl===k);
  const valor = t => S.productos.filter(p=>p.cat===t).reduce((a,p)=>a+p.stock*p.costo,0);
  $("#main").innerHTML = `
  <div class="head"><div><h1>Stock</h1><div class="sub">${S.productos.filter(p=>p.stock<p.min).length} productos para reponer</div></div>
    <div class="row"><div class="seg">${[["Todos","Todos"],["Venta","Para venta"],["Uso interno","Uso interno"]].map(([k,l])=>`<button class="${fl===k?"on":""}" onclick="S.stockFiltro='${k}';render()">${l}</button>`).join("")}</div>
    <button class="btn sm" onclick="formProducto()">Nuevo producto</button><button class="btn dark sm" onclick="registrarCompra()">Registrar compra</button></div></div>
  ${(()=>{ const al=alertasStock(); return al.length?`<div class="panel falta" style="margin-bottom:18px"><h2>Alertas de consumo</h2>${al.map(a=>`<div class="list-item"><div class="grow"><b>${esc(a.p.nombre)}</b><small>${a.txt}</small></div><span class="chip ${a.tipo==="raro"?"alert":"pend"}">${a.tipo==="raro"?"Revisar":"Reponer pronto"}</span></div>`).join("")}</div>`:""; })()}
  <div class="stack">${grupos.map(([k,titulo,desc])=>{ const lista=S.productos.filter(p=>p.cat===k&&!p.tint); if(k==="Uso interno"&&!lista.length&&S.productos.some(p=>p.tint)) return ""; return `
  <div class="panel"><div class="row" style="justify-content:space-between;align-items:baseline"><div><h2 style="margin:0">${titulo}</h2><div class="note" style="margin-top:2px">${desc}</div></div><div class="muted" style="font-size:14px">Invertido en lo que hay: <b style="color:var(--text)">${fmt(valor(k))}</b></div></div>
  <div class="tw" style="margin-top:10px"><table>
    <thead><tr><th>Producto</th><th>Stock</th><th class="n">Mínimo</th><th class="n">Lo pagamos (envase)</th>${k==="Venta"?'<th class="n">Precio de venta</th><th class="n">Se gana por unidad</th>':""}<th></th></tr></thead>
    <tbody>${lista.map(p=>{ const low=p.stock<p.min; return `<tr><td><b>${esc(p.nombre)}</b>${p.cat==="Uso interno"?(()=>{ const r=ritmo(p); return `<div class="muted" style="font-size:12.5px">${r.pocos?`Calculando el ritmo (${r.n} ${r.n===1?"retiro":"retiros"} en 30 días)`:`Sale 1 ${uRet(p,1)} cada ${num(r.cadaDias)} días${r.servPorEnvase?` · 1 cada ${Math.round(r.servPorEnvase)} servicios`:""}${r.alcanza!=null?` · alcanza ~${Math.round(r.alcanza)} días`:""}`}</div>`; })():""}${p.contenido&&false?`<div class="muted" style="font-size:12.5px">Envase de ${fmtCant(p.contenido,p.unidad)} · ${fmt(costoUnit(p)).replace("$ ","$")} por ${p.unidad==="unid."?"unidad":p.unidad}</div>`:""}</td>
      <td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="meter ${low?"low":""}"><div style="width:${Math.min(100,p.stock/(p.min*2)*100)}%"></div></div><span style="font-variant-numeric:tabular-nums">${p.contenido?num(p.stock)+` <small class="muted">env. (${fmtCant(p.stock*p.contenido,p.unidad)})</small>`:p.stock}</span></div></td>
      <td class="n">${p.min}</td><td class="n">${fmt(p.costo)}</td>${k==="Venta"?`<td class="n">${fmt(p.precio)}</td><td class="n">${fmt(p.precio-p.costo)}</td>`:""}
      <td style="text-align:right;white-space:nowrap">${low?`<button class="chip alert" style="border:0;cursor:pointer" onclick="${p.provId?`verProveedor('${p.provId}')`:`registrarCompra('${p.id}')`}">Reponer</button> `:""}<button class="btn sm ghost" onclick="formProducto('${p.id}')">Editar</button></td></tr>`; }).join("") || `<tr><td colspan="6" class="muted">Todavía no hay productos de este tipo.</td></tr>`}</tbody>
  </table></div></div>`; }).join("")}${fl!=="Venta"?tinturasPanel():""}</div>`;
}
function camposProducto(p){
  p = p || {nombre:"", cat:"Venta", min:2, precio:""};
  return `<div class="f"><label for="pr-n">Nombre del producto</label><input id="pr-n" value="${esc(p.nombre)}" placeholder="Ej: Shampoo violeta 300 ml"></div>
  <div class="f"><label>Tipo</label><div class="seg" id="pr-tipo">${[["Venta","Para venta"],["Uso interno","Uso interno"]].map(([k,l])=>`<button type="button" class="${p.cat===k?"on":""}" data-v="${k}" onclick="elegirTipo('${k}')">${l}</button>`).join("")}</div></div>
  <div class="f"><label for="pr-pv2">Se lo compramos a</label><select id="pr-pv2"><option value="">Sin cargar</option>${S.proveedores.filter(x=>x.rubro==="Productos").map(x=>`<option value="${x.id}" ${p.provId===x.id?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select></div>
  <div class="f" id="pr-uso-w" style="${p.cat==="Uso interno"?"":"display:none"}"><label>¿En qué servicios se usa?</label><div class="checks" id="pr-uso">${["Todos",...nombresCat()].map(x=>`<label><input type="checkbox" value="${x}" ${(p.usoEn||["Todos"]).includes(x)?"checked":""}>${x}</label>`).join("")}</div><p class="muted" style="margin:4px 0 0;font-size:12.5px">Con esto el sistema reparte el costo de lo que se saca del depósito entre esos servicios.</p>
    <label for="pr-ur" style="margin-top:10px">Se saca del depósito de a</label><select id="pr-ur">${U_RET.map(([u])=>`<option value="${u}" ${(p.uRet||"envase")===u?"selected":""}>1 ${u}</option>`).join("")}</select><p class="muted" style="margin:4px 0 0;font-size:12.5px">Por ejemplo: oxidantes por litro, tinturas por pomo. El stock y el costo se cuentan en esa unidad.</p></div>
  <div class="f2" id="pr-cont-w" style="display:none"><div class="f"><label for="pr-cont">Cuánto trae cada envase</label><input id="pr-cont" type="number" value="${p.contenido||""}" placeholder="Ej: 1000"></div><div class="f"><label for="pr-u">Medida</label><select id="pr-u">${["ml","g","m","unid."].map(u=>`<option ${p.unidad===u?"selected":""}>${u}</option>`).join("")}</select></div></div>
  <div class="f2"><div class="f" id="pr-precio-w" style="${p.cat==="Venta"?"":"display:none"}"><label for="pr-pv">Precio de venta</label><input id="pr-pv" type="number" value="${p.precio||""}" placeholder="0"></div><div class="f"><label for="pr-min">Stock mínimo (avisa al bajar)</label><input id="pr-min" type="number" value="${p.min}"></div></div>`;
}
function elegirTipo(k){ document.querySelectorAll("#pr-tipo button").forEach(b=>b.classList.toggle("on",b.dataset.v===k)); $("#pr-precio-w").style.display = k==="Venta"?"":"none"; $("#pr-uso-w").style.display = k==="Uso interno"?"":"none"; }
function leerProducto(){
  const nombre=$("#pr-n").value.trim(), cat=document.querySelector("#pr-tipo button.on").dataset.v, precio=+$("#pr-pv").value, min=+$("#pr-min").value||0;
  if(!nombre) return {err:"Escribe el nombre del producto."};
  if(cat==="Venta" && !(precio>0)) return {err:"Los productos para venta necesitan precio de venta."};
  const cont=+$("#pr-cont").value||0;
  const usoEn=[...document.querySelectorAll("#pr-uso input:checked")].map(x=>x.value);
  return {nombre, cat, provId:$("#pr-pv2").value||null, precio: cat==="Venta"?precio:undefined, min, contenido: cat==="Uso interno"&&cont?cont:undefined, unidad: cat==="Uso interno"?$("#pr-u").value:undefined, usoEn: cat==="Uso interno"?(usoEn.length?usoEn:["Todos"]):undefined, uRet: cat==="Uso interno"?$("#pr-ur").value:undefined};
}
function formProducto(id){
  const p = id ? prod(id) : null;
  openModal(`<h3>${p?esc(p.nombre):"Nuevo producto"}</h3>${camposProducto(p)}
  ${p?`<div class="f"><label for="pr-st2">Stock actual (envases)</label><input id="pr-st2" type="number" step="0.1" value="${num(p.stock).replace(",",".")}"><p class="muted" style="margin:4px 0 0;font-size:12.5px">Si al contar lo que hay en el salón da distinto, corrígelo acá.</p></div>`:""}
  ${p?"":`<div class="f2"><div class="f"><label for="pr-st">Stock inicial</label><input id="pr-st" type="number" value="0"></div><div class="f"><label for="pr-c">Costo por unidad</label><input id="pr-c" type="number" placeholder="0"></div></div>`}
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarProducto('${id||""}')">${p?"Guardar cambios":"Agregar producto"}</button></div>`);
}
function guardarProducto(id){
  const d=leerProducto(); if(d.err) return $("#err").textContent=d.err;
  if(id){ Object.assign(prod(id), d); const st=$("#pr-st2"); if(st && st.value!=="") prod(id).stock=+st.value; }
  else S.productos.push({id:uid("p"), ...d, stock:+$("#pr-st").value||0, costo:+$("#pr-c").value||0});
  closeModal(); render(); toast(id?"Cambios guardados":"Producto agregado");
}
function registrarCompra(prodId, provSel){
  const opts = t => S.productos.filter(p=>p.cat===t).map(p=>`<option value="${p.id}">${esc(p.nombre)} (hay ${p.stock})</option>`).join("");
  openModal(`<h3>Registrar compra</h3>
  <div class="f"><label for="rc-p">Producto</label><select id="rc-p" onchange="$('#rc-nuevo').style.display=this.value==='nuevo'?'':'none';compraProv()">
    <optgroup label="Para venta">${opts("Venta")}</optgroup><optgroup label="Uso interno">${opts("Uso interno")}</optgroup>
    <option value="nuevo">+ Es un producto nuevo</option></select></div>
  <div id="rc-nuevo" style="display:none" class="subform">${camposProducto()}</div>
  <div class="f2"><div class="f"><label for="rc-c">Cantidad</label><input id="rc-c" type="number" min="1" value="6"></div><div class="f"><label for="rc-m">Total de la compra</label><input id="rc-m" type="number" placeholder="0"></div></div>
  <div class="f"><label for="rc-v">Proveedor</label><select id="rc-v" onchange="compraCond()">${S.proveedores.filter(x=>x.rubro==="Productos").map(x=>`<option value="${x.id}">${esc(x.nombre)}</option>`).join("")}<option value="">Otro / sin cargar</option></select></div>
  <div class="f2"><div class="f"><label for="rc-pg">Forma de pago</label><select id="rc-pg" onchange="$('#rc-venc-w').style.display=this.value==='A pagar'?'':'none'">${PAGOS.map(x=>`<option value="${x}">${rot(x)}</option>`).join("")}<option value="A pagar">Queda a pagar</option></select></div>
  <div class="f" id="rc-venc-w" style="display:none"><label for="rc-venc">Vence el</label><input id="rc-venc" type="date" value="${addDias(HOY,30)}"></div></div>
  ${camposFactura()}
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCompra()">Sumar al stock</button></div>`);
  if(provSel){ const pr=S.productos.find(x=>x.provId===provSel && x.stock<x.min) || S.productos.find(x=>x.provId===provSel); if(pr) $("#rc-p").value=pr.id; }
  if(prodId) $("#rc-p").value=prodId;
  compraProv(); if(provSel) { $("#rc-v").value=provSel; compraCond(); }
}
function compraProv(){ const p=prod($("#rc-p").value); if(p&&p.provId){ $("#rc-v").value=p.provId; } compraCond(); if(p&&p.stock<p.min) $("#rc-c").value=cantSugerida(p); }
function compraCond(){ const pv=provId($("#rc-v").value); const d=pv?DIAS_COND[pv.cond]:0; $("#rc-pg").value = d ? "A pagar" : TRANSF; $("#rc-venc-w").style.display = d?"":"none"; if(d) $("#rc-venc").value=addDias(HOY,d); }
function guardarCompra(){
  const sel=$("#rc-p").value, c=parseInt($("#rc-c").value,10), m=+$("#rc-m").value, pvSel=$("#rc-v").value, prov=pvSel?provId(pvSel).nombre:"Proveedor", fp=$("#rc-pg").value;
  let p;
  if(sel==="nuevo"){ const d=leerProducto(); if(d.err) return $("#err").textContent=d.err; p={id:uid("p"), ...d, stock:0, costo:0, provId:pvSel||null}; }
  else p=prod(sel);
  if(!(c>0)) return $("#err").textContent="La cantidad tiene que ser 1 o más.";
  if(!(m>0)) return $("#err").textContent="Escribe el total de la compra.";
  if(sel==="nuevo") S.productos.push(p);
  p.stock+=c; p.costo=Math.round(m/c);
  const factura=leerFactura();
  if(fp==="A pagar") S.cuentas.push({id:uid("c"), prov, provId:pvSel||null, desc:`${p.nombre} x${c}`, cat:"Compra de insumos", monto:m, vence:$("#rc-venc").value||addDias(HOY,30), estado:"pendiente", factura});
  else S.gastos.push({id:uid("g"), fecha:HOY, cat:"Compra de insumos", desc:`${prov}: ${p.nombre} x${c}`, monto:m, pago:fp, provId:pvSel||null, factura});
  closeModal(); render(); toast(fp==="A pagar" ? "Stock actualizado. La compra quedó en Por pagar" : `Stock actualizado: ${num(p.stock)} ${p.cat==="Uso interno"?uRet(p,p.stock):"unidades"}`);
}

/* ============ proveedores ============ */
function provId(id){ return S.proveedores.find(x=>x.id===id); }
const DIAS_COND = {"Contado":0,"15 días":15,"30 días":30,"60 días":60};
function provPorTexto(t){ const l=(t||"").toLowerCase(); const r=S.proveedores.find(p=>(p.claves||[p.nombre.toLowerCase()]).some(k=>l.includes(k))); return r?r.id:null; }
function paraPedir(pv){ return S.productos.filter(p=>p.provId===pv.id && p.stock<p.min); }
function cantSugerida(p){ return Math.max(1, Math.ceil(p.min*2 - p.stock)); }
function proveedores(){
  const fl=S.provFiltro;
  const deuda = pv => cuentasPendientes().filter(c=>c.provId===pv.id);
  const compradoMes = pv => S.gastos.filter(g=>g.provId===pv.id && mesActual(g.fecha)).reduce((a,g)=>a+g.monto,0);
  const ultima = pv => S.gastos.filter(g=>g.provId===pv.id).map(g=>g.fecha).sort().pop();
  const lista=S.proveedores.filter(p=>fl==="Todos"||p.rubro===fl);
  const totDeuda=cuentasPendientes().filter(c=>c.provId).reduce((a,c)=>a+c.monto,0);
  const totMes=S.gastos.filter(g=>g.provId&&mesActual(g.fecha)).reduce((a,g)=>a+g.monto,0);
  const pedir=S.proveedores.filter(pv=>paraPedir(pv).length);
  $("#main").innerHTML = `
  <div class="head"><div><h1>Proveedores</h1><div class="sub">A quién le compramos, cuánto les debemos y qué hay que pedirles.</div></div>
    <div class="row"><div class="seg">${["Todos","Productos","Servicios del local"].map(k=>`<button class="${fl===k?"on":""}" onclick="S.provFiltro='${k}';render()">${k}</button>`).join("")}</div><button class="btn dark sm" onclick="formProveedor()">Nuevo proveedor</button></div></div>
  <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
    <button class="kpi clk" onclick="go('porpagar')"><div class="l">Les debemos</div><div class="v">${fmt(totDeuda)}</div><div class="d">entre todos los proveedores</div></button>
    <div class="kpi"><div class="l">Les pagamos este mes</div><div class="v">${fmt(totMes)}</div><div class="d">compras y servicios</div></div>
    <div class="kpi"><div class="l">Hay que hacer pedido</div><div class="v">${pedir.length}</div><div class="d">${pedir.length?pedir.map(p=>p.nombre).join(", "):"Todo el stock está bien"}</div></div>
  </div>
  <div class="panel"><div class="tw"><table>
    <thead><tr><th>Proveedor</th><th>Qué nos da</th><th>Cómo le pagamos</th><th class="n">Le debemos</th><th>Última compra</th><th></th></tr></thead>
    <tbody>${lista.map(pv=>{ const d=deuda(pv), dt=d.reduce((a,c)=>a+c.monto,0), venc=d.some(c=>c.vence<HOY), u=ultima(pv), pp=paraPedir(pv);
      return `<tr class="clk" onclick="verProveedor('${pv.id}')"><td><b>${esc(pv.nombre)}</b><div class="muted" style="font-size:13px">${pv.rubro}</div></td>
      <td style="max-width:260px">${esc(pv.provee)}</td><td>${pv.cond==="Contado"?"En el momento":"A "+pv.cond}</td>
      <td class="n">${dt?`<b>${fmt(dt)}</b>${venc?'<div><span class="chip alert">Vencido</span></div>':""}`:'<span class="muted">Nada</span>'}</td>
      <td>${u?haceTexto(diasDesde(u)):'<span class="muted">–</span>'}</td>
      <td style="text-align:right">${pp.length?`<span class="chip pend">Pedir ${pp.length}</span>`:""}</td></tr>`; }).join("") || '<tr><td colspan="6" class="muted">No hay proveedores en esta categoría.</td></tr>'}</tbody>
  </table></div></div>`;
}
function verProveedor(id){
  const pv=provId(id);
  const prods=S.productos.filter(p=>p.provId===id), pp=paraPedir(pv);
  const deuda=cuentasPendientes().filter(c=>c.provId===id).sort((a,b)=>a.vence.localeCompare(b.vence));
  const pagos=S.gastos.filter(g=>g.provId===id).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,6);
  const msg=`Hola${pv.contacto?" "+pv.contacto.split(" ")[0]:""}! Te escribimos de ${SALON.completo} 👋 Queremos hacer un pedido:\n${pp.map(p=>`• ${p.nombre} x${cantSugerida(p)}`).join("\n")}\n¿Nos confirmas precio y día de entrega? ¡Gracias!`;
  openModal(`<h3 style="margin-bottom:2px">${esc(pv.nombre)}</h3><div class="muted" style="margin-bottom:14px">${pv.rubro} · ${esc(pv.provee)}</div>
    <div class="info">
      <div><span>Contacto</span><b>${pv.contacto?esc(pv.contacto):"Sin cargar"}</b></div>
      <div><span>Cómo le pagamos</span><b>${pv.cond==="Contado"?"En el momento":"A "+pv.cond+" de la factura"}</b></div>
      <div><span>WhatsApp</span><b>${pv.tel?`<a href="https://wa.me/${pv.tel}" target="_blank" rel="noopener">${telLindo(pv.tel)}</a>`:"Sin cargar"}</b></div>
      <div><span>Mail</span><b>${pv.email?`<a href="mailto:${esc(pv.email)}">${esc(pv.email)}</a>`:"Sin cargar"}</b></div>
      ${pv.notas?`<div class="full"><span>Notas</span><b style="font-weight:500">${esc(pv.notas)}</b></div>`:""}
    </div>
    ${prods.length?`<h2 style="font-size:14px;margin:16px 0 4px">Productos que le compramos</h2>
      ${prods.map(p=>`<div class="list-item"><div class="grow"><b>${esc(p.nombre)}</b><small>Hay ${p.contenido?num(p.stock)+" envases":p.stock}, el mínimo es ${p.min} · lo pagamos ${fmt(p.costo)}</small></div>${p.stock<p.min?`<span class="chip alert">Pedir ${cantSugerida(p)}</span>`:'<span class="chip real">Bien</span>'}</div>`).join("")}`:""}
    ${deuda.length?`<h2 style="font-size:14px;margin:16px 0 4px">Le debemos</h2>
      ${deuda.map(c=>`<div class="list-item"><div class="grow"><b>${esc(c.desc)}</b><small>${chipVence(c.vence)}</small></div><b style="margin-right:8px">${fmt(c.monto)}</b><button class="btn sm" onclick="pagarCuenta('${c.id}')">Pagar</button></div>`).join("")}`:""}
    <h2 style="font-size:14px;margin:16px 0 4px">Historial de compras y facturas</h2>
    ${(()=>{ const h=historialProveedor(id); return h.length?`<div class="hprov">${h.map(x=>`<div class="list-item"><div class="t" style="width:auto;min-width:52px">${parse(x.fecha).getDate()}/${parse(x.fecha).getMonth()+1}/${String(parse(x.fecha).getFullYear()).slice(2)}</div><div class="grow">${esc(x.desc)}<small>${x.estado==="A pagar"?'<span class="chip pend">A pagar</span>':x.medio||"Pagado"}${x.factura&&x.factura.num?" · Factura "+esc(x.factura.num):""}</small></div><span style="font-variant-numeric:tabular-nums;margin-right:6px">${fmt(x.monto)}</span>${x.factura&&x.factura.src?`<button class="btn sm" onclick="verFacturaId('${x.factura.id}')">Ver factura</button>`:""}</div>`).join("")}</div>`:'<p class="muted">Todavía no hay compras registradas.</p>'; })()}
    <div class="mfoot">
      ${pp.length&&pv.tel?`<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(pv.tel,msg)}">Hacer pedido por WhatsApp (${pp.length})</a>`:pv.tel?`<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${pv.tel}">Escribir por WhatsApp</a>`:""}
      <button class="btn" onclick="formProveedor('${id}')">Editar</button>
      ${pv.rubro==="Productos"?`<button class="btn dark" onclick="registrarCompra(null,'${id}')">Registrar compra</button>`:`<button class="btn dark" onclick="closeModal()">Cerrar</button>`}
    </div>`, true);
}
function formProveedor(id){
  const pv = id ? provId(id) : {nombre:"", rubro:"Productos", provee:"", contacto:"", tel:"", email:"", cond:"Contado", notas:""};
  openModal(`<h3>${id?"Editar proveedor":"Nuevo proveedor"}</h3>
  <div class="f2"><div class="f"><label for="pv-n">Nombre</label><input id="pv-n" value="${esc(pv.nombre)}" placeholder="Ej: Distribuidora capilar"></div><div class="f"><label for="pv-r">Tipo</label><select id="pv-r">${["Productos","Servicios del local"].map(k=>`<option ${pv.rubro===k?"selected":""}>${k}</option>`).join("")}</select></div></div>
  <div class="f"><label for="pv-q">Qué nos da</label><input id="pv-q" value="${esc(pv.provee)}" placeholder="Ej: tinturas, oxidantes, decolorante"></div>
  <div class="f2"><div class="f"><label for="pv-c">Persona de contacto</label><input id="pv-c" value="${esc(pv.contacto||"")}"></div><div class="f"><label for="pv-cond">Cómo le pagamos</label><select id="pv-cond">${Object.keys(DIAS_COND).map(k=>`<option value="${k}" ${pv.cond===k?"selected":""}>${k==="Contado"?"En el momento":"A "+k}</option>`).join("")}</select></div></div>
  <div class="f2"><div class="f"><label for="pv-t">WhatsApp</label><input id="pv-t" inputmode="tel" value="${esc(pv.tel||"")}"></div><div class="f"><label for="pv-m">Mail</label><input id="pv-m" type="email" value="${esc(pv.email||"")}"></div></div>
  <div class="f"><label for="pv-no">Notas</label><textarea id="pv-no" rows="2" placeholder="Días de entrega, pedido mínimo, descuentos…">${esc(pv.notas||"")}</textarea></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarProveedor('${id||""}')">${id?"Guardar cambios":"Agregar proveedor"}</button></div>`);
}
function guardarProveedor(id){
  const nombre=$("#pv-n").value.trim(); if(!nombre) return $("#err").textContent="Escribe el nombre del proveedor.";
  const t=$("#pv-t").value.replace(/\D/g,"");
  const d={nombre, rubro:$("#pv-r").value, provee:$("#pv-q").value.trim(), contacto:$("#pv-c").value.trim(), cond:$("#pv-cond").value, tel:t?telConPais(t):"", email:$("#pv-m").value.trim(), notas:$("#pv-no").value};
  if(id) Object.assign(provId(id), d); else S.proveedores.push({id:uid("pv"), ...d});
  closeModal(); render(); toast(id?"Cambios guardados":"Proveedor agregado");
}

/* ============ personal ============ */
const ESQUEMAS = {mixto:"Sueldo base más comisión", comision:"Solo comisión", fijo:"Sueldo fijo"};
const ESQ_TXT = k => k==="areas" ? "Varios roles" : ESQUEMAS[k];
const esquemaDe = p => { const rs=rolesDe(p); if(rs.length>1) return "areas"; const r=rs[0]||{}; return r.com>0 && r.base>0 ? "mixto" : r.com>0 ? "comision" : "fijo"; };
function moverPersona(id,d){
  const i=S.personal.findIndex(p=>p.id===id), j=i+d; if(i<0||j<0||j>=S.personal.length) return;
  const [x]=S.personal.splice(i,1); S.personal.splice(j,0,x);
  S.personal.forEach((q,k)=>{ q.orden=k; });
  logA("Cambió el orden del equipo", `${x.nombre} ${d<0?"subió":"bajó"} un lugar (así se ordenan en el turnero y la agenda)`); render();
}
function personal(){
  const c=calcMes(); const sem=lunes(HOY), semFin=addDias(sem,6);
  const factTotal=c.ingServ||1;
  const filas=S.personal.map(p=>{ const ts=c.partes.filter(i=>i.proId===p.id); const fact=factDe(c.partes,p.id); const com=comisDe(c.partes,p.id);
    const cuenta={}; ts.forEach(i=>cuenta[i.servId]=(cuenta[i.servId]||0)+1); const top=Object.entries(cuenta).sort((a,b)=>b[1]-a[1])[0];
    const semana=S.turnos.filter(t=>tieneA(t,p.id)&&t.fecha>=sem&&t.fecha<=semFin&&t.estado!=="cancelado").length;
    const adel=adelantosMes(p.id), cp=comisProdMes(p.id), exc=comAPagar(c.partes,p.id,baseDe(p)); return {p, n:ts.length, fact, com, exc, cp, adel, total:baseDe(p)+exc+cp-adel, ticket:ts.length?fact/ts.length:0, top:top?serv(top[0]).nombre:null, semana}; });
  const tot=filas.reduce((a,f)=>a+f.total,0);
  const vista=S.personalVista;
  const tarjetas=`<div class="pgrid">${filas.map(f=>`<div class="pcard clk" style="--pc:${f.p.color}" onclick="verPersona('${f.p.id}')" tabindex="0" onkeydown="if(event.key==='Enter')verPersona('${f.p.id}')">
      <div class="pc-head">${avHTML(f.p,"avatar")}<div class="grow"><div class="pc-name">${esc(f.p.nombre)}</div><div class="muted" style="font-size:13px">${esc(f.p.rol)} · ${ESQ_TXT(esquemaDe(f.p)).toLowerCase()}</div></div><span style="display:flex;flex-direction:column;gap:2px;margin-right:6px"><button class="btn sm ghost" style="padding:0 8px;min-height:26px" aria-label="Subir" onclick="event.stopPropagation();moverPersona('${f.p.id}',-1)">▲</button><button class="btn sm ghost" style="padding:0 8px;min-height:26px" aria-label="Bajar" onclick="event.stopPropagation();moverPersona('${f.p.id}',1)">▼</button></span><button class="btn sm ghost" onclick="event.stopPropagation();formPersona('${f.p.id}')">Editar</button></div>
      <div class="pc-total"><span>A pagar este mes</span><b>${fmt(f.total)}</b></div>
      ${esDuena(f.p)?'<p class="note" style="margin:0 0 8px">Dueña: no cobra sueldo ni comisión. Lo que factura queda en el salón.</p>':""}
      <div class="pc-rows">
        ${rolesDe(f.p).map(r=>`<div><span>${esc(r.rol)}: ${r.base&&r.com?`sueldo + ${Math.round(r.com*100)}%`:r.com?`${Math.round(r.com*100)}% de comisión`:"sueldo fijo"}</span><span>${r.base?fmt(r.base):""}</span></div>`).join("")}
        ${f.com?`<div><span>Comisiones sobre ${fmt(f.fact)} cobrados</span><span>${fmt(f.com)}</span></div>${baseDe(f.p)?`<div><span>${f.exc?"Se paga lo que supera el sueldo":"No supera el sueldo fijo: no se suma"}</span><span>${f.exc?fmt(f.exc):"–"}</span></div>`:""}`:""}
        ${f.cp?`<div><span>Comisión por productos (${S.comProd}%)</span><span>${fmt(f.cp)}</span></div>`:""}
        ${f.adel?`<div><span>Adelantos ya entregados</span><span class="neg">− ${fmt(f.adel)}</span></div>`:""}
      </div>
      ${f.p.servs.length?`<div class="pc-share"><div class="row" style="justify-content:space-between;font-size:12.5px"><span class="muted">Parte de lo que vende el salón</span><b>${pct(f.fact/factTotal).replace(/,\d%/,"%")}</b></div><div class="pc-bar"><div style="width:${f.fact/factTotal*100}%"></div></div></div>
      <div class="pc-stats"><div><b>${f.n}</b><span>servicios en el mes</span></div><div><b>${f.ticket?fmt(f.ticket):"–"}</b><span>promedio por servicio</span></div><div><b>${f.semana}</b><span>turnos esta semana</span></div></div>
      <div class="pc-servs">${resumenServs(f.p)}</div>
      ${f.top?`<p class="note" style="margin:8px 0 0">Lo que más hace: ${f.top}</p>`:""}`
      :`<p class="note" style="margin:6px 0 0">No atiende turnos. Cobra sueldo fijo.</p>`}
      <div class="pc-more">Ver ficha completa</div>
    </div>`).join("")}</div>`;
  const tabla=`<div class="panel"><div class="tw"><table>
    <thead><tr><th>Persona</th><th>Cómo cobra</th><th class="n">Servicios hechos</th><th class="n">Facturó</th><th class="n">Sueldo base</th><th class="n">Comisión</th><th class="n">Total a pagar</th><th></th></tr></thead>
    <tbody>${filas.map(f=>`<tr class="clk" onclick="verPersona('${f.p.id}')"><td><div class="row" style="gap:8px;flex-wrap:nowrap"><span class="pdot" style="background:${f.p.color}"></span><div><b>${esc(f.p.nombre)}</b><div class="muted" style="font-size:13px">${esc(f.p.rol)}</div></div></div></td>
      <td>${rolesDe(f.p).map(r=>`${esc(r.rol)}${r.com?` <span class="muted">(${Math.round(r.com*100)}%)</span>`:""}`).join("<br>")}</td>
      <td class="n">${f.n||"–"}</td><td class="n">${f.fact?fmt(f.fact):"–"}</td><td class="n">${baseDe(f.p)?fmt(baseDe(f.p)):"–"}</td><td class="n">${f.com||f.cp?fmt(f.com+f.cp):"–"}${f.cp?`<div class="muted" style="font-size:12px">${fmt(f.cp)} de productos</div>`:""}</td><td class="n"><b>${fmt(f.total)}</b></td>
      <td><button class="btn sm ghost" onclick="event.stopPropagation();formPersona('${f.p.id}')">Editar</button></td></tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="6">Total</td><td class="n">${fmt(tot)}</td><td></td></tr></tfoot>
  </table></div></div>`;
  $("#main").innerHTML = `
  <div class="head"><div><h1>Personal</h1><div class="sub">Sueldos y comisiones de ${MESES[NOW.getMonth()]}, calculados sobre lo cobrado hasta hoy.</div></div>
    ${esAdmin()?`<label class="btn sm" style="cursor:pointer">${S.fotoEquipo?"Cambiar foto del equipo":"Subir foto del equipo"}<input type="file" accept="image/*" hidden onchange="fotoEquipo(this)"></label>`:""}
    <div class="row"><div class="seg"><button class="${vista==="tarjetas"?"on":""}" onclick="S.personalVista='tarjetas';render()">Tarjetas</button><button class="${vista==="tabla"?"on":""}" onclick="S.personalVista='tabla';render()">Tabla</button></div><button class="btn dark sm" onclick="formPersona()">Agregar persona</button></div></div>
  ${esAdmin()?`<p class="note" style="margin:-12px 0 14px">Comisión por venta de productos: <input type="number" class="cc-in" style="width:70px" value="${S.comProd}" onchange="S.comProd=Math.max(0,+this.value||0);render()"> % para quien vende el producto en la comanda.<br><span class="muted">Las comisiones de servicios se calculan sobre lo que cobró cada profesional, con su propio precio.</span></p>`:""}
  <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
    <div class="kpi"><div class="l">Sueldos base</div><div class="v">${fmt(c.sueldos)}</div></div>
    <button class="kpi clk" onclick="verComisiones(HOY.slice(0,7)+'-01',HOY,'Comisiones del mes')"><div class="l">Comisiones a la fecha</div><div class="v">${fmt(c.comis)}</div><div class="d">Toca para ver el detalle</div></button>
    <div class="kpi"><div class="l">Total a pagar al equipo</div><div class="v">${fmt(tot)}</div></div>
  </div>
  ${vista==="tarjetas"?tarjetas:tabla}
  <p class="note">El total se paga desde Por pagar a fin de mes. La comisión se calcula sobre lo que cada persona cobró en el período.</p>`;
}
const ROLES=[["Estilista","Peluquería"],["Colorista","Peluquería"],["Barbera","Peluquería"],["Manicurista","Uñas"],["Depiladora","Depilación"],["Cosmetóloga","Estética"],["Recepcionista",null],["Dueña",null]];
const ACCESOS=[["profesional","Estilista","Ve solo su perfil, sus citas y sus comisiones. Puede subir su foto, que aparece en el sitio de reservas."],["recepcion","Caja","Agenda las citas, cobra y maneja la caja y los productos. No ve sueldos, gastos ni ganancias."],["ambos","Estilista y caja","Atiende a sus clientas y además cobra y maneja la caja. No ve sueldos, gastos ni ganancias."],["admin","Administrador","Ve y cambia todo: números, sueldos, gastos, ganancias, CRM, configuración y los datos de contacto de las clientas."]];
const ROL_DE_AREA={"Peluquería":"Estilista","Uñas":"Manicurista","Depilación":"Depiladora","Estética":"Cosmetóloga"};
const areaRol = r => { const x=ROLES.find(y=>y[0]===r); return x ? x[1] : (AREAS.includes(r)?r:null); };
function rolesDe(p){
  if(p.roles && p.roles.length) return p.roles.map(r=>({...r}));
  if(p.areas) return Object.entries(p.areas).map(([a,x])=>({rol:x.rol||ROL_DE_AREA[a]||a, area:a, base:+x.base||0, com:+x.com||0}));
  const rol=p.rol||"Estilista", conocido=ROLES.some(x=>x[0]===rol), atiende=!!(p.servs&&p.servs.length);
  if(conocido && !areaRol(rol) && atiende) return [{rol, area:null, base:+p.base||0, com:0}, {rol:"Estilista", area:"Peluquería", base:0, com:+p.com||0}];
  return [{rol: conocido?rol:(atiende?"Estilista":rol), area: conocido?areaRol(rol):(atiende?"Peluquería":null), base:+p.base||0, com:+p.com||0}];
}
const nombreRoles = rs => { const n=[...new Set(rs.map(r=>r.rol))]; return n.length>1 ? n.slice(0,-1).join(", ")+" y "+n[n.length-1].toLowerCase() : (n[0]||"Equipo"); };
const accesoDe = p => p.acceso || (p.rol==="Dueña"?"admin":p.rol==="Recepción"?"recepcion":"profesional");
const servsArea = a => S.servicios.filter(s=>areaDe(s.id)===a);
function resumenServs(p){
  const ids=new Set(p.servs.map(([x])=>x)), areas=[...new Set(rolesDe(p).map(r=>r.area).filter(Boolean))];
  const otras=[...new Set(S.servicios.filter(s=>ids.has(s.id)).map(s=>areaDe(s.id)))].filter(a=>!areas.includes(a));
  return [...areas,...otras].map(a=>{ const tot=servsArea(a), n=tot.filter(s=>ids.has(s.id)).length; return `<span class="chip">${a}: ${n&&n===tot.length?`todos los servicios (${n})`:`${n} de ${tot.length} servicios`}</span>`; }).join("");
}
function formPersona(id){
  const p = id ? pro(id) : {nombre:"", servs:[], horario:{2:[600,1140],3:[600,1140],4:[600,1140],5:[600,1140],6:[600,1140]}};
  S.peRoles = id ? rolesDe(p) : [{rol:"Estilista", area:"Peluquería", base:0, com:.3}];
  S.peSel = new Set(p.servs.map(([x])=>x));
  S.peTodos = {}; AREAS.forEach(a=>{ const tot=servsArea(a); S.peTodos[a] = p.todos ? p.todos.includes(a) : (!id || (tot.length>0 && tot.every(x=>S.peSel.has(x.id)))); });
  const acc = id ? accesoDe(p) : "profesional";
  openModal(`<h3>${id?esc(p.nombre):"Agregar persona"}</h3>
  ${id?`<div class="f"><label>Foto de perfil</label><div class="row" style="gap:12px">${avHTML(p,"avatar","width:56px;height:56px")}<label class="btn sm" style="cursor:pointer">${p.foto?"Cambiar foto":"Subir foto"}<input type="file" accept="image/*" hidden onchange="fotoPersona('${id}',this);setTimeout(()=>formPersona('${id}'),400)"></label></div><p class="muted" style="margin:4px 0 0;font-size:12.5px">Se ve en el sistema y en el turnero, para que las clientas sepan quién las atiende.</p></div>`:""}
  <div class="f"><label for="pe-n">Nombre</label><input id="pe-n" value="${esc(p.nombre)}"></div>
  <div class="f2"><div class="f"><label for="pe-t">WhatsApp</label><input id="pe-t" inputmode="tel" value="${esc(p.tel||"")}"></div><div class="f"><label for="pe-m">Mail</label><input id="pe-m" type="email" value="${esc(p.email||"")}"></div></div>
  <div class="f2"><div class="f"><label for="pe-nac">Fecha de nacimiento</label><input id="pe-nac" type="date" value="${p.nac||""}"></div><div class="f"><label for="pe-in">Empezó a trabajar</label><input id="pe-in" type="date" value="${p.ingreso||""}"></div></div>
  <div class="f"><label for="pe-d">Dirección</label><input id="pe-d" value="${esc(p.dir||"")}"></div>
  <div class="f"><label>Roles y cómo cobra</label><p class="muted" style="margin:-2px 0 8px;font-size:12.5px">Si hace peluquería y uñas, agrega los dos roles. Cada servicio paga la comisión del rol que le corresponde. Los sueldos base se suman.</p><div id="pe-roles"></div></div>
  <div class="f"><label class="chk"><input type="checkbox" id="pe-duena" ${esDuena(p)?"checked":""}> Es dueña: no cobra sueldo ni comisión</label><p class="muted" style="margin:4px 0 0;font-size:12.5px">Lo que factura queda en el salón. No aparece en Por pagar ni se descuenta en Ganancias.</p></div>
  <div class="f"><label>Servicios que hace</label><div id="pe-servs"></div></div>
  <div class="f"><label>Días y horarios de trabajo</label><div class="hor-ed">${[1,2,3,4,5,6].map(d=>{ const h=(p.horario||{})[d]; return `<div class="hor-r"><label class="chk"><input type="checkbox" id="ho-${d}" ${h?"checked":""}> ${DIAS[d]}</label><input type="time" step="1800" id="ho-${d}-a" value="${h?hm(h[0]):"10:00"}"><span>a</span><input type="time" step="1800" id="ho-${d}-b" value="${h?hm(h[1]):"19:00"}"></div>`; }).join("")}</div></div>
  <div class="f"><label for="pe-acc">Qué ve en el sistema</label><select id="pe-acc" onchange="$('#pe-acc-d').textContent=ACCESOS.find(a=>a[0]===this.value)[2]">${ACCESOS.map(([k,l])=>`<option value="${k}" ${acc===k?"selected":""}>${l}</option>`).join("")}</select><p class="muted" id="pe-acc-d" style="margin:4px 0 0;font-size:12.5px">${ACCESOS.find(a=>a[0]===acc)[2]}</p></div>
  <div class="f"><label for="pe-pin">PIN para entrar al sistema</label><input id="pe-pin" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="${p.tienePin?"Ya tiene PIN. Escribe uno nuevo solo para cambiarlo":"De 4 a 8 números"}"><p class="muted" style="margin:4px 0 0;font-size:12.5px">Cada persona entra con su nombre y su PIN, y así queda registrado quién hizo cada cosa.</p></div>
  <div class="err" id="err"></div>
  <div class="mfoot">${id&&esAdmin()&&id!==S.user?`<button class="btn" style="margin-right:auto;color:var(--alert)" onclick="eliminarPersona('${id}')">Eliminar</button>`:""}<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarPersona('${id||""}')">${id?"Guardar cambios":"Agregar persona"}</button></div>`, true);
  renderRolesEd(); renderServsEd();
}
function eliminarPersona(id){
  const p=pro(id); if(!p) return;
  const fut=S.turnos.filter(t=>t.fecha>=HOY && !["cancelado","ausente","realizado"].includes(t.estado) && its(t).some(i=>i.proId===id)).length;
  if(fut){ openModal(`<h3>No se puede eliminar todavía</h3><p class="muted">${esc(p.nombre)} tiene ${fut} ${fut===1?"turno pendiente":"turnos pendientes"} de hoy en adelante. Cambia de profesional o cancela esos turnos y después la eliminas.</p><div class="mfoot"><button class="btn" onclick="closeModal()">Entendido</button></div>`); return; }
  openModal(`<h3>¿Eliminar a ${esc(p.nombre)}?</h3>
    <p class="muted" style="margin-top:-8px">Sale del equipo, de la agenda y del turnero, y ya no puede entrar al sistema. Sus turnos, cobros, adelantos y sueldos anteriores se conservan en el historial y la caja.</p>
    <p class="muted">Si tenía un sueldo del mes sin pagar, pagalo antes en <b>Por pagar</b>: después de eliminarla ya no aparece ahí.</p>
    <div class="mfoot"><button class="btn" onclick="formPersona('${id}')">Cancelar</button><button class="btn dark" style="background:var(--alert)" onclick="confirmarEliminarPersona('${id}')">Sí, eliminar</button></div>`);
}
function confirmarEliminarPersona(id){
  const i=S.personal.findIndex(x=>x.id===id); if(i<0) return closeModal();
  const p=S.personal.splice(i,1)[0]; delete p.pin; delete p.pinNuevo; p.baja=HOY; p.servs=[];
  S.personalBaja=S.personalBaja||[]; S.personalBaja.push(p);
  if(S.mcPro===id) S.mcPro=null; if(S.filtroPro===id) S.filtroPro="todas";
  logA("Eliminó a una persona del equipo", p.nombre); closeModal(); render(); toast("Persona eliminada del equipo");
}
function renderRolesEd(){
  $("#pe-roles").innerHTML = `<div class="rol-row rol-h"><span>Rol</span><span>Sueldo base</span><span>Comisión</span><span></span></div>`
    + S.peRoles.map((r,k)=>`<div class="rol-row">
      <select aria-label="Rol" onchange="const v=this.value;S.peRoles[${k}].rol=v;S.peRoles[${k}].area=areaRol(v);areaNueva(areaRol(v));renderServsEd()">${ROLES.map(([n,a])=>`<option ${r.rol===n?"selected":""} value="${n}">${n}${a?" · "+a.toLowerCase():""}</option>`).join("")}${ROLES.some(x=>x[0]===r.rol)?"":`<option selected value="${esc(r.rol)}">${esc(r.rol)}</option>`}</select>
      <input aria-label="Sueldo base" type="number" min="0" value="${r.base||""}" placeholder="0" oninput="S.peRoles[${k}].base=+this.value||0">
      <div class="inu"><input aria-label="Comisión" type="number" min="0" max="100" value="${r.com?Math.round(r.com*100):""}" placeholder="0" oninput="S.peRoles[${k}].com=Math.min(100,Math.max(0,+this.value||0))/100"><span>%</span></div>
      <button class="x" type="button" aria-label="Quitar rol" onclick="S.peRoles.splice(${k},1);renderRolesEd();renderServsEd()" ${S.peRoles.length===1?"disabled":""}>×</button></div>`).join("")
    + `<button type="button" class="sug-new" onclick="const usadas=S.peRoles.map(r=>r.area);const n=ROLES.find(([x,a])=>a&&!usadas.includes(a))||ROLES[0];S.peRoles.push({rol:n[0],area:n[1],base:0,com:.3});areaNueva(n[1]);renderRolesEd();renderServsEd()">+ Agregar otro rol</button>`;
}
function renderServsEd(){
  const areas=[...new Set(S.peRoles.map(r=>r.area).filter(Boolean))];
  if(!areas.length){ $("#pe-servs").innerHTML='<p class="muted" style="margin:0;font-size:13.5px">Con estos roles no atiende turnos.</p>'; return; }
  $("#pe-servs").innerHTML = areas.map(a=>{ const tot=servsArea(a), todos=S.peTodos[a], n=tot.filter(x=>S.peSel.has(x.id)).length;
    const cats=[...new Set(tot.map(catDe))];
    return `<div class="sv-area"><label class="chk"><input type="checkbox" ${todos?"checked":""} onchange="S.peTodos['${a}']=this.checked;if(!this.checked&&!servsArea('${a}').some(x=>S.peSel.has(x.id)))servsArea('${a}').forEach(x=>S.peSel.add(x.id));renderServsEd()"> Hace todos los servicios de ${a.toLowerCase()} <span class="muted" style="font-weight:500">(${tot.length})</span></label>
      ${!tot.length?'<p class="muted" style="margin:6px 0 0;font-size:13px">Todavía no hay servicios cargados de '+a.toLowerCase()+'. Cuando los cargues en Servicios, se le suman solos.</p>':todos?'<p class="muted" style="margin:4px 0 0 26px;font-size:12.5px">Los servicios nuevos de '+a.toLowerCase()+' se le suman solos.</p>':`<p class="muted" style="margin:6px 0 4px;font-size:12.5px">Elige cuáles hace (${n} de ${tot.length}):</p>
      ${cats.map(c=>{ const ls=tot.filter(x=>catDe(x)===c), on=ls.every(x=>S.peSel.has(x.id)); return `<details class="sv-cat" ${ls.some(x=>!S.peSel.has(x.id))?"open":""}><summary><b>${esc(c)}</b> <span class="muted">${ls.filter(x=>S.peSel.has(x.id)).length} de ${ls.length}</span> <button type="button" class="back" style="margin:0 0 0 8px;color:var(--caramel)" onclick="event.preventDefault();${JSON.stringify(ls.map(x=>x.id)).replace(/"/g,"'")}.forEach(i=>S.peSel.${on?"delete":"add"}(i));renderServsEd()">${on?"Ninguno":"Todos"}</button></summary>
        <div class="sv-list">${ls.map(x=>`<label><input type="checkbox" ${S.peSel.has(x.id)?"checked":""} onchange="this.checked?S.peSel.add('${x.id}'):S.peSel.delete('${x.id}');renderServsEd()"> ${esc(x.nombre)}</label>`).join("")}</div></details>`; }).join("")}`}</div>`; }).join("");
}
function ajustarEsquema(){}
function areaNueva(a){ if(a && !servsArea(a).some(x=>S.peSel.has(x.id))) S.peTodos[a]=true; }
function guardarPersona(id){
  const nombre=$("#pe-n").value.trim();
  if(!nombre) return $("#err").textContent="Escribe el nombre.";
  const roles=S.peRoles.map(r=>({rol:r.rol, area:r.area||null, base:+r.base||0, com:+r.com||0}));
  if(!roles.length) return $("#err").textContent="Agrega al menos un rol.";
  const ar=roles.map(r=>r.area).filter(Boolean); if(new Set(ar).size!==ar.length) return $("#err").textContent="Hay dos roles del mismo rubro. Deja uno solo por rubro, así se sabe qué comisión corresponde.";
  const areas=[...new Set(ar)];
  const ids=new Set(); areas.forEach(a=>servsArea(a).forEach(x=>{ if(S.peTodos[a]||S.peSel.has(x.id)) ids.add(x.id); }));
  const telP=$("#pe-t").value.replace(/\D/g,""); const extra={tel: telP? telConPais(telP) : "", email:$("#pe-m").value.trim(), nac:$("#pe-nac").value, ingreso:$("#pe-in").value, dir:$("#pe-d").value.trim()};
  extra.horario={}; for(let d=1; d<=6; d++){ if($("#ho-"+d).checked){ const a=mins($("#ho-"+d+"-a").value||"10:00"), b=mins($("#ho-"+d+"-b").value||"19:00"); if(b<=a) return $("#err").textContent=`Revisa el horario del ${DIAS[d]}.`; extra.horario[d]=[a,b]; } }
  const rol=nombreRoles(roles), srv=roles.find(r=>r.area);
  Object.assign(extra,{nombre, roles, rol, especialidad:rol, duena:$("#pe-duena").checked, acceso:$("#pe-acc").value, todos:areas.filter(a=>S.peTodos[a]), base:roles.reduce((a,r)=>a+r.base,0), com:srv?srv.com:0, areas:null});
  if(id){ const p=pro(id); const prev=Object.fromEntries(p.servs), antes=baseDe(p,null,true); Object.assign(p, extra, {servs:[...ids].map(s=>[s,prev[s]||1])});
    const ahora=baseConfig(p); if(p.sueldoHist&&p.sueldoHist.length&&Math.abs(ahora-antes)>=1){ const cur=HOY.slice(0,7); p.sueldoHist=[...p.sueldoHist.filter(h=>h.desde!==cur), {desde:cur, monto:ahora, nota:"Cambiado desde la ficha"}]; } }
  else S.personal.push({id:uid("pe"), ...extra, servs:[...ids].map(s=>[s,1]), color:COLORES[S.personal.length%COLORES.length]});
  closeModal(); render(); toast(id?"Cambios guardados":"Persona agregada");
}

/* ============ gastos ============ */
function gastos(){
  const gm=S.gastos.filter(g=>mesActual(g.fecha));
  const cats={}; gm.forEach(g=>{ cats[g.cat]=cats[g.cat]||{t:0,n:0}; cats[g.cat].t+=g.monto; cats[g.cat].n++; });
  const orden=Object.entries(cats).sort((a,b)=>b[1].t-a[1].t);
  const total=gm.reduce((a,g)=>a+g.monto,0);
  const sel=S.gastoCat; const vis=gm.filter(g=>sel==="Todas"||g.cat===sel).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const porDia={}; vis.forEach(g=>(porDia[g.fecha]=porDia[g.fecha]||[]).push(g));
  const fijos=gm.filter(g=>g.cat!=="Compra de insumos"&&g.cat!=="Sueldos").reduce((a,g)=>a+g.monto,0);
  const pend=cuentasPendientes().reduce((a,x)=>a+x.monto,0);
  $("#main").innerHTML = `
  <div class="head"><div><h1>Gastos</h1><div class="sub">Todo lo que se pagó en ${MESES[NOW.getMonth()]}.</div></div><div class="row"><button class="btn sm" onclick="reporteMes()">Resumen para la contadora</button><button class="btn dark sm" onclick="nuevoGasto(HOY)">Registrar gasto</button></div></div>
  <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
    <div class="kpi"><div class="l">Pagado este mes</div><div class="v">${fmt(total)}</div><div class="d">${gm.length} pagos</div></div>
    <div class="kpi"><div class="l">Gastos del local</div><div class="v">${fmt(fijos)}</div><div class="d">alquiler, luz, agua, contador y demás</div></div>
    <div class="kpi" style="cursor:pointer" onclick="go('porpagar')"><div class="l">Pendiente de pago</div><div class="v">${fmt(pend)}</div><div class="d">Ver cuentas por pagar</div></div>
  </div>
  <div class="gx">
    <div class="panel cats"><h2>Categorías</h2>
      <button class="catrow ${sel==="Todas"?"on":""}" onclick="S.gastoCat='Todas';render()"><span>Todas</span><b>${fmt(total)}</b></button>
      ${orden.map(([k,v])=>`<button class="catrow ${sel===k?"on":""}" onclick="S.gastoCat='${k}';render()"><span>${k}<small>${v.n} ${v.n===1?"pago":"pagos"} · ${pct(v.t/Math.max(total,1)).replace(/,\d%/,"%")}</small></span><b>${fmt(v.t)}</b><i style="width:${v.t/Math.max(total,1)*100}%"></i></button>`).join("")}
    </div>
    <div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">${sel==="Todas"?"Todos los pagos":sel}</h2><span class="muted" style="font-size:14px">${fmt(vis.reduce((a,g)=>a+g.monto,0))}</span></div>
      ${Object.entries(porDia).map(([f,gs])=>`<div class="dayhead"><span>${cap(fechaLarga(f))}</span><span>${fmt(gs.reduce((a,g)=>a+g.monto,0))}</span></div>
        ${gs.map(g=>`<div class="grow-row"><div class="grow"><b>${esc(g.desc)}</b><small>${g.cat} · ${g.pago}</small></div><div class="n">${fmt(g.monto)}</div></div>`).join("")}`).join("") || '<p class="muted">No hay pagos en esta categoría.</p>'}
      ${sel==="Compra de insumos"||sel==="Todas"?'<p class="note">Las compras de productos se suman al stock. En Ganancias se descuentan a medida que se usan en cada servicio, no el día que se compran.</p>':""}
    </div>
  </div>`;
}
const CATS_GASTO=["Renta y mantenimiento","Servicios","Honorarios","Marketing","Mantenimiento","Limpieza","Compra de insumos","Otros"];
function nuevoGasto(fecha, aPagar){
  openModal(`<h3>${aPagar?"Nueva cuenta por pagar":"Registrar gasto"}</h3>
  <div class="f2"><div class="f"><label for="ng-v">Proveedor o a quién</label><input id="ng-v" placeholder="Ej: Edesur" list="ng-pl"><datalist id="ng-pl">${S.proveedores.map(x=>`<option value="${esc(x.nombre)}">`).join("")}</datalist></div><div class="f"><label for="ng-d">Concepto</label><input id="ng-d" placeholder="Ej: Luz de octubre" list="ng-dl"><datalist id="ng-dl">${["Luz","Agua","Gas","Internet y teléfono","Alquiler","Mantenimiento","Contador","Publicidad en redes","Limpieza"].map(x=>`<option value="${x}">`).join("")}</datalist></div></div>
  <div class="f2"><div class="f"><label for="ng-c">Categoría</label><select id="ng-c">${CATS_GASTO.map(c=>`<option>${c}</option>`).join("")}</select></div><div class="f"><label for="ng-m">Monto</label><input id="ng-m" type="number" placeholder="0"></div></div>
  <div class="f"><label>¿Ya está pagado?</label><div class="seg" id="ng-e"><button type="button" class="${aPagar?"":"on"}" data-v="si" onclick="estadoGasto('si')">Sí, ya se pagó</button><button type="button" class="${aPagar?"on":""}" data-v="no" onclick="estadoGasto('no')">No, queda a pagar</button></div></div>
  <div class="f2"><div class="f" id="ng-pag-w"><label for="ng-p">Pagado con</label><select id="ng-p">${PAGOS.map(x=>`<option value="${x}">${rot(x)}</option>`).join("")}</select></div>
  <div class="f"><label for="ng-f" id="ng-f-l">${aPagar?"Vence el":"Fecha"}</label><input id="ng-f" type="date" value="${aPagar?addDias(HOY,10):fecha}"></div></div>
  <label class="chk" id="ng-mens-w" style="display:none;margin:4px 0 10px"><input type="checkbox" id="ng-mens"> Se repite todos los meses <small class="muted" style="font-weight:500">(alquiler, luz, contador…)</small></label>
  ${camposFactura()}
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarGasto()">Guardar</button></div>`);
  if(aPagar) estadoGasto("no");
}
function estadoGasto(v){ document.querySelectorAll("#ng-e button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)); $("#ng-pag-w").style.display=v==="si"?"":"none"; if($("#ng-mens-w")) $("#ng-mens-w").style.display=v==="si"?"none":""; $("#ng-f-l").textContent=v==="si"?"Fecha":"Vence el"; }
function guardarGasto(){
  const prov=$("#ng-v").value.trim(), d=$("#ng-d").value.trim(), m=+$("#ng-m").value, pagado=document.querySelector("#ng-e button.on").dataset.v==="si", f=$("#ng-f").value||HOY;
  if(!prov && !d) return $("#err").textContent="Escribe el proveedor o el concepto.";
  if(!(m>0)) return $("#err").textContent="Escribe el monto.";
  const pvx=S.proveedores.find(x=>x.nombre.toLowerCase()===prov.toLowerCase()); const pid=pvx?pvx.id:provPorTexto(prov+" "+d);
  if(pagado) S.gastos.push({id:uid("g"), fecha:f, cat:$("#ng-c").value, desc:[prov,d].filter(Boolean).join(": "), monto:m, pago:$("#ng-p").value, provId:pid});
  else { const id=uid("c"), mens=$("#ng-mens")&&$("#ng-mens").checked; S.cuentas.push({id, prov:prov||d, provId:pid, desc:d||"Sin detalle", cat:$("#ng-c").value, monto:m, vence:f, estado:"pendiente", ...(mens?{serie:id, mensual:true}:{})}); }
  closeModal(); render(); toast(pagado?"Gasto registrado":"Cuenta agregada a Por pagar");
}

/* ============ control del canje con Nifty ============ */
const canjeDe = t => (t.pagos||[]).filter(p=>p.medio===CANJE).reduce((a,p)=>a+(+p.monto||0),0);
function canjeCfg(){ const c=S.canje&&typeof S.canje==="object"?S.canje:{}; return {hist:Array.isArray(c.hist)?c.hist:[]}; }
const cupoMes = mes => { const h=canjeCfg().hist.slice().sort((a,b)=>a.desde.localeCompare(b.desde)).filter(x=>x.desde<=mes).pop(); return h?+h.monto:0; };
/* lo que no se usa pasa al mes siguiente: saldo acumulado desde el primer mes con monto cargado */
const usadoNifty = m => S.turnos.filter(t=>t.estado==="realizado"&&t.fecha.slice(0,7)===m).reduce((a,t)=>a+canjeDe(t),0);
function arrastreNifty(mes){ const h=canjeCfg().hist.map(x=>x.desde).filter(d=>d!=="0000-00").sort(); if(!h.length) return 0;
  let m=h[0], saldo=0; while(m<mes){ saldo+=cupoMes(m)-usadoNifty(m); m=mesMas(m,1); } return saldo; }
function aplicarCanje(t, on){
  t.canje=!!on;
  if(t.estado!=="realizado") return;
  if(on){ if(canjeDe(t)>0 && !(t.pagos||[]).some(p=>p.medio!==CANJE)) return;
    const tot=(t.pagos||[]).reduce((a,p)=>a+(+p.monto||0),0)||t.precio;
    t.pagosAntesCanje=t.pagos||null; t.pagos=[{medio:CANJE, monto:tot}]; t.pago=CANJE;
    S.gastos=S.gastos.filter(g=>!(g.turnoId===t.id&&esComBanco(g))); delete t.comBanco; }   // no entra a la caja ni paga comisión bancaria
  else if(canjeDe(t)>0){ const tot=canjeDe(t);
    t.pagos=t.pagosAntesCanje&&t.pagosAntesCanje.length?t.pagosAntesCanje:[{medio:"Efectivo", monto:tot}]; delete t.pagosAntesCanje; t.pago=t.pagos.length>1?"Dividido":t.pagos[0].medio;
    t.pagos.forEach(pg=>{ const pct=COM_BANCO[medioN(pg.medio)]; if(!pct) return; const fee=Math.round(pg.monto*pct/100); if(fee>0) S.gastos.push({id:uid("g"), fecha:t.fecha, cat:"Comisiones bancarias", desc:`${medioN(pg.medio)} ${pct}% · ${t.cliente}`, monto:fee, pago:pg.medio, turnoId:t.id, auto:"banco"}); }); }
}
/* corregir cómo pagó un turno ya cobrado (mismo total): actualiza la caja y las comisiones bancarias */
const CPC="A cuenta por cobrar";
function corregirPago(id, modo){ const t=S.turnos.find(x=>x.id===id); if(!t) return;
  if((t.cobrosDeuda||[]).length&&modo==="canje") return toast("Esta cuenta ya tiene pagos cargados: quitalos antes de pasar el turno a canje");
  const l=(t.pagos&&t.pagos.length?t.pagos:[{medio:t.pago||"Efectivo", monto:t.precio}]).map(p=>({medio:medioN(p.medio), monto:+p.monto||0, codigo:p.codigo}));
  if(+t.deuda>0) l.push({medio:CPC, monto:+t.deuda});
  const tot=l.reduce((a,p)=>a+p.monto,0);
  S.cpPagos = modo==="canje"&&!l.some(p=>p.medio===CANJE) ? [{medio:CANJE, monto:Math.min(tot,t.precio)}, ...(tot>t.precio?[{medio:"Efectivo",monto:tot-t.precio}]:[])] : l;
  S.cpTot=tot; renderCorregirPago(id); }
function renderCorregirPago(id){ const t=S.turnos.find(x=>x.id===id), tot=S.cpTot, l=S.cpPagos, suma=l.reduce((a,p)=>a+(+p.monto||0),0), cj=l.filter(p=>p.medio===CANJE).reduce((a,p)=>a+(+p.monto||0),0), cu=l.filter(p=>p.medio===CPC).reduce((a,p)=>a+(+p.monto||0),0), yaCobrado=(t.cobrosDeuda||[]).reduce((a,x)=>a+x.monto,0);
  const err = suma!==tot?`Los montos suman ${fmt(suma)}; tienen que sumar ${fmt(tot)}.`:cj>t.precio?`El canje Nifty no puede ser más que los servicios (${fmt(t.precio)}).`:cu>0&&!cliDe(t)?"Para dejar una cuenta por cobrar, la clienta tiene que estar cargada en Clientas.":cu<yaCobrado?`Ya se cobraron ${fmt(yaCobrado)} de esta cuenta: tiene que quedar al menos eso a cuenta.`:"";
  openModal(`<h3>Corregir pago, canje o cuenta</h3><p class="muted" style="margin-top:-8px">${esc(t.cliente)} · ${fCorta(t.fecha)} · total del turno ${fmt(tot)}</p>
    ${l.map((p,k)=>`<div class="cmd-row pg"><select aria-label="Medio" onchange="S.cpPagos[${k}].medio=this.value;renderCorregirPago('${id}')">${[...PAGOS,"Gift card",CANJE,CPC].map(m=>`<option value="${m}" ${m===p.medio?"selected":""}>${rot(m)}</option>`).join("")}</select>
      <input type="number" value="${p.monto}" ${l.length===1?"readonly":""} oninput="S.cpPagos[${k}].monto=+this.value||0" onblur="renderCorregirPago('${id}')"><button class="x" ${l.length===1?"disabled":""} onclick="S.cpPagos.splice(${k},1);renderCorregirPago('${id}')">×</button></div>`).join("")}
    <button class="sug-new" onclick="S.cpPagos.push({medio:'Efectivo',monto:Math.max(0,${tot}-S.cpPagos.reduce((a,p)=>a+(+p.monto||0),0))});renderCorregirPago('${id}')">+ Dividir en otro medio</button>
    ${err?`<p class="neg" style="margin:8px 0 0">${err}</p>`:`<p class="note" style="margin:8px 0 0">${cj>0?`${fmt(cj)} por canje Nifty (no entra a la caja). `:""}${cu>0?`${fmt(cu)} queda en cuentas por cobrar. `:""}${fmt(tot-cj-cu)} entra a la caja.</p>`}
    <p class="note">El total del turno no cambia: solo cómo se pagó. Puedes poner un monto cualquiera en canje Nifty o dejar parte a cuenta por cobrar.</p>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button><button class="btn dark" ${err?"disabled":""} onclick="guardarCorregirPago('${id}')">Guardar</button></div>`); }
function guardarCorregirPago(id){ const t=S.turnos.find(x=>x.id===id), tot=S.cpTot, rows=S.cpPagos.filter(p=>+p.monto>0);
  if(rows.reduce((a,p)=>a+p.monto,0)!==tot) return toast("Los montos tienen que sumar "+fmt(tot));
  const antes=(t.pagos||[]).map(p=>medioN(p.medio)).join(" + ")||t.pago, deuda=rows.filter(p=>p.medio===CPC).reduce((a,p)=>a+(+p.monto),0), cjAntes=canjeDe(t);
  t.pagos=rows.filter(p=>p.medio!==CPC).map(p=>({medio:p.medio, monto:+p.monto, ...(p.codigo?{codigo:p.codigo}:{})})); t.pago=t.pagos.length>1?"Dividido":(t.pagos[0]?t.pagos[0].medio:CANJE); t.canje=t.pagos.some(p=>p.medio===CANJE); delete t.pagosAntesCanje; its(t).forEach(i=>{ delete i.canje; });
  if(deuda>0){ t.deuda=deuda; t.cobrosDeuda=t.cobrosDeuda||[]; } else { delete t.deuda; delete t.cobrosDeuda; }
  S.gastos=S.gastos.filter(g=>!(g.turnoId===t.id&&esComBanco(g)&&!g.cdId)); delete t.comBanco;
  t.pagos.forEach(pg=>{ const pct=pg.medio==="Crédito 3 cuotas"&&t.tarifa==="cuotasRec"?COM_3C_RECARGO:COM_BANCO[medioN(pg.medio)]; if(!pct) return; const fee=Math.round(pg.monto*pct/100); if(fee>0){ t.comBanco=(t.comBanco||0)+fee; S.gastos.push({id:uid("g"), fecha:t.fecha, cat:"Comisiones bancarias", desc:`${medioN(pg.medio)} ${pct}% · ${t.cliente}`, monto:fee, pago:pg.medio, turnoId:t.id, auto:"banco"}); } });
  const cjNuevo=canjeDe(t);
  logA("Corrigió el pago", `${turnoTxt(t)} · ${antes} → ${[...t.pagos.map(p=>p.medio+" "+fmt(p.monto)),...(deuda>0?["a cuenta "+fmt(deuda)]:[])].join(" + ")}${cjAntes!==cjNuevo?` · canje de ${fmt(cjAntes)} a ${fmt(cjNuevo)}`:""}`, t.id); render(); verTurno(id); toast("Pago corregido"); }
function marcarCanje(id){ const t=S.turnos.find(x=>x.id===id); if(!t) return; if(t.estado==="realizado") return corregirPago(id,"canje"); aplicarCanje(t, !t.canje);
  logA(t.canje?"Marcó turno de canje Nifty":"Quitó canje Nifty", turnoTxt(t), t.id); render(); if($("#ov").classList.contains("show")) verTurno(id);
  toast(t.canje?(t.estado==="realizado"?"Pasó a canje Nifty: salió de la caja y quedó en Control Nifty":"Marcado como canje Nifty"):"Ya no es canje Nifty"); }
function marcarCanjeCli(tid, cid){ const t=S.turnos.find(x=>x.id===tid); if(!t) return; if(t.estado==='realizado') return corregirPago(tid,"canje"); aplicarCanje(t, !t.canje); logA(t.canje?"Marcó turno de canje Nifty":"Quitó canje Nifty", turnoTxt(t), t.id); render(); verCliente(cid); toast(t.canje?"Pasó a canje Nifty":"Ya no es canje Nifty"); }
function clientaNifty(cid){ const c=S.clientes.find(x=>x.id===cid); if(!c) return; c.nifty=!c.nifty; logA(c.nifty?"Marcó clienta de canje Nifty":"Quitó canje Nifty de la clienta", c.nombre, null); render(); verCliente(cid); toast(c.nifty?"Sus próximos turnos van a quedar como canje Nifty":"Listo"); }
function nifty(){
  const cur=HOY.slice(0,7), mes=S.nfMes||cur, meses=[0,1,2,3,4,5].map(n=>mesMas(cur,-n));
  const usados=S.turnos.filter(t=>t.estado==="realizado"&&t.fecha.slice(0,7)===mes&&canjeDe(t)>0).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const pend=S.turnos.filter(t=>t.canje&&t.estado!=="realizado"&&t.estado!=="cancelado"&&t.estado!=="ausente").sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
  const cupo=cupoMes(mes), viene=arrastreNifty(mes), usado=usados.reduce((a,t)=>a+canjeDe(t),0), queda=viene+cupo-usado, pendM=pend.filter(t=>t.fecha.slice(0,7)===mes).reduce((a,t)=>a+t.precio,0);
  const comis=usados.reduce((a,t)=>a+expandir(its(t)).reduce((b,i)=>b+valorCom(i)*i.factor*comDe(i.proId,i.servId),0),0);
  const resumen=meses.map(m=>{ const u=usadoNifty(m), c=cupoMes(m), v=arrastreNifty(m); return {m,c,u,v}; }).filter(x=>x.c||x.u||x.v);
  const hist=canjeCfg().hist.slice().sort((a,b)=>b.desde.localeCompare(a.desde));
  $("#main").innerHTML=`
  <div class="head"><div><h1>Control Nifty</h1><div class="sub">Servicios a cambio de videos. Se cobran con "Canje Nifty": no entran en la caja, pero sí cuentan para las comisiones de quien atendió. Lo que no se usa en el mes pasa al siguiente.</div></div>
    <div class="row"><select class="inl" style="width:auto" aria-label="Mes" onchange="S.nfMes=this.value;render()">${meses.map(m=>`<option value="${m}" ${m===mes?"selected":""}>${cap(mesTxt(m))} ${m.slice(0,4)}</option>`).join("")}</select><button class="btn sm" onclick="cambiarCupoNifty()">${cupo?"Cambiar monto mensual":"Cargar monto mensual"}</button></div></div>
  <div class="kpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="kpi"><div class="l">Disponible en ${mesTxt(mes)}</div><div class="v">${fmt(viene+cupo)}</div><div class="d">${cupo?`${fmt(cupo)} del mes${viene?` ${viene>0?"+":"−"} ${fmt(Math.abs(viene))} ${viene>0?"que sobró antes":"usado de más antes"}`:""}`:"todavía no cargado"}</div></div>
    <div class="kpi"><div class="l">Usado</div><div class="v">${fmt(usado)}</div><div class="d">${usados.length} ${usados.length===1?"turno":"turnos"}</div></div>
    <div class="kpi"><div class="l">${queda>=0?"Queda disponible":"Se pasó del monto"}</div><div class="v ${queda<0?"neg":"pos"}">${fmt(Math.abs(queda))}</div><div class="d">${queda<0?"Nifty debe la diferencia":"lo que no se use pasa al mes siguiente"}</div></div>
    <div class="kpi"><div class="l">Agendados pendientes</div><div class="v">${fmt(pendM)}</div><div class="d">${pend.filter(t=>t.fecha.slice(0,7)===mes).length} turnos de canje por venir</div></div>
  </div>
  <div class="grid2">
    <div class="panel"><h2>Turnos usados en ${mesTxt(mes)}</h2>
      ${usados.length?usados.map(t=>`<div class="grow-row clk" onclick="verTurno('${t.id}')"><div class="grow"><b>${esc(t.cliente)}</b><small class="muted" style="display:block">${fCorta(t.fecha)} · ${esc(nombresServ(t))} · ${esc(nombresPros(t))}</small></div><div class="n">${fmt(canjeDe(t))}</div></div>`).join(""):'<p class="muted" style="margin:0">Todavía no se usó el canje este mes.</p>'}
      ${usados.length?`<p class="note" style="margin-top:10px">Comisiones de esos turnos: <b>${fmt(Math.round(comis))}</b> (se suman a cada profesional como un servicio más).</p>`:""}</div>
    <div class="stack">
      <div class="panel"><h2>Agendados con canje</h2>
        ${pend.length?pend.map(t=>`<div class="grow-row clk" onclick="verTurno('${t.id}')"><div class="grow"><b>${esc(t.cliente)}</b><small class="muted" style="display:block">${fCorta(t.fecha)} ${t.hora} · ${esc(nombresServ(t))}</small></div><div class="n">${fmt(t.precio)}</div></div>`).join(""):'<p class="muted" style="margin:0">No hay turnos de canje agendados. Para marcar uno, abrilo y toca "Es canje Nifty".</p>'}</div>
      <div class="panel"><h2>Mes a mes</h2>
        ${resumen.length?`<table><thead><tr><th>Mes</th><th class="n">Venía</th><th class="n">Monto</th><th class="n">Usado</th><th class="n">Pasa al siguiente</th></tr></thead><tbody>${resumen.map(x=>`<tr><td>${cap(mesTxt(x.m))}</td><td class="n">${fmt(x.v)}</td><td class="n">${fmt(x.c)}</td><td class="n">${fmt(x.u)}</td><td class="n ${x.v+x.c-x.u<0?"neg":""}">${fmt(x.v+x.c-x.u)}</td></tr>`).join("")}</tbody></table>`:'<p class="muted" style="margin:0">Sin movimientos todavía.</p>'}
        ${hist.length?`<p class="note" style="margin-top:10px">Montos acordados: ${hist.map(h=>`${h.desde==="0000-00"?"antes":"desde "+mesTxt(h.desde)+" "+h.desde.slice(0,4)}: ${fmt(h.monto)}`).join(" · ")}</p>`:""}</div>
    </div>
  </div>`;
}
function cambiarCupoNifty(){
  const cur=HOY.slice(0,7);
  openModal(`<h3>Monto mensual del canje con Nifty</h3><p class="muted" style="margin-top:-8px">Cuánto se puede usar en servicios cada mes. Si cambia, los meses anteriores quedan como estaban.</p>
    <div class="f2"><div class="f"><label for="nf-m">Monto por mes</label><input id="nf-m" type="number" value="${cupoMes(cur)||""}" placeholder="0"></div><div class="f"><label for="nf-d">Desde</label><input id="nf-d" type="month" value="${cur}"></div></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCupoNifty()">Guardar</button></div>`);
}
function guardarCupoNifty(){ const m=+$("#nf-m").value, d=$("#nf-d").value||HOY.slice(0,7); if(!(m>=0)) return toast("Carga el monto");
  const h=canjeCfg().hist.filter(x=>x.desde!==d); h.push({desde:d, monto:m}); S.canje={hist:h}; logA("Cambió el monto del canje Nifty", `${fmt(m)} desde ${mesTxt(d)} ${d.slice(0,4)}`, null); closeModal(); render(); toast("Monto guardado"); }
/* ============ mi cuenta (cada profesional ve su resumen: lo que le corresponde, lo cobrado y el detalle) ============ */
async function cargarMiCuenta(){ if(!window.apiCMG){ const yo=pro(S.user); S.miCuenta={yo:{...yo}, retiros:S.retiros.filter(r=>r.proId===S.user), ventas:S.ventas.filter(v=>v.vendidoPor===S.user), gastos:S.gastos.filter(g=>g.proId===S.user&&g.cat==="Sueldos"), sp:(S.sueldosPagados&&typeof S.sueldosPagados==="object")?S.sueldosPagados:{}, comProd:S.comProd, t:Date.now()}; if(S.view==="micuenta") render(); return; } try{ S.miCuenta={...(await window.apiCMG("mi_cuenta")), t:Date.now()}; }catch(e){ S.miCuenta={error:e.message, t:Date.now()}; } if(S.view==="micuenta") render(); }
/* calcula con sus propios datos (sueldo, comisiones, adelantos, pagos) sin tocar lo que ve el resto del sistema */
function conMisDatos(fn){
  const d=S.miCuenta, i=S.personal.findIndex(p=>p.id===S.user); if(!d||d.error||i<0) return null;
  const bak={p:S.personal[i], r:S.retiros, v:S.ventas, g:S.gastos, sp:S.sueldosPagados, cp:S.comProd};
  S.personal[i]={...bak.p, ...d.yo}; S.retiros=d.retiros||[]; S.ventas=d.ventas||[]; S.gastos=d.gastos||[]; S.sueldosPagados=d.sp||{}; S.comProd=+d.comProd||bak.cp;
  try{ return fn(); } finally{ S.personal[i]=bak.p; S.retiros=bak.r; S.ventas=bak.v; S.gastos=bak.g; S.sueldosPagados=bak.sp; S.comProd=bak.cp; }
}
function micuenta(){
  const adm=esAdmin(), equipo=S.personal.filter(p=>!p.baja&&(p.servs.length||baseDe(p)>0));
  const quien=adm?(S.mcPro&&pro(S.mcPro)?S.mcPro:(equipo[0]||{}).id):S.user;
  const yo=quien&&pro(quien); if(!yo){ $("#main").innerHTML='<div class="panel"><p class="muted">Entra con tu usuario para ver tu cuenta.</p></div>'; return; }
  if(!adm && (!S.miCuenta || Date.now()-S.miCuenta.t>60000)){ if(!S._mcCarga){ S._mcCarga=true; cargarMiCuenta().finally(()=>S._mcCarga=false); } if(!S.miCuenta){ $("#main").innerHTML='<div class="head"><div><h1>Mi cuenta</h1></div></div><div class="panel"><p class="muted">Cargando…</p></div>'; return; } }
  if(!adm && S.miCuenta.error){ $("#main").innerHTML=`<div class="head"><div><h1>Mi cuenta</h1></div></div><div class="panel"><p class="neg">${esc(S.miCuenta.error)}</p></div>`; return; }
  const cur=HOY.slice(0,7), mes=S.mcMes||cur, meses=[0,1,2,3,4,5].map(n=>mesMas(cur,-n));
  const r=(adm?(f=>f()):conMisDatos)(()=>{ const l=liqMes(quien,mes), aj=((pagosSueldo()[mes]||{})[quien]||{}), tot=aj.pct!=null?Math.round(l.total*aj.pct/100):l.total;
    const pagos=pagosSueldoDe(mes,quien).filter(q=>q.monto!==Infinity), pagado=pagos.reduce((a,q)=>a+q.monto,0);
    const enMes=f=>f&&f.slice(0,7)===mes;
    const servs=S.turnos.filter(t=>t.estado==="realizado"&&enMes(t.fecha)).flatMap(t=>expandir(its(t).map(i=>({...i,t})))).filter(i=>i.proId===quien).map(i=>{ const base=valorCom(i)*i.factor, pct=comDe(i.proId,i.servId); return {fecha:i.t.fecha, cli:i.t.cliente, serv:(serv(i.servId)||{}).nombre||"", base, pct, com:base*pct, compartido:i.factor<1}; }).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    const prods=S.ventas.filter(v=>enMes(v.fecha)&&v.vendidoPor===quien).map(v=>({fecha:v.fecha, cli:v.cliente||"", serv:`${prod(v.prodId).nombre}${v.cant>1?" x"+v.cant:""}`, base:v.precio*v.cant, pct:S.comProd/100, com:comProdDe(v)}));
    const adel=S.retiros.filter(x=>enMes(x.fecha)&&x.proId===quien).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    return {l, tot, pct:aj.pct, anulado:aj.anulado, pagos, pagado, servs, prods, adel, todo:!!(pagosSueldo()[mes]||{})._todo}; });
  const pc=v=>(Math.round(v*1000)/10+"").replace(".",",")+"%", falta=r.todo?0:Math.max(0,r.tot-r.pagado), cerrado=mes<cur;
  const tabla=(l,tit)=>l.length?`<div class="panel"><h2>${tit}</h2><div class="tw"><table class="cm-t"><thead><tr><th>Día</th><th>Clienta</th><th>Servicio</th><th class="n">Sobre</th><th class="n">%</th><th class="n">Comisión</th></tr></thead><tbody>
    ${l.map(y=>`<tr><td>${fCorta(y.fecha)}</td><td>${esc(y.cli)}</td><td>${esc(y.serv)}${y.compartido?' <span class="chip sm">compartido</span>':""}</td><td class="n">${fmt(Math.round(y.base))}</td><td class="n">${pc(y.pct)}</td><td class="n"><b>${fmt(Math.round(y.com))}</b></td></tr>`).join("")}
    </tbody></table></div></div>`:"";
  $("#main").innerHTML=`
  <div class="head"><div><h1>${adm?`Cuenta de ${esc(yo.nombre.split(" ")[0])}`:"Mi cuenta"}</h1><div class="sub">${esc(yo.nombre)} · ${cap(mesTxt(mes))} ${mes.slice(0,4)}${mes===cur?", a la fecha":""}${adm?" · así lo ve ella en su Mi cuenta":""}</div></div>
    <div class="row">${adm?`<select class="inl" style="width:auto" aria-label="Persona" onchange="S.mcPro=this.value;render()">${equipo.map(p=>`<option value="${p.id}" ${p.id===quien?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select>`:""}
    <select class="inl" style="width:auto" aria-label="Mes" onchange="S.mcMes=this.value;render()">${meses.map(m=>`<option value="${m}" ${m===mes?"selected":""}>${cap(mesTxt(m))} ${m.slice(0,4)}${m===cur?" (este mes)":""}</option>`).join("")}</select></div></div>
  <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
    <div class="kpi"><div class="l">${mes===cur?"Te corresponde hasta hoy":"Te correspondió"}</div><div class="v">${fmt(r.tot+(r.l.adel||0))}</div><div class="d">${r.pct!=null?`ajustado al ${r.pct}% de ${fmt(r.l.total+(r.l.adel||0))}`:"sueldo + comisiones"}</div></div>
    <div class="kpi"><div class="l">Ya cobraste</div><div class="v pos">${r.todo?"Todo":fmt(r.pagado+(r.l.adel||0))}</div><div class="d">${r.l.adel?`${fmt(r.l.adel)} de adelantos${r.pagos.length?` + ${r.pagos.length} ${r.pagos.length===1?"pago":"pagos"}`:""}`:`${r.pagos.length} ${r.pagos.length===1?"pago":"pagos"}`}</div></div>
    <div class="kpi"><div class="l">Falta cobrar</div><div class="v">${r.anulado?"–":fmt(falta)}</div><div class="d">${r.anulado?"Este mes no se liquida":cerrado||mes===cur?`se paga hasta el ${fCorta(venceSueldo(mes))}`:""}</div></div>
  </div>
  <div class="grid2">
    <div class="panel"><h2>Cómo se arma</h2><div class="cxp-det">
      ${r.l.base?`<div><span>Sueldo fijo</span><b>${fmt(r.l.base)}</b></div>`:""}
      ${r.l.base?`${r.l.comPel||!r.l.comOtras?`<div><span>Comisiones de peluquería generadas</span><span>${fmt(r.l.comPel)}</span></div>
      <div><span>Comisión de peluquería a cobrar <small class="muted">(lo que supera tu sueldo fijo)</small></span><b>${fmt(comExc(r.l.comPel,r.l.base))}</b></div>`:""}
      ${r.l.comOtras?`<div><span>Comisiones de otros servicios <small class="muted">(se cobran completas)</small></span><b>${fmt(r.l.comOtras)}</b></div>`:""}`
      :`<div><span>Comisiones de servicios <small class="muted">(${r.servs.length} ${r.servs.length===1?"servicio":"servicios"})</small></span><b>${fmt(r.l.com)}</b></div>`}
      ${r.l.cp?`<div><span>Comisión por productos vendidos</span><b>${fmt(r.l.cp)}</b></div>`:""}
      ${r.l.adel?`<div><span>Adelantos</span><b>− ${fmt(r.l.adel)}</b></div>`:""}
      <div class="tot"><span>Total</span><b>${fmt(r.l.total)}</b></div></div>
      <p class="muted" style="font-size:13px;margin:10px 0 0">Las comisiones se calculan sobre lo que se cobró de cada servicio.${r.l.base?` Tu sueldo fijo funciona como mínimo para las comisiones de peluquería: se cobra solo lo que supera ${fmt(r.l.base)}${r.l.comPel<r.l.base?` (te faltan ${fmt(r.l.base-r.l.comPel)} en comisiones de peluquería para empezar a sumar)`:""}.${r.l.comOtras?" Las comisiones de los demás servicios se cobran completas.":""}`:""}</p></div>
    <div class="panel"><h2>Pagos y adelantos</h2>
      ${r.pagos.length||r.adel.length?[...r.pagos.map(q=>({f:q.fecha, t:"Pago de sueldo", d:q.pago||"", m:q.monto, pos:true})), ...r.adel.map(a=>({f:a.fecha, t:"Adelanto", d:a.nota||a.motivo||"", m:a.monto}))].sort((a,b)=>b.f.localeCompare(a.f)).map(x=>`<div class="grow-row"><div class="grow"><b>${x.t}</b><small class="muted" style="display:block">${fCorta(x.f)}${x.d?" · "+esc(x.d):""}</small></div><div class="n ${x.pos?"pos":""}">${fmt(x.m)}</div></div>`).join("")
        :'<p class="muted" style="margin:0">Todavía no hay pagos ni adelantos este mes.</p>'}</div>
  </div>
  ${tabla(r.servs,"Mis servicios del mes")}
  ${r.prods.length?`<div class="panel"><h2>Productos que vendí</h2>${r.prods.map(y=>`<div class="grow-row"><div class="grow">${fCorta(y.fecha)} · ${esc(y.serv)}${y.cli?" · "+esc(y.cli):""}</div><div class="n">${fmt(Math.round(y.com))}</div></div>`).join("")}</div>`:""}
  ${!r.servs.length&&!r.l.base?'<div class="panel"><p class="muted" style="margin:0">Todavía no hay servicios cobrados este mes.</p></div>':""}`;
}
/* detalle de comisiones: por persona, cada servicio con su base, % y monto (y las de productos) */
function verComisiones(desde, hasta, titulo){
  const enR=f=>f&&f>=desde&&f<=hasta;
  const filas=S.turnos.filter(t=>t.estado==="realizado"&&enR(t.fecha)).flatMap(t=>expandir(its(t).map(i=>({...i,t})))).map(i=>{ const base=valorCom(i)*i.factor, pct=comDe(i.proId,i.servId); return {pid:i.proId, fecha:i.t.fecha, cli:i.t.cliente, serv:(serv(i.servId)||{}).nombre||"", base, pct, com:base*pct, compartido:i.factor<1, pel:areaDe(i.servId)===AREA_MINIMO}; }).filter(x=>x.com>0);
  const prods=S.ventas.filter(v=>enR(v.fecha)&&v.vendidoPor).map(v=>({pid:v.vendidoPor, fecha:v.fecha, cli:v.cliente||"", serv:`${prod(v.prodId).nombre}${v.cant>1?" x"+v.cant:""}`, base:v.precio*v.cant, pct:S.comProd/100, com:comProdDe(v), prod:true})).filter(x=>x.com>0);
  const todas=[...filas,...prods];
  const porPro=S.personal.map(p=>({p, l:todas.filter(x=>x.pid===p.id).sort((a,b)=>b.fecha.localeCompare(a.fecha))})).filter(x=>x.l.length).map(x=>({...x, tot:x.l.reduce((a,y)=>a+y.com,0)})).sort((a,b)=>b.tot-a.tot);
  const tot=porPro.reduce((a,x)=>a+x.tot,0), pc=v=>(Math.round(v*1000)/10+"").replace(".",",")+"%";
  openModal(`<h3>${titulo||"Comisiones"}</h3><p class="muted" style="margin-top:-8px">${desde===hasta?`El ${fCorta(desde)}`:`Del ${fCorta(desde)} al ${fCorta(hasta)}`} · generadas ${fmt(Math.round(tot))}. Se calculan sobre lo que se cobró; a quien tiene sueldo fijo se le paga solo lo que lo supera.</p>
    ${porPro.length?porPro.map(x=>{ const b=baseDe(x.p), pel=x.l.filter(y=>y.pel).reduce((a,y)=>a+y.com,0), otras=x.tot-pel, e=comExc(pel,b)+otras; return `<details class="cm-p"><summary><span class="pdot" style="background:${x.p.color}"></span><b class="grow">${esc(x.p.nombre)}${b?`<small style="display:block;font-weight:500">${otras>0&&pel>0?`peluquería: ${comExc(pel,b)?`se paga ${fmt(Math.round(comExc(pel,b)))} (lo que supera su sueldo de ${fmt(b)})`:`no supera su sueldo de ${fmt(b)}`} · otros servicios: ${fmt(Math.round(otras))} completo → total ${fmt(Math.round(e))}`:otras>0?`se paga completa (no es de peluquería)`:e?`se paga ${fmt(Math.round(e))} (lo que supera su sueldo de ${fmt(b)})`:`no supera su sueldo de ${fmt(b)}: no se paga comisión`}</small>`:""}</b><small>${x.l.length} ${x.l.length===1?"servicio":"servicios"}</small><b>${fmt(Math.round(x.tot))}</b></summary>
      <div class="tw"><table class="cm-t"><thead><tr><th>Día</th><th>Clienta</th><th>Servicio</th><th class="n">Sobre</th><th class="n">%</th><th class="n">Comisión</th></tr></thead><tbody>
      ${x.l.map(y=>`<tr><td>${fCorta(y.fecha)}</td><td>${esc(y.cli)}</td><td>${esc(y.serv)}${y.prod?' <span class="chip sm">producto</span>':""}${y.compartido?' <span class="chip sm">compartido</span>':""}</td><td class="n">${fmt(Math.round(y.base))}</td><td class="n">${pc(y.pct)}</td><td class="n"><b>${fmt(Math.round(y.com))}</b></td></tr>`).join("")}
      </tbody></table></div></details>`; }).join(""):'<p class="muted">No hay comisiones en este período.</p>'}
    <div class="mfoot"><button class="btn dark" onclick="closeModal()">Listo</button></div>`);
}
/* ============ cuentas por pagar (mismo esquema que el sistema de Nifty) ============ */
/* sueldos: por persona y por mes. S.sueldosPagados = {"2026-10": {proId: {pagos:[{fecha,monto,gastoId}], anulado}}} */
const mesDe = d => ymd(d).slice(0,7);
const mesTxt = mes => MESES[+mes.slice(5,7)-1];
const mesMas = (mes,n) => mesDe(new Date(+mes.slice(0,4), +mes.slice(5,7)-1+n, 1));
const venceSueldo = mes => ymd(new Date(+mes.slice(0,4), +mes.slice(5,7), 5));
function pagosSueldo(){
  let sp=S.sueldosPagados;
  if(sp===true){ // formato viejo: se había pagado todo junto una vez
    sp={}; const c=S.cuentas.filter(x=>x.cat==="Sueldos"&&x.prov==="Equipo"&&x.estado==="pagada").sort((a,b)=>(b.pagada||"").localeCompare(a.pagada||""))[0];
    if(c){ const i=MESES.findIndex(m=>(c.desc||"").includes(" de "+m)); const y=+(c.pagada||HOY).slice(0,4); if(i>=0){ const mes=`${i>+(c.pagada||HOY).slice(5,7)-1?y-1:y}-${String(i+1).padStart(2,"0")}`; sp[mes]={_todo:{fecha:c.pagada, monto:c.monto}}; } }
    S.sueldosPagados=sp; }
  if(!sp||typeof sp!=="object") S.sueldosPagados=sp={};
  return sp;
}
/* pagos de sueldo hechos a una persona por un mes (solo los que siguen en Gastos) */
function pagosSueldoDe(mes, pid){ const m=pagosSueldo()[mes]; if(!m) return []; if(m._todo) return [{fecha:m._todo.fecha, monto:Infinity}];
  const x=m[pid]; if(!x) return []; const l=x.pagos||(x.monto?[{fecha:x.fecha, monto:x.monto, gastoId:x.gastoId}]:[]);
  return l.filter(q=>!q.gastoId||S.gastos.some(g=>g.id===q.gastoId)); }
const pagadoSueldo = (mes,pid) => pagosSueldoDe(mes,pid).reduce((a,q)=>a+q.monto,0);
const anuladoSueldo = (mes,pid) => !!((pagosSueldo()[mes]||{})[pid]||{}).anulado;
/* lo que corresponde pagarle a una persona por un mes: sueldo fijo + comisiones de servicios + comisión de productos − adelantos */
function liqMes(pid, mes){
  const p=pro(pid), enMes=f=>f&&f.slice(0,7)===mes;
  const items=S.turnos.filter(t=>t.estado==="realizado"&&enMes(t.fecha)).flatMap(t=>its(t).map(i=>({...i,t})));
  const cps=comPartes(expandir(items),pid), com=cps.tot;
  const cp=S.ventas.filter(v=>enMes(v.fecha)&&v.vendidoPor===pid).reduce((a,v)=>a+comProdDe(v),0);
  const adel=S.retiros.filter(r=>r.proId===pid&&enMes(r.fecha)).reduce((a,r)=>a+r.monto,0);
  const base=baseDe(p, mes), exc=comExc(cps.pel, base)+cps.otras;
  return {base, comGen:Math.round(com), comPel:Math.round(cps.pel), comOtras:Math.round(cps.otras), com:Math.round(exc), cp:Math.round(cp), adel, total:Math.round(base+exc+cp-adel)};
}
const usaSistema = mes => S.turnos.some(t=>t.estado==="realizado"&&(t.fecha||"").startsWith(mes));
/* una cuenta por persona y por mes (mes anterior si se usó el sistema, el actual a la fecha) */
function cuentasSueldo(incluirTodo){
  const cur=HOY.slice(0,7), out=[];
  for(const mes of [mesMas(cur,-1), cur]){ if(mes!==cur && !usaSistema(mes)) continue;
    for(const p of S.personal){ if(esDuena(p)) continue; const l=liqMes(p.id,mes), pag=pagadoSueldo(mes,p.id), an=anuladoSueldo(mes,p.id);
      if(!(l.base>0||l.com>0||l.cp>0||(mes===cur&&tieneComision(p)))) continue;
      const aj=((pagosSueldo()[mes]||{})[p.id]||{}).pct, tot=aj!=null?Math.round(l.total*aj/100):l.total, resto=Math.max(0,tot-pag);
      if(!incluirTodo && (an || (resto<1 && !(tot===0&&pag===0)))) continue;
      out.push({id:`sueldo:${mes}:${p.id}`, sueldo:true, mes, proId:p.id, prov:p.nombre, desc:`Sueldo y comisiones de ${mesTxt(mes)}${mes===cur?" (a la fecha)":""}`, cat:"Sueldos", monto:resto, montoTotal:tot, acordado:l.total, pct:aj, pagado:pag, liq:l, vence:venceSueldo(mes), estado:an?"anulada":resto<1?"pagada":"pendiente", auto:true}); } }
  return out;
}
/* cuentas que se repiten todos los meses: se genera sola la del mes que viene */
/* si por algún motivo una cuenta quedó repetida (mismo proveedor, detalle, monto y vencimiento, sin pagos), se deja una sola */
function quitarCuentasRepetidas(){
  if(!esAdmin()) return; const vistas=new Set(); let n=0;
  S.cuentas=S.cuentas.filter(c=>{ if(c.estado!=="pendiente"||(c.pagos||[]).length||c.pagada||c.gastoId) return true;
    const k=[c.prov,c.desc,c.monto,c.vence,c.cat].join("|"); if(vistas.has(k)){ n++; return false; } vistas.add(k); return true; });
  if(n) logA("Quitó cuentas repetidas", `${n} ${n===1?"cuenta duplicada":"cuentas duplicadas"} por pagar`, null, "Sistema (automático)"), render();
}
function generarMensuales(){
  const lim=mesMas(HOY.slice(0,7),1), series={};
  S.cuentas.filter(c=>c.serie).forEach(c=>{ if(!series[c.serie]||c.vence>series[c.serie].vence) series[c.serie]=c; });
  Object.values(series).forEach(u=>{ let ult=u, n=0;
    while(ult.mensual && ult.vence.slice(0,7)<lim && n++<24){ const mes=mesMas(ult.vence.slice(0,7),1), dia=Math.min(+ult.vence.slice(8,10), new Date(+mes.slice(0,4),+mes.slice(5,7),0).getDate());
      const id=`c_${ult.serie}_${mes.replace("-","")}`; if(S.cuentas.some(c=>c.id===id)){ ult=S.cuentas.find(c=>c.id===id); continue; }
      const nv={id, serie:ult.serie, mensual:true, prov:ult.prov, provId:ult.provId||null, desc:ult.desc.replace(new RegExp(MESES.join("|"),"i"), m=>MESES[+mes.slice(5,7)-1]), cat:ult.cat, monto:montoVigente(ult,mes), hist:ult.hist||null, vence:`${mes}-${String(dia).padStart(2,"0")}`, estado:"pendiente"};
      S.cuentas.push(nv); ult=nv; } });
}
/* monto acordado de una cuenta mensual para un mes, según los aumentos registrados */
function montoVigente(c, mes){ const h=(c.hist||[]).filter(x=>x.desde<=mes).sort((a,b)=>b.desde.localeCompare(a.desde))[0]; return h?h.monto:(+c.montoOriginal||+c.monto); }
const acordado = c => +c.montoOriginal || +c.monto;
const restanteC = c => Math.max(0, (+c.monto||0) - (+c.pagado||0));
/* lo pendiente (con el monto que falta, si se pagó una parte) */
function cuentasPendientes(){ generarMensuales();
  return [...S.cuentas.filter(c=>c.estado==="pendiente"&&restanteC(c)>=1).map(c=>({...c, montoTotal:+c.monto, monto:restanteC(c)})), ...cuentasSueldo()]; }
function chipVence(f){
  const d=Math.round((parse(f)-parse(HOY))/864e5);
  if(d<0) return `<span class="chip alert">Venció hace ${-d} ${d===-1?"día":"días"}</span>`;
  if(d===0) return '<span class="chip alert">Vence hoy</span>';
  if(d<=7) return `<span class="chip pend">Vence en ${d} ${d===1?"día":"días"}</span>`;
  return `<span class="chip">Vence el ${parse(f).getDate()}/${parse(f).getMonth()+1}</span>`;
}
const GRUPOS_CXP=[["Sueldos","Sueldos y comisiones","👥"],["Renta y mantenimiento","Renta y mantenimiento","🏢"],["Servicios","Servicios del local","💡"],["Compra de insumos","Proveedores de productos","📦"],["Honorarios","Honorarios","🧾"],["Marketing","Marketing","📣"],["Mantenimiento","Mantenimiento","🛠️"],["Limpieza","Limpieza","🧽"],["Otros","Otros","📌"]];
const grupoCxp = x => GRUPOS_CXP.some(g=>g[0]===x.cat) ? x.cat : "Otros";
const fCorta = f => `${parse(f).getDate()}/${parse(f).getMonth()+1}`;
/* pagos hechos desde Por pagar (cada pago es un gasto vinculado) */
function pagosCxp(){
  const l=S.gastos.filter(g=>g.cuentaId||g.sueldoMes).map(g=>({fecha:g.fecha, prov:g.sueldoMes?pro(g.proId).nombre:((S.cuentas.find(c=>c.id===g.cuentaId)||{}).prov||g.desc), desc:g.sueldoMes?`Sueldo y comisiones de ${mesTxt(g.sueldoMes)}`:((S.cuentas.find(c=>c.id===g.cuentaId)||{}).desc||g.desc), cat:g.cat, monto:g.monto, pago:g.pago, g}));
  // pagos viejos (antes de vincular el gasto a la cuenta)
  S.cuentas.filter(c=>c.estado==="pagada"&&c.pagada&&!c.gastoId&&!(c.pagos||[]).length).forEach(c=>l.push({fecha:c.pagada, prov:c.prov, desc:c.desc, cat:c.cat, monto:c.monto, pago:c.pago}));
  return l.sort((a,b)=>b.fecha.localeCompare(a.fecha));
}
function porpagar(){
  const h=HOY, mes=h.slice(0,7), sig=mesMas(mes,1);
  const pend=cuentasPendientes();
  const delMes = x => x.sueldo ? x.mes===mes : (x.vence>=h&&x.vence.slice(0,7)<=mes);
  const venc=pend.filter(x=>x.vence<h), esteMes=pend.filter(x=>!venc.includes(x)&&delMes(x)), prox=pend.filter(x=>!venc.includes(x)&&!delMes(x)&&x.vence.slice(0,7)===sig), luego=pend.filter(x=>!venc.includes(x)&&!delMes(x)&&x.vence.slice(0,7)>sig);
  const pagos=pagosCxp(), pagMes=pagos.filter(x=>x.fecha.slice(0,7)===mes);
  const anuladas=[...S.cuentas.filter(c=>c.estado==="anulada"&&!c.borrada), ...cuentasSueldo(true).filter(x=>x.estado==="anulada")];
  const sum=l=>l.reduce((a,x)=>a+x.monto,0);
  const tab=["pend","prox","pag","anul"].includes(S.cxpTab)?S.cxpTab:"pend";
  const Mes=m=>cap(mesTxt(m));
  const lista = tab==="pend"?[...venc,...esteMes] : tab==="prox"?[...prox,...luego] : [];
  $("#main").innerHTML = `
  <div class="head"><div><h1>Por pagar</h1><div class="sub">Sueldos, alquiler, servicios y proveedores.</div></div>
    <div class="row"><button class="btn sm" onclick="pagarSueldos()">Pagar sueldos</button><button class="btn dark sm" onclick="nuevoGasto(HOY,true)">+ Cuenta por pagar</button></div></div>
  <div class="kpis cxp-k">
    <div class="kpi clk" onclick="S.cxpTab='pend';render()"><div class="l">Vencido</div><div class="v ${venc.length?"neg":""}">${fmt(sum(venc))}</div><div class="d">${venc.length?venc.length+" sin pagar":"Nada vencido"}</div></div>
    <div class="kpi clk" onclick="S.cxpTab='pend';render()"><div class="l">Falta pagar este mes</div><div class="v">${fmt(sum(esteMes))}</div><div class="d">${esteMes.length} ${esteMes.length===1?"pago":"pagos"}</div></div>
    <div class="kpi clk" onclick="S.cxpTab='pag';render()"><div class="l">Pagado en ${mesTxt(mes)}</div><div class="v pos">${fmt(sum(pagMes))}</div><div class="d">${pagMes.length} ${pagMes.length===1?"pago":"pagos"}</div></div>
    <div class="kpi clk" onclick="S.cxpTab='prox';render()"><div class="l">Previsto ${mesTxt(sig)}</div><div class="v">${fmt(sum(prox))}</div><div class="d">${prox.length} ${prox.length===1?"pago":"pagos"}</div></div>
  </div>
  <div class="seg cxp-tabs"><button class="${tab==="pend"?"on":""}" onclick="S.cxpTab='pend';render()">Vencidas y del mes (${venc.length+esteMes.length})</button><button class="${tab==="prox"?"on":""}" onclick="S.cxpTab='prox';render()">${Mes(sig)} en adelante (${prox.length+luego.length})</button><button class="${tab==="pag"?"on":""}" onclick="S.cxpTab='pag';render()">Pagadas</button><button class="${tab==="anul"?"on":""}" onclick="S.cxpTab='anul';render()">No se pagan${anuladas.length?` (${anuladas.length})`:""}</button></div>
  ${tab==="pag"?pagadasHTML(pagos) : tab==="anul"?anuladasHTML(anuladas) : lista.length?bloquesCxp(lista):`<div class="panel"><p class="muted" style="margin:0">${tab==="pend"?"No hay pagos vencidos ni del mes. 🎉":"No hay pagos previstos."}</p></div>`}
  <p class="note" style="margin-top:12px">Al pagar, el pago pasa solo a Gastos y a la Caja del día. Se puede pagar una parte: lo que falta queda pendiente. Los sueldos se arman solos con sueldo fijo + comisiones − adelantos, y vencen el 5 del mes siguiente. Las cuentas marcadas "todos los meses" generan sola la del mes que viene.</p>`;
}
function bloquesCxp(lista){
  const G=GRUPOS_CXP.map(([k,n,ic])=>({k,n,ic,xs:lista.filter(x=>grupoCxp(x)===k).sort((a,b)=>a.vence.localeCompare(b.vence)||a.prov.localeCompare(b.prov))})).filter(g=>g.xs.length);
  return `<div class="bloques">${G.map(g=>`<div class="bloque">
    <div class="bh"><span class="bic">${g.ic}</span><div class="grow"><b>${g.n}</b><small>${g.xs.length} ${g.xs.length===1?"pago":"pagos"}</small></div><b class="btot">${fmt(g.xs.reduce((a,x)=>a+x.monto,0))}</b>${g.k==="Sueldos"&&g.xs.length>1?`<button class="btn sm" onclick="pagarSueldos('${g.xs[0].mes}')">Pagar varios</button>`:""}</div>
    ${g.xs.map(x=>{ const v=x.vence<HOY, parcial=(x.sueldo?x.pagado:(x.montoTotal-x.monto))>0; return `<div class="bi" role="button" tabindex="0" onclick="verCxp('${x.id}')">
      <div class="grow"><b>${esc(x.prov)}</b>${x.mensual?' <span class="chip sm">todos los meses</span>':""}${x.factura?' <span class="chip sm on">factura</span>':""}${x.pct!=null?` <span class="chip sm pend">${x.pct}%</span>`:""}<small class="${v?"neg":""}">${esc(x.desc)} · ${v?"venció":"vence"} ${fCorta(x.vence)}${parcial?` · pagado ${fmt(x.sueldo?x.pagado:x.montoTotal-x.monto)} de ${fmt(x.montoTotal)}`:""}</small>${x.sueldo?`<small class="cxp-liq">${detalleLiq(x.liq)}</small>`:""}</div>
      <b>${fmt(x.monto)}</b>${x.monto>=1?`<button class="btn sm dark" onclick="event.stopPropagation();pagarCuenta('${x.id}')">Pagar</button>`:""}</div>`; }).join("")}
  </div>`).join("")}</div>`;
}
function pagadasHTML(pagos){
  if(!pagos.length) return `<div class="panel"><p class="muted" style="margin:0">Todavía no se registró ningún pago.</p></div>`;
  const meses=[...new Set(pagos.map(x=>x.fecha.slice(0,7)))];
  return meses.map(m=>{ const l=pagos.filter(x=>x.fecha.slice(0,7)===m); return `<div class="panel cxp-mes"><div class="cxp-mh"><b>${cap(mesTxt(m))} ${m.slice(0,4)}</b><span>${fmt(l.reduce((a,x)=>a+x.monto,0))} pagado</span></div>
    ${l.map(x=>`<div class="bi"><span class="bic">${(GRUPOS_CXP.find(g=>g[0]===grupoCxp(x))||["","","📌"])[2]}</span><div class="grow"><b>${esc(x.prov)}</b><small>${esc(x.desc)} · ${fCorta(x.fecha)} · ${esc(x.pago||"")}</small></div><b>${fmt(x.monto)}</b></div>`).join("")}</div>`; }).join("");
}
function anuladasHTML(l){
  if(!l.length) return `<div class="panel"><p class="muted" style="margin:0">No hay pagos marcados como "no se paga".</p></div>`;
  return `<div class="panel">${l.map(x=>`<div class="bi" role="button" tabindex="0" onclick="verCxp('${x.id}')"><div class="grow"><b>${esc(x.prov)}</b><small>${esc(x.desc)} · vencía ${fCorta(x.vence)}</small></div><b class="muted">${fmt(x.sueldo?x.montoTotal:x.monto)}</b><button class="btn sm" onclick="event.stopPropagation();reactivarCxp('${x.id}')">Volver a pendiente</button></div>`).join("")}</div>`;
}
const detalleLiq = l => { const p=[l.base?`Sueldo ${fmt(l.base)}`:"", l.com?`comisión ${fmt(l.com)}${l.base?" (excedente)":""}`:"", l.base&&l.comPel&&!comExc(l.comPel,l.base)?`peluquería ${fmt(l.comPel)} (no supera el sueldo)`:"", l.cp?`productos ${fmt(l.cp)}`:""].filter(Boolean); return (p.length?p.join(" + "):"Todavía sin comisiones este mes")+(l.adel?` − adelantos ${fmt(l.adel)}`:""); };
const cxpPor = id => id.startsWith("sueldo:") ? cuentasSueldo(true).find(x=>x.id===id) : S.cuentas.find(c=>c.id===id);
/* ficha de una cuenta (como en Nifty): datos editables, "este mes se paga distinto", aumentos, pagos hechos */
function verCxp(id){
  const x=cxpPor(id); if(!x) return;
  const pagos = x.sueldo ? pagosSueldoDe(x.mes,x.proId).filter(q=>q.monto!==Infinity) : (x.pagos||[]).filter(q=>!q.gastoId||S.gastos.some(g=>g.id===q.gastoId));
  const total = x.sueldo ? x.montoTotal : +x.monto, pagado = x.sueldo ? x.pagado : (+x.pagado||0), resta=Math.max(0,total-pagado);
  const ac = x.sueldo ? x.acordado : acordado(x), ajustada = x.sueldo ? x.pct!=null : !!x.montoOriginal;
  const pend = x.estado==="pendiente" || (x.sueldo && x.estado!=="anulada" && resta>=1);
  const l=x.liq, serie=!x.sueldo&&x.serie?S.cuentas.filter(q=>q.serie===x.serie):null;
  const hist=serie?[...new Map(serie.flatMap(q=>q.hist||[]).map(h=>[h.desde,h])).values()].sort((a,b)=>b.desde.localeCompare(a.desde)):[];
  openModal(`<h3>${esc(x.prov)}</h3>
    ${x.estado==="pagada"||(!pend&&x.estado!=="anulada")?`<div class="cxp-ok">Pagada${pagos.length?` el ${fCorta(pagos[pagos.length-1].fecha)}`:""}: ${fmt(pagado)}.</div>`:x.estado==="anulada"?`<div class="cxp-an">Este mes no se paga.</div>`:""}
    ${x.sueldo?`<p class="muted" style="margin-top:-6px">${esc(x.desc)} · vence ${fCorta(x.vence)}</p>
      <div class="cxp-det">${[["Sueldo fijo",l.base],...(l.base?[[`Comisiones de peluquería <small class="muted">(generó ${fmt(l.comPel)}; se paga lo que supera el sueldo)</small>`,l.comPel?String(comExc(l.comPel,l.base)):0],[`Comisiones de otros servicios <small class="muted">(completas)</small>`,l.comOtras]]:[["Comisiones de servicios",l.com]]),["Comisión por productos",l.cp],["Adelantos",-l.adel]].filter(r=>r[1]).map(([t,v])=>`<div><span>${t}</span><b>${v<0?"− ":""}${fmt(Math.abs(+v))}</b></div>`).join("")}<div class="tot"><span>Le corresponde</span><b>${fmt(l.total)}</b></div></div>`
    :`<div class="f2"><div class="f"><label for="cx-prov">A quién</label><input id="cx-prov" value="${esc(x.prov)}"></div><div class="f"><label for="cx-desc">Concepto</label><input id="cx-desc" value="${esc(x.desc)}"></div></div>
      <div class="f2"><div class="f"><label for="cx-m">Monto${ajustada?` <small class="muted" style="font-weight:500">(acordado ${fmt(ac)})</small>`:""}</label><input id="cx-m" type="number" value="${+x.monto}"></div><div class="f"><label for="cx-v">Vence</label><input id="cx-v" type="date" value="${x.vence}"></div></div>
      <div class="f"><label for="cx-c">Categoría</label><select id="cx-c">${[...new Set([...CATS_GASTO,x.cat])].map(c=>`<option ${c===x.cat?"selected":""}>${c}</option>`).join("")}</select></div>`}
    ${pend?`<div class="cxp-box"><h4>Este mes se paga distinto</h4>
      <p class="muted">Lo acordado es ${fmt(ac)}${ajustada?` (este mes está ajustado a ${fmt(total)})`:""}.</p>
      <div class="row" style="gap:8px;align-items:center"><input id="cx-pct" type="number" min="0" max="200" placeholder="%" style="width:90px" value="${ajustada?Math.round(total/ac*1000)/10:""}"><span class="muted">% de lo acordado</span>
        <button class="btn sm" onclick="pctCxp('${id}')">Aplicar</button>${ajustada?`<button class="btn sm" onclick="pctCxp('${id}',100)">Volver al 100%</button>`:""}</div>
      <small class="muted">Si este mes no se paga nada, usa <b>No se paga este mes</b>: no queda como deuda y los demás meses siguen normales.</small></div>`:""}
    ${serie?`<div class="cxp-box"><h4>Se repite todos los meses${x.mensual?"":" (ya no se repite)"}</h4>
      ${hist.length?hist.map((h,i)=>{ const ant=hist[i+1], pc=ant&&ant.monto?Math.round((h.monto/ant.monto-1)*100):null; return `<div class="grow-row"><div class="grow">Desde ${mesTxt(h.desde)} ${h.desde.slice(0,4)}${h.nota?` · ${esc(h.nota)}`:""}</div><div class="n">${fmt(h.monto)}${pc!=null?` <small class="${pc>0?"neg":"pos"}">${pc>0?"+":""}${pc}%</small>`:""}</div></div>`; }).join(""):`<p class="muted" style="margin:0">Sin aumentos registrados.</p>`}
      ${x.mensual?`<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" onclick="abrirAumento('${id}')">Registrar aumento</button><button class="btn sm" onclick="cortarSerie('${id}')">Dejar de repetir</button></div>`:""}</div>`:""}
    ${x.sueldo?(()=>{ const pe=pro(x.proId), h=(pe.sueldoHist||[]).slice().sort((a,b)=>b.desde.localeCompare(a.desde)); return `<div class="cxp-box"><h4>Sueldo fijo de ${esc(pe.nombre.split(" ")[0])}</h4>
      ${h.length?h.map((e,i)=>{ const ant=h[i+1], pc=ant&&ant.monto?Math.round((e.monto/ant.monto-1)*100):null; return `<div class="grow-row"><div class="grow">${e.desde==="0000-00"?"Antes":`Desde ${mesTxt(e.desde)} ${e.desde.slice(0,4)}`}${e.nota?` · ${esc(e.nota)}`:""}</div><div class="n">${fmt(e.monto)}${pc!=null?` <small class="muted">${pc>0?"+":""}${pc}%</small>`:""}</div></div>`; }).join(""):`<p class="muted" style="margin:0">${fmt(baseDe(pe))} por mes. Sin aumentos registrados.</p>`}
      <div class="row" style="margin-top:8px"><button class="btn sm" onclick="abrirAumentoSueldo('${x.proId}','${id}')">Registrar aumento de sueldo</button></div>
      <small class="muted">El aumento rige desde el mes que elijas: los meses anteriores y lo ya pagado no cambian.</small></div>`; })():""}
    ${!x.sueldo&&!serie&&x.estado!=="anulada"?`<div class="cxp-box"><h4>¿Se paga todos los meses?</h4><p class="muted">Si es un gasto fijo (alquiler, luz, contador…), marcalo: se genera solo cada mes y vas a poder registrar aumentos.</p><button class="btn sm" onclick="hacerMensual('${id}')">Se repite todos los meses</button></div>`:""}
    ${pagos.length?`<div class="cxp-box"><h4>Pagos</h4>${pagos.map(q=>`<div class="grow-row"><div class="grow">${fCorta(q.fecha)}${q.pago?" · "+esc(q.pago):""}</div><div class="n">${fmt(q.monto)}</div></div>`).join("")}</div>`:""}
    ${x.factura?`<p><button class="btn sm" onclick="verFacturaId('${x.factura.id}')">Ver factura</button></p>`:""}
    <div class="err" id="err"></div>
    <div class="mfoot" style="flex-wrap:wrap">
      ${!x.sueldo&&!pagado?`<button class="btn" style="margin-right:auto" onclick="eliminarCxp('${id}')">Eliminar</button>`:""}
      ${x.estado==="anulada"?`<button class="btn" onclick="reactivarCxp('${id}')">Volver a pendiente</button>`:pend?`<button class="btn" onclick="anularCxp('${id}')">No se paga este mes</button>`:""}
      ${!x.sueldo?`<button class="btn" onclick="guardarCxp('${id}')">Guardar</button>`:""}
      ${pend?`<button class="btn dark" onclick="${x.sueldo?"":`guardarCxp('${id}',true)`};${x.sueldo?`pagarCuenta('${id}')`:""}">Pagar</button>`:`<button class="btn dark" onclick="closeModal()">Listo</button>`}</div>`);
}
function guardarCxp(id, luegoPagar){
  const c=S.cuentas.find(q=>q.id===id); if(!c) return;
  const m=+$("#cx-m").value; if(!(m>0)) return $("#err").textContent="Escribe el monto.";
  const ac=acordado(c); c.prov=$("#cx-prov").value.trim()||c.prov; c.desc=$("#cx-desc").value.trim()||c.desc; c.vence=$("#cx-v").value||c.vence; c.cat=$("#cx-c").value;
  if(Math.abs(m-ac)<1){ c.monto=ac; delete c.montoOriginal; } else { if(c.serie||c.montoOriginal){ c.montoOriginal=ac; } c.monto=m; }
  if(luegoPagar) return pagarCuenta(id);
  closeModal(); render(); toast("Guardado");
}
/* "este mes se paga distinto": un % de lo acordado (solo para este mes) */
function pctCxp(id, forzar){
  const pc=forzar!=null?forzar:+$("#cx-pct").value; if(!(pc>=0)) return toast("Pon un porcentaje");
  if(id.startsWith("sueldo:")){ const [,mes,pid]=id.split(":"); const sp=pagosSueldo(); sp[mes]=sp[mes]||{}; const e={...(sp[mes][pid]||{})}; if(pc===100) delete e.pct; else e.pct=pc; sp[mes][pid]=e; S.sueldosPagados={...sp}; }
  else { const c=S.cuentas.find(q=>q.id===id), ac=acordado(c); if(pc===100){ c.monto=ac; delete c.montoOriginal; } else { c.montoOriginal=ac; c.monto=Math.round(ac*pc/100); } }
  render(); verCxp(id); toast(pc===100?"Volvió al monto acordado":`Este mes: ${pc}% de lo acordado`);
}
function hacerMensual(id){ const c=S.cuentas.find(q=>q.id===id); if(!c) return; c.serie=c.id; c.mensual=true; generarMensuales(); render(); verCxp(id); toast("Se va a repetir todos los meses"); }
function abrirAumentoSueldo(pid, volver){
  const p=pro(pid), cur=HOY.slice(0,7), act=baseDe(p, mesMas(cur,1));
  openModal(`<h3>Aumento de sueldo: ${esc(p.nombre)}</h3><p class="muted" style="margin-top:-8px">Sueldo fijo actual: ${fmt(baseDe(p))}${act!==baseDe(p)?` (desde el mes que viene ${fmt(act)})`:""}</p>
    <div class="f2"><div class="f"><label for="as-m">Nuevo sueldo fijo</label><input id="as-m" type="number" value="${act}" oninput="$('#as-pc').textContent=this.value&&${baseDe(p)}?((this.value/${baseDe(p)}-1)*100).toFixed(1).replace('.',',')+'%':''"><small class="muted" id="as-pc"></small></div>
      <div class="f"><label for="as-d">Rige desde</label><input id="as-d" type="month" value="${mesMas(cur,1)}"></div></div>
    <div class="f"><label for="as-n">Nota <small class="muted" style="font-weight:500">(opcional)</small></label><input id="as-n" placeholder="Ej: aumento paritaria"></div>
    <p class="muted" style="font-size:13px">Los meses anteriores y los sueldos ya pagados quedan como estaban. Las comisiones no cambian.</p>
    <div class="mfoot"><button class="btn" onclick="${volver?`verCxp('${volver}')`:"closeModal()"}">Cancelar</button><button class="btn dark" onclick="guardarAumentoSueldo('${pid}','${volver||""}')">Guardar aumento</button></div>`);
}
function guardarAumentoSueldo(pid, volver){
  const p=pro(pid), m=+$("#as-m").value, desde=$("#as-d").value||HOY.slice(0,7), nota=$("#as-n").value.trim(), cur=HOY.slice(0,7);
  if(!(m>=0)) return toast("Carga el nuevo sueldo");
  let h=(p.sueldoHist||[]).slice(); if(!h.length) h.push({desde:"0000-00", monto:baseConfig(p), nota:"Sueldo anterior"});
  h=h.filter(x=>x.desde!==desde); h.push({desde, monto:m, nota}); h.sort((a,b)=>a.desde.localeCompare(b.desde)); p.sueldoHist=h;
  // si ya rige este mes, también se actualiza el sueldo en la ficha de Personal (repartido entre sus roles)
  if(desde<=cur){ const tot=baseConfig(p); if(p.roles&&p.roles.length){ if(tot>0) p.roles.forEach(r=>r.base=Math.round((+r.base||0)*m/tot)); else p.roles[0].base=m; p.base=p.roles.reduce((a,r)=>a+(+r.base||0),0); } else p.base=m; }
  render(); if(volver) verCxp(volver); else closeModal(); toast("Aumento registrado");
}
/* aumento de una cuenta mensual: rige desde un mes y actualiza las pendientes de ahí en adelante */
function abrirAumento(id){
  const c=S.cuentas.find(q=>q.id===id);
  openModal(`<h3>Aumento: ${esc(c.prov)}</h3><p class="muted" style="margin-top:-8px">Monto actual: ${fmt(acordado(c))}</p>
    <div class="f2"><div class="f"><label for="au-m">Nuevo monto</label><input id="au-m" type="number" value="${acordado(c)}" oninput="$('#au-pc').textContent=this.value&&${acordado(c)}?((this.value/${acordado(c)}-1)*100).toFixed(1).replace('.',',')+'%':''"><small class="muted" id="au-pc"></small></div>
      <div class="f"><label for="au-d">Rige desde</label><input id="au-d" type="month" value="${c.vence.slice(0,7)>HOY.slice(0,7)?c.vence.slice(0,7):HOY.slice(0,7)}"></div></div>
    <div class="f"><label for="au-n">Nota <small class="muted" style="font-weight:500">(opcional)</small></label><input id="au-n" placeholder="Ej: ajuste por contrato"></div>
    <div class="mfoot"><button class="btn" onclick="verCxp('${id}')">Cancelar</button><button class="btn dark" onclick="guardarAumento('${id}')">Guardar aumento</button></div>`);
}
function guardarAumento(id){
  const c=S.cuentas.find(q=>q.id===id), m=+$("#au-m").value, desde=$("#au-d").value||HOY.slice(0,7), nota=$("#au-n").value.trim();
  if(!(m>0)) return toast("Carga el nuevo monto");
  const serie=S.cuentas.filter(q=>q.serie===c.serie);
  let hist=[...new Map(serie.flatMap(q=>q.hist||[]).map(h=>[h.desde,h])).values()];
  if(!hist.length){ const pri=serie.map(q=>q.vence.slice(0,7)).sort()[0]; hist.push({desde:pri<desde?pri:mesMas(desde,-1), monto:acordado(c), nota:"Monto anterior"}); }
  hist=hist.filter(h=>h.desde!==desde); hist.push({desde, monto:m, nota}); hist.sort((a,b)=>a.desde.localeCompare(b.desde));
  serie.forEach(q=>{ q.hist=hist; if(q.estado==="pendiente"&&!(+q.pagado>0)&&q.vence.slice(0,7)>=desde){ if(q.montoOriginal){ const pc=q.monto/q.montoOriginal; q.montoOriginal=m; q.monto=Math.round(m*pc); } else q.monto=m; } });
  render(); verCxp(id); toast("Aumento registrado");
}
function pagarCuenta(id){
  const x=cxpPor(id); if(!x) return;
  const total = x.sueldo ? x.montoTotal : +x.monto, pagado = x.sueldo ? x.pagado : (+x.pagado||0), resta=Math.max(0,total-pagado);
  openModal(`<h3>Pagar a ${esc(x.prov)}</h3>
    <div class="kv"><span>Concepto</span><div>${esc(x.desc)}</div><span>${pagado?"Falta pagar":"Monto"}</span><b>${fmt(resta)}</b>${pagado?`<span>Ya pagado</span><div>${fmt(pagado)} de ${fmt(total)}</div>`:""}<span>Vencimiento</span><div>${chipVence(x.vence)}</div></div>
    <div class="f"><label for="pc-m">Cuánto pagas ahora <small class="muted" style="font-weight:500">(si pagas una parte, el resto queda pendiente)</small></label><input id="pc-m" type="number" value="${resta}"></div>
    <div class="f2"><div class="f"><label for="pc-p">Pagado con</label><select id="pc-p">${PAGOS.map(m=>`<option value="${m}" ${m==="Transferencia"?"selected":""}>${rot(m)}</option>`).join("")}</select></div><div class="f"><label for="pc-f">Fecha de pago</label><input id="pc-f" type="date" value="${HOY}"></div></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="confirmarPago('${id}')">Registrar pago</button></div>`);
}
function confirmarPago(id){
  const x=cxpPor(id), monto=+$("#pc-m").value, pago=$("#pc-p").value, f=$("#pc-f").value||HOY;
  if(!(monto>0)) return $("#err").textContent="Escribe cuánto pagas.";
  if(x.sueldo){ registrarPagoSueldo(x.mes, x.proId, monto, pago, f); }
  else { const c=S.cuentas.find(q=>q.id===id);
    const g={id:uid("g"), fecha:f, cat:c.cat, desc:`${c.prov}: ${c.desc}${monto<restanteC(c)?" (pago parcial)":""}`, monto, pago, provId:c.provId||null, factura:c.factura||null, cuentaId:c.id}; S.gastos.push(g);
    c.pagos=[...(c.pagos||[]), {fecha:f, monto, pago, gastoId:g.id}]; c.pagado=(+c.pagado||0)+monto;
    if(restanteC(c)<1){ c.estado="pagada"; c.pagada=f; c.pago=pago; } }
  closeModal(); render(); toast("Pago registrado");
}
function registrarPagoSueldo(mes, pid, monto, pago, f){
  const sp=pagosSueldo(); sp[mes]=sp[mes]||{}; const p=pro(pid);
  const g={id:uid("g"), fecha:f, cat:"Sueldos", desc:`Sueldo y comisiones de ${mesTxt(mes)} · ${p.nombre}`, monto, pago, proId:pid, sueldoMes:mes}; S.gastos.push(g);
  const x=sp[mes][pid]||{}; const l=x.pagos||(x.monto?[{fecha:x.fecha, monto:x.monto, gastoId:x.gastoId}]:[]);
  sp[mes][pid]={pagos:[...l, {fecha:f, monto, pago, gastoId:g.id}]};
  S.sueldosPagados={...sp};
}
function anularCxp(id){
  if(id.startsWith("sueldo:")){ const [,mes,pid]=id.split(":"); const sp=pagosSueldo(); sp[mes]=sp[mes]||{}; sp[mes][pid]={...(sp[mes][pid]||{}), anulado:true}; S.sueldosPagados={...sp}; }
  else { const c=S.cuentas.find(q=>q.id===id); c.estado="anulada"; }
  closeModal(); render(); toast('Pasó a "No se pagan"');
}
function reactivarCxp(id){
  if(id.startsWith("sueldo:")){ const [,mes,pid]=id.split(":"); const sp=pagosSueldo(); if(sp[mes]&&sp[mes][pid]) delete sp[mes][pid].anulado; S.sueldosPagados={...sp}; }
  else { const c=S.cuentas.find(q=>q.id===id); c.estado=restanteC(c)<1?"pagada":"pendiente"; }
  closeModal(); render(); toast("Volvió a pendiente");
}
function eliminarCxp(id){ const c=S.cuentas.find(q=>q.id===id); if(!c) return;
  if(!confirm(c.mensual?"¿Eliminar la cuenta de este mes? (para que no se genere más, usa \"Dejar de repetir\")":"¿Eliminar esta cuenta por pagar?")) return;
  if(c.mensual){ c.estado="anulada"; c.borrada=true; } else S.cuentas=S.cuentas.filter(q=>q.id!==id);
  closeModal(); render(); toast("Cuenta eliminada"); }
function cortarSerie(id){ const c=S.cuentas.find(q=>q.id===id); if(!c) return; S.cuentas.filter(q=>q.serie&&q.serie===c.serie).forEach(q=>q.mensual=false); closeModal(); render(); toast("Ya no se va a repetir"); }
/* pagar sueldos a varias juntas, eligiendo a quién */
function pagarSueldos(mes){
  const cur=HOY.slice(0,7); mes=mes||(cuentasSueldo().map(x=>x.mes).sort()[0])||cur;
  const eq=S.personal.map(p=>({p, l:liqMes(p.id,mes), pag:pagadoSueldo(mes,p.id), an:anuladoSueldo(mes,p.id)})).filter(x=>x.l.base>0||x.l.com>0||x.l.cp>0||x.pag);
  const fila=x=>{ const l=x.l, aj=((pagosSueldo()[mes]||{})[x.p.id]||{}).pct, resto=Math.max(0,(aj!=null?Math.round(l.total*aj/100):l.total)-x.pag), det=[l.base?`sueldo ${fmt(l.base)}`:"", l.com?`comisiones ${fmt(l.com)}`:"", l.cp?`productos ${fmt(l.cp)}`:"", l.adel?`− adelantos ${fmt(l.adel)}`:""].filter(Boolean).join(" + ").replace("+ −","−");
    return resto<1||x.an?`<div class="ps-row pag"><span class="ps-chk">${x.an?"–":"✓"}</span><div class="grow"><b>${esc(x.p.nombre)}</b><small>${x.an?"No se paga":`Pagado ${fmt(x.pag===Infinity?l.total:x.pag)}`}</small></div></div>`
      :`<label class="ps-row"><input type="checkbox" class="ps-c" data-p="${x.p.id}" checked onchange="totSueldos()"><div class="grow"><b>${esc(x.p.nombre)}</b><small>${det}${x.pag?` · ya cobró ${fmt(x.pag)}`:""}</small></div><input type="number" class="ps-m" data-p="${x.p.id}" value="${resto}" oninput="totSueldos()" aria-label="Monto para ${esc(x.p.nombre)}"></label>`; };
  const meses=[mesMas(cur,-1),cur].filter(m=>m===cur||usaSistema(m));
  openModal(`<h3>Pagar sueldos</h3>
    ${meses.length>1?`<div class="seg" style="margin:-4px 0 10px">${meses.map(m=>`<button class="${m===mes?"on":""}" onclick="pagarSueldos('${m}')">${cap(mesTxt(m))}${m===cur?" (a la fecha)":""}</button>`).join("")}</div>`:""}
    <p class="muted" style="margin-top:-2px">Marca a quién le pagas ahora y ajusta el monto si hace falta. Las que no marques quedan pendientes.</p>
    <div class="ps-list">${eq.map(fila).join("")||'<p class="muted">No hay sueldos para pagar.</p>'}</div>
    <div class="f2" style="margin-top:12px"><div class="f"><label for="pc-p">Pagado con</label><select id="pc-p">${PAGOS.map(m=>`<option value="${m}" ${m==="Transferencia"?"selected":""}>${rot(m)}</option>`).join("")}</select></div><div class="f"><label for="pc-f">Fecha de pago</label><input id="pc-f" type="date" value="${HOY}"></div></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" id="ps-ok" onclick="confirmarSueldos('${mes}')">Registrar pago</button></div>`);
  totSueldos();
}
function totSueldos(){ const sel=[...document.querySelectorAll(".ps-c:checked")], t=sel.reduce((a,c)=>a+(+document.querySelector(`.ps-m[data-p="${c.dataset.p}"]`).value||0),0), b=$("#ps-ok");
  if(b){ b.textContent=sel.length?`Pagar ${fmt(t)} a ${sel.length===1?pro(sel[0].dataset.p).nombre.split(" ")[0]:sel.length+" personas"}`:"Elige a quién pagar"; b.disabled=!sel.length; } }
function confirmarSueldos(mes){
  const pago=$("#pc-p").value, f=$("#pc-f").value||HOY, sel=[...document.querySelectorAll(".ps-c:checked")];
  if(!sel.length) return $("#err").textContent="Marca al menos a una persona.";
  sel.forEach(c=>{ const pid=c.dataset.p, monto=+document.querySelector(`.ps-m[data-p="${pid}"]`).value||0; if(monto>0) registrarPagoSueldo(mes, pid, monto, pago, f); });
  closeModal(); render(); toast("Pago registrado");
}

/* ============ ficha de personal ============ */
function antiguedad(f){
  const a=parse(f), h=parse(HOY); let meses=(h.getFullYear()-a.getFullYear())*12+(h.getMonth()-a.getMonth()); if(h.getDate()<a.getDate()) meses--;
  const y=Math.floor(meses/12), m=meses%12;
  if(meses<1) return "menos de un mes";
  return [y?`${y} ${y===1?"año":"años"}`:"", m?`${m} ${m===1?"mes":"meses"}`:""].filter(Boolean).join(" y ");
}
function faltaCumple(mmdd){
  if(!mmdd) return null;
  const [mm,dd]=mmdd.split("-").map(Number); const h=parse(HOY);
  if(!dd){ if(h.getMonth()===mm-1) return 0; let c=new Date(h.getFullYear(),mm-1,1); if(c<h) c=new Date(h.getFullYear()+1,mm-1,1); return Math.round((c-h)/864e5); }
  let c=new Date(h.getFullYear(),mm-1,dd); if(c<h) c=new Date(h.getFullYear()+1,mm-1,dd);
  return Math.round((c-h)/864e5);
}
function textoCumple(mmdd){
  if(!mmdd) return "Sin cargar";
  const [mm,dd]=mmdd.split("-").map(Number); const n=faltaCumple(mmdd);
  if(!dd) return `En ${MESES[mm-1]}`+(n===0?' <span class="chip on">Es este mes</span>':"");
  return `${dd} de ${MESES[mm-1]}` + (n===0?' <span class="chip on">¡Es hoy!</span>':n<=15?` <span class="chip pend">En ${n} ${n===1?"día":"días"}</span>`:"");
}
function verPersona(id){
  const p=pro(id), c=calcMes();
  const ts=c.partes.filter(i=>i.proId===id); const fact=factDe(c.partes,id), comP=comisDe(c.partes,id);
  const prox=S.turnos.filter(t=>tieneA(t,id) && t.fecha>=HOY && (t.estado==="confirmado"||t.estado==="pendiente") && (t.fecha>HOY||mins(t.hora)>=NOW_MIN)).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora)).slice(0,5);
  openModal(`<div class="pc-head" style="--pc:${p.color};margin-bottom:16px">${avHTML(p,"avatar")}<div class="grow"><h3 style="margin:0">${esc(p.nombre)}</h3><div class="muted">${esc(p.rol)} · ${ESQ_TXT(esquemaDe(p)).toLowerCase()}</div></div></div>
    <div class="info">
      <div><span>Trabaja con nosotros</span><b>${p.ingreso?`Desde el ${parse(p.ingreso).getDate()} de ${MESES[parse(p.ingreso).getMonth()]} de ${parse(p.ingreso).getFullYear()}`:"Sin cargar"}</b>${p.ingreso?`<small>${antiguedad(p.ingreso)}</small>`:""}</div>
      <div><span>Cumpleaños</span><b>${textoCumple(p.nac?p.nac.slice(5):"")}</b></div>
      <div><span>WhatsApp</span><b>${p.tel?`<a href="https://wa.me/${p.tel}" target="_blank" rel="noopener">${telLindo(p.tel)}</a>`:"Sin cargar"}</b></div>
      <div><span>Mail</span><b>${p.email?`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`:"Sin cargar"}</b></div>
      <div class="full"><span>Dirección</span><b>${p.dir?esc(p.dir):"Sin cargar"}</b></div>
      <div class="full"><span>Días y horarios</span><b>${horarioTxt(p)}</b>${S.bloqueos.filter(b=>b.proId===id&&b.hasta>=HOY).map(b=>`<small>${b.motivo}: ${b.desde===b.hasta?parse(b.desde).getDate()+"/"+(parse(b.desde).getMonth()+1):parse(b.desde).getDate()+"/"+(parse(b.desde).getMonth()+1)+" al "+parse(b.hasta).getDate()+"/"+(parse(b.hasta).getMonth()+1)}${b.todoDia?"":" desde las "+hm(b.hIni)}</small>`).join("")}</div>
    </div>
    <div class="pc-stats" style="margin:16px 0">
      <div><b>${fmt(fact)}</b><span>facturó este mes</span></div>
      <div><b>${fmt(comP)}</b><span>de comisión</span></div>
      <div><b>${fmt(baseDe(p)+comAPagar(c.partes,id,baseDe(p)))}</b><span>a pagar</span></div>
    </div>
    <h2 style="font-size:14px;margin:4px 0 6px">Sus trabajos${trabajosDePro(id).length?` (${trabajosDePro(id).length})`:""}</h2>
    <div class="fotos" style="margin-bottom:14px">${trabajosDePro(id).slice(0,8).map(w=>`<div class="foto"><img src="${w.despues.src}" alt=""><span>${esc(serv(w.servId).nombre)}${w.visible?"":" · oculto"}</span></div>`).join("")}${esAdmin()||puedeCobrar()?`<button class="foto add" onclick="closeModal();subirTrabajoDe('${id}')"><span>+ Subir trabajo</span></button>`:""}</div>
    ${p.servs.length?`<h2 style="font-size:14px;margin-bottom:4px">Próximos turnos</h2>
    ${prox.length?prox.map(t=>`<div class="list-item"><div class="t" style="width:auto;min-width:92px">${t.fecha===HOY?"Hoy":cap(DIAS[parse(t.fecha).getDay()].slice(0,3))+" "+parse(t.fecha).getDate()}, ${t.hora}</div><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)}</small></div>${chipEstado(t.estado)}</div>`).join(""):'<p class="muted">No tiene turnos próximos.</p>'}`:""}
    <p style="margin:12px 0 0"><button class="btn sm" onclick="closeModal();S.mcPro='${id}';S.mcMes=null;go('micuenta')">Ver su cuenta completa</button></p>
    <div class="mfoot">${p.tel?`<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${p.tel}">Escribirle</a>`:""}<button class="btn" onclick="formPersona('${id}')">Editar datos</button><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`, true);
}

/* ============ clientes ============ */
function statsClientes(){
  const m={}; S.clientes.forEach(c=>m[c.nombre]={c, visitas:[], prox:null});
  S.turnos.forEach(t=>{ const x=m[t.cliente]; if(!x) return;
    if(t.estado==="realizado") x.visitas.push(t);
    else if((t.estado==="confirmado"||t.estado==="pendiente") && t.fecha>=HOY && (!x.prox || (t.fecha+t.hora)<(x.prox.fecha+x.prox.hora))) x.prox=t; });
  const arr = Object.values(m).map(x=>{
    x.visitas.sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora));
    x.total=x.visitas.reduce((a,t)=>a+t.precio,0); x.n=x.visitas.length; x.ultima=x.visitas[0]?x.visitas[0].fecha:null;
    const cs={}, cp={}; x.visitas.forEach(t=>its(t).forEach(i=>{cs[i.servId]=(cs[i.servId]||0)+1; cp[i.proId]=(cp[i.proId]||0)+1;}));
    const fs=Object.entries(cs).sort((a,b)=>b[1]-a[1])[0], fp=Object.entries(cp).sort((a,b)=>b[1]-a[1])[0];
    x.serv=fs?serv(fs[0]):null; x.pro=fp?pro(fp[0]):null;
    x.dias=x.ultima?diasDesde(x.ultima):null;
    x.aus=S.turnos.filter(t=>t.cliente===x.c.nombre&&t.estado==="ausente").length;
    x.toca=retoqueDe(x);
    const anio=x.visitas.filter(t=>diasDesde(t.fecha)<=365); x.gastoAnio=anio.reduce((a,t)=>a+t.precio,0);
    const fechas=[...new Set(anio.map(t=>t.fecha))].sort(); x.intervalo = fechas.length>=3 ? (parse(fechas[fechas.length-1])-parse(fechas[0]))/864e5/(fechas.length-1) : null;
    x.riesgo = fechas.length>=4 && !x.prox && x.dias!==null && x.dias > Math.max(45, (x.intervalo||30)*1.8);
    return x; });
  const top=new Set(arr.slice().sort((a,b)=>b.gastoAnio-a.gastoAnio).slice(0,20).map(x=>x.c.id)); arr.forEach(x=>x.top=top.has(x.c.id));
  return arr;
}
function diasDesde(f){ return Math.round((parse(HOY)-parse(f))/864e5); }
function haceTexto(d){ if(d===null) return "Nunca vino"; if(d===0) return "Hoy"; if(d===1) return "Ayer"; if(d<30) return `Hace ${d} días`; const m=Math.round(d/30); return `Hace ${m} ${m===1?"mes":"meses"}`; }
const FILTROS_CLI=[["todas","Todas"],["top","Mejores clientas"],["riesgo","En riesgo"],["retoque","Les toca retoque"],["frecuentes","Frecuentes"],["dormidas","No vienen hace +60 días"],["cumple","Cumplen este mes"],["nuevas","Nuevas este mes"]];
function filtrarClientes(l){
  const q=(S.cliQ||"").toLowerCase().trim(), f=S.cliFiltro, mesAct=pad(NOW.getMonth()+1);
  return l.filter(x=>{
    if(q && !(x.c.nombre.toLowerCase().includes(q) || (veContacto() && (x.c.tel||"").includes(q.replace(/\D/g,"")||"~")))) return false;
    if(S.cliOrigen && (x.c.origen||"")!==S.cliOrigen) return false;
    if(S.cliTag && !(x.c.tags||[]).includes(S.cliTag)) return false;
    if(f==="top") return x.top;
    if(f==="riesgo") return x.riesgo;
    if(f==="frecuentes") return x.n>=4;
    if(f==="retoque") return !!x.toca;
    if(f==="dormidas") return x.dias!==null && x.dias>60 && !x.prox;
    if(f==="cumple") return x.c.cumple && x.c.cumple.slice(0,2)===mesAct;
    if(f==="nuevas") return mesActual(x.c.alta);
    return true; }).sort((a,b)=> f==="cumple" ? faltaCumple(a.c.cumple)-faltaCumple(b.c.cumple) : f==="dormidas" ? b.dias-a.dias : f==="top" ? b.gastoAnio-a.gastoAnio : f==="riesgo" ? b.gastoAnio-a.gastoAnio : ([b.ultima||"",b.c.alta||""].sort().pop().localeCompare([a.ultima||"",a.c.alta||""].sort().pop()) || a.n-b.n));
}
function clientes(){
  const st=statsClientes(); const mesAct=pad(NOW.getMonth()+1);
  const activas=st.filter(x=>x.dias!==null&&x.dias<=90).length;
  const nuevas=st.filter(x=>mesActual(x.c.alta)).length;
  const conVisitas=st.filter(x=>x.n>0), vuelven=conVisitas.filter(x=>x.n>=2).length;
  const cumples=st.filter(x=>x.c.cumple&&x.c.cumple.slice(0,2)===mesAct).length;
  $("#main").innerHTML = `
  <div class="head"><div><h1>Clientes</h1><div class="sub">${S.clientes.length} clientas en la base, con su historial y ficha.</div></div><button class="btn dark sm" onclick="formCliente()">Nueva clienta</button></div>
  <div class="kpis">
    <div class="kpi"><div class="l">Activas</div><div class="v">${activas}</div><div class="d">vinieron en los últimos 3 meses</div></div>
    <div class="kpi"><div class="l">Nuevas este mes</div><div class="v">${nuevas}</div><div class="d">primera visita en ${MESES[NOW.getMonth()]}</div></div>
    <div class="kpi"><div class="l">Vuelven</div><div class="v">${pct(conVisitas.length?vuelven/conVisitas.length:0).replace(/,\d%/,"%")}</div><div class="d">vinieron más de una vez</div></div>
    <div class="kpi" style="cursor:pointer" onclick="S.cliFiltro='cumple';render()"><div class="l">Cumplen este mes</div><div class="v">${cumples}</div><div class="d">para mandarles un saludo</div></div>
  </div>
  ${panelesCRM(st)}
  <div class="row" style="margin-bottom:12px"><input class="search" id="cli-q" placeholder="Buscar por nombre o teléfono" value="${esc(S.cliQ||"")}" oninput="S.cliQ=this.value;S.cliLim=25;tablaClientes()">
    <div class="fchips" style="margin:0">${FILTROS_CLI.map(([k,l])=>`<button class="${S.cliFiltro===k?"on":""}" onclick="S.cliFiltro='${k}';S.cliLim=25;render()">${l}</button>`).join("")}</div>
    <select class="inl" style="max-width:170px" onchange="S.cliOrigen=this.value;S.cliLim=25;render()"><option value="">Cualquier origen</option>${ORIGENES.map(o=>`<option ${S.cliOrigen===o?"selected":""}>${o}</option>`).join("")}</select>
    <select class="inl" style="max-width:170px" onchange="S.cliTag=this.value;S.cliLim=25;render()"><option value="">Cualquier etiqueta</option>${[...new Set(S.clientes.flatMap(c=>c.tags||[]))].sort().map(t=>`<option ${S.cliTag===t?"selected":""}>${esc(t)}</option>`).join("")}</select></div>
  <div class="panel"><div class="tw"><table>
    <thead><tr><th>Clienta</th><th class="n">Visitas</th><th>Última visita</th>${esAdmin()?'<th class="n">Gastó en total</th>':""}<th>Suele hacerse</th><th>Próximo turno</th></tr></thead>
    <tbody id="cli-body"></tbody></table></div></div>`;
  S._st=st; tablaClientes();
}
function tablaClientes(){
  const todas=filtrarClientes(S._st||statsClientes()); const l=todas.slice(0,S.cliLim);
  $("#cli-body").innerHTML = l.map(x=>`<tr class="clk" onclick="verCliente('${x.c.id}')">
    <td><b>${esc(x.c.nombre)}</b>${!x.n?' <span class="chip real">Nueva</span>':""}${x.top?' <span class="chip on">Top</span>':""}${x.riesgo?' <span class="chip alert">En riesgo</span>':""}${(x.c.tags||[]).slice(0,2).map(t=>` <span class="chip tag">${esc(t)}</span>`).join("")}${x.aus?` <span class="chip aus">Faltó ${x.aus}</span>`:""}${S.cliFiltro==="cumple"?`<div style="font-size:13px">${textoCumple(x.c.cumple)}</div>`:`<div class="muted" style="font-size:13px">${veContacto()?telLindo(x.c.tel):""}</div>`}</td>
    <td class="n">${x.n||"–"}</td>
    <td class="${x.dias>60&&!x.prox?"neg":""}">${x.n?haceTexto(x.dias):(x.prox?"Todavía no vino":"Nunca vino")}${x.toca?`<div><span class="chip venta">Retoque de ${x.toca.serv.nombre.toLowerCase()}</span></div>`:""}</td>
    ${esAdmin()?`<td class="n">${x.total?fmt(x.total):"–"}</td>`:""}
    <td>${x.serv?`${x.serv.nombre}<div class="muted" style="font-size:13px"><span class="pdot" style="background:${x.pro.color}"></span>con ${x.pro.nombre}</div>`:"–"}</td>
    <td>${x.prox?`${x.prox.fecha===HOY?"Hoy":parse(x.prox.fecha).getDate()+"/"+(parse(x.prox.fecha).getMonth()+1)}, ${x.prox.hora}`:'<span class="muted">Sin turno</span>'}</td></tr>`).join("") + (todas.length>l.length?`<tr><td colspan="6" style="text-align:center"><button class="btn sm" onclick="S.cliLim+=50;tablaClientes()">Ver ${Math.min(50,todas.length-l.length)} más (de ${todas.length})</button></td></tr>`:"") || '<tr><td colspan="6" class="muted">No hay clientas que coincidan con la búsqueda.</td></tr>';
}
function guardarNotas(id){ S.clientes.find(x=>x.id===id).notas=$("#cl-notas").value; toast("Notas guardadas"); }
function formCliente(id){
  const c = id ? S.clientes.find(x=>x.id===id) : {nombre:"", tel:"", email:"", cumple:"", notas:""};
  const [mm,dd] = c.cumple ? c.cumple.split("-") : ["",""];
  openModal(`<h3>${id?"Editar clienta":"Nueva clienta"}</h3>
  <div class="f"><label for="fc-n">Nombre y apellido</label><input id="fc-n" value="${esc(c.nombre)}"></div>
  <div class="f2"><div class="f"><label for="fc-t">WhatsApp</label><div class="tel-pre">${telPreSel()}<input id="fc-t" oninput="ayudaTel(this)" inputmode="tel" value="${esc(telLocal(c.tel))}" placeholder="${paisDe(TEL_PAIS).ej}"></div><small class="tel-ok"></small></div><div class="f"><label for="fc-m">Mail</label><input id="fc-m" type="email" value="${esc(c.email||"")}"></div></div>
  <div class="f2"><div class="f"><label for="fc-d">Cumpleaños (día)</label><input id="fc-d" type="number" min="1" max="31" value="${dd?+dd:""}"></div><div class="f"><label for="fc-mm">Mes</label><select id="fc-mm"><option value="">Sin cargar</option>${MESES.map((m,i)=>`<option value="${pad(i+1)}" ${mm===pad(i+1)?"selected":""}>${cap(m)}</option>`).join("")}</select></div></div>
  <div class="f2"><div class="f"><label for="fc-o">¿Cómo nos conoció?</label><select id="fc-o"><option value="">Sin dato</option>${ORIGENES.map(o=>`<option ${c.origen===o?"selected":""}>${o}</option>`).join("")}</select></div>
  <div class="f"><label for="fc-tg">Etiquetas (separadas por coma)</label><input id="fc-tg" list="fc-tgl" value="${esc((c.tags||[]).join(", "))}" placeholder="Ej: VIP, novia"><datalist id="fc-tgl">${TAGS_SUG.map(t=>`<option value="${t}">`).join("")}</datalist></div></div>
  <div class="f"><label class="chk"><input type="checkbox" id="fc-ac" ${c.acepta!==false?"checked":""}> Acepta recibir promociones y novedades</label></div>
  <div class="f"><label for="fc-no">Notas generales</label><textarea id="fc-no" rows="3" placeholder="Fórmula de color, alergias, preferencias…">${esc(c.notas||"")}</textarea></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCliente('${id||""}')">${id?"Guardar cambios":"Agregar clienta"}</button></div>`);
}
function guardarCliente(id){
  const nombre=$("#fc-n").value.trim(), telIn=$("#fc-t").value.replace(/\D/g,""), d=+$("#fc-d").value, mm=$("#fc-mm").value;
  if(nombre.length<3) return $("#err").textContent="Escribe nombre y apellido.";
  const tel=telAR(telIn); if(!tel) return $("#err").textContent=ERR_TEL;
  const cumple = d&&mm ? mm+"-"+pad(d) : "";
  const extra={origen:$("#fc-o").value, tags:$("#fc-tg").value.split(",").map(t=>t.trim()).filter(Boolean), acepta:$("#fc-ac").checked};
  if(id){ const c=S.clientes.find(x=>x.id===id); const viejo=c.nombre; Object.assign(c,{nombre,tel,email:$("#fc-m").value.trim(),cumple,notas:$("#fc-no").value,...extra}); if(viejo!==nombre) S.turnos.forEach(t=>{ if(t.cliente===viejo){t.cliente=nombre; t.tel=tel;} }); }
  else { if(S.clientes.some(x=>x.nombre.toLowerCase()===nombre.toLowerCase())) return $("#err").textContent="Ya hay una clienta con ese nombre."; S.clientes.push({id:uid("cl"), ...extra, nombre, tel, email:$("#fc-m").value.trim(), cumple, alta:HOY, notas:$("#fc-no").value}); }
  closeModal(); render(); toast(id?"Cambios guardados":"Clienta agregada");
}
function asegurarCliente(nombre, tel){
  if(!S.clientes.some(x=>x.nombre.toLowerCase()===nombre.toLowerCase())) S.clientes.push({id:uid("cl"), nombre, tel, email:"", cumple:"", alta:HOY, notas:""});
}

/* ============ ganancias (rentabilidad en simple) ============ */
function rentabilidad(){
  const c=calcMes(); const I=Math.max(c.ing,1); const mes=MESES[NOW.getMonth()];
  const cien = v => c.ing>0 ? "$"+Math.round(v/I*100) : "–";
  const porServ=S.servicios.map(s=>{ const ts=c.items.filter(i=>i.servId===s.id); const f=ts.reduce((a,i)=>a+valorItem(i),0); const ins=ts.reduce((a,i)=>a+costoItem(i),0); const com=expandir(ts).reduce((a,i)=>a+valorCom(i)*i.factor*comDe(i.proId,i.servId),0); return {s, n:ts.length, f, deja:f-ins-com, horas:ts.length*s.dur/60}; }).filter(x=>x.n).sort((a,b)=>b.deja-a.deja);
  const maxD=Math.max(...porServ.map(x=>x.deja),1);
  const porPro=S.personal.filter(p=>p.servs.length).map(p=>{ const ts=c.partes.filter(i=>i.proId===p.id); const f=factDe(c.partes,p.id); const ins=ts.reduce((a,i)=>a+costoItem(i)*i.factor,0); const pago=baseDe(p)+comAPagar(c.partes,p.id,baseDe(p)); return {p, f, pago, ins, deja:f-pago-ins, base:baseDe(p), gen:comisDe(c.partes,p.id), duena:esDuena(p)}; });
  const gastosLocal = c.sueldos + c.fijosProy;
  const meta = c.equilibrio, vendido = c.ing, proy = c.ingProy;
  const llega = proy>=meta;
  const barMax = Math.max(meta, proy)*1.05;
  const renglon = (txt, ayuda, v, tipo) => `<div class="rc ${tipo||""}"><div class="grow"><b>${txt}</b>${ayuda?`<small>${ayuda}</small>`:""}</div><div class="rc-v">${tipo==="menos"?"− ":""}${fmt(Math.abs(v))}</div><div class="rc-c">${tipo==="menos"?cien(Math.abs(v)):""}</div></div>`;
  $("#main").innerHTML = `
  <div class="head"><div><h1>Ganancias</h1><div class="sub">${cap(mes)}, contando hasta hoy (${c.pas} de ${c.all} días de trabajo).</div></div><button class="btn sm" onclick="reporteMes()">Resumen para la contadora</button></div>

  <section class="gan-hero">
    <div><div class="lab">En lo que va de ${mes}, al salón le quedaron</div><div class="big">${fmt(c.ganancia)}</div>
    ${c.ing>0?`<p>De cada <b>$100</b> que cobraron, les quedaron <b>${cien(c.ganancia)}</b> después de pagar todo.</p>`:`<p>Todavía no hay cobros este mes.</p>`}</div>
    <div class="gan-side"><div class="lab">Si el mes sigue igual, van a terminar con</div><div class="mid">${fmt(c.ganProy)}</div></div>
  </section>

  <div class="grid2">
    <div class="panel"><h2>¿Cómo se llega a ese número?</h2>
      <div class="rc-h"><span></span><span>Monto</span><span>De cada $100</span></div>
      <h3 class="rc-t">1. Lo que entró</h3>
      ${renglon("Cobraron por servicios","",c.ingServ)}
      ${renglon("Cobraron por productos vendidos","",c.ingProd)}
      <div class="rc total"><div class="grow"><b>Entró en total</b></div><div class="rc-v">${fmt(c.ing)}</div><div class="rc-c">$100</div></div>
      <h3 class="rc-t">2. Lo que cuesta atender</h3>
      ${c.insumos?renglon("Productos usados en los servicios","Tinturas, oxidantes, keratina y descartables que salieron del depósito",-c.insumos,"menos"):""}
      ${renglon("Costo de los productos vendidos","Lo que se pagó al proveedor por lo que se vendió",-c.cmv,"menos")}
      ${c.comMP?renglon("Comisiones bancarias","Lo que cobra el banco por los pagos con tarjeta (terminal y anticipos online)",-c.comMP,"menos"):""}
      <div class="rc total"><div class="grow"><b>Después de pagar lo que se usó, queda</b></div><div class="rc-v">${fmt(c.ing-c.insumos-c.cmv-c.comMP)}</div><div class="rc-c">${cien(c.ing-c.insumos-c.cmv-c.comMP)}</div></div>
      <h3 class="rc-t">3. Lo que se le paga al equipo</h3>
      ${renglon("Sueldos fijos","Lo que cobra cada persona por mes, aunque venda poco",-c.sueldos,"menos")}
      <div class="clk-row" onclick="verComisiones(HOY.slice(0,7)+'-01',HOY,'Comisiones del mes')" title="Ver detalle">${renglon("Comisiones que se pagan de verdad","Solo cuenta lo que pasa del sueldo fijo; hasta ahí no se paga nada extra · toca para ver el detalle",-c.comis,"menos")}</div>
      ${S.personal.some(esDuena)?`<p class="rc-nota">${S.personal.filter(esDuena).map(x=>esc(x.nombre)).join(" y ")} ${S.personal.filter(esDuena).length>1?"son dueñas":"es dueña"}: no cobra${S.personal.filter(esDuena).length>1?"n":""} sueldo ni comisión, así que no se descuenta nada.</p>`:""}
      <h3 class="rc-t">4. Gastos del local</h3>
      ${renglon("Alquiler, luz, agua, internet, contador, publicidad…","",-c.fijos,"menos")}
      <div class="rc total gan"><div class="grow"><b>Le quedó al salón</b></div><div class="rc-v ${c.ganancia<0?"neg":""}">${fmt(c.ganancia)}</div><div class="rc-c">${cien(c.ganancia)}</div></div>
    </div>
    <div class="stack">
      <div class="panel"><h2>¿Cuánto hay que vender para no perder plata?</h2>
        ${gastosLocal>0?`<p style="margin:0 0 14px">Para cubrir sueldos y gastos del local, el salón necesita vender por lo menos <b>${fmt(meta)}</b> en el mes.</p>
        ${c.ratioDe==="historico"?`<p class="muted" style="margin:-6px 0 12px;font-size:13px">Como este mes todavía hay pocas ventas, se calcula con lo que les quedó de cada $100 en los últimos 3 meses (${Math.round(c.ratio*100)} de cada 100).</p>`:c.ratioDe==="sin"?`<p class="muted" style="margin:-6px 0 12px;font-size:13px">Todavía no hay ventas suficientes para calcular el margen: por ahora el mínimo es lo que suman sueldos y gastos del local. Se ajusta solo a medida que cobren.</p>`:""}`
        :`<p style="margin:0 0 14px">Para calcular cuánto hay que vender, carga los gastos fijos del mes (alquiler, servicios, etc.) en <b>Gastos</b> y los sueldos en <b>Personal</b>.</p>`}
        <div class="meta"><div class="meta-bar"><div class="meta-hoy" style="width:${vendido/barMax*100}%"></div><div class="meta-proy" style="width:${proy/barMax*100}%"></div><div class="meta-line" style="left:${meta/barMax*100}%"><span>Mínimo ${fmt(meta)}</span></div></div>
          <div class="meta-leg"><span><i class="i1"></i>Vendido hasta hoy ${fmt(vendido)}</span><span><i class="i2"></i>A fin de mes, si siguen así ${fmt(proy)}</span></div></div>
        ${(()=>{ const tk=ticketServ(); if(!(tk.v>0)||!(meta>0)) return ""; const tot=Math.ceil(meta/tk.v), hechos=tk.n, faltan=Math.max(0,tot-hechos), dias=Math.max(1,c.all-c.pas+1), xDia=Math.ceil(faltan/dias);
          return `<div class="meta-serv"><div><b>${tot}</b><span>servicios necesarios</span></div><div><b>${hechos}</b><span>hechos</span></div><div><b>${faltan}</b><span>faltan</span></div></div>
          ${faltan?`<p style="margin:10px 0 0">Son unos <b>${xDia} servicios por día</b> en los ${dias} días de trabajo que quedan.</p>`:`<p style="margin:10px 0 0">Ya hicieron los servicios necesarios para cubrir el mes.</p>`}
          ${(()=>{ const mz=mezclaServ(Math.max(0,meta-vendido)); if(!mz) return "";
            return mz.tipo==="mezcla"?`<div class="meta-mix"><b>Lo que falta, con la mezcla de servicios que ${mz.de==="mes"?"vienen haciendo este mes":"suelen hacer"}:</b><ul>${mz.l.map(x=>`<li><span>${x.n}</span> ${esc(x.s.nombre)}</li>`).join("")}</ul></div>`
              :`<div class="meta-mix"><b>Para darse una idea, lo que falta equivale a:</b><ul>${mz.l.map((x,i)=>`<li>${i?"o ":""}<span>${x.n}</span> ${esc(x.s.nombre)}</li>`).join("")}</ul><small class="muted">Cuando haya cobros, se arma con la mezcla real de servicios del salón.</small></div>`; })()}
          <p class="muted" style="margin:6px 0 10px;font-size:13px">Calculado con un promedio de ${fmt(Math.round(tk.v/100)*100)} por servicio${tk.de==="mes"?" (lo que vienen cobrando este mes)":tk.de==="3 meses"?" (lo que cobraron en los últimos 3 meses)":" (promedio de la lista de precios, hasta que haya cobros)"}.</p>`; })()}
        <p class="meta-msg ${llega?"ok":"bad"}">${llega?`Van bien: a este ritmo superan el mínimo por ${fmt(proy-meta)}.`:`Ojo: a este ritmo les faltarían ${fmt(meta-proy)} para cubrir los gastos del mes.`}</p>
      </div>
      <div class="panel"><h2>¿Qué se le paga a cada profesional?</h2>
        <p class="muted" style="margin:-6px 0 8px;font-size:13.5px">La comisión solo se paga cuando supera el sueldo fijo. Abajo, lo que dejó cada una al salón después de pagarle y de los productos que usó.</p>
        ${porPro.map(x=>`<div class="pp"><div class="row" style="justify-content:space-between;gap:6px"><b><span class="pdot" style="background:${x.p.color}"></span>${x.p.nombre}</b><b>${x.duena?"No cobra":"Se le paga "+fmt(x.pago)}</b></div>
          <small>${x.duena?`Dueña: no cobra sueldo ni comisión. Lo que facturó queda en el salón.`:x.base>0?(x.gen>x.base?`Su sueldo es ${fmt(x.base)} y generó ${fmt(Math.round(x.gen))} en comisiones: se suma lo que pasa del sueldo (${fmt(Math.round(x.gen-x.base))}).`:`Su sueldo es ${fmt(x.base)} y generó ${fmt(Math.round(x.gen))} en comisiones: todavía no pasa del sueldo, cobra solo el sueldo.`):`Cobra solo comisión: generó ${fmt(Math.round(x.gen))}.`}</small>
          <small>Facturó ${fmt(x.f)} · usó productos por ${fmt(x.ins)} · <b class="${x.deja<0?"neg":""}">le dejó al salón ${fmt(x.deja)}</b></small></div>`).join("")}
      </div>
    </div>
  </div>

  <div class="panel" style="margin-top:18px"><h2>¿Qué servicios dejan más plata?</h2>
    <p class="muted" style="margin:-6px 0 10px;font-size:13.5px">Lo que queda de cada servicio después de pagar los productos que usa y la comisión. La última columna ayuda a ver cuáles convienen más por el tiempo que llevan.</p>
    <div class="tw"><table>
      <thead><tr><th>Servicio</th><th class="n">Veces este mes</th><th>Le dejó al salón</th><th class="n">Por hora de trabajo</th></tr></thead>
      <tbody>${porServ.map(x=>`<tr><td><b>${esc(x.s.nombre)}</b></td><td class="n">${x.n}</td><td><div class="row" style="gap:10px;flex-wrap:nowrap"><div class="hb"><div style="width:${Math.max(0,x.deja/maxD*100)}%"></div></div><span style="font-variant-numeric:tabular-nums;white-space:nowrap">${fmt(x.deja)}</span></div></td><td class="n">${fmt(x.deja/x.horas)}</td></tr>`).join("")}</tbody>
    </table></div>
  </div>`;
}

/* ============ turnero público (lo que ve la clienta) ============ */
const TW = {paso:"inicio", cat:"Todos", extras:[], tema:"minimal"};
const CATS_SERV = {corte:"Corte y peinado", balayage:"Color", reflejos:"Color", color:"Color", alisado:"Alisados y tratamientos", trat:"Alisados y tratamientos", laser:"Estética", facial:"Estética", diag:"Consulta"};
const catDe = s => s.cat || CATS_SERV[s.id] || "Otros";
const durTxt = d => d>=60 ? (d%60 ? `${Math.floor(d/60)} h ${d%60} min` : `${d/60} h`) : `${d} min`;
const precioTxt = (s,l) => s.consultar ? "Valor según diagnóstico" : s.precio===0 ? "Sin cargo" : "aprox. "+fmt(precioLargo(s,l));
let _tc={k:null,m:null};
function turnosDelDia(f){ const k=S.turnos.length+"|"+(S._tv||0); if(_tc.k!==k){ const m={}; S.turnos.forEach(t=>(m[t.fecha]=m[t.fecha]||[]).push(t)); _tc={k,m}; } return _tc.m[f]||[]; }
/* plan de una cita con uno o más servicios */
function planTW(f, ini, excl){
  const main=serv(TW.servId); if(!main) return null;
  if(![TW.servId,...(TW.extras||[])].every(id=>diaPermitido(id,f))) return null;
  const opciones = TW.proId && TW.proId!=="cualquiera" ? [TW.proId] : prosBaratoTW(main.id).map(p=>p.id);
  for(const pid of opciones){
    if(!libreParaPro(pid,f,ini,main.dur,excl,main.id)) continue;
    const items=[{servId:main.id, proId:pid, ini:0, dur:main.dur, precio:precioLargo(main,TW.largo,pid), precioEf:precioLargoEf(main,TW.largo,pid)}]; let off=main.dur, ok=true;
    for(const eid of (TW.extras||[])){ const e=serv(eid); const cands=[...prosBaratoTW(eid)].sort((a,b)=>(b.id===pid)-(a.id===pid));
      const q=cands.find(p=>libreParaPro(p.id,f,ini+off,e.dur,excl,eid)); if(!q){ ok=false; break; }
      items.push({servId:eid, proId:q.id, ini:off, dur:e.dur, precio:precioLargo(e,TW.largo,q.id), precioEf:precioLargoEf(e,TW.largo,q.id)}); off+=e.dur; }
    if(ok && ini+off<=CIERRE && cabenSinAsignar(f, items.map(i=>({servId:i.servId, proId:i.proId, a:ini+i.ini, d:i.dur})), excl)) return items;
  }
  return null;
}
function libres(f, excl){ const out=[]; if(parse(f).getDay()===0) return out;
  const paso=pasoGrilla([TW.servId,...(TW.extras||[])]); for(let m=APERTURA; m<CIERRE; m+=paso){ if(f===HOY && m<=NOW_MIN+30) continue; if(planTW(f,m,excl)) out.push(m); } return out; }
/* servicios que se hacen solo un día fijo del mes (ej. depilación: el 3er martes) */
const ORD=["","primer","segundo","tercer","cuarto","último"];
function esDiaDelMes(f, r){ const d=parse(f); if(d.getDay()!==+r.dow) return false; const n=Math.ceil(d.getDate()/7);
  if(+r.n===5){ const sig=new Date(d); sig.setDate(d.getDate()+7); return sig.getMonth()!==d.getMonth(); } return n===+r.n; }
const reglaDia = sid => { const s=serv(sid); return s&&s.soloDia&&s.soloDia.dow!=null&&s.soloDia.n ? s.soloDia : null; };
const diaPermitido = (sid, f) => { const r=reglaDia(sid); return !r || esDiaDelMes(f,r); };
const textoRegla = r => `el ${ORD[r.n]} ${DIAS[r.dow]} de cada mes`;
function fechasRegla(r, desde, cant){ const out=[]; for(let i=0;i<400&&out.length<cant;i++){ const f=addDias(desde,i); if(esDiaDelMes(f,r)) out.push(f); } return out; }
/* horarios cada 30 min; si la cita dura 15 o 45 min (ej. depilación), cada 15 */
const pasoGrilla = ids => ids.some(id=>{ const s=serv(id); return s && s.dur%30!==0; }) ? 15 : 30;
function primerLibre(servId){
  const bak={servId:TW.servId, proId:TW.proId, extras:TW.extras}; TW.servId=servId; TW.proId="cualquiera"; TW.extras=[];
  const rg=reglaDia(servId), fechas=rg?fechasRegla(rg,HOY,6):[...Array(14)].map((_,i)=>addDias(HOY,i));
  let r=null; for(const f of fechas){ if(r) break; const l=libres(f); if(l.length){ const it=planTW(f,l[0]); r={f, m:l[0], pro:pro(it[0].proId)}; } }
  Object.assign(TW,bak); return r;
}
const cuandoTxt = r => r ? `${r.f===HOY?"hoy":r.f===addDias(HOY,1)?"mañana":DIAS[parse(r.f).getDay()]+" "+parse(r.f).getDate()+(diasDesde(r.f)<-6?"/"+(parse(r.f).getMonth()+1):"")} ${hm(r.m)}` : null;
const totalEfTW = () => [TW.servId,...(TW.extras||[])].reduce((a,id)=>a+precioLargoEf(serv(id),TW.largo),0);
const proPrecioTW = id => { const p=proSelTW(id); if(p&&p!=="cualquiera") return p; const it=TW.horas&&TW.horas[id]!=null&&TW.fecha?(itemsHorasTW(TW.fecha)||[]).find(o=>o.servId===id):null; return it?it.proId:null; };
const precioTW = id => { const s=serv(id), p=proPrecioTW(id); return p ? precioLargo(s,TW.largo,p) : Math.min(...prosTW(id).map(q=>precioLargo(s,TW.largo,q.id)).concat(prosTW(id).length?[]:[precioLargo(s,TW.largo)])); };
const totalDesdeTW = () => [TW.servId,...(TW.extras||[])].some(id=>!proPrecioTW(id) && new Set(prosTW(id).map(q=>precioLargo(serv(id),TW.largo,q.id))).size>1);
const totalTW = () => [TW.servId,...(TW.extras||[])].reduce((a,id)=>a+precioTW(id),0);
const durTW = () => [TW.servId,...(TW.extras||[])].reduce((a,id)=>a+serv(id).dur,0);
/* anticipo para reservar online: 15% del precio de lista en todas las reservas (o el % propio del servicio, si tiene uno) */
const SENA_DEF=50;   // anticipo: 50% del precio de la reserva, con tarjeta (como cobra hoy Rock Your Hair)
const pctSena = s => SENA_DEF;
const niftyTW = () => false;   // sin canje Nifty en este salón
const consTW = () => [TW.servId,...(TW.extras||[])].some(id=>serv(id)&&serv(id).consultar);
const SENA_FIJA_DEF=300;   // anticipo fijo de los servicios con valor según diagnóstico
const senaTW = () => Math.round([TW.servId,...(TW.extras||[])].reduce((a,id)=>{ const s=serv(id); return a+(s.consultar?0:precioTW(id)*pctSena(s)/100); },0)/10)*10 + Math.max(0,...[TW.servId,...(TW.extras||[])].map(id=>serv(id)).filter(s=>s&&s.consultar).map(s=>+s.senaFija||SENA_FIJA_DEF));
const pctSenaTW = () => { const ps=[...new Set([TW.servId,...(TW.extras||[])].map(id=>pctSena(serv(id))).filter(Boolean))]; return ps.length===1?ps[0]+"%":"una parte"; };
const nombresTW = () => [TW.servId,...(TW.extras||[])].map(id=>serv(id).nombre).join(" + ");

/* trabajos del salón (fotos de antes y después publicadas) */
function trabajos(){ return todosLosTrabajos().filter(w=>w.visible); }
function verTrabajo(i){
  const w=trabajos().filter(filtroGal)[i]; if(!w) return;
  openModal(`<h3 style="margin-bottom:2px">${esc(serv(w.servId).nombre)}</h3><p class="muted" style="margin:0 0 12px">Por ${pro(w.proId).nombre} · desliza para ver el antes y el después</p>
    ${w.antes?`<div class="cmp" id="cmp"><img src="${w.antes.src}" alt="Antes"><div class="cmp-d" id="cmp-d"><img src="${w.despues.src}" alt="Después"></div><input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después" oninput="$('#cmp-d').style.clipPath='inset(0 0 0 '+this.value+'%)';$('#cmp-l').style.left=this.value+'%'"><div class="cmp-l" id="cmp-l"></div><span class="cmp-a">Antes</span><span class="cmp-b">Después</span></div>`:`<img src="${w.despues.src}" alt="Después" style="width:100%;border-radius:14px">`}
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button><button class="btn dark" onclick="closeModal();elegirServ('${w.servId}','${w.proId}')">Quiero este servicio</button></div>`);
}
const filtroGal = w => (!TW.galServ||w.servId===TW.galServ) && (!TW.galPro||w.proId===TW.galPro);
function galeria(lista, limite){
  return lista.length?`<div class="gal">${lista.slice(0,limite||40).map((w,i)=>`<button class="gal-i" onclick="verTrabajo(${i})"><img src="${w.despues.src}" alt="${esc(serv(w.servId).nombre)}">${w.antes?`<img class="gal-a" src="${w.antes.src}" alt="Antes">`:""}<span>${esc(serv(w.servId).nombre)}<small>${pro(w.proId).nombre}</small></span></button>`).join("")}</div>`:'<p class="muted">Pronto vas a ver trabajos aquí.</p>';
}
function ratingPro(pid){ const r=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="respondida"&&its(t).some(i=>i.proId===pid)); return r.length?{prom:r.reduce((a,t)=>a+t.encuesta.nota,0)/r.length, n:r.length}:null; }
function ratingServ(sid){ const r=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="respondida"&&t.servId===sid); return r.length?{prom:r.reduce((a,t)=>a+t.encuesta.nota,0)/r.length, n:r.length}:null; }
function elegirServ(id, proId, extras){ TW.retiroResp=null; TW.fechaElegida=false; TW.hora=null; TW.horas={}; TW.proPor={}; TW.mes=null; TW.mesElegido=false; TW.servId=id; TW.extras=extras||[]; TW.proId=proId||(permiteCualquiera(id)?"cualquiera":proPrincipal(id)); TW.fecha=TW.acomp?TW.acomp.fecha:null; if(TW.acomp){ TW.fechaElegida=true; TW.acompHora=true; } if(serv(id).escala&&!TW.largo) TW.largo="medio"; TW.paso="armar"; render(); window.scrollTo(0,0); }
/* varios servicios en un misma cita */
function conTW(cambios, fn){ const bak={servId:TW.servId, extras:TW.extras, proId:TW.proId}; Object.assign(TW,cambios); try{ return fn(); } finally{ Object.assign(TW,bak); } }
const libresSoloTW = (id, f) => conTW({servId:id, extras:[], proId:(TW.servId===id?TW.proId:(permiteCualquiera(id)?"cualquiera":proPrincipal(id)))}, ()=>libres(f).length>0);
/* extras de uñas: retiro de capping/esculpidas (sin cargo si se las hizo en CMG) y decoración */
const extraServ = k => S.servicios.find(x=>x.extra===k);
const esRetiro = id => { const x=serv(id); return !!x && (x.extra==="retiro"||x.extra==="retiroCMG"); };
const esCapping = id => { const x=serv(id); return !!x && !x.soloExtra && /capping|kapping|esculpid/i.test(x.nombre); };
const svcsTW = () => [TW.servId,...(TW.extras||[])].filter(id=>!esRetiro(id));
const capTW = () => svcsTW().find(esCapping);
const retiroTW = () => (TW.extras||[]).find(esRetiro);
const durServTW = sid => (serv(sid)||{}).dur + (sid===capTW() && retiroTW() ? serv(retiroTW()).dur : 0);
function elegirRetiroTW(resp){ TW.extras=(TW.extras||[]).filter(id=>!esRetiro(id)); TW.retiroResp=resp;
  const r=resp==="otro"?extraServ("retiro"):resp==="cmg"?extraServ("retiroCMG"):null; if(r) TW.extras.push(r.id);
  const c=capTW(); if(c&&TW.horas) delete TW.horas[c]; render(); }
function bloqueRetiroTW(){ const c=capTW(), ro=extraServ("retiro"), rc=extraServ("retiroCMG"); if(!c||!ro||!rc) return "";
  const r=TW.retiroResp||(retiroTW()?(serv(retiroTW()).extra==="retiro"?"otro":"cmg"):null);
  return `<div class="pb-blk"><label>¿Tienes uñas puestas (capping o esculpidas)?</label><div class="pb-chips">
    <button class="${r==="no"?"on":""}" onclick="elegirRetiroTW('no')">No</button>
    <button class="${r==="cmg"?"on":""}" onclick="elegirRetiroTW('cmg')">Sí, me las hice en CMG <small>(retiro sin cargo)</small></button>
    <button class="${r==="otro"?"on":""}" onclick="elegirRetiroTW('otro')">Sí, de otro salón <small>(+${fmt(ro.precio).replace("$ ","$")}, ${ro.dur} min)</small></button></div>
    ${r&&r!=="no"?`<p class="muted" style="margin:6px 0 0;font-size:13px">Sumamos ${ro.dur} minutos antes de tu ${esc(serv(c).nombre.toLowerCase())} para el retiro.</p>`:""}</div>`; }
/* turnero: cada servicio con su propio horario dentro del mismo día */
const proSelTW = sid => sid===TW.servId ? TW.proId : ((TW.proPor||{})[sid] || (permiteCualquiera(sid)?"cualquiera":proPrincipal(sid)));
function setProTW(sid,p){ if(sid===TW.servId) TW.proId=p; else { TW.proPor=TW.proPor||{}; TW.proPor[sid]=p; } delete TW.horas[sid]; render(); }
const libresMainTW = (f,excl) => conTW({extras:[]}, ()=>libres(f,excl));
const ordenHorasTW = () => svcsTW().filter(id=>TW.horas&&TW.horas[id]!=null).sort((a,b)=>TW.horas[a]-TW.horas[b]);
/* arma los ítems de los servicios con horario elegido (menos "sin"), asignando profesional a cada uno */
function itemsHorasTW(f, sin, excl){
  const out=[];
  for(const id of svcsTW()){ if(id===sin || !TW.horas || TW.horas[id]==null) continue;
    const m=TW.horas[id], dur=durServTW(id), ps=proSelTW(id), ops=ps&&ps!=="cualquiera"?[ps]:prosBaratoTW(id).map(p=>p.id);
    const pid=ops.find(p=>libreParaPro(p,f,m,dur,excl,id) && !out.some(o=>o.proId===p && o.a<m+dur && m<o.a+o.d));
    if(!pid) return null;
    out.push({servId:id, proId:pid, a:m, d:dur}); }
  return out;
}
/* horarios posibles para un servicio ese día, sin pisarse con los otros servicios ya elegidos */
function slotsServTW(sid, f, excl){
  const x0=serv(sid), out=[]; if(!x0 || parse(f).getDay()===0 || !diaPermitido(sid,f)) return out;
  const x={...x0, dur:durServTW(sid)};
  const otros=itemsHorasTW(f, sid, excl); if(!otros) return out;
  const ps=proSelTW(sid), ops=ps&&ps!=="cualquiera"?[ps]:prosBaratoTW(sid).map(p=>p.id), paso=pasoGrilla([sid]);
  for(let m=APERTURA; m+x.dur<=CIERRE; m+=paso){
    if(f===HOY && m<=NOW_MIN+30) continue;
    // se puede hacer en simultáneo con otro servicio, siempre que sea otra profesional
    const pid=ops.find(p=>libreParaPro(p,f,m,x.dur,excl,sid) && !otros.some(o=>o.proId===p && o.a<m+x.dur && m<o.a+o.d)); if(!pid) continue;
    if(!cabenSinAsignar(f, [...otros.map(o=>({servId:o.servId,proId:o.proId,a:o.a,d:o.d})), {servId:sid,proId:pid,a:m,d:x.dur}], excl)) continue;
    out.push(m); }
  return out;
}
function validarHorasTW(){ TW.horas=TW.horas||{}; for(const id of Object.keys(TW.horas)){ if(!svcsTW().includes(id) || !slotsServTW(id,TW.fecha).includes(TW.horas[id])) delete TW.horas[id]; } }
/* si el servicio anterior ya tiene horario, propone el siguiente justo a continuación (se puede cambiar) */
function encadenarTW(){ const l=svcsTW();
  for(let i=1;i<l.length;i++){ const id=l[i], prev=l[i-1]; if(TW.horas[id]!=null || TW.horas[prev]==null) continue;
    const sl=slotsServTW(id,TW.fecha), ini=TW.horas[prev], fin=ini+durServTW(prev);
    // de otro rubro (ej. uñas mientras le hacen el cabello): a la misma hora si hay lugar; si no, a continuación
    if(areaDe(id)!==areaDe(prev) && sl.includes(ini)) TW.horas[id]=ini; else if(sl.includes(fin)) TW.horas[id]=fin; } }
function elegirHoraTW(sid,m){ TW.horas=TW.horas||{}; TW.horas[sid]=m; encadenarTW(); render();
  setTimeout(()=>{ const sig=svcsTW().find(id=>TW.horas[id]==null); const el=document.querySelector(sig?`[data-sv="${sig}"]`:'.tw-hsel'); el&&el.scrollIntoView({behavior:'smooth',block:'center'}); },50); }
function proximoDiaServTW(sid){ const rg=reglaDia(sid), base=TW.fecha>HOY?TW.fecha:HOY;
  const fechas=rg?fechasRegla(rg,addDias(base,1),12):[...Array(120)].map((_,i)=>addDias(base,i+1)).filter(f=>parse(f).getDay()!==0);
  const bak=TW.horas; TW.horas={}; try{ return fechas.find(f=>slotsServTW(sid,f).length)||null; } finally{ TW.horas=bak; } }
function irDiaTW(f){ TW.fecha=f; TW.fechaElegida=true; TW.horas={}; render(); }
function bloqueServTW(sid, ix, total){
  const x=serv(sid), ps=prosTW(sid), cual=permiteCualquiera(sid), sel=proSelTW(sid), sl=slotsServTW(sid,TW.fecha), h=TW.horas[sid];
  const titulo=total>1?`${ix+1}. ${esc(x.nombre)}`:"Horario";
  let cont;
  if(sl.length) cont=`<div class="slots">${sl.map(m=>`<button class="slot ${m===h?"sel":""}" onclick="elegirHoraTW('${sid}',${m})">${hm(m)}</button>`).join("")}</div>`;
  else { const px=proximoDiaServTW(sid);
    cont=`<div class="pb-aviso tw-sinlugar"><b>Este día no hay lugar para ${esc(x.nombre.toLowerCase())}.</b>${px?`<br>El próximo día con lugar es el <b>${DIAS[parse(px).getDay()]} ${parse(px).getDate()}/${parse(px).getMonth()+1}</b>.`:""}</div>
      <div class="tw-sinlugar-b">${px?`<button class="btn sm" onclick="irDiaTW('${px}')">Ver el ${DIAS[parse(px).getDay()]} ${parse(px).getDate()}/${parse(px).getMonth()+1}</button>`:""}${total>1?`<button class="btn sm" onclick="quitarServTW('${sid}')">Sacarlo de esta reserva</button>`:""}</div>`; }
  return `<div class="pb-blk tw-sv" data-sv="${sid}"><label>${titulo}${total>1?` <small>${durTxt(x.dur)}</small>`:""}${h!=null?` <em class="tw-sv-ok">${hm(h)} h ✓</em>`:""}</label>
    ${ps.length>1?`<div class="pb-pros2 tw-sv-pro">${ps.map(p=>{ const r=ratingPro(p.id); return `<button class="pb-pro2 ${sel===p.id?"on":""}" onclick="setProTW('${sid}','${p.id}')">${avHTML(p,"pb-av")}<b>${esc(p.nombre)}</b><small>${esc(rolTW(p))}</small>${r?`<span class="est">${estrellas(Math.round(r.prom))}</span>`:""}${cobraDistinto(x)&&x.precio!==0?`<em class="pb-pro-precio">${fmt(precioLargo(x,TW.largo,p.id))}</em>`:""}</button>`; }).join("")}${cual?`<button class="pb-pro2 ${sel==="cualquiera"?"on":""}" onclick="setProTW('${sid}','cualquiera')"><span class="pb-av pb-av-any" aria-hidden="true">✦</span><b>Cualquiera</b><small>La primera libre</small>${cobraDistinto(x)&&x.precio!==0?`<em class="pb-pro-precio">desde ${fmt(Math.min(...ps.map(p=>precioLargo(x,TW.largo,p.id))))}</em>`:""}</button>`:""}</div>`:(ps.length===1?`<p class="muted tw-sv-con">Con ${esc(ps[0].nombre)}</p>`:"")}
    ${cont}</div>`;
}
function continuarTW(){
  const items=itemsHorasTW(TW.fecha);
  if(!items || items.length!==svcsTW().length){ toast("Elige un horario para cada servicio."); return; }
  TW.hora=hm(Math.min(...items.map(i=>i.a))); TW.paso="datos"; render(); window.scrollTo(0,0);
}
/* ítems finales de la cita a partir de los horarios elegidos por servicio */
function planHorasTW(){
  const it=itemsHorasTW(TW.fecha); if(!it || it.length!==svcsTW().length) return null;
  if(!cabenSinAsignar(TW.fecha, it.map(o=>({servId:o.servId,proId:o.proId,a:o.a,d:o.d})))) return null;
  const ini=Math.min(...it.map(o=>o.a));
  const r=retiroTW();
  return it.sort((a,b)=>a.a-b.a).flatMap(o=>{ const x=serv(o.servId);
    if(r && o.servId===capTW()){ const rx=serv(r); return [{servId:r, proId:o.proId, ini:o.a-ini, dur:rx.dur, precio:rx.precio, precioEf:precioLargoEf(rx)}, {servId:o.servId, proId:o.proId, ini:o.a-ini+rx.dur, dur:x.dur, precio:precioLargo(x,TW.largo,o.proId), precioEf:precioLargoEf(x,TW.largo,o.proId)}]; }
    return [{servId:o.servId, proId:o.proId, ini:o.a-ini, dur:o.d, precio:precioLargo(x,TW.largo,o.proId), precioEf:precioLargoEf(x,TW.largo,o.proId)}]; });
}
// Turnero: días del mes elegido (se puede navegar hasta 12 meses adelante)
const MESES_TW=12;
function diasMesTW(mes){ const [y,m]=mes.split("-").map(Number), ult=new Date(y,m,0).getDate(), out=[];
  for(let d=1;d<=ult;d++){ const f=`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`; if(f>=HOY && parse(f).getDay()!==0) out.push(f); } return out; }
function mesMasTW(mes,n){ const [y,m]=mes.split("-").map(Number), d=new Date(y,m-1+n,1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }
function diasTW(rg,excl){
  if(rg) return fechasRegla(rg,HOY,12);
  const m0=HOY.slice(0,7), mMax=mesMasTW(m0,MESES_TW-1);
  if(TW.fecha && TW.fechaElegida) TW.mes=TW.fecha.slice(0,7);
  if(!TW.mes || TW.mes<m0 || TW.mes>mMax){ TW.mes=(TW.fecha&&TW.fecha>=HOY?TW.fecha:HOY).slice(0,7); TW.mesElegido=false; }
  if(TW.mes<m0) TW.mes=m0;
  // si el mes actual ya no tiene lugar y la clienta no eligió mes, mostramos el próximo con lugar
  if(!TW.mesElegido && !TW.fechaElegida){ for(let i=0;i<3;i++){ if(diasMesTW(TW.mes).some(f=>libresMainTW(f,excl).length)) break; const nx=mesMasTW(TW.mes,1); if(nx>mMax) break; TW.mes=nx; } }
  return diasMesTW(TW.mes);
}
function navMesTW(rg){ if(rg) return ""; const m0=HOY.slice(0,7), [y,m]=TW.mes.split("-").map(Number);
  return `<div class="tw-mes"><button aria-label="Mes anterior" ${TW.mes<=m0?"disabled":""} onclick="mesTW(-1)">‹</button><b>${cap(MESES[m-1])} ${y}</b><button aria-label="Mes siguiente" ${TW.mes>=mesMasTW(m0,MESES_TW-1)?"disabled":""} onclick="mesTW(1)">›</button></div>`; }
function mesTW(n){ TW.hora=null; TW.horas={}; TW.mes=mesMasTW(TW.mes,n); TW.mesElegido=true; TW.fecha=null; TW.fechaElegida=false; render(); }
function proximoJuntoTW(dias){ const rg=[TW.servId,...(TW.extras||[])].map(reglaDia).find(Boolean);
  const fechas=rg?fechasRegla(rg,HOY,6):[...Array(120)].map((_,i)=>addDias(HOY,i)).filter(f=>parse(f).getDay()!==0);
  for(const f of fechas){ const l=libres(f); if(l.length) return {f, m:l[0]}; } return null; }
function soloServTW(id){ const pid=TW.servId===id?TW.proId:(permiteCualquiera(id)?"cualquiera":proPrincipal(id)); TW.servId=id; TW.extras=[]; TW.proId=pid; TW.fechaElegida=true; render(); toast("Reserva esto ahora y el resto en otra cita"); }
function quitarServTW(id){
  TW.horas=TW.horas||{}; delete TW.horas[id];
  if(id===TW.servId){ if(!(TW.extras||[]).length){ TW.paso="inicio"; render(); return; }
    const nx=TW.extras[0], p=proSelTW(nx); TW.servId=TW.extras.shift(); TW.proId=p; }
  else TW.extras=(TW.extras||[]).filter(e=>e!==id);
  if(Object.keys(TW.horas).length) TW.fechaElegida=true; else TW.fecha=null; render();
}
function agregarServTW(q){
  const ya=[TW.servId,...(TW.extras||[])], ql=sinTilde(q||"");
  const disp=S.servicios.filter(x=>!x.soloExtra && prosPara(x.id).length && !ya.includes(x.id) && (!ql||sinTilde(x.nombre+" "+catDe(x)).includes(ql)));
  const grupos=GRUPOS_TW.map(g=>[g, disp.filter(x=>grupoCat(catDe(x))===g)]).filter(([,l])=>l.length);
  openModal(`<h3>Agregar otro servicio</h3>
    <div class="pb-buscar" style="margin-bottom:10px"><input id="tw-add-q" type="search" placeholder="Busca un servicio" value="${esc(q||"")}" oninput="clearTimeout(window._taq);window._taq=setTimeout(()=>{const v=this.value;agregarServTW(v);const i=$('#tw-add-q');i.focus();i.setSelectionRange(v.length,v.length)},200)"></div>
    <div class="tw-add">${grupos.map(([g,l])=>`<div class="tw-add-g">${esc(g)}</div>${l.map(x=>`<button class="tw-add-i" onclick="TW.extras=[...(TW.extras||[]),'${x.id}'];TW.horas=TW.horas||{};if(Object.keys(TW.horas).length){TW.fechaElegida=true;encadenarTW()}else TW.fecha=null;closeModal();render();setTimeout(()=>{const e=document.querySelector('[data-sv=&quot;${x.id}&quot;]');e&&e.scrollIntoView({behavior:'smooth',block:'center'})},60)"><span><b>${esc(x.nombre)}</b><small>${esc(x.zona||catDe(x))} · ${durTxt(x.dur)}</small></span><em>${x.consultar?"Valor según diagnóstico":x.precio===0?"Sin cargo":fmt(listaMin(x))}</em></button>`).join("")}`).join("")||'<p class="muted">No encontramos ese servicio.</p>'}</div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
function sigExtras(){ TW.paso = TW.proId ? "hora" : "pro"; render(); window.scrollTo(0,0); }

/* clienta que vuelve */
function buscarClienta(){
  const d=($("#tw-q").value||"").replace(/\D/g,""); if(d.length<8) return toast("Escribe tu WhatsApp con código de área");
  const c=S.clientes.find(x=>x.tel.endsWith(d.slice(-8)));
  if(!c){ TW.noEncontrada=true; render(); return; }
  TW.cli=c.id; TW.noEncontrada=false; render();
}
/* para el turnero: cuenta como visita lo cobrado y lo que falta cobrar (ya vino), y reconoce a la clienta por nombre o por WhatsApp */
function ultimaVisitaTW(c){ return S.turnos.filter(t=>(t.cliente===c.nombre||(c.tel&&t.tel===c.tel))&&(t.estado==="realizado"||t.estado==="porcobrar")).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0]; }
function ultimaVisita(c){ return S.turnos.filter(t=>t.cliente===c.nombre&&t.estado==="realizado").sort((a,b)=>b.fecha.localeCompare(a.fecha))[0]; }
/* aviso de cuándo volver: si ya pasó el tiempo de retoque de su último servicio, se lo ofrecemos al entrar */
function retoqueCli(c){
  const vis=S.turnos.filter(t=>t.cliente===c.nombre&&t.estado==="realizado").sort((a,b)=>b.fecha.localeCompare(a.fecha));
  if(!vis.length) return null;
  const prox=S.turnos.some(t=>t.cliente===c.nombre&&t.fecha>=HOY&&(t.estado==="pendiente"||t.estado==="confirmado"));
  const r=retoqueDe({prox, dias:diasDesde(vis[0].fecha), visitas:vis}); if(!r||!prosPara(r.serv.id).length) return null;
  const t=vis.find(v=>its(v).some(i=>i.servId===r.serv.id)); return {...r, t};
}
function retocar(sid, tid){
  const t=S.turnos.find(x=>x.id===tid), i=t&&its(t).find(x=>x.servId===sid);
  TW.largo=(t&&t.largo)||null; elegirServ(sid, i&&i.proId&&i.proId!==SIN&&prosPara(sid).some(p=>p.id===i.proId)?i.proId:undefined);
}
/* reservar también para quien viene con ella: mismo día, horario cercano, con los datos de la otra persona */
function reservarAcomp(){
  const t=TW.ultimo; if(!t) return;
  TW.acomp={fecha:t.fecha, hora:t.hora, quien:t.cliente.split(" ")[0], tel:t.tel};
  TW.cli=null; TW.servId=null; TW.extras=[]; TW.largo=null; TW.horas={}; TW.proPor={}; TW.paso="inicio"; render(); window.scrollTo(0,0);
}
function cancelarAcomp(){ TW.acomp=null; TW.paso="inicio"; render(); window.scrollTo(0,0); }
const bannerAcomp = () => TW.acomp&&TW.paso!=="listo" ? `<div class="pb-acomp-b"><div><b>Reservando para quien viene con ${esc(TW.acomp.quien)}</b><small>${cap(fechaLarga(TW.acomp.fecha))}, cerca de las ${TW.acomp.hora} h. Cada cita lleva su anticipo.</small></div><button class="back" style="margin:0" onclick="cancelarAcomp()">Cancelar</button></div>` : "";
function repetir(){
  const c=S.clientes.find(x=>x.id===TW.cli), u=ultimaVisita(c); if(!u) return;
  const l=its(u); TW.servId=l[0].servId; TW.proId=l[0].proId; TW.extras=l.slice(1).map(i=>i.servId).filter(id=>id!==TW.servId); TW.largo=u.largo||(serv(TW.servId).escala?"medio":null); TW.fecha=null; TW.horas={}; TW.proPor={}; TW.paso="armar"; render(); window.scrollTo(0,0);
}

/* recomendador */
const OBJ=[["color","Cambiar de color"],["luz","Iluminar o aclarar"],["canas","Cubrir canas"],["liso","Alisar o sacar frizz"],["hidratar","Hidratar y reparar"],["corte","Cortar o renovar"]];
const HOYP=[["natural","Natural, sin químicos"],["color","Con color"],["deco","Con mechas o decoloración"],["alisado","Con alisado o keratina"]];
function recomendar(){
  const q=TW.quiz||{}, o=q.obj||[]; const map={color:"color", luz:"balayage", canas:"raiz", liso:"antifrizz", hidratar:"av_botanical", corte:"corte_m"};
  const orden=["balayage","color","raiz","antifrizz","corte_m","av_botanical"];
  let ids=[...new Set(o.map(k=>map[k]))];
  if(ids.includes("balayage")&&ids.includes("color")&&!o.includes("canas")) ids=ids.filter(x=>x!=="color");
  if(ids.includes("antifrizz")&&(ids.includes("balayage")||ids.includes("color"))&&ids.length>1){ ids=ids.filter(x=>x!=="antifrizz"); var notaA="El alisado conviene hacerlo en otra cita, unas semanas después del color."; }
  ids.sort((a,b)=>orden.indexOf(a)-orden.indexOf(b));
  const quim=o.some(k=>["color","luz","liso"].includes(k));
  const diag = !!serv("diag") && (q.hoy==="deco"&&quim || q.hoy==="alisado"&&o.includes("luz"));
  const nota = diag ? "Por cómo está tu cabello hoy, te recomendamos que primero te veamos en una consulta sin cargo para elegir la mejor fórmula." : (typeof notaA!=="undefined"?notaA:null);
  return {ids, diag, nota};
}
function recomendarViejo(){
  const q=TW.quiz||{}; const map={color:"color", luz:"balayage", canas:"raiz", liso:"antifrizz", hidratar:"av_botanical", corte:"corte_m"};
  let id=map[q.obj], alt=null, nota=null;
  if(q.obj==="luz") alt="reflejos";
  if(q.obj==="color" && q.hoy==="deco"){ nota="Como tienes decoloración, lo ideal es que primero te veamos para elegir la mejor fórmula."; alt="diag"; }
  if(q.obj==="liso" && (q.hoy==="deco")){ nota="Sobre pelo decolorado el alisado necesita un diagnóstico previo para cuidar la fibra."; alt="diag"; }
  if(q.obj==="luz" && q.hoy==="alisado"){ nota="Con alisado reciente conviene esperar unas semanas o hacer primero un diagnóstico."; alt="diag"; }
  return {id, alt, nota};
}

/* mi cita */
function horasHasta(t){ return (parse(t.fecha).getTime()+mins(t.hora)*60000 - (parse(HOY).getTime()+NOW_MIN*60000))/3600000; }
function misTurnosTW(){
  const mis=(TW.mis||[]).filter(t=>t.estado!=="cancelado"), ids=new Set(mis.map(t=>t.id)), ext=(TW.prox||[]).filter(t=>!ids.has(t.id)), todos=[...mis,...ext];
  if(!todos.length) return "";
  const corta=f=>{ const d=parse(f); return cap(DIAS[d.getDay()]).slice(0,3)+" "+d.getDate()+" "+MESES[d.getMonth()].slice(0,3); };
  const nom=((S.clientes.find(c=>c.id===TW.cli)||{}).nombre||"");
  const fila=t=>{ const ver=t.token, conf=t.estado==="confirmado", sv=t.sena&&+t.sena.monto>0?(t.sena.pagada?"anticipo ✓":"anticipo en verificación"):"";
    return `<div class="pb-mt"><div class="pb-mt-i"><b>${nombresServ(t)}</b><small>${corta(t.fecha)} · ${t.hora} h · ${conf?"confirmado":"pendiente"}${sv?" · "+sv:""}</small></div>`+
      (ver?`<button class="btn sm" onclick="cargarMiTurno('${t.token}')">Ver / cambiar</button>`:`<a class="btn sm" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(CMG_WA,`Hola! Soy ${nom}. Quiero cambiar o cancelar mi cita de ${nombresServ(t)} del ${fechaLarga(t.fecha)} a las ${t.hora} h.${t.codigo?" Código: "+t.codigo:""}`)}">Cambiar por WhatsApp</a>`)+`</div>`; };
  const p=todos.slice().sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))[0];
  return `<details class="pb-mis"><summary><b>Mis citas (${todos.length})</b><small>Próximo: ${corta(p.fecha)} · ${p.hora} h</small></summary>${todos.map(fila).join("")}</details>`;
}
const senaTxtT = t => { if(!t.sena||!(+t.sena.monto>0)) return ""; const sn=t.sena, est=sn.pagada?(sn.medio==="Crédito a favor"?"pagada con tu crédito a favor":"acreditada"):sn.estado==="rechazada"?"no pudimos verificarla":"comprobante recibido, la estamos verificando"; return `Anticipo ${fmt(sn.monto)}: ${est}`; };
const senaBoxT = t => { const x=senaTxtT(t); if(!x||t.estado==="cancelado") return ""; const sn=t.sena; return `<div class="pb-aviso"><b>Tu anticipo</b><br>${fmt(sn.monto)} · ${sn.pagada?"✓ acreditada":sn.estado==="rechazada"?"no verificada":"comprobante recibido, en verificación"}${sn.medio?" · "+esc(sn.medio.toLowerCase()):""}${sn.fecha?" · "+fechaLarga(sn.fecha):""}${codigoReserva(t)?`<br><small>Código de reserva: ${codigoReserva(t)}. Guarda esta pantalla como constancia.</small>`:""}</div>`; };
function gcalLink(t){ const d=t.fecha.replace(/-/g,""), a=t.hora.replace(":","")+"00", b=hm(mins(t.hora)+t.dur).replace(":","")+"00";
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent("Cita en "+SALON.completo+": "+nombresServ(t))+"&dates="+d+"T"+a+"/"+d+"T"+b+"&ctz="+SALON.tz+"&location="+encodeURIComponent(SALON.dirLarga)+"&details="+encodeURIComponent("Con "+nombresPros(t)+". Precio aproximado "+fmt(t.precio)+"."+(senaTxtT(t)?" "+senaTxtT(t)+".":"")+(codigoReserva(t)?" Código de reserva: "+codigoReserva(t)+".":"")); }
function guardarMiTel(){
  const nv=telAR($("#mt-t").value); if(!nv) return $("#err").textContent=ERR_TEL;
  const t=S.turnos.find(x=>x.id===TW.mt); t.telNuevo=nv; t.telFin=nv.slice(-4); t.telOk=true; TW.editTel=false; render(); toast("¡Listo! Corregimos tu WhatsApp");
}
function cancelarMiTurno(){
  const t=S.turnos.find(x=>x.id===TW.mt); if(horasHasta(t)<CANCELA_HORAS) return;
  t.estado="cancelado"; if(t.sena&&t.sena.pagada){ const c=cliDe(t); if(c){ c.credito=(c.credito||0)+t.sena.monto; } }
  TW.paso="miturno"; render(); toast("Cita cancelada");
}
function reprogMiTurno(m){
  const t=S.turnos.find(x=>x.id===TW.mt); t.fecha=TW.fecha; t.hora=hm(m); TW.paso="miturno"; S._tv=(S._tv||0)+1; render(); window.scrollTo(0,0); toast("Listo, cambiaste tu cita");
}

/* regalo (gift card) */
function codigoGC(){ const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s=SALON.codigo+"-"; for(let i=0;i<5;i++) s+=a[Math.floor(Math.random()*a.length)]; return s; }
function enviarRegalo(){
  const g=TW.gc, tj=leerTarjetaTW(); if(tj.error) return $("#err").textContent=tj.error;
  TW.paso="procesando"; render(); window.scrollTo(0,0);
  cobrarAnticipo(g.monto, tj, {fecha:HOY, hora:"", items:[]}).then(r=>{
    S.giftcards.push({id:uid("gc"), codigo:codigoGC(), monto:g.monto, saldo:g.monto, servId:g.servId||null, de:g.de, para:g.para, mensaje:g.mensaje, tel:g.tel, estado:"activa", medio:ONLINE, aut:r.aut, tarjeta:r.tarjeta, fecha:HOY, cobrada:HOY});
    TW.gcOk=S.giftcards[S.giftcards.length-1]; TW.tcnum=TW.tcv=TW.tcc=TW.tcn=null; TW.paso="regalook"; render(); window.scrollTo(0,0);
  }).catch(e=>{ TW.paso="regalopago"; render(); setTimeout(()=>{ const x=$("#err"); if(x) x.textContent=(e&&e.message)||"El banco no aprobó el pago."; },0); });
}
function tarjetaGC(g){ return `<div class="gc"><div class="gc-top"><b>${SALON.nombre}</b><span>gift card</span></div><div class="gc-m">${g.servId?esc(serv(g.servId).nombre):fmt(g.monto)}</div><div class="gc-p">Para ${esc(g.para)}${g.de?`, de ${esc(g.de)}`:""}</div>${g.mensaje?`<div class="gc-msg">"${esc(g.mensaje)}"</div>`:""}<div class="gc-c">${g.codigo||"CMG-·····"}</div></div>`; }

/* el botón "atrás" del celular o del navegador vuelve al paso anterior del turnero */
let _twPila=[], _twPrev="inicio", _twPop=false;
function twHistoria(){
  if(window.MODO==="sistema") return;
  const pop=_twPop; _twPop=false;
  if(TW.paso!==_twPrev){ if(!pop){ _twPila.push(_twPrev); try{ history.pushState({tw:1},""); }catch(e){} } _twPrev=TW.paso; }
}
addEventListener("popstate",()=>{ if(window.MODO==="sistema"||!_twPila.length||S.view!=="turnero") return; _twPop=true; TW.paso=_twPila.pop(); render(); window.scrollTo(0,0); });
/* portada del turnero: como sus posts de Instagram (AGENDA más fácil, RÁPIDO) */
function heroTW(){
  const fotos=[["Cortes","Corte en capas","corte"],["Color","Color cobrizo","color"],["Peinados","Peinados","peinado"],["Color","Balayage","balayage","balayage"],["Cortes","Fleco","fleco","fleco"],["Tratamientos","Tratamientos","tratamiento"]].filter(([c,t,f,id])=>id?serv(id)&&prosPara(id).length:S.servicios.some(x=>catDe(x)===c&&prosPara(x.id).length));
  const libres=["corte_h","corte_m","balayage","barba"].filter(id=>serv(id)&&prosPara(id).length).map(id=>({id, r:primerLibre(id)})).filter(x=>x.r);
  return `<header class="pb-hero rh-hero" style="--foto:url('${FOTOS_SERV.salon}')">
    <div class="rh-top"><div class="pb-logo">${LOGO_HTML}</div><a class="rh-tel" href="${SALON.mapa}" target="_blank" rel="noopener">${esc(SALON.dir||SALON.dirLarga)}</a></div>
    <div class="rh-centro">
      <h1 class="rh-h">Don't be shy…<br>be a rockstar!</h1>
      <p class="rh-sub">Estudio privado de peluquería en la Condesa. Reserva tu cita aquí mismo, sin crear cuenta.</p>
      <p class="rh-firma">Rock Your Hair Studio</p>
      <button class="rh-cta" onclick="document.querySelector('.pb-sec-serv').scrollIntoView({behavior:'smooth',block:'start'})">Reservar cita</button>
    </div>
  </header>
  ${libres.length?`<section class="rh-libres"><h2>Próximos lugares libres</h2><div>${libres.map(x=>`<button onclick="elegirServ('${x.id}')"><span>${esc(serv(x.id).nombre)}</span><em>${cuandoTxt(x.r)} h · ${esc(x.r.pro.nombre.split(" ")[0])}</em></button>`).join("")}</div></section>`:""}
  ${fotos.length?`<section class="rh-fotos"><h2>Servicios</h2><div>${fotos.map(([c,t,f,id])=>`<button onclick="${id?`elegirServ('${id}')`:`TW.grupo='Cabello';TW.catAb='${c}';render();document.querySelector('.pb-sec-serv').scrollIntoView({behavior:'smooth',block:'start'})`}"><b>${t}</b><img src="${FOTOS_SERV[f]}" alt="${esc(t)} en Rock Your Hair" loading="lazy"></button>`).join("")}</div></section>`:""}
  <section class="crm-video"><video src="${CAROL_VIDEO}" poster="${CAROL_POSTER}" controls playsinline preload="metadata" aria-label="Video de presentación de Carolina"></video>
    <div><i class="rl-iso crm-video-iso" aria-hidden="true"></i><h2>Conoce a Carolina de Rock Your Hair</h2><p>Es nuestra asesora virtual: te recomienda el servicio ideal para tu cabello, evalúa tu caso con una foto, te busca lugar y te deja la cita reservada. Está disponible las 24 horas, todos los días.</p>
    <button class="rh-cta" onclick="const f=CRM_G().front||(carolPinta(),CRM_G().front);f.open=true;f.teaser=false;carolPinta()"><img src="${CAROL_AV}" alt="">Habla con Carolina</button></div></section>`;
}
function turnero(){
  twHistoria();
  const s = TW.servId ? serv(TW.servId) : null;
  const cli = TW.cli ? S.clientes.find(x=>x.id===TW.cli) : null;
  const pasos = ["armar","datos"];
  const pasoN = pasos.indexOf(TW.paso)+1;
  const trab = trabajos();
  let body="";
  if(TW.paso==="inicio"){
    const disp=S.servicios.filter(x=>!x.soloExtra && prosPara(x.id).length);
    const grupos=GRUPOS_TW.filter(g=>disp.some(x=>grupoCat(catDe(x))===g));
    if(!grupos.includes(TW.grupo)) TW.grupo=grupos[0];
    const lista=disp.filter(x=>grupoCat(catDe(x))===TW.grupo), catsG=ordenarCats([...new Set(lista.map(catDe))]);
    const pros=S.personal.filter(p=>p.servs.length && p.id!=="sol");
    const u = cli && ultimaVisita(cli);
    body=`
    <nav class="pb-atajos" aria-label="Accesos rápidos">${S.personal.some(p=>p.servs.length&&p.id!=="equipo")?`<button onclick="document.querySelector('.pb-team').scrollIntoView({behavior:'smooth'})">Nuestro equipo</button>`:""}<button onclick="document.querySelector('.pb-regalo').scrollIntoView({behavior:'smooth'})">Gift cards</button><button onclick="document.querySelector('.pb-info').scrollIntoView({behavior:'smooth'})">Antes de venir</button></nav>
    <div class="pb-main">${trab.length?`<section class="pb-sec-trab"><h2>Nuestros trabajos</h2>
      <div class="pb-cats">${[["", "Todos"],...[...new Set(trab.map(w=>w.servId))].map(id=>[id,serv(id).nombre])].map(([id,l])=>`<button class="${(TW.galServ||"")===id&&!TW.galPro?"on":""}" onclick="TW.galServ='${id}';TW.galPro=null;render()">${esc(l)}</button>`).join("")}</div>
      ${galeria(trab.filter(filtroGal),12)}</section>`:""}
    <section class="pb-sec-serv"><h2>Elige tu servicio</h2>
      <div class="pb-buscar"><input id="tw-buscar" type="search" inputmode="search" autocomplete="off" placeholder="Busca un servicio (ej: keratina, balayage)" value="${esc(TW.q||"")}" oninput="buscarServTW(this.value)" aria-label="Buscar servicio"></div>
      <div id="tw-res"></div>
      <div id="tw-nav">
      ${grupos.length>1?`<div class="pb-grupos">${grupos.map(g=>{ const n=disp.filter(x=>grupoCat(catDe(x))===g).length; return `<button class="${TW.grupo===g?"on":""}" onclick="TW.grupo='${g}';TW.catAb=null;render()"><span class="pb-g-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONOS_TW[g]||""}</svg></span><b>${g}</b><small>${n} ${n===1?"servicio":"servicios"}</small></button>`; }).join("")}</div>`:""}
      ${catsG.length>1||lista.some(x=>x.zona)?`<div class="pb-acc">${catsG.map(c=>{ const ls=lista.filter(x=>catDe(x)===c), ab=TW.catAb===c, min=Math.min(...ls.map(listaMin).filter(v=>v>0));
        return `<div class="pb-acc-cat ${ab?"open":""}"><button class="pb-acc-h" data-c="${esc(c)}" aria-expanded="${ab}" onclick="TW.catAb=TW.catAb===this.dataset.c?null:this.dataset.c;render();if(TW.catAb)this.closest&&document.querySelector('.pb-acc-cat.open')?.scrollIntoView({block:'nearest',behavior:'smooth'})">${FOTO_CAT[c]?`<img class="pb-acc-img" src="${FOTOS_SERV[FOTO_CAT[c]]}" alt="" loading="lazy">`:""}<span><b>${esc(c)}</b><small>${ls.length} ${ls.length===1?"servicio":"servicios"}</small></span>${isFinite(min)?`<em class="pb-acc-pr">desde ${fmt(min)}</em>`:""}<i aria-hidden="true">›</i></button>${ab?listaZonasTW(ls):""}</div>`; }).join("")}</div>`
        :listaZonasTW(lista)}
      </div>
      <p class="pb-aviso">${TW.grupo==="Peluquería"?"Los precios son aproximados. El valor final depende del largo y del estado del cabello, y te lo confirmamos en el salón antes de empezar.":"Los precios son aproximados. El valor final te lo confirmamos en el salón antes de empezar."}</p>
    </section>
    </div>
    <aside class="pb-side">
    ${misTurnosTW()}
    ${cli?`<section class="pb-hola"><h2>¡Hola, ${esc(cli.nombre.split(" ")[0])}! 💛</h2>
        ${u?`<p class="muted" style="margin:-6px 0 10px">Tu última visita: ${nombresServ(u)} con ${nombresPros(u)}, ${haceTexto(diasDesde(u.fecha)).toLowerCase()}.</p><button class="btn dark pb-cta" onclick="repetir()">Repetir: ${nombresServ(u)} con ${nombresPros(u)}</button>`:""}
        ${(()=>{ const r=retoqueCli(cli); return r?`<div class="pb-retoque"><b>Ya pasaron ${Math.round(r.dias/7)} semanas de tu ${esc(r.serv.nombre.toLowerCase())}</b><p>Para que se mantenga impecable conviene retocarlo cada ${Math.round(r.serv.retoque/7)} semanas. ¿Te reservamos el lugar?</p><button class="btn dark pb-cta" onclick="retocar('${r.serv.id}','${r.t.id}')">Reservar mi retoque</button></div>`:""; })()}
        ${bonosActivos(cli).map(b=>`<button class="opt" style="margin-top:8px" onclick="elegirServ('${paq(b.paqId).servId}')"><div><b>Usar una sesión de tu paquete</b><small>${esc(paq(b.paqId).nombre)} · te quedan ${b.total-b.usadas}</small></div></button>`).join("")}
        ${cli.credito?`<p class="pb-aviso">Tienes ${fmt(cli.credito)} a favor de un anticipo anterior. Se descuenta en tu próxima cita.</p>`:""}
        ${historialClienta(cli)}
        <button class="back" style="margin-top:10px" onclick="TW.cli=null;render()">No soy ${esc(cli.nombre.split(" ")[0])}</button></section>`
      :`<section class="pb-vuelve"><b>¿Ya reservaste por aquí?</b><p class="muted" style="margin:2px 0 8px;font-size:13.5px">Pon tu WhatsApp para ver tus citas y repetir lo de siempre, sin cargar tus datos de nuevo. Si es tu primera vez, elige tu servicio: te registras al reservar.</p>
        <div class="row" style="gap:8px;flex-wrap:nowrap"><input id="tw-q" class="inl" inputmode="tel" placeholder="${paisDe(TEL_PAIS).ej}" style="flex:1;padding:11px 12px" onkeydown="if(event.key==='Enter')buscarClienta()"><button class="btn dark" onclick="buscarClienta()">Entrar</button></div>
        ${TW.noEncontrada?'<p class="muted" style="margin:8px 0 0;font-size:13px">No encontramos ese número. Si es tu primera vez en el salón, elige tu servicio y completa tus datos al final: quedas registrada con esa reserva.</p>':""}</section>`}
    ${S.personal.filter(p=>p.servs.length&&p.id!=="equipo").length?"":"<!--"}<section class="pb-team"><h2>Nuestro equipo</h2>${S.fotoEquipo?`<img src="${S.fotoEquipo}" alt="El equipo" class="pb-team-foto">`:""}<div class="pb-pros2">${pros.map(p=>{ const r=ratingPro(p.id), n=trab.filter(w=>w.proId===p.id).length; return `<button class="pb-pro2" onclick="TW.galPro='${p.id}';TW.galServ=null;TW.paso='galpro';render();window.scrollTo(0,0)">${avHTML(p,"pb-av")}<b>${esc(p.nombre)}</b><small>${esc(rolTW(p))}</small>${r?`<span class="est">${estrellas(Math.round(r.prom))}</span><small>${r.prom.toFixed(1).replace(".",",")} · ${r.n} opiniones</small>`:""}${n?`<em>Ver ${n} ${n===1?"trabajo":"trabajos"}</em>`:""}</button>`; }).join("")}</div></section>${S.personal.filter(p=>p.servs.length&&p.id!=="equipo").length?"":"-->"}
    <section class="pb-regalo"><div><b>Regala un momento ${SALON.nombre} 🎁</b><p>Gift cards por monto o por servicio. Llegan por correo listas para regalar.</p></div><button class="btn" onclick="TW.gc={monto:1000};TW.paso='regalo';render();window.scrollTo(0,0)">Regalar</button></section>
    <section class="pb-info"><h2>Antes de venir</h2>
      <details><summary>Cambios y cancelaciones</summary><p>Puedes cambiar o cancelar tu cita desde el link que te llega por correo, hasta ${CANCELA_TXT} antes. Con menos anticipación, el anticipo no se devuelve.</p></details>
      <details><summary>Precios</summary><p>Los precios son aproximados y dependen del largo y del estado del cabello. El valor final te lo confirmamos en el salón antes de empezar.</p></details>
      <details><summary>Medios de pago</summary><p>Puedes pagar con:</p><ul class="pb-medios"><li>Efectivo</li><li>Tarjeta de débito y crédito</li><li>Transferencia SPEI</li></ul><p>El anticipo para reservar se paga aquí mismo con tarjeta.</p></details>
      <details><summary>Cómo venir</summary><p><b>Color o mechas:</b> con el cabello sin lavar de 24 a 48 horas. <b>Alisado:</b> con el cabello limpio y seco. </p></details>
      <details><summary>Dónde estamos</summary><p>${SALON.dirLarga}. ${SALON.horario}. <a href="${SALON.mapa}" target="_blank" rel="noopener">Ver en el mapa</a></p></details>
    </section>
    </aside>`;
  } else if(TW.paso==="serv"){
    const x=serv(TW.detServ), r=ratingServ(x.id), ws=trab.filter(w=>w.servId===x.id);
    TW.galServ=x.id; TW.galPro=null;
    body=`<button class="back" onclick="TW.galServ=null;TW.paso='inicio';render()">← Volver</button>
      <h2 style="font-size:24px;margin-bottom:2px">${esc(x.nombre)}</h2>
      <p class="muted" style="margin:0 0 12px">${durTxt(x.dur)} · ${x.consultar?`Valor según diagnóstico · reservas con ${fmt(+x.senaFija||SENA_FIJA_DEF)} de anticipo y con la foto de tu cabello te pasamos el valor exacto por WhatsApp`:x.precio===0?"Sin cargo":x.escala?`${rangoPrecio(x)} según el largo`:`${x.desde?"desde":"aprox."} ${fmt(x.precio)}`}${r?` · <span class="est">${estrellas(Math.round(r.prom))}</span> ${r.prom.toFixed(1).replace(".",",")} (${r.n})`:""}</p>
      ${x.desc?`<p>${esc(x.desc)}</p>`:""}
      ${x.incluye&&x.incluye.length?`<div class="pb-inc"><b>Incluye</b><ul>${x.incluye.map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`:""}
      ${x.ideal?`<p class="pb-aviso"><b>Ideal para:</b> ${esc(x.ideal)}</p>`:""}
      <h2 style="margin-top:18px">Trabajos de ${esc(x.nombre.toLowerCase())}</h2>${galeria(ws)}
      <button class="btn dark pb-cta" style="margin-top:16px" onclick="elegirServ('${x.id}')">Reservar ${esc(x.nombre.toLowerCase())}</button>`;
  } else if(TW.paso==="galpro"){
    const p=pro(TW.galPro), r=ratingPro(p.id);
    body=`<button class="back" onclick="TW.galPro=null;TW.paso='inicio';render()">← Volver</button>
      <div class="row" style="gap:12px;flex-wrap:nowrap;margin-bottom:12px">${avHTML(p,"pb-av","margin:0")}<div><h2 style="margin:0">${esc(p.nombre)}</h2><small class="muted">${esc(rolTW(p))}</small>${r?`<div><span class="est">${estrellas(Math.round(r.prom))}</span> <small class="muted">${r.prom.toFixed(1).replace(".",",")} · ${r.n} opiniones</small></div>`:""}</div></div>
      ${galeria(trab.filter(w=>w.proId===p.id))}
      <h2 style="margin-top:18px">Reserva con ${esc(p.nombre)}</h2>
      ${S.servicios.filter(x=>p.servs.some(([id])=>id===x.id)).map(x=>`<button class="opt" onclick="elegirServ('${x.id}','${p.id}')"><div><b>${esc(x.nombre)}</b><small>${durTxt(x.dur)}</small></div><b>${x.consultar?"Según diagnóstico":x.precio===0?"Sin cargo":(x.desde&&!x.escala?"desde ":"")+(x.escala?fmt(x.escala.corto):fmt(x.precio))}</b></button>`).join("")}`;
  } else if(TW.paso==="quiz"){
    const q=TW.quiz||(TW.quiz={}); q.obj=q.obj||[]; const rec=q.obj.length&&q.hoy&&q.largo?recomendar():null;
    const uno=(k,ops,tit)=>`<div class="f"><label>${tit}</label><div class="tp-chips">${ops.map(([v,l])=>`<button type="button" class="${q[k]===v?"on":""}" onclick="TW.quiz.${k}='${v}';render()">${l}</button>`).join("")}</div></div>`;
    body=`<button class="back" onclick="TW.paso='inicio';render()">← Volver</button><h2>Te ayudamos a elegir</h2>
      <div class="f"><label>1. ¿Qué te gustaría hacerte o mejorar? <small class="muted" style="font-weight:500">Puedes elegir varias</small></label><div class="tp-chips">${OBJ.map(([v,l])=>`<button type="button" class="${q.obj.includes(v)?"on":""}" onclick="TW.quiz.obj=TW.quiz.obj.includes('${v}')?TW.quiz.obj.filter(x=>x!=='${v}'):[...TW.quiz.obj,'${v}'];render()">${q.obj.includes(v)?"✓ ":""}${l}</button>`).join("")}</div></div>
      ${uno("hoy",HOYP,"2. ¿Cómo está tu cabello hoy?")}${uno("largo",LARGOS.map(([k,l,d])=>[k,l+" · "+d.toLowerCase()]),"3. ¿Qué largo tienes?")}
      ${rec?`<div class="pb-rec"><small>Te recomendamos</small>
        ${rec.ids.map(id=>{ const x=serv(id); return `<div class="pb-rec-i"><div><b>${esc(x.nombre)}</b><span>${durTxt(x.dur)}</span></div><span>${precioTxt(x,q.largo)}</span></div>`; }).join("")}
        ${rec.ids.length>1?`<div class="pb-rec-t"><span>Todo junto en una cita</span><b>${durTxt(rec.ids.reduce((a,id)=>a+serv(id).dur,0))} · aprox. ${fmt(rec.ids.reduce((a,id)=>a+precioLargo(serv(id),q.largo),0))}</b></div>`:""}
        ${rec.nota?`<p class="pb-aviso">${rec.nota}</p>`:""}
        <button class="btn dark pb-cta" onclick="TW.largo='${q.largo}';elegirServ('${rec.ids[0]}',null,${JSON.stringify(rec.ids.slice(1)).replace(/"/g,"'")})">${rec.ids.length>1?"Reservar todo junto":"Reservar "+esc(serv(rec.ids[0]).nombre.toLowerCase())}</button>
        ${rec.diag?`<button class="btn pb-cta" style="margin-top:8px" onclick="TW.largo='${q.largo}';elegirServ('diag')">Prefiero una consulta de diagnóstico (sin cargo)</button>`:""}</div>`:'<p class="muted">Elige al menos una opción en cada pregunta.</p>'}`;
  } else if(TW.paso==="armar"){
    const rg=[TW.servId,...(TW.extras||[])].map(reglaDia).find(Boolean);
    const dias=diasTW(rg);
    const cnt={}; dias.forEach(f=>cnt[f]=libresMainTW(f).length);
    if(!TW.fecha || !dias.includes(TW.fecha) || (!TW.fechaElegida && !cnt[TW.fecha])){ TW.fecha=dias.find(f=>cnt[f])||dias[0]; TW.horas={}; }
    const selTW=[TW.servId,...(TW.extras||[])];
    validarHorasTW();
    if(TW.acomp&&TW.acompHora){ TW.acompHora=false; const id0=svcsTW()[0], m0=mins(TW.acomp.hora); if(id0&&TW.fecha===TW.acomp.fecha&&slotsServTW(id0,TW.fecha).includes(m0)) TW.horas[id0]=m0; }
    const listos=svcsTW().every(id=>TW.horas[id]!=null);
    const mainLibre=cnt[TW.fecha]>0;
    body=`<button class="back" onclick="TW.paso='inicio';render();window.scrollTo(0,0)">← Volver</button><div class="pb-blk"><label>Tus servicios</label><div class="tw-sel">${selTW.map(id=>{ const x=serv(id); return `<div class="tw-sel-i"><div><b>${esc(x.nombre)}</b><small>${durTxt(x.dur)}${precioTW(id)?" · "+(proPrecioTW(id)||!cobraDistinto(x)?"":"desde ")+fmt(precioTW(id)):""}</small></div><button aria-label="Quitar ${esc(x.nombre)}" onclick="quitarServTW('${id}')">×</button></div>`; }).join("")}
        ${selTW.length>1?`<div class="tw-sel-tot"><span>Total · ${durTxt(durTW())}</span><b>${totalTW()?(totalDesdeTW()?"desde ":"aprox. ")+fmt(totalTW()):"sin cargo"}</b></div>`:""}</div>
        <button class="sug-new" style="margin-top:8px" onclick="agregarServTW()">+ Agregar otro servicio</button></div>
      ${s.escala?`<div class="pb-blk"><label>Largo de tu cabello <small>(si no sabes, déjalo en medio)</small></label><div class="pb-chips">${LARGOS.map(([k,l,d])=>`<button class="${TW.largo===k?"on":""}" onclick="TW.largo='${k}';render()" title="${d}">${l} · ${fmt(precioLargo(s,k,proPrecioTW(s.id)))}</button>`).join("")}</div></div>`:""}
      ${bloqueRetiroTW()}
      <div class="pb-blk"><label>Día</label>
      ${navMesTW(rg)}<div class="days">${dias.map(f=>{const d=parse(f); const n=cnt[f]; return `<button class="day ${f===TW.fecha?"on":""} ${n?"":"full"}" onclick="TW.fecha='${f}';TW.fechaElegida=true;TW.horas={};render()"><small>${f===HOY?"hoy":DIAS[d.getDay()].slice(0,3)}</small><b>${d.getDate()}</b><small>${!n?(S.personal.some(p=>p.servs.length&&(p.horario||{})[d.getDay()])?"lleno":"cerrado"):n<=3?`quedan ${n}`:MESES[d.getMonth()].slice(0,3)}</small></button>`;}).join("")}</div></div>
      ${svcsTW().map((id,ix,l)=>bloqueServTW(id,ix,l.length)).join("")}
      ${!mainLibre?`<button class="btn pb-cta" onclick="TW.paso='espera';render()">Avisame si se libera un lugar</button>`:""}
      ${listos?`<div class="tw-hsel"><div class="tw-hsel-t"><small>Tu cita</small><b>${cap(DIAS[parse(TW.fecha).getDay()])} ${parse(TW.fecha).getDate()}/${parse(TW.fecha).getMonth()+1}</b>${ordenHorasTW().map(id=>`<span>${hm(TW.horas[id])} h · ${esc(serv(id).nombre)}</span>`).join("")}</div>
        <button class="sug-new" onclick="agregarServTW()">+ Sumar otro servicio a esta cita</button>
        <button class="btn dark pb-cta" onclick="continuarTW()">Continuar</button></div>`:""}`;
  } else if(TW.paso==="largo"){
    body=`<button class="back" onclick="TW.paso='inicio';render()">Volver a servicios</button>
      <div class="pb-sel"><b>${esc(s.nombre)}</b><span>${durTxt(s.dur)} · ${rangoPrecio(s)} según el largo</span></div>
      <h2>¿Cómo es tu cabello?</h2>
      ${LARGOS.map(([k,l,d])=>`<button class="opt" onclick="TW.largo='${k}';TW.paso='extras';render()"><div><b>${l}</b><small>${d}</small></div><b>aprox. ${fmt(s.escala[k])}</b></button>`).join("")}
      <p class="pb-aviso">Es un valor de referencia. Si hay mucho volumen o hace falta más producto, el precio puede cambiar y te lo avisamos antes de empezar.</p>`;
  } else if(TW.paso==="extras"){
    const comp=S.servicios.filter(x=>x.id!==s.id && x.id!=="diag" && prosPara(x.id).length && (catDe(s)==="Estética")===(catDe(x)==="Estética") && s.id!=="diag");
    if(!comp.length){ TW.paso=TW.proId?"hora":"pro"; return turnero(); }
    body=`<button class="back" onclick="TW.paso=s.escala?'largo':'inicio';render()">← Volver</button>
      <div class="pb-sel"><b>${esc(nombresTW())}</b><span>${durTxt(durTW())} · aprox. ${fmt(totalTW())}</span></div>
      <h2>¿Quieres sumar algo más?</h2><p class="muted" style="margin:-6px 0 10px">Lo hacemos en el misma cita, uno después del otro.</p>
      ${comp.map(x=>{ const on=(TW.extras||[]).includes(x.id); return `<button class="opt ${on?"sel":""}" onclick="TW.extras=${on?`TW.extras.filter(e=>e!=='${x.id}')`:`[...(TW.extras||[]),'${x.id}']`};render()"><div><b>${on?"✓ ":""}${esc(x.nombre)}</b><small>+ ${durTxt(x.dur)}</small></div><b>+ ${fmt(precioLargo(x,TW.largo))}</b></button>`; }).join("")}
      <button class="btn dark pb-cta" style="margin-top:8px" onclick="sigExtras()">${(TW.extras||[]).length?"Continuar":"No, gracias. Continuar"}</button>`;
  } else if(TW.paso==="pro"){
    const ps=prosTW(s.id);
    body=`<button class="back" onclick="TW.paso='extras';render()">← Volver</button>
      <div class="pb-sel"><b>${esc(nombresTW())}</b><span>${durTxt(durTW())} · aprox. ${fmt(totalTW())}${TW.largo&&[TW.servId,...(TW.extras||[])].some(id=>serv(id).escala)?" (cabello "+TW.largo+")":""}</span></div>
      <h2>¿Con quién?</h2>
      ${permiteCualquiera(s.id)?`<button class="opt" onclick="TW.proId='cualquiera';TW.paso='hora';TW.fecha=null;render()"><div><b>Cualquiera disponible</b><small>Te mostramos todos los horarios libres</small></div></button>`:""}
      ${ps.map(p=>{ const r=ratingPro(p.id); return `<button class="opt" onclick="TW.proId='${p.id}';TW.paso='hora';TW.fecha=null;render()"><div class="row" style="gap:12px;flex-wrap:nowrap">${avHTML(p,"pb-av sm")}<div><b>${esc(p.nombre)}</b><small>${esc(rolTW(p))}${r?` · <span class="est">★</span> ${r.prom.toFixed(1).replace(".",",")}`:""}</small></div></div></button>`; }).join("")}`;
  } else if(TW.paso==="hora" || TW.paso==="mireprog"){
    const rep=TW.paso==="mireprog", excl=rep?TW.mt:null;
    const rg=[TW.servId,...(TW.extras||[])].map(reglaDia).find(Boolean);
    const dias=diasTW(rg,excl);
    const cnt={}; dias.forEach(f=>cnt[f]=libres(f,excl).length);
    if(!TW.fecha) TW.fecha=dias.find(f=>cnt[f])||dias[0];
    const sl=libres(TW.fecha,excl);
    body=`<button class="back" onclick="TW.paso='${rep?"miturno":"pro"}';render()">← Volver</button>
      <div class="pb-sel"><b>${esc(nombresTW())}</b><span>${!TW.proId||TW.proId==="cualquiera"?"Con quien esté disponible":""}${!TW.proId||TW.proId==="cualquiera"?" · ":""}${durTxt(durTW())}</span></div>${tarjetaProTW()}
      <h2>${rep?"Elige el nuevo día y horario":"Elige día y horario"}</h2>
      ${navMesTW(rg)}<div class="days">${dias.map(f=>{const d=parse(f); const n=cnt[f]; return `<button class="day ${f===TW.fecha?"on":""} ${n?"":"full"}" onclick="TW.fecha='${f}';render()"><small>${f===HOY?"hoy":DIAS[d.getDay()].slice(0,3)}</small><b>${d.getDate()}</b><small>${!n?(S.personal.some(p=>p.servs.length&&(p.horario||{})[d.getDay()])?"lleno":"cerrado"):n<=3?`quedan ${n}`:MESES[d.getMonth()].slice(0,3)}</small></button>`;}).join("")}</div>
      ${sl.length?`<div class="slots">${sl.map(m=>`<button class="slot" onclick="${rep?`reprogMiTurno(${m})`:`TW.hora='${hm(m)}';TW.paso='datos';render();window.scrollTo(0,0)`}">${hm(m)}</button>`).join("")}</div>`:`<p class="muted">No quedan horarios libres ese día.</p>${rep?"":`<button class="btn pb-cta" onclick="TW.paso='espera';render()">Avisame si se libera un lugar</button>`}`}`;
  } else if(TW.paso==="espera"){
    body=`<button class="back" onclick="TW.paso='armar';render()">← Volver</button>
      <h2>Te anotamos en la lista de espera</h2>
      <div class="pb-sel"><b>${esc(s.nombre)}</b><span>${cap(fechaLarga(TW.fecha))}${TW.proId&&TW.proId!=="cualquiera"?" · con "+pro(TW.proId).nombre:""}</span></div>${tarjetaProTW()}
      <p class="muted" style="margin-top:-6px">Si alguien cancela, te escribimos por WhatsApp para ofrecerte el lugar.</p>
      ${cli?`<p>Te anotamos como <b>${esc(cli.nombre)}</b>.</p>`:`<div class="f"><label for="te-n">Nombre y apellido</label><input id="te-n"></div>
      <div class="f"><label for="te-t">WhatsApp</label><div class="tel-pre">${telPreSel()}<input id="te-t" oninput="ayudaTel(this)" inputmode="tel" placeholder="${paisDe(TEL_PAIS).ej}"></div><small class="tel-ok"></small></div>`}
      <div class="err" id="err"></div>
      <button class="btn dark pb-cta" onclick="anotarEsperaTW()">Anotarme</button>`;
  } else if(TW.paso==="esperaok"){
    body=`<div class="pb-ok"><div class="pb-check">✓</div><h2>¡Listo!</h2><p>Estás en la lista de espera para el ${fechaLarga(TW.fecha)}. Si se libera un lugar te escribimos por WhatsApp.</p></div>
      <button class="btn pb-cta" onclick="TW.paso='armar';render()">Ver otros días</button>`;
  } else if(TW.paso==="datos"){
    const pelo=[TW.servId,...(TW.extras||[])].some(esPeluServ), uV=cli&&ultimaVisitaTW(cli), reciente=!!(uV&&diasDesde(uV.fecha)<=180), sena=senaTW(), cred=cli&&cli.credito||0, aPagar=Math.max(0,sena-cred);
    body=`<button class="back" onclick="TW.paso='armar';render();window.scrollTo(0,0)">← Volver</button><div class="pb-sum"><div><b>${esc(nombresTW())}</b><span>${cap(fechaLarga(TW.fecha))}${ordenHorasTW().length>1?"<br>"+ordenHorasTW().map(id=>{const p=proSelTW(id);return `${hm(TW.horas[id])} h · ${esc(serv(id).nombre)} ${p==="cualquiera"?"":"con "+pro(p).nombre}`}).join("<br>"):`, ${TW.hora} h · con ${TW.proId==="cualquiera"?(proPrecioTW(TW.servId)?pro(proPrecioTW(TW.servId)).nombre:"quien esté disponible"):pro(TW.proId).nombre}`}<br>${consTW()&&!totalTW()?"Valor según diagnóstico":totalTW()?`Aprox. ${fmt(totalTW())}`+(TW.largo&&[TW.servId,...(TW.extras||[])].some(id=>serv(id).escala)?" (cabello "+TW.largo+")":""):"Sin cargo"}</span></div><button class="back" style="margin:0" onclick="TW.paso='armar';render()">Cambiar</button></div>
      ${cli?`<div class="pb-yo"><div><b>${esc(cli.nombre)}</b><small>${telLindo(cli.tel)}${cli.email?" · "+esc(cli.email):""}</small></div><button class="back" style="margin:0" onclick="TW.cli=null;render()">No soy yo</button></div>${cli.email?"":`<div class="f"><label for="tw-m">Correo <small class="muted" style="font-weight:500">(ahí te llega la confirmación)</small></label><input id="tw-m" type="email" inputmode="email" autocomplete="email" required placeholder="tu@mail.com" value="${esc(TW.dm||"")}" oninput="TW.dm=this.value"></div>`}`
      :`<div class="f"><label for="tw-n">${TW.acomp?"Nombre y apellido de quien viene contigo":"Nombre y apellido"}</label><input id="tw-n" autocomplete="name" value="${esc(TW.dn||"")}" oninput="TW.dn=this.value"></div>
      <div class="f2"><div class="f"><label for="tw-t">WhatsApp</label><div class="tel-pre">${telPreSel()}<input id="tw-t" oninput="ayudaTel(this);TW.dt=this.value" inputmode="tel" autocomplete="tel" placeholder="${paisDe(TEL_PAIS).ej}" value="${esc(TW.dt||"")}"></div><small class="tel-ok"></small></div>
      <div class="f"><label for="tw-m">Correo</label><input id="tw-m" type="email" inputmode="email" autocomplete="email" required placeholder="tu@mail.com" value="${esc(TW.dm||"")}" oninput="TW.dm=this.value"></div></div>
      <div class="f"><label for="tw-cm">Mes de tu cumpleaños <small class="muted" style="font-weight:500">(opcional)</small></label><select id="tw-cm" onchange="TW.dcm=this.value"><option value="">Prefiero no decirlo</option>${MESES.map((m,i)=>`<option value="${pad(i+1)}" ${TW.dcm===pad(i+1)?"selected":""}>${cap(m)}</option>`).join("")}</select></div>`}
      ${pelo?`<div class="f"><label>Fotos de tu cabello</label>${consTW()?`<div class="pb-foto-must"><span class="ic">📷</span><div><b>Para reservar necesitamos una foto de tu cabello</b>El valor de este tratamiento depende del estado y el largo de tu cabello. Con la foto te pasamos el valor exacto por WhatsApp.</div></div>`:`<p class="muted" style="margin:-2px 0 8px;font-size:13px">Con esto te damos un precio más exacto y llegamos preparadas.</p>`}
        <div class="pb-fotos">
          <label class="pb-fup ${TW.fotoPelo?"ok":""} ${consTW()?"must":""}"><input type="file" accept="image/*" hidden onchange="subirFoto(this,src=>{TW.fotoPelo=src;render()})">${TW.fotoPelo?`<img src="${TW.fotoPelo}" alt="">`:""}<span>${TW.fotoPelo?"✓ Tu cabello hoy":"+ Tu cabello hoy"}</span><small>${consTW()?"Obligatoria":"Opcional"} · suelto, de espalda, con luz natural</small></label>
          <label class="pb-fup ${TW.fotoRef?"ok":""}"><input type="file" accept="image/*" hidden onchange="subirFoto(this,src=>{TW.fotoRef=src;render()})">${TW.fotoRef?`<img src="${TW.fotoRef}" alt="">`:""}<span>${TW.fotoRef?"✓ Lo que te gustaría":"+ Lo que te gustaría"}</span><small>Referencia (si tienes una)</small></label>
        </div></div>`:""}
      ${pelo&&!reciente&&pideTratTW()?`<div class="f"><label>¿Qué te hiciste en el cabello en los últimos 6 meses?</label><p class="muted" style="margin:-2px 0 8px;font-size:13px">Marca todo lo que corresponda. Si no te hiciste nada, elige "Nada".</p>
          <div class="tp-chips">${TRAT_PREV.map(k=>`<button type="button" data-k="${k}" class="${(TW.trat||[]).includes(k)?"on":""}" onclick="tratToggle('${k}')">${k}</button>`).join("")}</div>
          <textarea id="tw-tn" rows="2" oninput="TW.dtn=this.value" placeholder="Cuéntanos hace cuánto y qué te hiciste (por ejemplo: mechas hace 3 meses)" style="margin-top:8px">${esc(TW.dtn||"")}</textarea></div>`:""}
      ${cli?"":`<div class="f"><label for="tw-o">¿Cómo nos conociste?</label><select id="tw-o" onchange="TW.dorig=this.value"><option value="">Elige una opción</option>${ORIGENES.map(o=>{ const l=o==="Recomendación"?"Me recomendó alguien":o==="Pasó por la puerta"?"Pasé por el salón":o; return `<option ${TW.dorig===l?"selected":""}>${l}</option>`; }).join("")}</select></div>
        <label class="chk" style="font-weight:500;margin-bottom:14px"><input type="checkbox" id="tw-ac" checked> Quiero recibir novedades y promociones</label>`}
      ${sena?(aPagar?`<div class="pb-card">
        <div class="pb-anticipo"><b>Anticipo para apartar tu lugar</b><b>${fmt(aPagar)}</b></div>
        <p class="muted" style="margin:0 0 12px;font-size:13px">${consTW()?"Es un anticipo fijo para reservar: el precio lo definimos con la foto de tu cabello":`Es el ${pctSenaTW()} del precio aproximado`}${cred?` (ya descontamos ${fmt(cred)} a favor)`:""} y se descuenta el día de tu cita. Tu cita se confirma en cuanto se aprueba el pago. Sin penalización si cancelas hasta ${CANCELA_TXT} antes.</p>
        ${tarjetaFormTW(cli?cli.nombre:"")}</div>`
        :`<p class="pb-aviso">El anticipo se cubre con tu saldo a favor.</p>`):""}
      <div class="err" id="err"></div>
      <button class="btn dark pb-cta" onclick="reservar()">${sena&&aPagar?`Pagar ${fmt(aPagar)} y reservar`:"Confirmar reserva"}</button>
      <p class="note" style="text-align:center">Sin crear cuenta. Te llega la confirmación por WhatsApp y correo.</p>`;
  } else if(TW.paso==="procesando"){
    body=`<div class="pb-proc"><div class="pb-spin"></div><h2 style="margin:0">Validando el pago con tu banco</h2><p class="muted" style="margin:0">Autenticación 3D Secure · Banorte. No cierres esta ventana.</p></div>`;
  } else if(TW.paso==="pago" || TW.paso==="regalopago"){
    const gc=TW.paso==="regalopago", monto=gc?TW.gc.monto:(TW.pend.t.sena.aPagar||TW.pend.t.sena.monto);
    body=`<button class="back" onclick="TW.paso='${gc?"regalo":"datos"}';render()">← Volver</button>
      <h2>${gc?"Paga tu gift card":"Paga el anticipo para reservar"}</h2>
      <div class="pb-card"><div class="pb-anticipo"><b>${gc?"Gift card":"Anticipo"}</b><b>${fmt(monto)}</b></div>${tarjetaFormTW(gc?(TW.gc.de||""):"")}</div>
      <div class="err" id="err"></div>
      <button class="btn dark pb-cta" onclick="${gc?"enviarRegalo()":"reservar()"}" style="margin-top:12px">Pagar ${fmt(monto)}</button>`;
  } else if(TW.paso==="regalo"){
    const g=TW.gc;
    body=`<button class="back" onclick="TW.paso='inicio';render()">← Volver</button><h2>Regala un momento ${SALON.nombre} 🎁</h2>
      <div class="f"><label>¿Qué quieres regalar?</label><div class="tp-chips">${[500,1000,2000].map(v=>`<button type="button" class="${!g.servId&&g.monto===v?"on":""}" onclick="TW.gc.servId=null;TW.gc.monto=${v};render()">${fmt(v)}</button>`).join("")}<button type="button" class="${g.servId?"on":""}" onclick="TW.gc.servId=TW.gc.servId||'av_botanical';TW.gc.monto=serv(TW.gc.servId).precio;render()">Un servicio</button></div></div>
      ${g.servId?`<div class="f"><label for="gc-s">Servicio</label><select id="gc-s" onchange="TW.gc.servId=this.value;TW.gc.monto=serv(this.value).precio;render()">${S.servicios.filter(x=>x.precio>0).map(x=>`<option value="${x.id}" ${g.servId===x.id?"selected":""}>${esc(x.nombre)} · ${fmt(x.precio)}</option>`).join("")}</select></div>`:""}
      <div class="f2"><div class="f"><label for="gc-p">Para</label><input id="gc-p" value="${esc(g.para||"")}" oninput="TW.gc.para=this.value" onchange="render()" placeholder="Nombre"></div><div class="f"><label for="gc-d">De</label><input id="gc-d" value="${esc(g.de||"")}" oninput="TW.gc.de=this.value" onchange="render()" placeholder="Tu nombre"></div></div>
      <div class="f"><label for="gc-m">Mensaje (opcional)</label><textarea id="gc-m" rows="2" oninput="TW.gc.mensaje=this.value" onchange="render()" placeholder="¡Feliz cumple! Date un gusto 💛">${esc(g.mensaje||"")}</textarea></div>
      <div class="f"><label for="gc-t">Tu WhatsApp</label><input id="gc-t" inputmode="tel" value="${esc(g.tel||"")}" oninput="TW.gc.tel=this.value" placeholder="Para avisarte cuando esté lista"></div>
      ${tarjetaGC({...g, para:g.para||"…", de:g.de})}
      <div class="err" id="err"></div>
      <button class="btn dark pb-cta" style="margin-top:14px" onclick="if(!(TW.gc.para||'').trim()||(TW.gc.tel||'').replace(/\\D/g,'').length<8){$('#err').textContent='Completa para quién es y tu WhatsApp.';return;}TW.paso='regalopago';render();window.scrollTo(0,0)">Continuar al pago · ${fmt(g.monto)}</button>`;
  } else if(TW.paso==="regalook"){
    body=`<div class="pb-ok"><div class="pb-check">✓</div><h2>¡Gracias!</h2><p>El pago fue aprobado. Te mandamos la gift card por WhatsApp y correo, lista para regalar.</p></div>${tarjetaGC(TW.gcOk)}
      <button class="btn pb-cta" style="margin-top:14px" onclick="TW.paso='inicio';render();window.scrollTo(0,0)">Volver al inicio</button>`;
  } else if(TW.paso==="miturno"){
    const t=S.turnos.find(x=>x.id===TW.mt), h=horasHasta(t), canc=t.estado==="cancelado";
    body=`<button class="back" onclick="TW.paso='inicio';render();window.scrollTo(0,0)">Volver al inicio</button><h2>Mi cita</h2>
      <div class="pb-sel big"><b>${nombresServ(t)}</b><span>${cap(fechaLarga(t.fecha))}${separado(t)?"<br>"+its(t).map(i=>`${hm(mins(t.hora)+(+i.ini||0))} h · ${esc(serv(i.servId).nombre)}`).join("<br>"):`, ${t.hora} h`}<br>Con ${nombresPros(t)} · ${SALON.dir}<br>Precio aproximado: ${precioTurnoTxt(t)}</span></div>
      ${!canc&&t.telFin?`<div class="pb-tel ${t.telOk?"":"mal"}"><div><small>Te escribimos al WhatsApp</small><b>${TEL_PRE} ··· ··· ${esc(t.telFin)}</b>${t.telOk?"":`<small class="neg">Parece incompleto. Corrígelo para que te llegue la confirmación.</small>`}</div><button class="btn sm" onclick="TW.editTel=!TW.editTel;render()">${TW.editTel?"Cancelar":"Corregir"}</button></div>
        ${TW.editTel?`<div class="f"><label for="mt-t">Tu WhatsApp correcto</label><div class="tel-pre">${telPreSel()}<input id="mt-t" oninput="ayudaTel(this)" inputmode="tel" placeholder="${paisDe(TEL_PAIS).ej}"></div><small class="tel-ok"></small></div><div class="err" id="err"></div><button class="btn dark pb-cta" onclick="guardarMiTel()">Guardar mi WhatsApp</button>`:""}`:""}
      ${senaBoxT(t)}
      <p>${canc?'<span class="chip canc">Cancelado</span>':senaAVerificar(t)?'<span class="chip pend">Verificando tu anticipo</span>':t.estado==="confirmado"?'<span class="chip real">Confirmado</span>':'<span class="chip pend">Pendiente de confirmación</span>'}</p>
      ${canc?`<p>Tu cita quedó cancelada.${cliDe(t)&&cliDe(t).credito?` Tienes ${fmt(cliDe(t).credito)} a favor para tu próxima cita.`:""}</p><button class="btn dark pb-cta" onclick="TW.paso='inicio';render()">Reservar otra cita</button>`:`
      <div class="pb-acc">
        <a class="btn pb-cta" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="${gcalLink(t)}">Agregar a mi calendario</a>
        <a class="btn pb-cta" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="${SALON.mapa}">Cómo llegar</a>
        ${h>=CANCELA_HORAS?`<button class="btn pb-cta" onclick="const x=S.turnos.find(y=>y.id===TW.mt);TW.servId=x.servId;TW.extras=its(x).slice(1).map(i=>i.servId);TW.proId=x.proId;TW.largo=x.largo;TW.fecha=x.fecha;TW.paso='mireprog';render()">Cambiar día u horario</button>
          <button class="btn pb-cta" style="color:var(--alert)" onclick="pedirCancelar()">Cancelar cita</button>
          ${t.sena?`<p class="pb-aviso">Si cancelas ahora, el anticipo queda a favor para tu próxima cita.</p>`:""}`
        :`<p class="pb-aviso">Faltan menos de ${CANCELA_TXT} para tu cita, así que ya no se puede cambiar desde aquí. Si surgió algo, responde el WhatsApp de confirmación.</p>`}
      </div>`}`;
  } else {
    const t=TW.ultimo;
    body=`<div class="pb-ok"><div class="pb-check">✓</div><h2>¡Listo, ${esc(t.cliente.split(" ")[0])}!</h2><p>${t.estado==="confirmado"?(t.sena&&t.sena.medio===ONLINE?"El pago fue aprobado y tu cita quedó <b>confirmada</b>.":"Tu cita quedó <b>confirmada</b>."):senaAVerificar(t)?"Recibimos tu comprobante. Tu horario queda apartado y te confirmamos por WhatsApp apenas verifiquemos la transferencia.":"Tu cita quedó apartada."}</p></div>
      <div class="pb-sel big"><b>${nombresServ(t)}</b><span>${cap(fechaLarga(t.fecha))}${separado(t)?"<br>"+its(t).map(i=>`${hm(mins(t.hora)+(+i.ini||0))} h · ${esc(serv(i.servId).nombre)}`).join("<br>"):`, ${t.hora} h`}<br>Con ${nombresPros(t)} · ${SALON.dir}<br>Precio aproximado: ${precioTurnoTxt(t)}${t.largo?" (cabello "+t.largo+")":""}${senaDe(t)?`<br>Anticipo pagado: ${fmt(senaDe(t))}${t.sena.tarjeta?` · ${esc(t.sena.tarjeta)} · Aut. ${esc(t.sena.aut||"")}`:""}<br>Pagas en el salón: aprox. ${fmt(Math.max(0,t.precio-senaDe(t)))}`:senaAVerificar(t)?`<br>Anticipo: ${fmt(t.sena.monto)} (verificando la transferencia)`:""}</span></div>
      <p>${t.email?`Te mandamos el comprobante y los datos a <b>${esc(t.email)}</b>. `:""}${t.estado==="confirmado"?"También te llega la confirmación por WhatsApp.":"Tu cita queda <b>pendiente de confirmación</b>: apenas verifiquemos el anticipo te confirmamos por WhatsApp."}</p>
      ${pideTrat(t)&&!t.foto?`<p class="muted" style="font-size:13.5px">Si quieres, mándanos por WhatsApp una foto de tu cabello para darte un precio más exacto: <a target="_blank" rel="noopener" href="${waLink(CMG_WA,msgAvisoReserva(t))}">escribir al salón</a>.</p>`:""}
      <button class="btn dark pb-cta" onclick="TW.mt='${t.id}';TW.paso='miturno';render();window.scrollTo(0,0)">Ver o cambiar mi cita</button>
      <a class="btn pb-cta" style="text-decoration:none;text-align:center;margin-top:8px" target="_blank" rel="noopener" href="${gcalLink(t)}">Agregar a mi calendario</a>
      ${t.estado!=="cancelado"?`<div class="pb-acomp"><b>¿Vienes con alguien?</b><small>Resérvale una cita también: el mismo día y a un horario cercano al tuyo.</small><button class="btn pb-cta" onclick="reservarAcomp()">Reservar para otra persona</button></div>`:""}
      <button class="btn pb-cta" style="margin-top:8px" onclick="TW.paso='inicio';TW.servId=null;TW.extras=[];render();window.scrollTo(0,0)">Reservar otra cita</button>
      <div class="demo-note">${previewConfirmacion(t, S.pvTab||"mail")}</div>`;
  }
  $("#main").innerHTML = `
  <div class="demo-bar"><span>Así lo ve la clienta desde el link de Instagram</span><button onclick="salirPublico()">Volver al sistema</button></div>
  <div class="pb" data-tw="${TW.tema||"minimal"}" data-paso="${TW.paso}" data-nav="${TW.estilo||S.estiloTurnero||"iconos"}">
    ${TW.paso==="inicio"?heroTW():`<header class="pb-hero compact"><div class="pb-logo" style="cursor:pointer" onclick="TW.paso='inicio';render()">${LOGO_HTML}</div></header>`}
    <div class="pb-body">${bannerAcomp()}${pasoN>0?`<div class="pb-step">Paso ${pasoN} de 2 · ${pasoN===1?"Elige tu horario":"Confirma tu reserva"}</div><div class="steps">${pasos.map((p,i)=>`<div class="${i<pasoN?"on":""}"></div>`).join("")}</div>`:""}${body}</div>
    <footer class="pb-foot"><i class="rl-iso pb-foot-iso" aria-hidden="true"></i>${SALON.completo} · ${SALON.dirLarga}<br><span style="opacity:.7">Desarrollado por Nifty Agency</span></footer>
  </div>`;
  if(TW.paso==="inicio" && TW.q) buscarServTW(TW.q);
}
function anotarEsperaTW(){
  const cli=TW.cli?S.clientes.find(x=>x.id===TW.cli):null;
  let n, telF;
  if(cli){ n=cli.nombre; telF=cli.tel; }
  else { n=$("#te-n").value.trim(); const tel=$("#te-t").value.replace(/\D/g,"");
    if(n.length<3) return $("#err").textContent="Escribe tu nombre y apellido.";
    telF=telAR(tel); if(!telF) return $("#err").textContent=ERR_TEL; const c=S.clientes.find(x=>x.tel===telF); if(c) n=c.nombre; }
  S.espera.push({id:uid("e"), nombre:n, tel:telF, servId:TW.servId, proId:TW.proId&&TW.proId!=="cualquiera"?TW.proId:null, desde:TW.fecha, hasta:TW.fecha, franja:"cualquier horario", estado:"esperando", creado:HOY, online:true});
  TW.paso="esperaok"; render();
}
function salirPublico(){ go('turnos'); }
function reservar(){
  const cli=TW.cli?S.clientes.find(x=>x.id===TW.cli):null;
  let n, telF, mail;
  if(cli){ n=cli.nombre; telF=cli.tel; mail=cli.email||""; }
  else { n=$("#tw-n").value.trim(); const tel=$("#tw-t").value.replace(/\D/g,""); mail="";
    const oSel=$("#tw-o").value; TW.origen = oSel==="Me recomendó alguien"?"Recomendación":oSel==="Pasé por el salón"?"Pasó por la puerta":oSel; TW.acepta=$("#tw-ac").checked;
    if(n.length<3) return $("#err").textContent=TW.acomp?"Escribe el nombre y apellido de quien viene contigo.":"Escribe tu nombre y apellido.";
    telF=telAR(tel); if(!telF) return $("#err").textContent=ERR_TEL;
    if(TW.acomp&&telF===TW.acomp.tel) return $("#err").textContent="Necesitamos el WhatsApp de la otra persona, distinto al tuyo, para avisarle de su turno.";
    if(!TW.origen) return $("#err").textContent="Cuéntanos cómo nos conociste."; }
  if(!mail){ const m=$("#tw-m"); mail=m?m.value.trim():(TW.dm||"").trim(); }
  if(!mail) return $("#err").textContent="Escribe tu correo: ahí te llega la confirmación de tu cita.";
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return $("#err").textContent="Revisa el correo, parece que le falta algo.";
  if(cli && !cli.email) cli.email=mail;
  const esPeloTW=[TW.servId,...(TW.extras||[])].some(esPeluServ);
  if(consTW() && !TW.fotoPelo) return $("#err").textContent="Sube una foto de tu cabello: la necesitamos para decirte el precio de este tratamiento.";
  const uVr=cli&&ultimaVisitaTW(cli), recienteR=!!(uVr&&diasDesde(uVr.fecha)<=180);
  if(esPeloTW && pideTratTW() && !recienteR && !(TW.trat||[]).length) return $("#err").textContent="Cuéntanos qué te hiciste en el cabello en los últimos meses (o elige \"Nada\").";
  const porServ=TW.horas&&Object.keys(TW.horas).length, items=porServ?planHorasTW():planTW(TW.fecha, mins(TW.hora));
  if(!items){ TW.paso=porServ?"armar":"hora"; if(porServ) validarHorasTW(); render(); return toast("Ese horario se acaba de ocupar. Elige otro."); }
  if(porServ) TW.hora=hm(mins(TW.hora));
  const existe=cli||S.clientes.find(c=>c.tel===telF);
  const t={id:uid("t"), fecha:TW.fecha, hora:TW.hora, dur:Math.max(...items.map(i=>(+i.ini||0)+i.dur)), items:items.map(i=>({...i})), largo:[TW.servId,...(TW.extras||[])].some(id=>serv(id).escala)?(TW.largo||null):null, email:mail, tratPrev:esPeloTW?[...(TW.trat||[])]:[], tratNota:esPeloTW&&$("#tw-tn")?$("#tw-tn").value.trim():"", foto:esPeloTW&&!!TW.fotoPelo, ...(consTW()?{consultaPrecio:true}:{}), cliente:existe?existe.nombre:n, tel:telF, estado:"pendiente", origen:"Online", pago:null, viene:TW.acomp?"Viene con "+TW.acomp.quien:""};
  sincronizar(t); t.precioEf=items.reduce((a,i)=>a+(i.precioEf!=null?i.precioEf:i.precio),0);
  TW.fotosPend=[TW.fotoPelo&&esPeloTW?{src:TW.fotoPelo,tipo:"Enviada por la clienta"}:null, TW.fotoRef&&esPeloTW?{src:TW.fotoRef,tipo:"Referencia"}:null].filter(Boolean);
  if(niftyTW()){ t.canje=true; t.estado="confirmado"; return finReserva(t,n,telF,mail,existe); }
  const sena=senaTW(), credito=existe&&existe.credito||0;
  if(sena){ const aPagar=Math.max(0,sena-credito);
    let tarjeta=null;
    if(aPagar){ tarjeta=leerTarjetaTW(); if(tarjeta.error) return $("#err").textContent=tarjeta.error; }
    if(credito){ existe.credito=Math.max(0,credito-sena); }
    t.sena={monto:sena, pagada:!aPagar, medio:aPagar?ONLINE:"Crédito a favor", fecha:HOY};
    if(!aPagar){ t.estado="confirmado"; return finReserva(t,n,telF,mail,existe); }
    t.sena.aPagar=aPagar;
    TW.paso="procesando"; render(); window.scrollTo(0,0);
    return cobrarAnticipo(aPagar, tarjeta, t).then(r=>{
      t.sena.pagada=true; t.sena.estado="ok"; t.sena.aut=r.aut; t.sena.tarjeta=r.tarjeta; if(r.pago) t.sena.pago=r.pago; t.estado="confirmado"; comisionAnticipo(t);
      TW.tcnum=TW.tcv=TW.tcc=TW.tcn=null; finReserva(t, n, telF, mail, existe);
    }).catch(e=>{ if(credito&&existe) existe.credito=credito; TW.paso="datos"; render(); setTimeout(()=>{ const x=$("#err"); if(x) x.textContent=(e&&e.message)||"El banco no aprobó el pago. Revisa los datos o prueba con otra tarjeta."; },0); });
  }
  finReserva(t, n, telF, mail, existe);
}
/* ===== anticipo con tarjeta (Banorte · Payworks 2.0 con 3D Secure) =====
   En el sistema real los datos de la tarjeta van directo a Banorte (nunca se guardan en nuestro servidor):
   el servidor arma la orden, Banorte autentica con 3D Secure y avisa si aprobó. Hasta tener las credenciales
   de Banorte, el turnero de la demo simula la aprobación. */
const DEMO_PAGO = !window.apiCMG;
const CANCELA_HORAS = 48, CANCELA_TXT = "2 días hábiles";
function tarjetaFormTW(nombre){ return `
        <div class="pb-card-h"><b>🔒 Pago con tarjeta</b><small>Procesado por <strong>Banorte</strong> · 3D Secure</small></div>
        <div class="f"><label for="tc-n">Nombre como aparece en la tarjeta</label><input id="tc-n" autocomplete="cc-name" value="${esc(TW.tcn!=null?TW.tcn:(TW.dn||nombre||""))}" oninput="TW.tcn=this.value"></div>
        <div class="f"><label for="tc-num">Número de tarjeta</label><input id="tc-num" inputmode="numeric" autocomplete="cc-number" maxlength="19" value="${esc(TW.tcnum||(DEMO_PAGO?"4111 1111 1111 1111":""))}" placeholder="0000 0000 0000 0000" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,16).replace(/(\\d{4})(?=\\d)/g,'$1 ');TW.tcnum=this.value"></div>
        <div class="f2"><div class="f"><label for="tc-v">Vencimiento</label><input id="tc-v" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/AA" value="${esc(TW.tcv||(DEMO_PAGO?"12/29":""))}" oninput="let v=this.value.replace(/\\D/g,'').slice(0,4);if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);this.value=v;TW.tcv=v"></div>
          <div class="f"><label for="tc-c">CVV</label><input id="tc-c" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123" value="${esc(TW.tcc||(DEMO_PAGO?"123":""))}" oninput="this.value=this.value.replace(/\\D/g,'');TW.tcc=this.value"></div></div>
        <div class="pb-marcas"><span>VISA</span><span>MASTERCARD</span><span>DÉBITO Y CRÉDITO</span></div>
        ${DEMO_PAGO?`<p class="muted" style="margin:10px 0 0;font-size:12.5px">Demo: viene cargada una tarjeta de prueba y no se hace ningún cargo. No escribas una tarjeta real.</p>`:""}`; }
function leerTarjetaTW(){
  const nom=($("#tc-n")&&$("#tc-n").value.trim())||($("#tw-n")&&$("#tw-n").value.trim())||(TW.cli&&(S.clientes.find(x=>x.id===TW.cli)||{}).nombre)||"", num=(($("#tc-num")&&$("#tc-num").value)||"").replace(/\D/g,""), v=($("#tc-v")&&$("#tc-v").value)||"", c=($("#tc-c")&&$("#tc-c").value)||"";
  if(nom.length<3) return {error:"Escribe el nombre como aparece en la tarjeta."};
  if(!/^\d{15,16}$/.test(num) || !luhn(num)) return {error:"Revisa el número de la tarjeta."};
  const m=v.match(/^(\d\d)\/(\d\d)$/); if(!m || +m[1]<1 || +m[1]>12 || new Date(2000+ +m[2], +m[1], 0) < new Date(NOW.getFullYear(), NOW.getMonth(), 1)) return {error:"Revisa el vencimiento (MM/AA)."};
  if(!/^\d{3,4}$/.test(c)) return {error:"Revisa el código de seguridad (CVV)."};
  return {nombre:nom, numero:num, mes:m[1], anio:m[2], cvv:c, marca:/^5[1-5]|^2[2-7]/.test(num)?"Mastercard":/^3[47]/.test(num)?"Amex":"Visa", ult4:num.slice(-4)};
}
function luhn(n){ let s=0, d=false; for(let i=n.length-1;i>=0;i--){ let x=+n[i]; if(d){ x*=2; if(x>9) x-=9; } s+=x; d=!d; } return s%10===0; }
function cobrarAnticipo(monto, tj, t){
  if(DEMO_PAGO) return new Promise(ok=>setTimeout(()=>ok({aut:String(100000+Math.floor(Math.random()*899999)), tarjeta:tj.marca+" •• "+tj.ult4}), 2200));
  /* sistema real: el servidor crea la orden en Banorte y devuelve a dónde mandar a la clienta para 3D Secure */
  return window.apiCMG("pago_anticipo", {monto, turno:{fecha:t.fecha, hora:t.hora, items:t.items, token:t.token||null}, nombre:tj.nombre, marca:tj.marca, ult4:tj.ult4})
    .then(r=>{ if(r&&r.redirigir){ location.href=r.redirigir; return new Promise(()=>{}); } if(r&&r.aprobado) return r; throw new Error((r&&r.error)||"El banco no aprobó el pago."); });
}
/* comisión del banco por el anticipo cobrado online: queda como gasto del día (igual que los cobros con terminal) */
function comisionAnticipo(t){ const pct=COM_BANCO[ONLINE]; if(!pct||!t.sena||!t.sena.pagada||t.sena.medio!==ONLINE) return; const fee=Math.round(t.sena.monto*pct/100);
  if(fee>0) S.gastos.push({id:uid("g"), fecha:t.sena.fecha, cat:"Comisiones bancarias", desc:`Anticipo online ${pct}% · ${t.cliente}`, monto:fee, pago:ONLINE, turnoId:t.id, auto:"banco"}); }
function finReserva(t, n, telF, mail, existe){
  if(!existe){ asegurarCliente(n, telF); const c=S.clientes.find(x=>x.tel===telF); if(c){ c.email=mail; c.origen=TW.origen||""; c.acepta=TW.acepta!==false; } }
  else if(!existe.email && mail) existe.email=mail;
  S.turnos.push(t);
  const c=S.clientes.find(x=>x.tel===telF); if(c&&TW.fotosPend&&TW.fotosPend.length){ c.fotos=c.fotos||[]; TW.fotosPend.forEach(f=>c.fotos.unshift({id:uid("f"), src:f.src, tipo:f.tipo, fecha:HOY, turnoId:t.id})); }
  TW.acomp=null; TW.ultimo=t; TW.trat=[]; TW.pend=null; TW.dn=TW.dt=TW.dm=TW.dtn=TW.dorig=""; TW.fotoPelo=null; TW.fotoRef=null; TW.fotosPend=null; TW.paso="listo"; render(); window.scrollTo(0,0);
}
function enviarComprobante(){
  const {t,n,telF,mail,existe}=TW.pend;
  if(!TW.comp) return $("#err").textContent="Sube el comprobante de la transferencia.";
  t.sena.estado="verificar"; t.sena.comprobante=TW.comp; t.sena.enviado=hm(Math.min(NOW_MIN,1439)); t.estado="pendiente"; TW.comp=null;
  finReserva(t,n,telF,mail,existe);
}
function pedirCancelar(){ openModal(`<h3>¿Cancelar tu cita?</h3><p>Se libera el horario para otra persona.</p><div class="mfoot"><button class="btn" onclick="closeModal()">No, volver</button><button class="btn dark" onclick="closeModal();cancelarMiTurno()">Sí, cancelar</button></div>`); }

const codigoReserva = t => t.token ? SALON.codigo+"-"+String(t.token).slice(0,4).toUpperCase() : "";
const msgAvisoReserva = t => `Hola! Soy ${t.cliente}. Acabo de reservar online ${nombresServ(t)} para el ${fechaLarga(t.fecha)}${separado(t)?" ("+horasServTxt(t)+")":` a las ${t.hora} h`}${prosDe(t).every(p=>p.id===SIN)?"":` con ${nombresPros(t)}`}.${senaTxtT(t)?` ${senaTxtT(t)}.`:""}${codigoReserva(t)?` Código de reserva: ${codigoReserva(t)}`:""}`;
/* mail de "cita confirmada": sale cuando el salón confirma (anticipo verificado o confirmación manual) */
function mailConfirmado(t){ return; if(!t||t.origen!=="Online"||t.mailConfirmado||!window.apiCMG) return; window.apiCMG("mail_turno",{turno:t.id, html:mailConfirmacion(t)}).catch(()=>{}); }
function marcarWaVerif(id){ const t=S.turnos.find(x=>x.id===id); t.waVerif=true; logA("Verificó el WhatsApp", turnoTxt(t), t.id); render(); verTurno(id); toast("WhatsApp verificado"); }
const senaAVerificar = t => t.sena && !t.sena.pagada && t.sena.estado==="verificar";
function verificarSena(tid, ok){
  const t=S.turnos.find(x=>x.id===tid);
  if(ok){ const inp=$("#sn-m"), rec=inp?Math.round(+inp.value):null, base=t.sena.aPagar||t.sena.monto;
    if(rec!==null && !(rec>0)) return toast("Escribe cuánto llegó");
    if(rec!==null && rec!==base){ const cred=t.sena.monto-base; t.sena.calculada=t.sena.monto; t.sena.monto=cred+rec; logA("Ajustó el monto del anticipo", `${turnoTxt(t)}: llegó ${fmt(rec)} y el sistema había calculado ${fmt(base)}`, t.id); }
    if(rec!==null) t.sena.recibido=rec;
    t.sena.pagada=true; t.sena.estado="ok"; t.sena.fecha=HOY; t.estado="confirmado"; mailConfirmado(t);
    const msg=waConfirmacion(t);
    openModal(`<h3>Anticipo confirmada</h3><p>La cita de ${esc(t.cliente)} quedó confirmado y el anticipo entró en la caja de hoy.</p><div class="mfoot"><a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,msg)}" onclick="logT('${t.id}','Confirmación');setTimeout(closeModal,300)">Avisarle por WhatsApp</a><button class="btn dark" onclick="closeModal()">Listo</button></div>`);
  } else {
    const msg=`Hola ${t.cliente.split(" ")[0]}, no pudimos encontrar la transferencia del anticipo para tu cita del ${fechaLarga(t.fecha)} a las ${t.hora} h. ¿Nos mandas el comprobante de nuevo? Si no, el horario se libera. ¡Gracias!`;
    t.sena.estado="rechazada"; t.estado="cancelado";
    openModal(`<h3>Anticipo no verificada</h3><p>La cita se canceló y el horario quedó libre. Avísale a la clienta por si fue un error.</p><div class="mfoot"><a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,msg)}" onclick="logT('${t.id}','Otro');setTimeout(closeModal,300)">Avisarle por WhatsApp</a><button class="btn dark" onclick="closeModal()">Listo</button></div>`);
  }
  render();
}
function corregirSena(tid){ const t=S.turnos.find(x=>x.id===tid); if(!t||!t.sena||!t.sena.pagada) return;
  openModal(`<h3>Corregir el anticipo</h3><p class="muted" style="margin-top:-8px">${esc(t.cliente)} · ahora figura ${fmt(t.sena.monto)}.</p>
    <div class="f"><label for="sn-c">Monto que realmente transfirió</label><input id="sn-c" type="number" inputmode="numeric" value="${t.sena.monto}"></div>
    <p class="muted" style="font-size:13px">Al cobrar, la comanda descuenta este monto. En la caja, la transferencia queda por esta cantidad el día ${parse(t.sena.fecha).getDate()}/${parse(t.sena.fecha).getMonth()+1}. Si es más que el total de la cita, lo que sobra queda a favor de la clienta.</p>
    <div class="err" id="err"></div><div class="mfoot"><button class="btn" onclick="verTurno('${tid}')">Cancelar</button><button class="btn dark" onclick="guardarSena('${tid}')">Guardar</button></div>`); }
function guardarSena(tid){ const t=S.turnos.find(x=>x.id===tid), m=Math.round(+$("#sn-c").value);
  if(!(m>0)) return $("#err").textContent="Escribe el monto que llegó.";
  if(m!==t.sena.monto){ const antes=t.sena.monto; if(!t.sena.calculada) t.sena.calculada=antes; t.sena.monto=m; if(t.sena.aPagar!=null) t.sena.aPagar=Math.max(0,t.sena.aPagar+(m-antes)); t.sena.recibido=m; logA("Corrigió el monto del anticipo", `${turnoTxt(t)}: de ${fmt(antes)} a ${fmt(m)}`, t.id); }
  render(); verTurno(tid); toast("Anticipo corregida"); }
function verComprobante(tid){ const t=S.turnos.find(x=>x.id===tid);
  openModal(`<h3>Comprobante de ${esc(t.cliente.split(" ")[0])}</h3><p class="muted" style="margin-top:-8px">Anticipo de ${fmt(t.sena.monto)} · enviado hoy a las ${t.sena.enviado||"–"}. Verifica que la transferencia esté en la cuenta antes de confirmar.</p>
    ${t.sena.comprobante&&t.sena.comprobante.startsWith("data:application/pdf")?'<p>El comprobante es un PDF.</p>':`<img src="${t.sena.comprobante}" alt="Comprobante" style="width:100%;max-height:420px;object-fit:contain;border-radius:12px;background:var(--chip)">`}
    <div class="f" style="margin-top:12px"><label for="sn-m">Monto que llegó por transferencia</label><input id="sn-m" type="number" inputmode="numeric" value="${t.sena.aPagar||t.sena.monto}"><small class="muted">El sistema calculó ${fmt(t.sena.aPagar||t.sena.monto)}. Si la clienta transfirió otra cantidad, pon la que realmente llegó: eso se descuenta de la comanda y entra en Transferencias de la caja.</small></div>
    <div class="mfoot"><button class="btn" onclick="verificarSena('${tid}',false)">No llegó</button><button class="btn dark" onclick="verificarSena('${tid}',true)">Llegó, confirmar turno</button></div>`); }

/* ============ horarios, bloqueos, anticipo, cierre de caja y pagos ============ */
const DIAS_CORTOS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
function bloqueosDe(proId, f){ return S.bloqueos.filter(b => (!b.proId || b.proId===proId) && f>=b.desde && f<=b.hasta); }
let TRAB_FLEX=false;   // carga manual desde el sistema: puede terminar después del cierre (la profesional decide quedarse); el turnero público no
function trabaja(proId, f, ini, dur){
  const p=pro(proId); const h=p&&p.horario ? p.horario[parse(f).getDay()] : null;
  if(!h || (ini<h[0] && !(TRAB_FLEX && ini>=HORA_MIN_MANUAL)) || (!TRAB_FLEX && ini+dur>h[1])) return false;
  return !bloqueosDe(proId,f).some(b => b.todoDia || (ini < b.hFin && b.hIni < ini+dur));
}
const libreParaPro = (proId,f,ini,dur,excl,servId) => trabaja(proId,f,ini,dur) && !solapa(proId,f,ini,dur,excl,servId) && cabenSinAsignar(f,[{servId,proId,a:ini,d:dur}],excl);
/* ¿Se pueden repartir los turnos "sin asignar" del día (más los nuevos) entre las profesionales que están libres? */
function cabenSinAsignar(f, extra, excl){
  const asig=[], sin=[];
  turnosDelDia(f).forEach(t=>{ if(t.id===excl||t.estado==="cancelado"||t.estado==="ausente") return; const b=mins(t.hora);
    its(t).forEach(i=>{ const x={servId:i.servId, proId:i.proId, a:b+(i.ini||0), d:i.dur||serv(i.servId).dur}; (i.proId===SIN?sin:asig).push(x); }); });
  (extra||[]).forEach(x=>(x.proId===SIN?sin:asig).push(x));
  if(!sin.length) return true;
  const seg=x=>segmentos(x.servId,x.a,x.d), choca=(x,y)=>seg(x).some(([a1,b1])=>seg(y).some(([a2,b2])=>a2<b1&&a1<b2));
  sin.sort((x,y)=>x.a-y.a);
  const cands=sin.map(x=>prosPara(x.servId).filter(p=>trabaja(p.id,f,x.a,x.d) && !asig.some(y=>y.proId===p.id&&choca(x,y))).map(p=>p.id));
  const el=[]; let pasos=0;
  const bt=k=>{ if(k===sin.length||++pasos>20000) return true;
    for(const pid of cands[k]){ if(sin.slice(0,k).some((y,j)=>el[j]===pid&&choca(sin[k],y))) continue; el[k]=pid; if(bt(k+1)) return true; } return false; };
  return bt(0);
}
/* sugerencia de quién puede tomar un servicio sin asignar (para la comanda o al llegar) */
function sugerirPro(t, k){ const i=its(t)[k], a=mins(t.hora)+(i.ini||0), d=i.dur||serv(i.servId).dur;
  TRAB_FLEX=true; try{ const ok=prosPara(i.servId).filter(p=>trabaja(p.id,t.fecha,a,d)&&!solapa(p.id,t.fecha,a,d,t.id,i.servId));
  return ok.map(p=>p.id); } finally{ TRAB_FLEX=false; } }
function horarioTxt(p){
  if(!p.horario) return "Sin horario";
  const grupos=[]; for(let d=1; d<=6; d++){ const h=p.horario[d]; const k=h?hm(h[0])+"–"+hm(h[1]):null; const u=grupos[grupos.length-1]; if(u && u.k===k && u.fin===d-1) u.fin=d; else grupos.push({ini:d, fin:d, k}); }
  return grupos.filter(g=>g.k).map(g=>`${DIAS_CORTOS[g.ini]}${g.fin>g.ini?" a "+DIAS_CORTOS[g.fin]:""} ${g.k}`).join(" · ");
}
/* plata */
const senaDe = t => t.sena && t.sena.pagada ? t.sena.monto : 0;
/* cuentas por cobrar: lo que una clienta se llevó y todavía no pagó (queda en el turno: t.deuda y los pagos posteriores en t.cobrosDeuda) */
const deudaSaldo = t => Math.max(0,(+t.deuda||0)-(t.cobrosDeuda||[]).reduce((a,x)=>a+(+x.monto||0),0));
const cuentasPorCobrar = () => S.turnos.filter(t=>t.estado==="realizado"&&deudaSaldo(t)>0).sort((a,b)=>a.fecha.localeCompare(b.fecha));
const pagosDe = t => t.pagos || (t.pago ? [{medio:t.pago, monto:t.precio - senaDe(t)}] : []);
function movimientosDia(f){
  const ing=[], egr=[];
  S.turnos.filter(t=>t.fecha===f && t.estado==="realizado").sort((a,b)=>a.hora.localeCompare(b.hora)).forEach(t=>pagosDe(t).forEach(p=>ing.push({tipo:"turno", t, medio:p.medio, monto:p.monto})));
  S.turnos.filter(t=>t.sena && t.sena.pagada && t.sena.fecha===f).forEach(t=>ing.push({tipo:"sena", t, medio:t.sena.medio, monto:t.sena.monto}));
  S.turnos.forEach(t=>(t.cobrosDeuda||[]).filter(x=>x.fecha===f).forEach(x=>ing.push({tipo:"deuda", t, x, medio:x.medio, monto:x.monto})));
  S.ventas.filter(v=>v.fecha===f && !v.turnoId).forEach(v=>ing.push({tipo:"venta", v, medio:v.pago, monto:v.precio*v.cant}));
  S.ventasPaq.filter(v=>v.fecha===f).forEach(v=>ing.push({tipo:"paquete", v, medio:v.pago, monto:v.monto}));
  S.giftcards.filter(g=>g.cobrada===f).forEach(g=>ing.push({tipo:"giftcard", g, medio:g.medio||ONLINE, monto:g.monto}));
  for(let k=ing.length-1;k>=0;k--) if(ing[k].medio==="Gift card"||ing[k].medio===CANJE) ing.splice(k,1);
  ing.forEach(x=>x.medio=medioN(x.medio));
  S.gastos.filter(g=>g.fecha===f).forEach(g=>egr.push({tipo:"gasto", g, medio:g.pago, monto:g.monto}));
  S.retiros.filter(r=>r.fecha===f).forEach(r=>egr.push({tipo:"retiro", r, medio:"Efectivo", monto:r.monto}));
  egr.forEach(x=>x.medio=medioN(x.medio));
  return {ing, egr};
}
const ingresosDia = f => movimientosDia(f).ing.reduce((a,x)=>a+x.monto,0);
const adelantosMes = proId => S.retiros.filter(r=>r.proId===proId && mesActual(r.fecha)).reduce((a,r)=>a+r.monto,0);
function efectivoEsperado(f){
  const {ing,egr}=movimientosDia(f); const ap=(S.aperturas||{})[f]; const fondo=(S.cierres[f]&&S.cierres[f].fondo)!=null?S.cierres[f].fondo:ap?ap.fondo:S.fondo;
  const e=ing.filter(x=>x.medio==="Efectivo").reduce((a,x)=>a+x.monto,0), s=egr.filter(x=>x.medio==="Efectivo").reduce((a,x)=>a+x.monto,0);
  return {fondo, entro:e, salio:s, total:fondo+e-s};
}

/* bloquear horario */
function bloquearHorario(){
  const pros=S.personal.filter(p=>p.servs.length);
  openModal(`<h3>Bloquear horario</h3>
  <p class="muted" style="margin-top:-8px">Vacaciones, francos, feriados o una salida temprano. En esos horarios no se pueden dar turnos, ni desde acá ni desde el turnero.</p>
  <div class="f2"><div class="f"><label for="bl-q">¿Quién?</label><select id="bl-q"><option value="">Todo el salón (cerrado)</option>${pros.map(p=>`<option value="${p.id}">${p.nombre}</option>`).join("")}</select></div>
  <div class="f"><label for="bl-m">Motivo</label><input id="bl-m" list="bl-ml" placeholder="Ej: vacaciones"><datalist id="bl-ml">${["Vacaciones","Franco","Feriado","Turno médico","Capacitación","Trámite"].map(x=>`<option value="${x}">`).join("")}</datalist></div></div>
  <div class="f2"><div class="f"><label for="bl-d">Desde el día</label><input id="bl-d" type="date" value="${HOY}" min="${HOY}"></div><div class="f"><label for="bl-h">Hasta el día</label><input id="bl-h" type="date" value="${HOY}" min="${HOY}"></div></div>
  <div class="f"><label class="chk"><input type="checkbox" id="bl-td" checked onchange="$('#bl-hr').style.display=this.checked?'none':''"> Todo el día</label></div>
  <div class="f2" id="bl-hr" style="display:none"><div class="f"><label for="bl-hi">Desde</label><input id="bl-hi" type="time" step="1800" value="17:00"></div><div class="f"><label for="bl-hf">Hasta</label><input id="bl-hf" type="time" step="1800" value="20:00"></div></div>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarBloqueo()">Bloquear</button></div>`);
}
function guardarBloqueo(){
  const b={id:uid("b"), proId:$("#bl-q").value||null, desde:$("#bl-d").value, hasta:$("#bl-h").value, todoDia:$("#bl-td").checked, hIni:mins($("#bl-hi").value||"00:00"), hFin:mins($("#bl-hf").value||"23:59"), motivo:$("#bl-m").value.trim()||"Bloqueado"};
  if(!b.desde||!b.hasta||b.hasta<b.desde) return $("#err").textContent="Revisa las fechas: el último día no puede ser antes del primero.";
  if(!b.todoDia && b.hFin<=b.hIni) return $("#err").textContent="La hora de fin tiene que ser después de la de inicio.";
  const afecta=S.turnos.filter(t=>(t.estado==="pendiente"||t.estado==="confirmado") && t.fecha>=b.desde && t.fecha<=b.hasta && its(t).some(i=>(!b.proId||i.proId===b.proId) && (b.todoDia || (mins(t.hora)+(i.ini||0) < b.hFin && b.hIni < mins(t.hora)+(i.ini||0)+(i.dur||serv(i.servId).dur)))));
  S.bloqueos.push(b);
  if(afecta.length){
    openModal(`<h3>Hay turnos en ese horario</h3><p>Quedó bloqueado, pero ya había ${afecta.length} ${afecta.length===1?"turno":"turnos"} agendados. Reprogramalos o avisales a las clientas:</p>
      ${afecta.map(t=>`<div class="list-item"><div class="t" style="width:auto;min-width:92px">${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1}, ${t.hora}</div><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)}</small></div><button class="btn sm" onclick="reprogramar('${t.id}')">Reprogramar</button></div>`).join("")}
      <div class="mfoot"><button class="btn dark" onclick="closeModal();render()">Listo</button></div>`);
    render();
  } else { closeModal(); render(); toast("Horario bloqueado"); }
}
function quitarBloqueo(id){ S.bloqueos=S.bloqueos.filter(b=>b.id!==id); render(); toast("Bloqueo quitado"); }

/* reprogramar */
function reprogramar(id){
  const t=S.turnos.find(x=>x.id===id);
  S.ntItems=its(t).map(i=>({servId:i.servId, proId:i.proId})); S.ntExcl=id; S.ntKeep=null; S.ntHora=null; S.ntPasado=false;
  openModal(`<h3>Reprogramar a ${esc(t.cliente.split(" ")[0])}</h3>
    <p class="muted" style="margin-top:-8px">Ahora: ${cap(fechaLarga(t.fecha))}, ${t.hora} hs · ${nombresServ(t)} con ${nombresPros(t)}</p>
    <div class="f"><label for="nt-f">Nuevo día</label><input type="date" id="nt-f" value="${t.fecha>=HOY?t.fecha:HOY}" min="${HOY}" onchange="S.ntHora=null;renderSlots()"></div>
    <div class="f"><label>Nuevo horario</label><div class="slot-leg"><span><i class="l1"></i>Libre</span><span><i class="l2"></i>Ocupado</span></div><div id="nt-slots" class="slots nt"></div><div class="note" id="nt-slot-msg" style="margin-top:6px"></div></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="S.ntExcl=null;verTurno('${id}')">← Volver</button><button class="btn dark" onclick="guardarReprog('${id}')">Reprogramar</button></div>`);
  renderSlots();
}
function guardarReprog(id){
  const t=S.turnos.find(x=>x.id===id), f=$("#nt-f").value;
  if(S.ntHora===null||S.ntHora===undefined) return $("#err").textContent="Elige un horario libre.";
  S._libre={fecha:t.fecha, hora:t.hora};
  const antes=`${fechaLarga(t.fecha)} a las ${t.hora}`; t.fecha=f; t.hora=hm(S.ntHora); S.ntExcl=null; S.semana=lunes(f);
  const msg=`Hola ${t.cliente.split(" ")[0]}! Te reprogramamos el turno de ${nombresServ(t)} (era el ${antes}). Quedó para el *${fechaLarga(t.fecha)} a las ${t.hora} hs* con ${nombresPros(t)}. ¡Te esperamos en ${SALON.calle}! ✨`;
  openModal(`<h3>Turno reprogramado</h3><p>${esc(t.cliente)} ahora tiene turno el <b>${fechaLarga(t.fecha)} a las ${t.hora} hs</b>.</p>
    <div class="mfoot"><a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,msg)}" onclick="logT('${t.id}','Reprogramación');setTimeout(closeModal,300)">Avisarle por WhatsApp</a><button class="btn dark" onclick="closeModal();if(S._libre&&S._libre.fecha>=HOY){const l=S._libre;S._libre=null;avisarEspera(l);}">Listo</button></div>`);
  render();
}
/* --- eliminar turnos (solo administración): deshace todo lo que el turno movió en caja, stock, gift cards y paquetes --- */
function borrarTurnosPrueba(q){
  S.btSel=S.btSel||new Set(); const ql=sinTilde(q||"");
  const l=S.turnos.filter(t=>!ql||sinTilde(t.cliente+" "+nombresServ(t)).includes(ql)).sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora)).slice(0,150);
  openModal(`<h3>Borrar turnos de prueba</h3><p class="muted" style="margin-top:-8px">Marca los turnos a eliminar. Se borran del todo, junto con lo que cobraron en la caja, los productos vendidos en esa comanda (vuelven al stock), los recargos y el uso de gift cards o paquetes.</p>
    <div class="f"><input id="bt-q" placeholder="Busca por clienta o servicio" value="${esc(q||"")}" oninput="clearTimeout(window._btq);window._btq=setTimeout(()=>{const v=this.value;borrarTurnosPrueba(v);const i=$('#bt-q');i.focus();i.setSelectionRange(v.length,v.length)},250)"></div>
    <div class="bt-list">${l.map(t=>`<label class="bt-row"><input type="checkbox" ${S.btSel.has(t.id)?"checked":""} onchange="this.checked?S.btSel.add('${t.id}'):S.btSel.delete('${t.id}');$('#bt-n').textContent=S.btSel.size"><span><b>${esc(t.cliente)}</b><small>${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1}/${String(parse(t.fecha).getFullYear()).slice(2)} ${t.hora} · ${esc(nombresServ(t))}</small></span><span class="bt-r">${chipEstado(t.estado)}${t.estado==="realizado"?`<small>${fmt((t.pagos||[]).reduce((a,p)=>a+p.monto,0)||t.precio)}</small>`:""}</span></label>`).join("")||'<p class="muted">No hay turnos.</p>'}</div>
    <div class="mfoot"><button class="btn" onclick="S.btSel=null;closeModal()">Cancelar</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="if(!S.btSel.size)return toast('Marca al menos un turno');confirmarEliminarTurnos([...S.btSel])">Eliminar (<span id="bt-n">${S.btSel.size}</span>)</button></div>`);
}
function confirmarEliminarTurnos(ids){
  const ts=ids.map(id=>S.turnos.find(t=>t.id===id)).filter(Boolean); if(!ts.length) return;
  const cob=ts.filter(t=>t.estado==="realizado"), tot=cob.reduce((a,t)=>a+((t.pagos||[]).reduce((x,p)=>x+p.monto,0)||t.precio||0),0);
  const cerr=[...new Set(cob.map(t=>t.fecha))].filter(f=>(S.cierres||{})[f]);
  openModal(`<h3>¿Eliminar ${ts.length===1?"este turno":ts.length+" turnos"}?</h3>
    <p>${ts.length===1?`${esc(ts[0].cliente)} · ${parse(ts[0].fecha).getDate()}/${parse(ts[0].fecha).getMonth()+1} ${ts[0].hora} · ${esc(nombresServ(ts[0]))}`:`${ts.length} turnos seleccionados.`}</p>
    ${cob.length?`<p class="note">Se ${cob.length===1?"descuenta":"descuentan"} <b>${fmt(tot)}</b> de la caja${cob.some(t=>S.ventas.some(v=>v.turnoId===t.id))?" y los productos vendidos vuelven al stock":""}.</p>`:""}
    ${cerr.length?`<p class="note">Ojo: la caja del ${cerr.map(f=>parse(f).getDate()+"/"+(parse(f).getMonth()+1)).join(", ")} ya estaba cerrada. El cierre guardado no cambia; los movimientos y reportes sí.</p>`:""}
    <p class="muted" style="font-size:13px">No se puede deshacer. Queda registrado en el historial.</p>
    <div class="mfoot"><button class="btn" onclick="${ts.length===1?`verTurno('${ts[0].id}')`:"borrarTurnosPrueba()"}">← Volver</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="eliminarTurnos(${JSON.stringify(ts.map(t=>t.id)).replace(/"/g,"'")})">Eliminar</button></div>`);
}
/* deshace lo que movió un cobro: productos y consumo vuelven al stock, gift cards y paquetes, recargos */
function revertirCobro(t){
  const id=t.id;
  S.ventas.filter(v=>v.turnoId===id).forEach(v=>{ const p=prod(v.prodId); if(p) p.stock+=v.cant; });
  S.ventas=S.ventas.filter(v=>v.turnoId!==id);
  S.gastos=S.gastos.filter(g=>g.turnoId!==id);
  if(t.estado==="realizado"){
    (t.pagos||[]).filter(p=>p.medio==="Gift card"&&p.codigo).forEach(p=>{ const g=S.giftcards.find(x=>x.codigo===p.codigo); if(g){ g.saldo+=p.monto; if(g.estado==="usada") g.estado="activa"; } });
    const cli=cliDe(t); its(t).filter(i=>i.bono).forEach(i=>{ const b=cli&&(cli.bonos||[]).find(x=>x.id===i.bono); if(b) b.usadas=Math.max(0,b.usadas-1); });
    its(t).forEach(i=>(i.uso||[]).forEach(([pid,q])=>{ const p=prod(pid); if(p&&p.contenido) p.stock=Math.round((p.stock+q/p.contenido)*100)/100; }));
  }
}
/* deshacer: volver un paso atrás en el turno */
function opcionesDeshacer(t){
  const o=[];
  if(t.estado==="realizado"&&puedeModificarTurnos()) o.push(["cobro","Anular el cobro (vuelve a 'falta cobrar')"]);
  if(t.estado==="porcobrar") o.push(["porcobrar","Volver a abrir (no terminó)"]);
  if(t.enCurso&&t.estado!=="realizado") o.push(["curso","Deshacer 'Empezar servicio'"]);
  if(t.llego&&t.estado!=="realizado") o.push(["llego","Deshacer 'Llegó'"]);
  if(t.sena&&t.sena.pagada&&t.sena.medio!=="Crédito a favor"&&t.estado!=="realizado") o.push(["sena","Desmarcar el anticipo (no llegó la transferencia)"]);
  else if(t.estado==="confirmado") o.push(["confirmado","Volver a 'sin confirmar'"]);
  if(t.estado==="ausente") o.push(["ausente","Deshacer 'No vino'"]);
  if(t.estado==="cancelado") o.push(["cancelado","Reactivar el turno"]);
  if(t.waVerif) o.push(["waVerif","Desmarcar WhatsApp verificado"]);
  return o;
}
function menuDeshacer(id){
  const t=S.turnos.find(x=>x.id===id), o=opcionesDeshacer(t);
  openModal(`<h3>Deshacer</h3><p class="muted" style="margin-top:-8px">Vuelve el turno un paso atrás en el sistema. Los mensajes que ya se mandaron no se pueden borrar.</p>
    <div class="m-lista">${o.map(([k,l])=>`<button class="m-item" onclick="deshacer('${id}','${k}')"><span class="m-ic">↩</span>${l}</button>`).join("")}</div>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button></div>`);
}
function deshacer(id, que){
  const t=S.turnos.find(x=>x.id===id); let txt="";
  if(que==="llego"){ delete t.llego; delete t.tarde; delete t.enCurso; txt="Deshizo la llegada"; }
  else if(que==="curso"){ delete t.enCurso; txt="Deshizo el inicio del servicio"; }
  else if(que==="confirmado"){ t.estado="pendiente"; txt="Volvió a sin confirmar"; }
  else if(que==="sena"){ t.sena.pagada=false; t.sena.estado="verificar"; if(t.estado==="confirmado") t.estado="pendiente"; txt="Desmarcó el anticipo verificado"; }
  else if(que==="ausente"){ t.estado=t.sena&&t.sena.pagada?"confirmado":"pendiente"; txt="Deshizo 'No vino'"; }
  else if(que==="cancelado"){
    const ini=mins(t.hora), choca=its(t).find(i=>i.proId!==SIN&&solapa(i.proId,t.fecha,ini+(i.ini||0),i.dur||serv(i.servId).dur,t.id,i.servId));
    if(choca) return toast(`Ese horario ya lo tomó otra clienta con ${pro(choca.proId).nombre}. Reprogramalo.`);
    t.estado=senaAVerificar(t)?"pendiente":(t.sena&&t.sena.pagada?"confirmado":"pendiente"); txt="Reactivó el turno"; }
  else if(que==="porcobrar"){ t.estado="confirmado"; txt="Volvió a abrir el turno"; }
  else if(que==="waVerif"){ t.waVerif=false; txt="Desmarcó el WhatsApp verificado"; }
  else if(que==="cobro"){
    if(!puedeModificarTurnos()) return toast("Solo recepción o administración pueden anular un cobro");
    if((t.cobrosDeuda||[]).length) return toast("Primero quitá los pagos de la cuenta pendiente de esta clienta");
    const cobrado=(t.pagos||[]).reduce((a,p)=>a+p.monto,0);
    revertirCobro(t);
    its(t).forEach(i=>{ if(i.precioLista!=null) i.precio=+i.precioLista; delete i.precioCobrado; });
    ["descuento","pagos","pago","tarifa","recargo","comMP","comBanco","deuda","cobrosDeuda"].forEach(k=>delete t[k]); sincronizar(t); t.estado="porcobrar";
    txt="Anuló el cobro · "+fmt(cobrado);
    if((S.cierres||{})[t.fecha]) toast("Ojo: la caja de ese día ya estaba cerrada");
  }
  logA(txt, turnoTxt(t), t.id); S._tv=(S._tv||0)+1; render(); verTurno(id); toast("Listo, se deshizo");
}
function eliminarTurnos(ids){
  if(!puedeModificarTurnos()) return toast("Solo recepción o administración pueden eliminar turnos");
  ids.forEach(id=>{
    const t=S.turnos.find(x=>x.id===id); if(!t) return;
    revertirCobro(t);
    if(t.sena&&t.sena.pagada&&t.sena.medio==="Crédito a favor"){ const c=cliDe(t); if(c) c.credito=(c.credito||0)+t.sena.monto; }
    const c=cliDe(t); if(c&&c.fotos) c.fotos=c.fotos.filter(f=>f.turnoId!==id);
    logA("Eliminó un turno", turnoTxt(t)+(t.estado==="realizado"?" · cobrado "+fmt((t.pagos||[]).reduce((a,p)=>a+p.monto,0)||t.precio):""), null);
    S.turnos=S.turnos.filter(x=>x.id!==id);
  });
  S.btSel=null; S._tv=(S._tv||0)+1; closeModal(); render(); toast(ids.length===1?"Turno eliminado":ids.length+" turnos eliminados");
}
function buscarCodigo(){
  openModal(`<h3>Buscar reserva por código</h3><p class="muted" style="margin-top:-8px">El código viene en el WhatsApp que manda la clienta al reservar (ej: ${SALON.codigo}-0A1A).</p>
    <div class="f"><input id="bc-c" placeholder="${SALON.codigo}-0A1A" autocapitalize="characters" oninput="buscarCodigoIr(false)" onkeydown="if(event.key==='Enter'){event.preventDefault();setTimeout(()=>buscarCodigoIr(true),0)}"></div><div id="bc-r"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
function buscarCodigoIr(abrir){
  const q=($("#bc-c").value||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(new RegExp("^"+SALON.codigo),""); const box=$("#bc-r"); if(q.length<3){ box.innerHTML=""; return; }
  const l=S.turnos.filter(t=>t.token&&String(t.token).slice(0,4).toUpperCase().startsWith(q)).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  if(abrir&&l.length===1) return verTurno(l[0].id);
  box.innerHTML=l.length?l.map(t=>`<button class="m-item" onclick="verTurno('${t.id}')"><span><b>${esc(t.cliente)}</b><small style="display:block;color:var(--muted);font-weight:500">${codigoReserva(t)} · ${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1} ${t.hora} · ${esc(nombresServ(t))}</small></span></button>`).join(""):'<p class="muted">No hay ninguna reserva con ese código.</p>';
}
/* lupa en Turnos: todos los turnos de una clienta (próximos primero) */
function buscarTurnosCli(){
  const box=$("#tq-res"); if(!box) return; const q=sinTilde((S.tq||"").trim());
  const resto=[...document.querySelectorAll("#main > .row, #main > .fchips, #main > .wlist, #main > .dnav, #main > .dgrid, #main > .note, #main .wlist")];
  if(q.length<2){ box.innerHTML=""; resto.forEach(e=>e.style.display=""); if(S.vistaAgenda==="dia"){ const est=document.querySelector(".fchips.est"); if(est) est.style.display="none"; } return; }
  resto.forEach(e=>e.style.display="none");
  const l=S.turnos.filter(t=>sinTilde(t.cliente).includes(q));
  const prox=l.filter(t=>t.fecha>=HOY).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora)), pas=l.filter(t=>t.fecha<HOY).sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora));
  const fila=t=>`<button class="tq-i" onclick="verTurno('${t.id}')"><span class="tq-f"><b>${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1}</b><small>${DIAS[parse(t.fecha).getDay()].slice(0,3)} ${t.hora}</small></span><span class="tq-d"><b>${esc(t.cliente)}</b><small>${esc(nombresServ(t))} · ${esc(nombresPros(t))}</small></span>${chipEstado(t.estado)}</button>`;
  box.innerHTML = l.length ? `${prox.length?`<div class="tq-t">Próximos (${prox.length})</div>${prox.map(fila).join("")}`:""}${pas.length?`<div class="tq-t">Anteriores (${pas.length})</div>${pas.slice(0,30).map(fila).join("")}`:""}`
    : `<p class="muted" style="padding:8px 2px">No hay turnos de "${esc(S.tq)}".</p>`;
}
function corregirTel(id){
  const t=S.turnos.find(x=>x.id===id);
  openModal(`<h3>Corregir WhatsApp</h3><p class="muted" style="margin-top:-8px">${esc(t.cliente)}. Se corrige en su ficha y en sus próximos turnos.</p>
    <div class="f"><label for="ct-t">WhatsApp correcto</label><div class="tel-pre">${telPreSel()}<input id="ct-t" oninput="ayudaTel(this)" inputmode="tel" placeholder="${paisDe(TEL_PAIS).ej}" value="${veContacto()?esc(telLocal(t.tel)):""}"></div><small class="tel-ok"></small></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="verTurno('${id}')">← Volver</button><button class="btn dark" onclick="guardarTelCorregido('${id}')">Guardar</button></div>`);
}
async function guardarTelCorregido(id){
  const nv=telAR($("#ct-t").value); if(!nv) return $("#err").textContent=ERR_TEL;
  try{ await window.apiCMG("corregir_tel",{turno:id, tel:nv}); }catch(e){ return $("#err").textContent=e.message; }
  if(veContacto()){ const t=S.turnos.find(x=>x.id===id), viejo=t.tel; S.turnos.forEach(x=>{ if(x.tel===viejo||(x.cliente===t.cliente&&x.fecha>=HOY)) x.tel=nv; }); S.clientes.forEach(c=>{ if(c.tel===viejo||c.nombre===t.cliente) c.tel=nv; }); }
  else { const t=S.turnos.find(x=>x.id===id); if(t) t.telMal=false; }
  verTurno(id); toast("WhatsApp corregido");
}
function asignarPro(tid, k, pid){
  const t=S.turnos.find(x=>x.id===tid), i=its(t)[k]; if(!pid) return;
  const a=mins(t.hora)+(i.ini||0), d=i.dur||serv(i.servId).dur;
  if(solapa(pid,t.fecha,a,d,t.id,i.servId) && !confirm(`${pro(pid).nombre} tiene otro turno a esa hora. ¿Asignárselo igual?`)) return verTurno(tid);
  i.proId=pid; if(i.comp) i.comp[0].proId=pid; sincronizar(t);
  logA("Asignó profesional", `${serv(i.servId).nombre} → ${pro(pid).nombre}`, t.id);
  render(); verTurno(tid); toast(`Lo hace ${pro(pid).nombre}`);
}
/* --- editar un turno ya agendado (antes de cerrar la comanda) --- */
const editable = t => t && (t.estado==="pendiente"||t.estado==="confirmado");
function editarTurno(id){ if(!puedeModificarTurnos()) return toast("Solo recepción puede modificar turnos. Vos puedes reprogramarlo.");
  const t=S.turnos.find(x=>x.id===id); if(!editable(t)) return;
  S.ntItems=its(t).map(i=>({servId:i.servId, proId:i.proId, comp:i.comp||null, precio:i.precio, largo:i.largo||null}));
  S.ntPasado=false; S.ntExcl=id; S.ntHora=mins(t.hora); S.ntKeep={fecha:t.fecha, hora:mins(t.hora)};
  const minF = t.fecha<HOY ? t.fecha : HOY;
  openModal(`<h3>Editar turno de ${esc(t.cliente.split(" ")[0])}</h3>
    <p class="muted" style="margin-top:-8px">Cambia la profesional, los servicios o el horario. El precio final se ajusta al cerrar la comanda.</p>
    <div class="f"><label>Servicios y profesional</label><div id="nt-items"></div><button type="button" class="sug-new" onclick="agregarNtItem()">+ Agregar otro servicio</button><div class="note" id="nt-res"></div></div>
    <div class="f"><label for="nt-f">Día</label><input type="date" id="nt-f" value="${t.fecha}" min="${minF}" onchange="S.ntHora=null;renderSlots()"></div>
    <div class="f"><label>Horario</label><div class="slot-leg"><span><i class="l1"></i>Libre</span><span><i class="l2"></i>Ocupado</span></div><div id="nt-slots" class="slots nt"></div><div class="note" id="nt-slot-msg" style="margin-top:6px"></div></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="S.ntExcl=null;S.ntKeep=null;verTurno('${id}')">← Volver</button><button class="btn dark" onclick="guardarEdicion('${id}')">Guardar cambios</button></div>`);
  renderNtItems();
}
function guardarEdicion(id){
  const t=S.turnos.find(x=>x.id===id), f=$("#nt-f").value;
  if(S.ntItems.some(i=>!i.proId)) return $("#err").textContent="Hay un servicio sin profesional.";
  if(!f||S.ntHora===null||S.ntHora===undefined) return $("#err").textContent="Elige un día y un horario libre.";
  const ini=S.ntHora, ant=its(t);
  if(!estadoSlot(f,ini).ok) return $("#err").textContent="Ese horario ya no está libre. Elige otro.";
  let off=0; const items=S.ntItems.map(i=>{ const d=serv(i.servId).dur; const prev=ant.find(a=>a.servId===i.servId);
    const it={comp:i.comp?i.comp.map((c,j)=>j===0?{...c,proId:i.proId}:{...c}):null, servId:i.servId, proId:i.proId, precio:prev&&prev.proId===i.proId?prev.precio:precioDe(i.servId,i.largo,i.proId), largo:i.largo||null, ini:off, dur:d}; off+=d; return it; });
  const choca=(S.turnos.find(x=>x.id===id)||{}).sobreturno?null:items.find(i=>i.proId!==SIN&&solapa(i.proId,f,ini+i.ini,i.dur,id,i.servId)); if(choca) return $("#err").textContent=`${pro(choca.proId).nombre} ya tiene otro turno a las ${hm(ini+choca.ini)}.`;
  const antes={fecha:t.fecha, hora:t.hora, serv:nombresServ(t), pros:nombresPros(t)};
  t.items=items; t.dur=off; t.fecha=f; t.hora=hm(ini); sincronizar(t);
  S.ntExcl=null; S.ntKeep=null; S.semana=lunes(f);
  const cambios=[]; if(antes.pros!==nombresPros(t)) cambios.push(`profesional: ${antes.pros} → ${nombresPros(t)}`); if(antes.serv!==nombresServ(t)) cambios.push(`servicios: ${antes.serv} → ${nombresServ(t)}`); if(antes.fecha!==t.fecha||antes.hora!==t.hora) cambios.push(`horario: ${parse(antes.fecha).getDate()}/${parse(antes.fecha).getMonth()+1} ${antes.hora} → ${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1} ${t.hora}`);
  if(!cambios.length){ verTurno(id); return toast("No hubo cambios"); }
  logA("Editó el turno", cambios.join(" · "), t.id);
  if(antes.fecha!==t.fecha||antes.hora!==t.hora) S._libre={fecha:antes.fecha, hora:antes.hora};
  render();
  if(t.fecha<HOY||(t.fecha===HOY&&mins(t.hora)<=NOW_MIN)){ verTurno(id); return toast("Turno actualizado"); }
  const msg=`Hola ${t.cliente.split(" ")[0]}! Te actualizamos el turno: *${nombresServ(t)}* con ${nombresPros(t)}, el *${fechaLarga(t.fecha)} a las ${t.hora} hs*. ¡Te esperamos en ${SALON.calle}! ✨`;
  openModal(`<h3>Turno actualizado</h3><p>${esc(t.cliente)}: <b>${esc(nombresServ(t))}</b> con <b>${esc(nombresPros(t))}</b>, ${fechaLarga(t.fecha)} a las ${t.hora} hs.</p>
    <p class="muted" style="font-size:13px">Cambió ${esc(cambios.map(c=>c.split(":")[0]).join(", "))}. Si quieres, avísale a la clienta.</p>
    <div class="mfoot"><a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,msg)}" onclick="logT('${t.id}','Cambio de turno');setTimeout(closeModal,300)">Avisarle por WhatsApp</a><button class="btn dark" onclick="closeModal();if(S._libre&&S._libre.fecha>=HOY){const l=S._libre;S._libre=null;avisarEspera(l);}">Listo</button></div>`);
}
function marcarAusente(id){ if(!puedeModificarTurnos()) return toast("Solo recepción puede marcarlo");
  const t=S.turnos.find(x=>x.id===id); t.estado="ausente"; closeModal(); render();
  toast(senaDe(t)?`Marcado como no vino. El anticipo de ${fmt(senaDe(t))} queda para el salón`:"Marcado como no vino");
}

/* retiros y adelantos */
function verGiftcards(){
  const g=S.giftcards;
  openModal(`<h3>Gift cards</h3>
    ${g.map(x=>`<div class="list-item"><div class="grow"><b>${x.codigo} · ${x.servId?esc(serv(x.servId).nombre):fmt(x.monto)}</b><small>Para ${esc(x.para)}, de ${esc(x.de||"–")} · ${x.estado==="verificar"?"pago para verificar":x.estado==="activa"?`saldo ${fmt(x.saldo)}`:x.estado==="usada"?"ya usada":"rechazada"}</small></div>
      ${x.estado==="verificar"?`<button class="btn sm" onclick="verCompGC('${x.id}')">Ver comprobante</button>`:x.estado==="activa"?'<span class="chip real">Activa</span>':'<span class="chip">'+(x.estado==="usada"?"Usada":"Rechazada")+'</span>'}</div>`).join("")||'<p class="muted">Todavía no se vendió ninguna.</p>'}
    <p class="note">Se venden desde el turnero ("Regala un momento ${SALON.nombre}"). Para usarla, en la comanda elige "Gift card" como forma de pago y escribe el código.</p>
    <div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`);
}
function verCompGC(id){ const x=S.giftcards.find(g=>g.id===id);
  openModal(`<h3>Gift card ${x.codigo}</h3><p class="muted" style="margin-top:-8px">${fmt(x.monto)} · para ${esc(x.para)}, de ${esc(x.de||"–")}</p>${tarjetaGC(x)}
    <img src="${x.comprobante}" alt="Comprobante" style="width:100%;max-height:360px;object-fit:contain;border-radius:12px;background:var(--chip);margin-top:12px">
    <div class="mfoot"><button class="btn" onclick="S.giftcards.find(g=>g.id==='${id}').estado='rechazada';verGiftcards();render()">No llegó</button>
    <a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(telConPais(x.tel),`¡Hola ${x.de||""}! Tu gift card de ${SALON.nombre} para ${x.para} ya está lista 🎁 Código: ${x.codigo}. Vale ${x.servId?serv(x.servId).nombre:fmt(x.monto)}. ¡Gracias!`)}" onclick="const g=S.giftcards.find(y=>y.id==='${id}');g.estado='activa';g.cobrada=HOY;setTimeout(()=>{verGiftcards();render()},300)">Llegó: activar y avisar</a></div>`); }
function registrarRetiro(){
  openModal(`<h3>Retiro o adelanto de efectivo</h3>
  <div class="f"><label for="rt-q">¿Para quién?</label><select id="rt-q"><option value="">Retiro de la dueña / otro</option>${S.personal.map(p=>`<option value="${p.id}">Adelanto a ${p.nombre}</option>`).join("")}</select></div>
  <div class="f2"><div class="f"><label for="rt-m">Monto</label><input id="rt-m" type="number" placeholder="0"></div><div class="f"><label for="rt-n">Motivo (opcional)</label><input id="rt-n" placeholder="Ej: adelanto de sueldo"></div></div>
  <p class="note" style="margin-top:0">Sale del efectivo de la caja. Los adelantos se descuentan solos de lo que se le paga a esa persona a fin de mes.</p>
  <div class="err" id="err"></div>
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarRetiro()">Registrar</button></div>`);
}
function guardarRetiro(){
  const m=+$("#rt-m").value; if(!(m>0)) return $("#err").textContent="Escribe el monto.";
  S.retiros.push({id:uid("r"), fecha:S.fechaCaja||HOY, monto:m, proId:$("#rt-q").value||null, motivo:$("#rt-n").value.trim()});
  closeModal(); render(); toast("Registrado");
}

/* cierre de caja */
function cerrarCaja(){
  const f=S.fechaCaja, e=efectivoEsperado(f);
  openModal(`<h3>Cerrar la caja</h3><p class="muted" style="margin-top:-8px">${cap(fechaLarga(f))}</p>
    <div class="rc"><div class="grow"><b>Fondo con el que abrió la caja</b></div><div class="rc-v"><input id="cc-f" type="number" value="${e.fondo}" class="cc-in" oninput="calcCierre()"></div></div>
    <div class="rc"><div class="grow"><b>Entró en efectivo</b></div><div class="rc-v">${fmt(e.entro)}</div></div>
    <div class="rc menos"><div class="grow"><b>Salió en efectivo</b><small>Pagos, retiros y adelantos</small></div><div class="rc-v">− ${fmt(e.salio)}</div></div>
    <div class="rc total"><div class="grow"><b>Debería haber en la caja</b></div><div class="rc-v" id="cc-esp"></div></div>
    <div class="f" style="margin-top:14px"><label for="cc-c">¿Cuánto efectivo contaste?</label><input id="cc-c" type="number" placeholder="Cuenta los billetes y escribe el total" oninput="calcCierre()"></div>
    <div id="cc-dif" class="meta-msg" style="display:none"></div>
    <div class="f" style="margin-top:12px"><label for="cc-n">Nota (opcional)</label><input id="cc-n" placeholder="Ej: faltan $500 de cambio"></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarCierre()">Cerrar caja</button></div>`);
  calcCierre();
}
function calcCierre(){
  const e=efectivoEsperado(S.fechaCaja), fondo=+$("#cc-f").value||0, esp=fondo+e.entro-e.salio; $("#cc-esp").textContent=fmt(esp);
  const c=$("#cc-c").value, box=$("#cc-dif"); if(c===""){ box.style.display="none"; return; }
  const dif=+c-esp; box.style.display=""; box.className="meta-msg "+(dif===0?"ok":"bad");
  box.textContent = dif===0 ? "Perfecto, la caja cierra justa." : dif>0 ? `Sobran ${fmt(dif)}.` : `Faltan ${fmt(-dif)}.`;
}
function guardarCierre(){
  const c=$("#cc-c").value; if(c==="") return $("#err").textContent="Escribe cuánto efectivo contaste.";
  const e=efectivoEsperado(S.fechaCaja), fondo=+$("#cc-f").value||0, esp=fondo+e.entro-e.salio;
  S.cierres[S.fechaCaja]={fondo, esperado:esp, contado:+c, dif:+c-esp, nota:$("#cc-n").value.trim(), por:quienSoy(), hora:hm(Math.min(NOW_MIN,1439))};
  closeModal(); render(); toast("Caja cerrada");
}

/* caja (nueva) */
/* ============ libro diario: todo lo que entró y salió, día por día ============ */
const diasRango = (d,h) => { const o=[]; let f=d; for(let n=0; f<=h && n<400; n++){ o.push(f); f=addDias(f,1); } return o; };
const movsRango = (d,h) => diasRango(d,h).map(f=>({f, ...movimientosDia(f)}));
function descMov(x){
  const cli = id => (S.clientes.find(c=>c.id===id)||{}).nombre||"";
  if(x.tipo==="turno") return {t:`Cobro a ${x.t.cliente}`, s:nombresServ(x.t), k:"Cobro", on:`verTurno('${x.t.id}')`};
  if(x.tipo==="sena") return {t:`Anticipo de ${x.t.cliente}`, s:`turno del ${parse(x.t.fecha).getDate()}/${parse(x.t.fecha).getMonth()+1}`, k:"Anticipo", on:`verTurno('${x.t.id}')`};
  if(x.tipo==="deuda") return {t:`Cobro de cuenta pendiente de ${x.t.cliente}`, s:`turno del ${parse(x.t.fecha).getDate()}/${parse(x.t.fecha).getMonth()+1}`, k:"Cuenta por cobrar", on:`verTurno('${x.t.id}')`};
  if(x.tipo==="giftcard") return {t:`Gift card ${x.g.codigo}`, s:`Para ${x.g.para||"–"}`, k:"Gift card"};
  if(x.tipo==="paquete") return {t:`Paquete: ${(paq(x.v.paqId)||{}).nombre||""}`, s:cli(x.v.clienteId), k:"Paquete"};
  if(x.tipo==="venta") return {t:`Venta: ${(prod(x.v.prodId)||{}).nombre||""}${x.v.cant>1?" x"+x.v.cant:""}`, s:x.v.cliente||"", k:"Venta"};
  if(x.tipo==="gasto") return {t:esComBanco(x.g)?"Comisión bancaria":x.g.desc, s:esComBanco(x.g)?x.g.desc:x.g.cat, k:esComBanco(x.g)?"Comisión bancaria":x.g.sueldoMes?"Sueldo":"Pago"};
  return {t:x.r.proId?"Adelanto a "+((pro(x.r.proId)||{}).nombre||""):"Retiro de efectivo", s:x.r.motivo||"", k:x.r.proId?"Adelanto":"Retiro"};
}
let LIBRO=null;
function libroEstado(){ if(!LIBRO) LIBRO={d:HOY.slice(0,7)+"-01", h:HOY, sent:"todo", medio:"", q:""}; return LIBRO; }
function libroRango(k){ const L=libroEstado(), m=HOY.slice(0,7);
  if(k==="hoy"){ L.d=HOY; L.h=HOY; } else if(k==="semana"){ L.d=lunes(HOY); L.h=HOY; } else if(k==="mes"){ L.d=m+"-01"; L.h=HOY; }
  else if(k==="anterior"){ const a=mesMas(m,-1); L.d=a+"-01"; L.h=ymd(new Date(+m.slice(0,4), +m.slice(5,7)-1, 0)); }
  render(); }
/* libro diario: una fila por movimiento, con su Ingreso o su Egreso */
function libroFilas(){
  const L=libroEstado(), q=(L.q||"").toLowerCase().trim(), out=[];
  movsRango(L.d, L.h).forEach(dia=>{
    [...dia.ing.map(x=>({...x,e:1})), ...dia.egr.map(x=>({...x,e:0}))].forEach(x=>{
      const d=descMov(x);
      if(L.medio && x.medio!==L.medio) return;
      if(q && !(d.t+" "+d.s+" "+d.k+" "+x.medio).toLowerCase().includes(q)) return;
      out.push({f:dia.f, x, d}); });
  });
  return out;
}
function libroMes(n){ const L=libroEstado(), m=mesMas(L.d.slice(0,7),n); L.d=m+"-01"; const fin=ymd(new Date(+m.slice(0,4), +m.slice(5,7), 0)); L.h=fin>HOY?HOY:fin; L.ver=false; render(); }
/* resumen del período del libro: turnos, plata por medio, cuentas por cobrar */
function libroResumenHTML(fs,ing,egr){
  const L=libroEstado(), tp=S.turnos.filter(t=>t.fecha>=L.d&&t.fecha<=L.h), re=tp.filter(t=>t.estado==="realizado");
  const n=e=>tp.filter(t=>t.estado===e).length, serv=re.reduce((a,t)=>a+its(t).length,0), cl=new Set(re.map(t=>t.cliente)).size;
  const fact=re.reduce((a,t)=>a+(+t.precio||0),0), prom=re.length?Math.round(fact/re.length):0;
  const porMedio=MEDIOS_CAJA.map(m=>({m,v:fs.filter(y=>y.x.e&&y.x.medio===m).reduce((a,y)=>a+y.x.monto,0)})).filter(x=>x.v>0);
  const cpc=cuentasPorCobrar(), cpcPer=cpc.filter(t=>t.fecha>=L.d&&t.fecha<=L.h), cpcOtras=cpc.filter(t=>t.fecha<L.d||t.fecha>L.h);
  const k=(l,v,d)=>`<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div>${d?`<div class="d">${d}</div>`:""}</div>`;
  return `<div class="kpis" style="margin-bottom:14px">
    ${k("Entró",`<span class="pos">${fmt(ing)}</span>`,porMedio.map(x=>rot(x.m)+" "+fmt(x.v)).join(" · "))}
    ${k("Salió",`<span class="neg">${fmt(egr)}</span>`,"quedó "+fmt(ing-egr))}
    ${k("Turnos cobrados",re.length,`${serv} servicios · ${cl} clientas · ticket ${fmt(prom)}`)}
    ${k("Otros turnos",n("confirmado")+n("pendiente")+n("porcobrar"),`${n("porcobrar")} falta cobrar · ${n("ausente")} no vinieron · ${n("cancelado")} cancelados`)}
  </div>
  ${cpc.length?`<div class="panel falta" style="margin-bottom:14px"><b>Cuentas por cobrar: ${fmt(cpc.reduce((a,t)=>a+deudaSaldo(t),0))}</b><small style="display:block">${cpcPer.length?`De este período: ${cpcPer.length} (${fmt(cpcPer.reduce((a,t)=>a+deudaSaldo(t),0))}). `:""}${cpcOtras.length?`De otras fechas: ${cpcOtras.length} (${fmt(cpcOtras.reduce((a,t)=>a+deudaSaldo(t),0))}). `:""}Se cobran desde el turno o en Caja.</small>${cpc.slice(0,8).map(t=>`<div class="list-item" style="cursor:pointer" onclick="verTurno('${t.id}')"><div class="grow"><b>${esc(t.cliente)}</b><small>turno del ${fCorta(t.fecha)}</small></div><b>${fmt(deudaSaldo(t))}</b></div>`).join("")}${cpc.length>8?`<small>y ${cpc.length-8} más en Caja</small>`:""}</div>`:""}`;
}
function libro(){
  const L=libroEstado(); if(L.h>HOY) L.h=HOY; if(L.d>L.h) L.d=L.h;
  const m=L.d.slice(0,7), mesCompleto=L.d===m+"-01" && (L.h===HOY || L.h===ymd(new Date(+m.slice(0,4), +m.slice(5,7), 0)));
  const fs=libroFilas(), ing=fs.filter(y=>y.x.e).reduce((a,y)=>a+y.x.monto,0), egr=fs.filter(y=>!y.x.e).reduce((a,y)=>a+y.x.monto,0);
  let dia=null;
  $("#main").innerHTML=`
  <div class="head"><div><h1>Libro diario</h1><div class="sub">Todos los movimientos de plata, en orden. Lo que entra va en Ingreso y lo que sale en Egreso.</div></div>
    <div class="row"><button class="btn sm" onclick="exportarLibro()">Descargar para Excel</button></div></div>
  <div class="lb-barra">
    <div class="lb-mes"><button class="btn sm" aria-label="Mes anterior" onclick="libroMes(-1)">‹</button><b>${mesCompleto?cap(mesTxt(m))+" "+m.slice(0,4):`Del ${fCorta(L.d)} al ${fCorta(L.h)}`}</b><button class="btn sm" aria-label="Mes siguiente" ${m>=HOY.slice(0,7)?"disabled":""} onclick="libroMes(1)">›</button></div>
    <select class="inl" style="width:auto" aria-label="Medio de pago" onchange="libroEstado().medio=this.value;render()"><option value="">Todos los medios</option>${PAGOS.map(x=>`<option value="${x}" ${L.medio===x?"selected":""}>${rot(x)}</option>`).join("")}</select>
    <input class="inl lb-q" placeholder="Buscar…" value="${esc(L.q)}" onchange="libroEstado().q=this.value;render()">
  </div>
  ${libroResumenHTML(fs,ing,egr)}
  ${fs.length&&!(L.ver||L.q||L.medio)?`<button class="btn" style="margin:0 0 14px" onclick="libroEstado().ver=true;render()">Ver los ${fs.length} movimientos, día por día</button>`:""}
  ${fs.length&&(L.ver||L.q||L.medio)?`<div class="panel lb"><div class="tw"><table class="lb-t lb-d"><thead><tr><th>Fecha</th><th>Detalle</th><th>Medio</th><th class="n">Ingreso</th><th class="n">Egreso</th></tr></thead><tbody>
    ${fs.map(y=>{ const nuevo=y.f!==dia; dia=y.f; const fe=`${String(parse(y.f).getDate()).padStart(2,"0")}/${String(parse(y.f).getMonth()+1).padStart(2,"0")}`;
      return `<tr class="lb-r ${nuevo?"lb-nd":""} ${y.d.on?"clk":""}" ${y.d.on?`onclick="${y.d.on}"`:""}><td class="lb-f">${nuevo?fe:""}</td><td><b>${esc(y.d.t)}</b>${y.d.s?`<small>${esc(y.d.s)}</small>`:""}<small class="lb-mm">${rot(y.x.medio)}</small></td><td class="lb-m">${rot(y.x.medio)}</td><td class="n pos">${y.x.e?fmt(y.x.monto):""}</td><td class="n neg">${y.x.e?"":fmt(y.x.monto)}</td></tr>`; }).join("")}
    </tbody><tfoot><tr><td></td><td>Totales</td><td></td><td class="n pos">${fmt(ing)}</td><td class="n neg">${fmt(egr)}</td></tr><tr class="lb-dif"><td></td><td>Quedó (ingresos − egresos)</td><td></td><td class="n" colspan="2">${fmt(ing-egr)}</td></tr></tfoot></table></div></div>
  <p class="note">Ingreso: cobros de servicios, anticipos, productos, paquetes y gift cards. Egreso: pagos, comisiones bancarias, retiros y adelantos. Lo cobrado con canje o gift card no cuenta. Toca un cobro para ver el turno.</p>`
  :(fs.length?"":`<div class="panel"><p class="muted" style="margin:0">No hay movimientos en este período.</p></div>`)}`;
}
function exportarLibro(){
  const L=libroEstado(), q=v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`;
  const filas=[["Fecha","Detalle","Descripción","Medio","Ingreso","Egreso"]];
  libroFilas().forEach(y=>filas.push([y.f,y.d.t,y.d.s,y.x.medio,y.x.e?y.x.monto:"",y.x.e?"":y.x.monto]));
  const txt="﻿"+filas.map(r=>r.map(q).join(";")).join("\n");
  const u=URL.createObjectURL(new Blob([txt],{type:"text/csv;charset=utf-8"})), a=document.createElement("a"); a.href=u; a.download=`${SALON.corto}-libro-diario-${L.d}-a-${L.h}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); toast("Libro descargado");
}
/* detalle de lo cobrado (hoy o en el mes): por medio de pago y día por día */
function detalleCobrado(d,h,titulo){
  const dias=movsRango(d,h), ing=dias.flatMap(x=>x.ing), tot=ing.reduce((a,x)=>a+x.monto,0), salio=dias.flatMap(x=>x.egr).reduce((a,x)=>a+x.monto,0);
  const porMedio=MEDIOS_CAJA.map(m=>({m, v:ing.filter(x=>x.medio===m).reduce((a,x)=>a+x.monto,0)})).filter(x=>x.v);
  const unico=d===h;
  openModal(`<h3>${titulo}</h3><p class="muted" style="margin-top:-8px">${unico?cap(fechaLarga(d)):`Del ${fCorta(d)} al ${fCorta(h)}`} · ${ing.length} ${ing.length===1?"cobro":"cobros"}</p>
    <div class="kpis" style="grid-template-columns:repeat(2,1fr);margin:0 0 12px"><div class="kpi"><div class="l">Cobrado</div><div class="v pos">${fmt(tot)}</div></div><div class="kpi"><div class="l">Salió</div><div class="v neg">${fmt(salio)}</div></div></div>
    ${porMedio.length?`<table><tbody>${porMedio.map(x=>`<tr><td>${rot(x.m)}</td><td class="n">${fmt(x.v)}</td></tr>`).join("")}</tbody></table>`:'<p class="muted">Todavía no hay cobros.</p>'}
    ${unico?(ing.length?`<div class="tw" style="margin-top:12px"><table><thead><tr><th>Concepto</th><th>Medio</th><th class="n">Monto</th></tr></thead><tbody>${ing.map(x=>{ const y=descMov(x); return `<tr ${y.on?`class="clk" onclick="${y.on}"`:""}><td>${esc(y.t)}${y.s?`<div class="muted" style="font-size:13px">${esc(y.s)}</div>`:""}</td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`; }).join("")}</tbody></table></div>`:"")
    :`<div class="tw" style="margin-top:12px"><table><thead><tr><th>Día</th><th class="n">Cobros</th><th class="n">Cobrado</th></tr></thead><tbody>${dias.slice().reverse().filter(x=>x.ing.length).map(x=>`<tr class="clk" onclick="closeModal();S.fechaCaja='${x.f}';go('caja')"><td>${cap(fechaLarga(x.f))}</td><td class="n">${x.ing.length}</td><td class="n pos">${fmt(x.ing.reduce((a,y)=>a+y.monto,0))}</td></tr>`).join("")}</tbody></table></div>`}
    <div class="mfoot"><button class="btn" onclick="closeModal();go('rentabilidad')">Ver ganancias</button><button class="btn" onclick="closeModal();libroEstado().d='${d}';libroEstado().h='${h}';go('libro')">Libro diario</button><button class="btn dark" onclick="closeModal();S.fechaCaja=HOY;go('caja')">Abrir la caja de hoy</button></div>`, true);
}
function caja(){
  const f=S.fechaCaja, {ing,egr}=movimientosDia(f);
  const ingresos=ing.reduce((a,x)=>a+x.monto,0), egresos=egr.reduce((a,x)=>a+x.monto,0);
  const esCB=x=>x.tipo==="gasto"&&x.g&&esComBanco(x.g), comBancoDia=egr.filter(esCB).reduce((a,x)=>a+x.monto,0);
  const porMedio=MEDIOS_CAJA.map(m=>({m, v:ing.filter(x=>x.medio===m).reduce((a,x)=>a+x.monto,0)})), otrosEgr=egresos-comBancoDia;
  const tr=S.turnos.filter(t=>t.fecha===f && t.estado==="realizado"), ventasDia=S.ventas.filter(v=>v.fecha===f&&prod(v.prodId));
  const deudaDia=tr.reduce((a,t)=>a+(+t.deuda||0),0), canjeDia=tr.reduce((a,t)=>a+canjeDe(t),0);
  const comisHoy=tr.reduce((a,t)=>a+expandir(its(t)).reduce((b,i)=>b+valorCom(i)*i.factor*comDe(i.proId,i.servId),0),0);
  const cierre=S.cierres[f], e=efectivoEsperado(f);
  const fc=S.turnos.filter(t=>t.estado==="porcobrar");
  const fila = x => {
    if(x.tipo==="turno") return `<tr class="clk" onclick="verTurno('${x.t.id}')"><td><b>${x.t.hora}</b> ${nombresServ(x.t)}<div class="muted" style="font-size:13px">${esc(x.t.cliente)}${senaDe(x.t)?` · ya había pagado ${fmt(senaDe(x.t))} de anticipo`:""}</div>${prodsTurno(x.t).length?`<div class="muted" style="font-size:13px">+ ${prodsTurno(x.t).map(y=>esc(y.nombre)+(y.cant>1?" x"+y.cant:"")).join(", ")}</div>`:""}${+x.t.deuda>0?`<div style="font-size:13px;color:var(--alert)">Quedó debiendo ${fmt(x.t.deuda)}</div>`:""}${canjeDe(x.t)>0?`<div class="muted" style="font-size:13px">${fmt(canjeDe(x.t))} por canje Nifty (no entra a la caja)</div>`:""}</td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="deuda") return `<tr class="clk" onclick="verTurno('${x.t.id}')"><td>Cobro de cuenta pendiente<div class="muted" style="font-size:13px">${esc(x.t.cliente)} · turno del ${fCorta(x.t.fecha)}</div></td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="sena") return `<tr class="clk" onclick="verTurno('${x.t.id}')"><td>Anticipo online<div class="muted" style="font-size:13px">${esc(x.t.cliente)} · turno del ${parse(x.t.fecha).getDate()}/${parse(x.t.fecha).getMonth()+1}</div></td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="giftcard") return `<tr><td>Gift card ${x.g.codigo}<div class="muted" style="font-size:13px">Para ${esc(x.g.para)}, de ${esc(x.g.de||"–")}</div></td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="paquete") return `<tr><td>Paquete: ${esc(paq(x.v.paqId).nombre)}<div class="muted" style="font-size:13px">${esc(S.clientes.find(c=>c.id===x.v.clienteId).nombre)}</div></td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="venta") return `<tr><td>Venta: ${esc(prod(x.v.prodId).nombre)}${x.v.cant>1?" x"+x.v.cant:""}${x.v.cliente?`<div class="muted" style="font-size:13px">${esc(x.v.cliente)}</div>`:""}</td><td>${rot(x.medio)}</td><td class="n pos">${fmt(x.monto)}</td></tr>`;
    if(x.tipo==="gasto") return `<tr><td>${esc(x.g.desc)}<div class="muted" style="font-size:13px">${x.g.cat}</div></td><td>${rot(x.medio)}</td><td class="n neg">${fmt(-x.monto)}</td></tr>`;
    return `<tr><td>${x.r.proId?"Adelanto a "+pro(x.r.proId).nombre:"Retiro de efectivo"}${x.r.motivo?`<div class="muted" style="font-size:13px">${esc(x.r.motivo)}</div>`:""}${puedeCobrar()?`<button class="btn sm ghost rt-del" onclick="borrarRetiro('${x.r.id}')">Eliminar</button>`:""}</td><td>Efectivo</td><td class="n neg">${fmt(-x.monto)}</td></tr>`;
  };
  $("#main").innerHTML = `
  <div class="head"><div><h1>Caja</h1><div class="sub">${cap(fechaLarga(f))}${f===HOY?" (hoy)":""}</div></div>
    <div class="row"><input type="date" class="btn sm" style="padding:5px 10px" value="${f}" max="${HOY}" onchange="S.fechaCaja=this.value;render()">
    <button class="btn sm" onclick="nuevoGasto(S.fechaCaja)">Registrar un pago</button><button class="btn sm" onclick="verGiftcards()">Gift cards${S.giftcards.filter(g=>g.estado==="verificar").length?` (${S.giftcards.filter(g=>g.estado==="verificar").length} para verificar)`:""}</button><button class="btn sm" onclick="registrarRetiro()">Retiro o adelanto</button><button class="btn sm" onclick="venderProducto()">Vender producto</button>
    ${cierre?"":(S.aperturas||{})[f]?`<button class="btn dark sm" onclick="cerrarCaja()">Cerrar la caja</button>`:`<button class="btn dark sm" onclick="abrirCaja()">Abrir la caja</button>`}</div></div>
  ${(S.aperturas||{})[f]?`<p class="note" style="margin:-10px 0 14px">Caja abierta por <b>${esc(S.aperturas[f].por)}</b> a las ${S.aperturas[f].hora} con ${fmt(S.aperturas[f].fondo)} de cambio.</p>`:""}
  ${cierre?`<div class="cierre ${cierre.dif===0?"ok":"bad"}"><b>Caja cerrada</b> por ${cierre.por} a las ${cierre.hora}. Debía haber ${fmt(cierre.esperado)}, se contaron ${fmt(cierre.contado)}: ${cierre.dif===0?"cerró justa.":cierre.dif>0?"sobraron "+fmt(cierre.dif)+".":"faltaron "+fmt(-cierre.dif)+"."}${cierre.nota?` <i>"${esc(cierre.nota)}"</i>`:""} <button class="back" style="margin:0 0 0 6px" onclick="delete S.cierres[S.fechaCaja];render()">Reabrir</button></div>`:""}
  <div class="kpis">
    <div class="kpi"><div class="l">Entró</div><div class="v pos">${fmt(ingresos)}</div><div class="d">${tr.length} servicios${ventasDia.length?` y ${ventasDia.length} ${ventasDia.length===1?"producto":"productos"}`:""}${ing.some(x=>x.tipo==="sena")?" y anticipos":""}</div></div>
    <div class="kpi"><div class="l">Salió</div><div class="v neg">${fmt(egresos)}</div><div class="d">pagos, retiros y adelantos</div></div>
    <div class="kpi"><div class="l">Efectivo en la caja</div><div class="v">${fmt(e.total)}</div><div class="d">con fondo de ${fmt(e.fondo)}</div></div>
    ${esAdmin()?`<button class="kpi clk" onclick="verComisiones('${f}','${f}','Comisiones del día')"><div class="l">Comisiones del día</div><div class="v">${fmt(comisHoy)}</div><div class="d">se pagan a fin de mes · ver detalle</div></button>`:`<div class="kpi"><div class="l">Comisiones del día</div><div class="v">${fmt(comisHoy)}</div><div class="d">se pagan a fin de mes</div></div>`}
  </div>
  ${fc.length?`<div class="panel falta" style="margin-bottom:18px"><h2>Falta cobrar (${fc.length})</h2>${fc.map(t=>`<div class="list-item"><div class="t">${t.hora}</div><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)} con ${nombresPros(t)}</small></div><b style="margin-right:10px">${fmt(t.precio-senaDe(t)+(t.cmdProds||[]).reduce((a,x)=>a+prod(x.prodId).precio*x.cant,0))}</b><button class="btn dark sm" onclick="abrirComanda('${t.id}')">Cobrar</button></div>`).join("")}</div>`:""}
  ${cuentasPorCobrar().length?`<div class="panel falta" style="margin-bottom:18px"><h2>Cuentas por cobrar (${cuentasPorCobrar().length}) · ${fmt(cuentasPorCobrar().reduce((a,t)=>a+deudaSaldo(t),0))}</h2>${cuentasPorCobrar().map(t=>`<div class="list-item"><div class="grow"><b>${esc(t.cliente)}</b><small>${nombresServ(t)} · turno del ${fCorta(t.fecha)}${(t.cobrosDeuda||[]).length?` · ya pagó ${fmt(t.cobrosDeuda.reduce((a,x)=>a+x.monto,0))} de ${fmt(t.deuda)}`:""}</small></div><b style="margin-right:10px">${fmt(deudaSaldo(t))}</b>${puedeCobrar()?`<button class="btn dark sm" onclick="cobrarCuenta('${t.id}')">Registrar pago</button>`:""}</div>`).join("")}</div>`:""}
  ${ventasDia.length?`<div class="panel" style="margin-bottom:18px"><h2>Productos vendidos (${ventasDia.length}) · ${fmt(ventasDia.reduce((a,v)=>a+v.precio*v.cant,0))}</h2>${ventasDia.map(v=>`<div class="list-item"${v.turnoId?` style="cursor:pointer" onclick="verTurno('${v.turnoId}')"`:""}><div class="grow"><b>${esc(prod(v.prodId).nombre)}${v.cant>1?" x"+v.cant:""}</b><small>${v.cliente?esc(v.cliente)+" · ":""}${v.vendidoPor&&pro(v.vendidoPor)?"lo vendió "+esc(pro(v.vendidoPor).nombre)+" · ":""}${v.turnoId?"con el turno":"venta suelta"}${v.pago?" · "+esc(medioN(v.pago)):""}</small></div><b>${fmt(v.precio*v.cant)}</b></div>`).join("")}</div>`:""}
  <div class="grid2">
    <div class="panel"><h2>Movimientos</h2><div class="tw"><table>
      <thead><tr><th>Concepto</th><th>Medio</th><th class="n">Monto</th></tr></thead><tbody>
      ${ing.map(fila).join("")}${egr.map(fila).join("")}
      ${!ing.length&&!egr.length?'<tr><td colspan="3" class="muted">No hay movimientos este día.</td></tr>':""}
      </tbody></table></div></div>
    <div class="panel"><h2>Por medio de pago</h2>
      <table><tbody>${porMedio.map(x=>`<tr><td>${rot(x.m)}</td><td class="n ${x.v<0?"neg":""}">${fmt(x.v)}</td></tr>`).join("")}
        <tr class="cb-row"><td><b>Total cobrado</b> <small class="muted">(lo de tarjeta tiene que coincidir con el cierre de la terminal)</small></td><td class="n"><b>${fmt(ingresos)}</b></td></tr>
        ${deudaDia?`<tr><td>Quedó a cuenta por cobrar <small class="muted">(de turnos de hoy, no entró a la caja)</small></td><td class="n">${fmt(deudaDia)}</td></tr>`:""}${canjeDia?`<tr><td>Por canje Nifty <small class="muted">(no entra a la caja)</small></td><td class="n">${fmt(canjeDia)}</td></tr>`:""}
        <tr><td>Comisiones bancarias <small class="muted">(tarjeta ${COM_BANCO[TARJ]}%)</small></td><td class="n neg">− ${fmt(comBancoDia)}</td></tr>
        ${otrosEgr?`<tr><td>Pagos, retiros y adelantos</td><td class="n neg">− ${fmt(otrosEgr)}</td></tr>`:""}</tbody>
      <tfoot><tr><td>Le queda al salón</td><td class="n">${fmt(ingresos-egresos)}</td></tr></tfoot></table>
      <p class="note">Al final del día, toca <b>Cerrar la caja</b>: cuentas el efectivo y el sistema te dice si sobra o falta.</p></div>
  </div>`;
}

/* pagos divididos en la comanda */
function renderPagosCmd(tot){
  const c=S.cmd; if(!c.pagos) c.pagos=[{medio:"Efectivo", monto:tot}];
  const puedeCPC=tot>0&&!c.canjeOk&&!!cliDe(S.turnos.find(x=>x.id===c.id));
  if(!puedeCPC) c.pagos=c.pagos.filter(p=>p.medio!==CPC);
  if(!c.pagos.length) c.pagos=[{medio:"Efectivo", monto:tot}];
  c.aCuenta=c.pagos.some(p=>p.medio===CPC);
  if(c.pagos.length===1&&!(c.canjeOk&&c.pagos[0].medio!==CANJE)) c.pagos[0].monto=tot;
  { const cp=c.pagos.find(p=>p.medio===CPC); if(cp) cp.monto=Math.max(0,tot-c.pagos.filter(p=>p!==cp&&p.medio!==CANJE).reduce((a,p)=>a+(+p.monto||0),0)); }
  $("#cmd-pagos").innerHTML = c.pagos.map((p,k)=>`<div class="cmd-row pg">
      <select aria-label="Medio de pago" onchange="S.cmd.pagos[${k}].medio=this.value;renderPagosCmd(${tot})">${[...PAGOS,"Gift card",...(c.canjeOk?[CANJE]:[]),...(puedeCPC?[CPC]:[])].map(m=>`<option value="${m}" ${m===p.medio?"selected":""}>${rot(m)}</option>`).join("")}</select>
      <input aria-label="Monto" type="number" value="${p.monto}" ${(c.pagos.length===1&&!(c.canjeOk&&p.medio!==CANJE))||p.medio===CPC?"readonly":""} oninput="S.cmd.pagos[${k}].monto=+this.value||0;faltaPg(${tot})" onblur="renderPagosCmd(${tot})">
      <button class="x" aria-label="Quitar" onclick="S.cmd.pagos.splice(${k},1);renderPagosCmd(${tot})" ${c.pagos.length===1?"disabled":""}>×</button>
      ${p.medio==="Gift card"?`<div class="cmd-largo">Código: <input class="inl" style="width:150px;text-transform:uppercase" value="${esc(p.codigo||"")}" oninput="S.cmd.pagos[${k}].codigo=this.value.toUpperCase().trim();const g=S.giftcards.find(x=>x.codigo===S.cmd.pagos[${k}].codigo&&x.estado==='activa');this.nextElementSibling.textContent=g?'Saldo '+fmt(g.saldo):(this.value?'Código no válido':'')" placeholder="${SALON.codigo}-XXXXX"><span class="muted"></span></div>`:""}</div>`).join("")
    + `<p class="pg-falta" id="pg-falta"></p>`
    + `<button class="back" style="margin:2px 14px 0 0;color:var(--caramel)" onclick="dividirPago(${tot})">+ Dividir el pago</button>`
    ;
  faltaPg(tot);
}
function dividirPago(tot){ const c=S.cmd; if(c.pagos.length===1){ const mitad=Math.round(tot/2/10)*10; c.pagos[0].monto=mitad; c.pagos.push({medio:c.pagos[0].medio==="Efectivo"?TARJ:"Efectivo", monto:tot-mitad}); } else c.pagos.push({medio:TRANSF, monto:Math.max(0,tot-c.pagos.reduce((a,p)=>a+(+p.monto||0),0))}); renderPagosCmd(tot); }
function faltaPg(tot){ const c=S.cmd, el=$("#pg-falta"); if(!el) return; const asigC=c.pagos.filter(p=>p.medio===CANJE).reduce((a,p)=>a+(+p.monto||0),0), asig=c.pagos.filter(p=>p.medio!==CANJE).reduce((a,p)=>a+(+p.monto||0),0), falta=tot-asig-asigC, ok=$("#cmd-ok");
  if(c.canjeOk){ const cj=asigC+Math.max(0,falta); el.className="pg-falta "+(falta<0?"neg":""); el.textContent=falta<0?"Te pasaste por "+fmt(-falta):(cj>0?`Va por canje Nifty: ${fmt(cj)} (no entra a la caja)`:"");
    if(ok&&falta>=0) ok.textContent = asig>0?`Cobrar ${fmt(asig)}${cj>0?` + ${fmt(cj)} de canje`:""}`:(cj>0?"Cerrar con canje Nifty":"Cerrar comanda"); return; }
  if(c.aCuenta){ const cp=c.pagos.filter(p=>p.medio===CPC).reduce((a,p)=>a+(+p.monto||0),0), cobra=asig-cp; el.className="pg-falta "+(cobra<0?"neg":""); el.textContent = cp>0?`Queda a cuenta por cobrar: ${fmt(cp)}`:""; if(ok) ok.textContent = cp>0?(cobra>0?`Cobrar ${fmt(cobra)} y dejar ${fmt(cp)} a cuenta`:`Dejar ${fmt(cp)} a cuenta por cobrar`):"Cobrar"; return; }
  el.className="pg-falta "+(falta<0?"neg":""); el.textContent = c.pagos.length>1&&falta!==0 ? (falta>0?"Falta asignar "+fmt(falta):"Te pasaste por "+fmt(-falta)) : ""; }

/* ============ etapa 2: pose, paquetes, retoques, fotos, alergia, reseñas, descuentos ============ */
function segmentos(servId, start, dur){ const s=serv(servId); if(!s||!s.pose) return [[start,start+dur]]; const a=start+s.pose.desde, b=a+s.pose.dur; return [[start,a],[b,start+dur]].filter(([x,y])=>y>x); }
function valorItem(i){ return (+i.precio||0) || (+i.ref||0); }
const cliDe = t => S.clientes.find(c=>c.nombre===t.cliente);
function necesitaTest(t){ const c=cliDe(t); if(!its(t).some(i=>serv(i.servId).test)) return false; return !(c && c.test && c.test.ok && diasDesde(c.test.fecha)<=365); }
function testReaccion(t){ const c=cliDe(t); return !!(c && c.test && !c.test.ok); }
function volverA(tipo, id){ if(tipo==="cli") verCliente(id); else if(tipo==="turno") verTurno(id); else { closeModal(); render(); } }
function registrarTest(clienteId, tipo, vid){
  openModal(`<h3>Prueba de alergia</h3><p class="muted" style="margin-top:-8px">Se aplica un poco de tintura detrás de la oreja y se revisa a las 48 horas.</p>
    <div class="f"><label for="pt-f">Fecha</label><input id="pt-f" type="date" value="${HOY}" max="${HOY}"></div>
    <div class="f"><label>Resultado</label><div class="seg" id="pt-r"><button type="button" class="on" data-v="ok" onclick="document.querySelectorAll('#pt-r button').forEach(b=>b.classList.toggle('on',b===this))">Sin reacción</button><button type="button" data-v="no" onclick="document.querySelectorAll('#pt-r button').forEach(b=>b.classList.toggle('on',b===this))">Tuvo reacción</button></div></div>
    <div class="mfoot"><button class="btn" onclick="volverA('${tipo||""}','${vid||""}')">Cancelar</button><button class="btn dark" onclick="guardarTest('${clienteId}');volverA('${tipo||""}','${vid||""}')">Guardar</button></div>`);
}
function guardarTest(id){ const c=S.clientes.find(x=>x.id===id); c.test={fecha:$("#pt-f").value||HOY, ok:document.querySelector("#pt-r button.on").dataset.v==="ok"}; toast(c.test.ok?"Prueba registrada":"Registrado: tuvo reacción"); }

/* paquetes */
const paq = id => S.paquetes.find(p=>p.id===id);
const bonosActivos = c => (c&&c.bonos||[]).filter(b=>b.usadas<b.total);
function panelPaquetes(){
  return `<div class="panel" style="margin-top:18px"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Paquetes de sesiones</h2><button class="btn sm" onclick="formPaquete()">Nuevo paquete</button></div>
    <p class="muted" style="margin:0 0 8px;font-size:13.5px">Se venden desde la ficha de la clienta y cada visita descuenta una sesión en la comanda.</p>
    <div class="tw"><table><thead><tr><th>Paquete</th><th class="n">Sesiones</th><th class="n">Precio</th><th class="n">Sueltas saldrían</th><th class="n">Activos</th></tr></thead><tbody>
    ${S.paquetes.map(p=>{ const s=serv(p.servId), suelto=s.precio*p.sesiones, act=S.clientes.reduce((a,c)=>a+(c.bonos||[]).filter(b=>b.paqId===p.id&&b.usadas<b.total).length,0);
      return `<tr><td><b>${esc(p.nombre)}</b></td><td class="n">${p.sesiones}</td><td class="n">${fmt(p.precio)}</td><td class="n">${fmt(suelto)} <span class="chip real">ahorra ${Math.round((1-p.precio/suelto)*100)}%</span></td><td class="n">${act}</td></tr>`; }).join("")}</tbody></table></div></div>`;
}
function formPaquete(){
  openModal(`<h3>Nuevo paquete</h3>
    <div class="f"><label for="pq-s">Servicio</label><select id="pq-s">${opcionesServ(null, s=>` (${fmt(s.precio)} suelto)`)}</select></div>
    <div class="f2"><div class="f"><label for="pq-n">Cantidad de sesiones</label><input id="pq-n" type="number" value="6" min="2"></div><div class="f"><label for="pq-p">Precio del paquete</label><input id="pq-p" type="number" placeholder="0"></div></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarPaquete()">Crear paquete</button></div>`);
}
function guardarPaquete(){ const s=serv($("#pq-s").value), n=+$("#pq-n").value, pr=+$("#pq-p").value;
  if(!(n>=2)) return $("#err").textContent="Pon al menos 2 sesiones."; if(!(pr>0)) return $("#err").textContent="Escribe el precio del paquete.";
  S.paquetes.push({id:uid("pq"), nombre:`${s.nombre} · ${n} sesiones`, servId:s.id, sesiones:n, precio:pr}); closeModal(); render(); toast("Paquete creado"); }
function venderPaquete(clienteId){
  openModal(`<h3>Vender paquete</h3>
    <div class="f"><label for="vq-p">Paquete</label><select id="vq-p">${S.paquetes.map(p=>`<option value="${p.id}">${esc(p.nombre)} · ${fmt(p.precio)}</option>`).join("")}</select></div>
    <div class="f"><label for="vq-m">Cobrar con</label><select id="vq-m">${PAGOS.map(m=>`<option value="${m}">${rot(m)}</option>`).join("")}</select></div>
    <div class="mfoot"><button class="btn" onclick="verCliente('${clienteId}')">← Volver</button><button class="btn dark" onclick="guardarVentaPaq('${clienteId}')">Cobrar y activar</button></div>`);
}
function guardarVentaPaq(clienteId){
  const c=S.clientes.find(x=>x.id===clienteId), p=paq($("#vq-p").value);
  c.bonos=c.bonos||[]; c.bonos.push({id:uid("bo"), paqId:p.id, total:p.sesiones, usadas:0, fecha:HOY});
  S.ventasPaq.push({id:uid("vq"), fecha:HOY, clienteId, paqId:p.id, monto:p.precio, pago:$("#vq-m").value});
  toast("Paquete vendido y activado"); verCliente(clienteId);
}

/* retoques */
function retoqueDe(x){
  if(x.prox || x.dias===null || x.dias<14) return null; let mejor=null;
  const vistos={}; x.visitas.forEach(t=>its(t).forEach(i=>{ if(!vistos[i.servId]) vistos[i.servId]=t.fecha; }));
  Object.entries(vistos).forEach(([sid,f])=>{ const s=serv(sid); if(!s||!s.retoque) return; const d=diasDesde(f); if(d>=s.retoque && d<=s.retoque*1.6){ const atraso=d-s.retoque; if(!mejor||atraso>mejor.atraso) mejor={serv:s, dias:d, atraso}; } });
  return mejor;
}
function msgRetoque(x){ const sem=Math.round(x.toca.dias/7); return `¡Hola ${x.c.nombre.split(" ")[0]}! 💛 Ya pasaron ${sem} semanas de tu ${x.toca.serv.nombre.toLowerCase()} en ${SALON.nombre}. ¿Quieres que te apartemos tu retoque? Puedes sacar tu cita tú misma en cmgpeluqueria.online o respondernos este mensaje y te pasamos los horarios libres ✨`; }
function msgCumple(c){ return `¡Feliz cumple, ${c.nombre.split(" ")[0]}! 🎉 De parte de todo el equipo de ${SALON.nombre} te regalamos un 15% en tu próximo servicio este mes. ¡Te esperamos! ✨`; }
function msgMala(t){ return `¡Hola ${t.cliente.split(" ")[0]}! Gracias por contestarnos 💛 Lamentamos mucho que tu visita no haya sido la que esperabas. ¿Nos cuentas qué pasó? Nos importa de verdad y queremos resolverlo para que la próxima vez te vayas feliz.`; }
function msgResena(t){ return `¡Hola ${t.cliente.split(" ")[0]}! 💛\n\nMuchas gracias por tu puntuación. Estamos muy contentas de que hayas disfrutado tu visita y de que seas nuestra clienta.\n\nSi puedes, ayúdanos con una reseña en Google Maps (te lleva 1 minuto):\n1. Abre el link\n2. Toca las estrellas (5 si te encantó)\n3. Escribe una frase si quieres y toca Publicar\n\n👉 ${SALON.mapa}\n\n¡Gracias!`; }

/* fotos */
function svgComprobante(monto, nombre){
  return "data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420"><rect width="300" height="420" rx="18" fill="#fff"/><rect width="300" height="90" rx="18" fill="#00A650"/><rect y="70" width="300" height="20" fill="#00A650"/><text x="150" y="52" font-family="sans-serif" font-size="18" fill="#fff" text-anchor="middle" font-weight="700">Transferencia enviada</text><text x="150" y="150" font-family="sans-serif" font-size="34" fill="#111" text-anchor="middle" font-weight="700">$ ${monto.toLocaleString("es-MX")}</text><text x="30" y="210" font-family="sans-serif" font-size="13" fill="#777">De</text><text x="30" y="230" font-family="sans-serif" font-size="15" fill="#111">${nombre}</text><text x="30" y="270" font-family="sans-serif" font-size="13" fill="#777">Para</text><text x="30" y="290" font-family="sans-serif" font-size="15" fill="#111">Gaona Celia Mabel · Celia1202</text><text x="30" y="330" font-family="sans-serif" font-size="13" fill="#777">Comprobante de ejemplo</text><text x="30" y="350" font-family="sans-serif" font-size="15" fill="#111">N.º 48213377</text></svg>`);
}
function svgPelo(cols, label, estilo){
  const liso=estilo==="liso", fr=estilo==="liso0";
  const strands=Array.from({length:14},(_,i)=>liso?`<path d="M${10+i*9} 0 L ${10+i*9} 200" stroke="url(#g)" stroke-width="9" fill="none" opacity="${.82+(i%3)*.06}"/>`:`<path d="M${10+i*9} 0 C ${(fr?-4:5)+i*9} 60, ${(fr?26:18)+i*9} 120, ${(fr?2:8)+i*9} 200" stroke="url(#g)" stroke-width="${fr?11:9}" fill="none" opacity="${.7+(i%3)*.08}"/>`).join("");
  return "data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 200"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200">${cols.map((c,i)=>`<stop offset="${i/(cols.length-1)}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="140" height="200" fill="#EFE9E1"/>${strands}${label?`<rect x="0" y="172" width="140" height="28" fill="rgba(0,0,0,.55)"/><text x="70" y="191" font-family="sans-serif" font-size="13" fill="#fff" text-anchor="middle">${label}</text>`:""}</svg>`);
}
function subirFoto(input, destino){
  [...(input.files||[])].forEach(f=>{ const r=new FileReader(); r.onload=()=>destino(r.result); r.readAsDataURL(f); });
}
function fotosTurno(t){ const c=cliDe(t); return (c&&c.fotos||[]).filter(f=>f.turnoId===t.id); }
function fotoTurno(tid, tipo, input, volver){
  const t=S.turnos.find(x=>x.id===tid), c=cliDe(t); if(!c) return;
  subirFoto(input, src=>{ c.fotos=c.fotos||[]; c.fotos.unshift({id:uid("f"), src, tipo, fecha:t.fecha, turnoId:t.id}); toast("Foto guardada en la ficha de "+c.nombre.split(" ")[0]); if(volver==="cmd") renderComanda(); else verTurno(tid); });
}
function bloqueFotosTurno(t, volver){
  const fs=fotosTurno(t);
  return `<div class="fotos">${fs.map(f=>`<div class="foto"><img src="${f.src}" alt="${f.tipo}"><span>${f.tipo}</span></div>`).join("")}
    <label class="foto add"><input type="file" accept="image/*" multiple hidden onchange="fotoTurno('${t.id}','Antes',this,'${volver}')"><span>+ Foto de antes</span></label>
    <label class="foto add"><input type="file" accept="image/*" multiple hidden onchange="fotoTurno('${t.id}','Después',this,'${volver}')"><span>+ Foto de después</span></label></div>`;
}
function fotoCliente(clienteId, tipo, input){ subirFoto(input, src=>{ const c=S.clientes.find(x=>x.id===clienteId); c.fotos=c.fotos||[]; c.fotos.unshift({id:uid("f"), src, tipo, fecha:HOY}); toast("Foto guardada"); verCliente(clienteId); }); }
function verFoto(clienteId, fid){ const c=S.clientes.find(x=>x.id===clienteId), f=c.fotos.find(x=>x.id===fid);
  if(esAdmin()||puedeCobrar()){ openModal(`<h3>${f.tipo} · ${parse(f.fecha).getDate()}/${parse(f.fecha).getMonth()+1}</h3><img src="${f.src}" alt="${f.tipo}" style="width:100%;border-radius:12px">
    ${f.turnoId?`<label class="chk" style="margin-top:12px"><input type="checkbox" ${f.publicar?"checked":""} onchange="const c=S.clientes.find(x=>x.id==='${clienteId}');(c.fotos||[]).filter(y=>y.turnoId==='${f.turnoId}').forEach(y=>y.publicar=this.checked);toast(this.checked?'Se muestra en el turnero':'Ya no se muestra en el turnero')"> Mostrar este antes y después en el turnero</label><p class="note" style="margin-top:4px">Pedile permiso a la clienta antes de publicar sus fotos.</p>`
    :f.tipo!=="Antes"&&f.tipo!=="Enviada por la clienta"&&f.tipo!=="Referencia"?`<div class="f2" style="margin-top:12px"><div class="f"><label for="fp-s">Servicio</label><select id="fp-s">${S.servicios.filter(x=>x.precio>0).map(x=>`<option value="${x.id}" ${f.servId===x.id?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select></div><div class="f"><label for="fp-p">Lo hizo</label><select id="fp-p">${S.personal.filter(x=>x.servs.length).map(x=>`<option value="${x.id}" ${f.proId===x.id?"selected":""}>${x.nombre}</option>`).join("")}</select></div></div>
      <label class="chk"><input type="checkbox" ${f.publicar?"checked":""} onchange="const f=S.clientes.find(x=>x.id==='${clienteId}').fotos.find(y=>y.id==='${fid}');f.publicar=this.checked;f.servId=$('#fp-s').value;f.proId=$('#fp-p').value;toast(this.checked?'Se muestra en el turnero':'Ya no se muestra en el turnero')"> Mostrar esta foto en el turnero</label><p class="note" style="margin-top:4px">Pedile permiso a la clienta antes de publicar sus fotos.</p>`:""}
    <div class="mfoot"><button class="btn dark" onclick="verCliente('${clienteId}')">← Volver</button></div>`); return; }
  openModal(`<h3>${f.tipo} · ${parse(f.fecha).getDate()}/${parse(f.fecha).getMonth()+1}</h3><img src="${f.src}" alt="${f.tipo}" style="width:100%;border-radius:12px"><div class="mfoot"><button class="btn dark" onclick="verCliente('${clienteId}')">← Volver</button></div>`); }

/* ============ CRM de clientas ============ */
const ORIGENES=["Instagram","TikTok","Recomendación","Google","Pasó por la puerta","Otro"];
const TAGS_SUG=["VIP","Novia","Cuero cabelludo sensible","Prefiere a Jesi","Prefiere a Barbara","Prefiere a Rosa","Embarazada","Viene con su hija","Llega tarde","Paga en efectivo"];
const MOTIVOS_C=["Confirmación","Recordatorio","Reprogramación","Retoque","Cumpleaños","Encuesta","Reseña","Promoción","Otro"];
function logCli(cid, motivo, extra){ const c=S.clientes.find(x=>x.id===cid); if(!c) return; c.contactos=c.contactos||[]; c.contactos.unshift({fecha:HOY, hora:hm(Math.min(NOW_MIN,1439)), motivo, ...(extra||{})}); if(motivo==="Retoque") c.contactado=HOY; }
function logT(tid, motivo){ const t=S.turnos.find(x=>x.id===tid); const c=t&&cliDe(t); if(c) logCli(c.id, motivo); }
const aceptaPromo = c => c.acepta!==false;
function msgEncuesta(t){ return `¡Hola ${t.cliente.split(" ")[0]}! Gracias por venir a ${SALON.nombre} 💛\n\n¿Cómo te fue en tu visita? Responde con un número del 1 al 5 (5 es excelente). Tu opinión nos ayuda muchísimo ✨`; }
const estrellas = n => "★".repeat(n)+"☆".repeat(5-n);

function encuestaTurnoHTML(t){
  if(!(t.estado==="realizado"||t.estado==="porcobrar")) return "";
  const tel=t.tel||(cliDe(t)||{}).tel||"", e=t.encuesta, id=t.id;
  const wa=(txt,msg,onc)=>`<a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(tel,msg)}" onclick="${onc}">${txt}</a>`;
  let h="";
  if(!e) h=wa("Preguntarle cómo le fue",msgEncuesta(t),`S.turnos.find(x=>x.id==='${id}').encuesta={estado:'enviada'};logT('${id}','Encuesta');setTimeout(()=>verTurno('${id}'),400)`);
  else if(e.estado==="enviada") h=`<div class="notas">${[1,2,3,4,5].map(n=>`<button onclick="S.turnos.find(x=>x.id==='${id}').encuesta={estado:'respondida',nota:${n},fecha:HOY};verTurno('${id}')">${n}</button>`).join("")}</div> `+wa("Volver a preguntarle",msgEncuesta(t),"");
  else if(e.estado==="respondida"&&e.nota>=4) h=wa(t.resena==="pedida"?"Volver a pedirle la reseña en Google":"Pedirle la reseña en Google",msgResena(t),`S.turnos.find(x=>x.id==='${id}').resena='pedida';logT('${id}','Reseña');setTimeout(()=>verTurno('${id}'),400)`);
  if(!h&&e&&e.estado==="respondida"&&e.nota<=3) h=wa("Escribirle para resolverlo",msgMala(t),`logT('${id}','Otro')`);
  return h?`<div style="margin-top:10px"><small class="muted">Encuesta${e&&e.estado==="enviada"?": toca la nota que te mandó":""}</small><div style="margin-top:4px">${h}</div></div>`:"";
}
const tope=(arr,n)=>{ n=n||3; return arr.slice(0,n).join("")+(arr.length>n?`<details class="hist-t"><summary>Ver ${arr.length-n} más</summary>${arr.slice(n).join("")}</details>`:""); };
function panelEscribir(){
  const st=statsClientes();
  const ret=st.filter(x=>x.toca && aceptaPromo(x.c) && !(x.c.contactado && diasDesde(x.c.contactado)<7)).sort((a,b)=>b.toca.atraso-a.toca.atraso).slice(0,4);
  const cum=S.clientes.filter(c=>c.cumple && aceptaPromo(c) && faltaCumple(c.cumple)<=7 && c.saludo!==NOW.getFullYear()).sort((a,b)=>faltaCumple(a.cumple)-faltaCumple(b.cumple)).slice(0,3);
  const rec=[1,2,3,4,5,6,7].map(n=>addDias(HOY,-n));
  const enc=S.turnos.filter(t=>(t.estado==="realizado"||t.estado==="porcobrar") && rec.includes(t.fecha) && !t.encuesta).slice(0,8);
  const esp=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="enviada").slice(0,8);
  const res=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="respondida"&&t.encuesta.nota>=4&&!t.resena&&diasDesde(t.fecha)<=60).slice(0,8);
  const ped=S.turnos.filter(t=>t.resena==="pedida"&&t.encuesta&&t.encuesta.nota>=4&&diasDesde(t.fecha)<=60).slice(0,15);
  const mal=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="respondida"&&t.encuesta.nota<=3&&!t.encuesta.resuelto);
  const btnWa=(link, onc, txt)=>`<a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${link}" onclick="${onc};setTimeout(render,400)">${txt||"Escribir"}</a>`;
  const fila=(nombre, sub, der)=>`<div class="list-item"><div class="grow"><b>${esc(nombre)}</b><small>${sub}</small></div>${der}</div>`;
  if(!ret.length&&!cum.length&&!enc.length&&!esp.length&&!res.length&&!mal.length&&!ped.length) return "";
  return `<div class="panel"><h2>Para escribirles hoy</h2>
    ${mal.length?`<div class="esc-t neg">Para revisar: no quedaron contentas</div>${tope(mal.map(t=>fila(t.cliente, `Le puso ${t.encuesta.nota} a ${nombresServ(t).toLowerCase()} con ${nombresPros(t)}`, `${btnWa(waLink(t.tel,msgMala(t)), `logT('${t.id}','Otro')`, "Hablarle")}<button class="btn sm" style="margin-left:4px" onclick="S.turnos.find(x=>x.id==='${t.id}').encuesta.resuelto=true;render()">Resuelto</button>`)))}`:""}
    ${ret.length?`<div class="esc-t">Les toca el retoque</div>${tope(ret.map(x=>fila(x.c.nombre, `${x.toca.serv.nombre}: hace ${Math.round(x.toca.dias/7)} semanas`, btnWa(waLink(x.c.tel,msgRetoque(x)), `logCli('${x.c.id}','Retoque')`))))}`:""}
    ${cum.length?`<div class="esc-t">Cumpleaños</div>${tope(cum.map(c=>fila(c.nombre, faltaCumple(c.cumple)===0?"¡Es hoy!":`En ${faltaCumple(c.cumple)} días`, btnWa(waLink(c.tel,msgCumple(c)), `S.clientes.find(x=>x.id==='${c.id}').saludo=${NOW.getFullYear()};logCli('${c.id}','Cumpleaños')`))))}`:""}
    ${enc.length?`<div class="esc-t">¿Cómo les fue? (vinieron en los últimos 7 días)</div>${tope(enc.map(t=>fila(t.cliente, nombresServ(t)+" con "+nombresPros(t), btnWa(waLink(t.tel,msgEncuesta(t)), `S.turnos.find(x=>x.id==='${t.id}').encuesta={estado:'enviada'};logT('${t.id}','Encuesta')`, "Preguntar"))))}`:""}
    ${esp.length?`<div class="esc-t">Esperando respuesta: toca la nota que mandó</div>${tope(esp.map(t=>fila(t.cliente, nombresServ(t)+` · <a href="${waLink(t.tel,msgEncuesta(t))}" target="_blank" rel="noopener">volver a mandarle la encuesta</a>`, `<div class="notas">${[1,2,3,4,5].map(n=>`<button onclick="S.turnos.find(x=>x.id==='${t.id}').encuesta={estado:'respondida',nota:${n},fecha:HOY};render()">${n}</button>`).join("")}</div>`)))}`:""}
    ${res.length?`<div class="esc-t">Les encantó: pediles la reseña en Google</div>${tope(res.map(t=>fila(t.cliente, `Le puso ${t.encuesta.nota} · ${nombresServ(t)}`, btnWa(waLink(t.tel,msgResena(t)), `S.turnos.find(x=>x.id==='${t.id}').resena='pedida';logT('${t.id}','Reseña')`))))}`:""}
    ${ped.length?`<details class="hist-t"><summary>Reseñas ya pedidas (${ped.length}): volver a mandar</summary>${ped.map(t=>fila(t.cliente, `Le puso ${t.encuesta.nota} · ${nombresServ(t)}`, btnWa(waLink(t.tel,msgResena(t)), `logT('${t.id}','Reseña')`, "Reenviar"))).join("")}</details>`:""}
  </div>`;
}

function confirmarEliminarCliente(id){
  const c=S.clientes.find(x=>x.id===id); if(!c) return;
  const prox=S.turnos.filter(t=>t.cliente===c.nombre&&t.fecha>=HOY&&!["cancelado","ausente","realizado"].includes(t.estado));
  const hechos=S.turnos.filter(t=>t.cliente===c.nombre&&t.estado==="realizado").length;
  openModal(`<h3>¿Eliminar a ${esc(c.nombre)}?</h3>
    <p>Se borra su ficha: datos, notas, fotos, paquetes y saldo a favor.</p>
    ${hechos?`<p class="note">Sus ${hechos} ${hechos===1?"turno cobrado queda":"turnos cobrados quedan"} en la caja y en los reportes, con su nombre.</p>`:""}
    ${prox.length?`<label class="chk" style="margin:10px 0"><input type="checkbox" id="ec-t" checked> También cancelar sus ${prox.length} ${prox.length===1?"turno próximo":"turnos próximos"} (${prox.map(t=>parse(t.fecha).getDate()+"/"+(parse(t.fecha).getMonth()+1)+" "+t.hora).join(", ")})</label>`:""}
    <p class="muted" style="font-size:13px">No se puede deshacer. Queda registrado en el historial.</p>
    <div class="mfoot"><button class="btn" onclick="verCliente('${id}')">← Volver</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="eliminarCliente('${id}')">Eliminar</button></div>`);
}
function eliminarCliente(id){
  if(!esAdmin()) return toast("Solo administración puede eliminar clientas");
  const c=S.clientes.find(x=>x.id===id); if(!c) return;
  const cancelar=$("#ec-t")&&$("#ec-t").checked;
  if(cancelar) S.turnos.forEach(t=>{ if(t.cliente===c.nombre&&t.fecha>=HOY&&!["cancelado","ausente","realizado"].includes(t.estado)) t.estado="cancelado"; });
  S.clientes=S.clientes.filter(x=>x.id!==id);
  logA("Eliminó una clienta", c.nombre+(cancelar?" · y canceló sus turnos próximos":""), null);
  S._tv=(S._tv||0)+1; closeModal(); render(); toast("Clienta eliminada");
}
function verCliente(id){
  const c=S.clientes.find(x=>x.id===id); const x=statsClientes().find(s=>s.c.id===id);
  const nombre1=c.nombre.split(" ")[0], tab=S.fichaTab||"resumen";
  const cumpleMes = c.cumple && faltaCumple(c.cumple)<=31;
  const notas=x.visitas.filter(t=>t.encuesta&&t.encuesta.estado==="respondida");
  const prom=notas.length?notas.reduce((a,t)=>a+t.encuesta.nota,0)/notas.length:0;
  const rec=c.recomendadaPor?S.clientes.find(y=>y.id===c.recomendadaPor):null;
  const chips=[
    c.origen?`<span class="chip">Llegó por ${c.origen==="Recomendación"&&rec?"recomendación de "+esc(rec.nombre.split(" ")[0]):c.origen.toLowerCase()}</span>`:"",
    (()=>{ const d=S.turnos.filter(t=>t.estado==="realizado"&&t.cliente===c.nombre).reduce((a2,t)=>a2+deudaSaldo(t),0); return d>0?`<span class="chip alert">Debe ${fmt(d)}</span>`:""; })(),
    x.top?'<span class="chip on">Mejor clienta</span>':"", x.riesgo?'<span class="chip alert">En riesgo: dejó de venir</span>':"",
    prom?`<span class="chip">${estrellas(Math.round(prom))} ${prom.toFixed(1).replace(".",",")}</span>`:"",
    c.acepta===false?'<span class="chip alert">No quiere promociones</span>':"",
    ...(c.tags||[]).map(tg=>`<span class="chip tag">${esc(tg)}</span>`)].join("");
  const tabs=[["resumen","Ficha"],["historial",`Visitas (${x.n})`],["contactos",`Contactos (${(c.contactos||[]).length})`]];
  let body="";
  if(tab==="resumen") body=`
    <div class="info">
      <div><span>WhatsApp</span><b>${veContacto()?`<a href="https://wa.me/${c.tel}" target="_blank" rel="noopener" onclick="logCli('${id}','Otro')">${telLindo(c.tel)}</a>`:'<span class="muted">Solo lo ve administración</span>'}</b></div>
      <div><span>Mail</span><b>${!veContacto()?'<span class="muted">Solo lo ve administración</span>':c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:"Sin cargar"}</b></div>
      <div><span>Cumpleaños</span><b>${textoCumple(c.cumple)}</b></div>
      <div><span>Próximo turno</span><b>${x.prox?`${cap(fechaLarga(x.prox.fecha))}, ${x.prox.hora}`:"Sin turno"}</b>${x.prox?`<small>${nombresServ(x.prox)} con ${nombresPros(x.prox)}</small>`:""}</div>
    </div>
    <div class="pc-stats" style="margin:14px 0;${esAdmin()?"":"grid-template-columns:1fr 1fr"}">
      ${esAdmin()?`<div><b>${x.total?fmt(x.total):"–"}</b><span>gastó en total</span></div>`:`<div><b>${x.n}</b><span>visitas</span></div>`}
      ${esAdmin()?`<div><b>${x.n?fmt(x.total/x.n):"–"}</b><span>gasta por visita</span></div>`:""}
      <div><b>${haceTexto(x.dias)}</b><span>última visita${x.intervalo?` · suele venir cada ${Math.round(x.intervalo/7)} sem.`:""}</span></div>
    </div>
    ${x.toca&&aceptaPromo(c)?`<div class="aviso-ret">Hace ${Math.round(x.toca.dias/7)} semanas de su ${x.toca.serv.nombre.toLowerCase()}: le toca el retoque. <a class="btn sm wa" style="text-decoration:none;margin-left:6px" target="_blank" rel="noopener" href="${waLink(c.tel,msgRetoque(x))}" onclick="logCli('${id}','Retoque')">Escribirle</a></div>`:""}
    <div class="info" style="margin-bottom:14px">
      <div><span>¿Cómo nos conoció?</span><select class="inl" onchange="S.clientes.find(y=>y.id==='${id}').origen=this.value;verCliente('${id}')"><option value="">Sin dato</option>${ORIGENES.map(o=>`<option ${c.origen===o?"selected":""}>${o}</option>`).join("")}</select>
        ${c.origen==="Recomendación"?`<select class="inl" style="margin-top:6px" onchange="S.clientes.find(y=>y.id==='${id}').recomendadaPor=this.value;verCliente('${id}')"><option value="">¿Quién la recomendó?</option>${S.clientes.filter(y=>y.id!==id).slice(0,300).map(y=>`<option value="${y.id}" ${c.recomendadaPor===y.id?"selected":""}>${esc(y.nombre)}</option>`).join("")}</select>`:""}</div>
      <div><span>Promociones y novedades</span><label class="chk" style="font-weight:600;margin-top:4px"><input type="checkbox" ${c.acepta!==false?"checked":""} onchange="S.clientes.find(y=>y.id==='${id}').acepta=this.checked;verCliente('${id}')"> ${c.acepta===false?"No quiere recibir":c.acepta?"Acepta recibirlas":"Sin preguntar (se asume que sí)"}</label></div>
      <div class="full"><span>Etiquetas</span><div class="tags">${(c.tags||[]).map(tg=>`<span class="chip tag">${esc(tg)} <button onclick="S.clientes.find(y=>y.id==='${id}').tags=S.clientes.find(y=>y.id==='${id}').tags.filter(z=>z!==this.dataset.t);verCliente('${id}')" data-t="${esc(tg)}" aria-label="Quitar etiqueta">×</button></span>`).join("")}
        <input class="inl" style="max-width:190px" list="tg-l" placeholder="+ Agregar etiqueta" onkeydown="if(event.key==='Enter'&&this.value.trim()){const c=S.clientes.find(y=>y.id==='${id}');c.tags=[...new Set([...(c.tags||[]),this.value.trim()])];verCliente('${id}')}" onchange="if(this.value.trim()&&TAGS_SUG.includes(this.value)){const c=S.clientes.find(y=>y.id==='${id}');c.tags=[...new Set([...(c.tags||[]),this.value.trim()])];verCliente('${id}')}"><datalist id="tg-l">${TAGS_SUG.map(t=>`<option value="${t}">`).join("")}</datalist></div></div>
      <div><span>Prueba de alergia (color)</span><b>${c.test?(c.test.ok?`Sin reacción · ${parse(c.test.fecha).getDate()}/${parse(c.test.fecha).getMonth()+1}/${String(parse(c.test.fecha).getFullYear()).slice(2)}`:'<span class="neg">Tuvo reacción: no aplicar tintura</span>'):"No registrada"}</b><small><button class="back" style="margin:0;color:var(--caramel)" onclick="registrarTest('${id}','cli','${id}')">${c.test?"Actualizar":"Registrar prueba"}</button></small></div>
      <div><span>Paquetes</span>${bonosActivos(c).length?bonosActivos(c).map(b=>`<b>${esc(paq(b.paqId).nombre.split(" · ")[0])}</b><small>Usó ${b.usadas} de ${b.total} sesiones</small><div class="pc-bar" style="margin:4px 0 6px"><div style="width:${b.usadas/b.total*100}%;background:var(--caramel)"></div></div>`).join(""):"<b>Ninguno activo</b>"}<small>${puedeCobrar()?`<button class="back" style="margin:0;color:var(--caramel)" onclick="venderPaquete('${id}')">Vender paquete</button>`:""}</small></div>
    </div>
    <div class="f"><label>Fotos</label><div class="fotos">${(c.fotos||[]).map(f=>`<button class="foto" onclick="verFoto('${id}','${f.id}')"><img src="${f.src}" alt="${f.tipo}"><span>${f.tipo} · ${parse(f.fecha).getDate()}/${parse(f.fecha).getMonth()+1}</span></button>`).join("")}
      <label class="foto add"><input type="file" accept="image/*" multiple hidden onchange="fotoCliente('${id}','Antes',this)"><span>+ Foto de antes</span></label>
      <label class="foto add"><input type="file" accept="image/*" multiple hidden onchange="fotoCliente('${id}','Después',this)"><span>+ Foto de después</span></label></div></div>
    <div class="f"><label for="cl-notas">Notas generales</label><textarea id="cl-notas" rows="2" placeholder="Preferencias, alergias, cosas a tener en cuenta… (las fórmulas van en cada visita)">${esc(c.notas||"")}</textarea><button class="back" style="margin:4px 0 0;color:var(--caramel)" onclick="guardarNotas('${id}')">Guardar notas</button></div>`;
  else if(tab==="historial") body=`<div class="hist" style="max-height:none">${x.visitas.length?x.visitas.slice(0,25).map(t=>`<div class="visita"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><div><b>${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1}/${String(parse(t.fecha).getFullYear()).slice(2)} · ${nombresServ(t)}</b><small>con ${nombresPros(t)}${t.encuesta&&t.encuesta.estado==="respondida"?` · <span class="est">${estrellas(t.encuesta.nota)}</span>`:""}</small></div>${esAdmin()?`<span style="font-variant-numeric:tabular-nums;white-space:nowrap">${fmt(t.precio)}</span>`:""}</div>
      ${puedeModificarTurnos()?`<button class="canje-b ${t.canje||canjeDe(t)?"on":""}" onclick="marcarCanjeCli('${t.id}','${id}')">${t.canje||canjeDe(t)?"✓ Canje Nifty (toca para quitar)":"Marcar como canje Nifty"}</button>`:""}
      ${t.notaVisita?`<div class="formula">${esc(t.notaVisita)}</div>`:""}</div>`).join("")+(x.visitas.length>25?`<p class="note">Y ${x.visitas.length-25} visitas más.</p>`:""):'<p class="muted">Todavía no tiene visitas.</p>'}</div>`;
  else body=`
    <div class="f2"><div class="f"><label for="rc-mo">Motivo</label><select id="rc-mo">${MOTIVOS_C.map(m=>`<option>${m}</option>`).join("")}</select></div><div class="f"><label for="rc-re">¿Qué pasó?</label><select id="rc-re"><option>Respondió</option><option>No respondió</option><option>Reservó turno</option><option>No le interesa</option></select></div></div>
    <div class="row" style="gap:8px;flex-wrap:nowrap;margin-bottom:12px"><input class="inl" id="rc-no" placeholder="Nota (opcional)"><button class="btn sm dark" onclick="logCli('${id}',$('#rc-mo').value,{resultado:$('#rc-re').value,nota:$('#rc-no').value.trim()});verCliente('${id}')">Registrar</button></div>
    ${(c.contactos||[]).length?(c.contactos||[]).slice(0,15).map(k=>`<div class="list-item"><div class="t" style="width:auto;min-width:60px">${parse(k.fecha).getDate()}/${parse(k.fecha).getMonth()+1}</div><div class="grow"><b>${k.motivo}</b><small>WhatsApp${k.resultado?" · "+k.resultado:""}${k.nota?` · "${esc(k.nota)}"`:""}</small></div></div>`).join(""):'<p class="muted">Todavía no hay contactos registrados. Cada mensaje que se manda desde el sistema queda anotado acá solo.</p>'}`;
  openModal(`<h3 style="margin-bottom:2px">${esc(c.nombre)}</h3><div class="muted" style="margin-bottom:8px">Clienta desde ${MESES[parse(c.alta).getMonth()]} de ${parse(c.alta).getFullYear()}${x.n?` · ${x.n} ${x.n===1?"visita":"visitas"}`:""}${x.aus?` · <span class="neg" style="font-weight:600">faltó ${x.aus} ${x.aus===1?"vez":"veces"} sin avisar</span>`:""}</div>
    <div class="tags" style="margin-bottom:12px">${chips}</div>
    <div class="seg" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button class="${tab===k?"on":""}" onclick="S.fichaTab='${k}';verCliente('${id}')">${l}</button>`).join("")}</div>
    ${body}
    ${puedeModificarTurnos()?`<div class="cli-nifty"><label class="chk"><input type="checkbox" ${c.nifty?"checked":""} onchange="clientaNifty('${id}')"> Viene por <b>canje Nifty</b> <small class="muted">(sus turnos quedan como canje: no entran en la caja)</small></label></div>`:""}
    ${esAdmin()?`<button class="back" style="margin:14px 0 0;color:var(--alert)" onclick="confirmarEliminarCliente('${id}')">Eliminar clienta</button>`:""}
    <div class="mfoot">
      ${cumpleMes&&aceptaPromo(c)?`<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(c.tel,msgCumple(c))}" onclick="logCli('${id}','Cumpleaños')">Saludo de cumpleaños</a>`:`<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(c.tel,`Hola ${nombre1}! ¿Cómo estás? Te escribimos de CMG Hair Studio ✨`)}" onclick="logCli('${id}','Otro')">Escribir por WhatsApp</a>`}
      <button class="btn" onclick="formCliente('${id}')">Editar</button>
      <button class="btn dark" onclick="nuevoTurno('${id}')">Darle un turno</button>
    </div>`, true);
}

function panelesCRM(st){
  const porOr=ORIGENES.map(o=>{ const l=st.filter(x=>x.c.origen===o); return {o, n:l.length, nuevas:l.filter(x=>x.c.alta>=addDias(HOY,-365)).length, fact:l.reduce((a,x)=>a+x.total,0)}; });
  const maxN=Math.max(...porOr.map(x=>x.n),1), sinDato=st.filter(x=>!x.c.origen).length;
  const resp=S.turnos.filter(t=>t.encuesta&&t.encuesta.estado==="respondida"&&diasDesde(t.fecha)<=90);
  const prom=resp.length?resp.reduce((a,t)=>a+t.encuesta.nota,0)/resp.length:0;
  const dist=[5,4,3,2,1].map(n=>({n, c:resp.filter(t=>t.encuesta.nota===n).length}));
  const maxD=Math.max(...dist.map(d=>d.c),1);
  return `<div class="grid2" style="margin-bottom:18px">
    <div class="panel"><h2>¿De dónde vienen las clientas?</h2>
      ${porOr.map(x=>`<div class="hbar"><div class="nm">${x.o}<div class="muted" style="font-size:12px">${x.nuevas} nuevas en el último año</div></div><div class="tr"><div style="width:${x.n/maxN*100}%"></div></div><div class="vl">${x.n}</div></div>`).join("")}
      <p class="note">${sinDato?`${sinDato} clientas sin dato. `:""}${esAdmin()?`Las de ${([...porOr].filter(x=>x.n>=10).sort((a,b)=>b.fact/b.n-a.fact/a.n)[0]||porOr[0]).o.toLowerCase()} son las que más gastan en promedio.`:""}</p></div>
    <div class="panel"><h2>¿Cómo les fue? (últimos 3 meses)</h2>
      <div class="row" style="gap:14px;align-items:center;margin-bottom:8px"><div class="sat">${prom?prom.toFixed(1).replace(".",","):"–"}</div><div><div class="est" style="font-size:18px">${estrellas(Math.round(prom))}</div><small class="muted">${resp.length} respuestas a la encuesta</small></div></div>
      ${dist.map(d=>`<div class="hbar" style="margin:4px 0"><div class="nm" style="width:60px">${d.n} ★</div><div class="tr"><div style="width:${d.c/maxD*100}%"></div></div><div class="vl" style="width:40px">${d.c}</div></div>`).join("")}
      <p class="note">Después de cada visita, el panel "Para escribirles hoy" del Resumen propone preguntarles cómo les fue.</p></div>
  </div>`;
}

/* ============ etapa 3: precios, comisión productos, espera, llegadas, reporte ============ */
/* 1. aumento de precios */
const redondear = (v, paso) => Math.round(v/paso)*paso;
function actualizarPrecios(){
  const cats=[...new Set(S.servicios.map(catDe))];
  openModal(`<h3>Actualizar precios</h3><p class="muted" style="margin-top:-8px">Sube todos los precios de una vez. Antes de aplicar ves cómo quedan.</p>
    <div class="f2"><div class="f"><label for="ap-p">Aumento</label><div class="inu"><input id="ap-p" type="number" value="8" oninput="previewPrecios()"><span>%</span></div></div>
    <div class="f"><label for="ap-r">Redondear a</label><select id="ap-r" onchange="previewPrecios()"><option value="500">$500</option><option value="1000" selected>$1.000</option><option value="5000">$5.000</option></select></div></div>
    <div class="f2"><div class="f"><label for="ap-c">Qué servicios</label><select id="ap-c" onchange="previewPrecios()"><option value="">Todos</option>${cats.map(c=>`<option>${c}</option>`).join("")}<option value="__ninguno">Ningún servicio</option></select></div>
    <div class="f"><label class="chk" style="margin-top:26px"><input type="checkbox" id="ap-pr" onchange="previewPrecios()"> También productos para venta</label></div></div>
    <div id="ap-prev" class="ap-prev"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="aplicarPrecios()">Aplicar aumento</button></div>`, true);
  previewPrecios();
}
function calcAumento(){
  const pct=+$("#ap-p").value||0, paso=+$("#ap-r").value, cat=$("#ap-c").value, conProd=$("#ap-pr").checked, f=1+pct/100;
  const servs=cat==="__ninguno"?[]:S.servicios.filter(s=>!cat||catDe(s)===cat).map(s=>({s, antes:s.escala?rangoPrecio(s):fmt(s.precio), nuevo: s.escala ? {corto:redondear(s.escala.corto*f,paso), medio:redondear(s.escala.medio*f,paso), largo:redondear(s.escala.largo*f,paso)} : redondear(s.precio*f,paso)}));
  const prods=conProd?S.productos.filter(p=>p.cat==="Venta").map(p=>({p, antes:fmt(p.precio), nuevo:redondear(p.precio*f,paso)})):[];
  return {pct, servs, prods};
}
function previewPrecios(){
  const {servs,prods}=calcAumento();
  $("#ap-prev").innerHTML = `<table><thead><tr><th>Qué</th><th class="n">Ahora</th><th class="n">Queda</th></tr></thead><tbody>
    ${servs.map(x=>`<tr><td>${esc(x.s.nombre)}</td><td class="n muted">${x.antes}</td><td class="n"><b>${x.s.escala?`${fmt(x.nuevo.corto)} a ${fmt(x.nuevo.largo)}`:fmt(x.nuevo)}</b></td></tr>`).join("")}
    ${prods.map(x=>`<tr><td>${esc(x.p.nombre)}</td><td class="n muted">${x.antes}</td><td class="n"><b>${fmt(x.nuevo)}</b></td></tr>`).join("")}
    ${!servs.length&&!prods.length?'<tr><td colspan="3" class="muted">No hay nada seleccionado.</td></tr>':""}</tbody></table>`;
}
function aplicarPrecios(){
  const {pct,servs,prods}=calcAumento(); if(!servs.length&&!prods.length) return;
  servs.forEach(x=>{ if(x.s.escala){ x.s.escala=x.nuevo; x.s.precio=x.nuevo.medio; } else x.s.precio=x.nuevo; });
  prods.forEach(x=>x.p.precio=x.nuevo);
  S.cambios.unshift({id:uid("cb"), fecha:HOY, txt:`Aumento de ${pct}% en ${servs.length} servicios${prods.length?` y ${prods.length} productos`:""}`});
  closeModal(); render(); toast(`Precios actualizados (+${pct}%)`);
}

/* 2. comisión por productos */
const comProdDe = v => v.vendidoPor && !esDuena(pro(v.vendidoPor)) ? v.precio*v.cant*S.comProd/100 : 0;
const comisProdMes = proId => S.ventas.filter(v=>mesActual(v.fecha) && v.vendidoPor===proId).reduce((a,v)=>a+comProdDe(v),0);

/* 3. lista de espera */
function listaEspera(){
  const l=S.espera.filter(e=>e.estado!=="resuelto");
  openModal(`<h3>Lista de espera</h3><p class="muted" style="margin-top:-8px">Clientas que quieren un turno si se libera un lugar. Cuando alguien cancela o reprograma, el sistema te avisa a quién ofrecérselo.</p>
    ${l.length?l.map(e=>`<div class="list-item"><div class="grow"><b>${esc(e.nombre)}</b><small>${serv(e.servId).nombre}${e.proId?" con "+pro(e.proId).nombre:""} · ${e.desde===e.hasta?fechaLarga(e.desde):`del ${parse(e.desde).getDate()}/${parse(e.desde).getMonth()+1} al ${parse(e.hasta).getDate()}/${parse(e.hasta).getMonth()+1}`} · ${e.franja}${e.estado==="ofrecido"?" · <b>ya se le ofreció un lugar</b>":""}</small></div><button class="btn sm" onclick="S.espera.find(x=>x.id==='${e.id}').estado='resuelto';listaEspera()">Quitar</button></div>`).join(""):'<p class="muted">No hay nadie esperando.</p>'}
    <h2 style="font-size:14px;margin:16px 0 8px">Anotar a alguien</h2>
    <div class="f2"><div class="f"><label for="le-n">Nombre</label><input id="le-n" list="le-nl"><datalist id="le-nl">${S.clientes.slice(0,300).map(c=>`<option value="${esc(c.nombre)}">`).join("")}</datalist></div><div class="f"><label for="le-t">WhatsApp</label><input id="le-t" inputmode="tel" placeholder="Si ya es clienta, se completa solo"></div></div>
    <div class="f2"><div class="f"><label for="le-s">Servicio</label><select id="le-s">${opcionesServ()}</select></div><div class="f"><label for="le-p">Con</label><select id="le-p"><option value="">Cualquiera</option>${S.personal.filter(p=>p.servs.length).map(p=>`<option value="${p.id}">${p.nombre}</option>`).join("")}</select></div></div>
    <div class="f2"><div class="f"><label for="le-d">Desde</label><input id="le-d" type="date" value="${HOY}" min="${HOY}"></div><div class="f"><label for="le-h">Hasta</label><input id="le-h" type="date" value="${addDias(HOY,7)}" min="${HOY}"></div></div>
    <div class="f"><label for="le-f">Horario</label><select id="le-f"><option>cualquier horario</option><option>a la mañana</option><option>a la tarde</option></select></div>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button><button class="btn dark" onclick="guardarEspera()">Anotar</button></div>`);
}
function guardarEspera(){
  const n=$("#le-n").value.trim(); if(n.length<3) return $("#err").textContent="Escribe el nombre.";
  const c=S.clientes.find(x=>x.nombre.toLowerCase()===n.toLowerCase()); let tel=$("#le-t").value.replace(/\D/g,"");
  if(!c && !telAR(tel)) return $("#err").textContent=ERR_TEL;
  tel = c ? c.tel : telAR(tel);
  S.espera.push({id:uid("e"), nombre:c?c.nombre:n, tel, servId:$("#le-s").value, proId:$("#le-p").value||null, desde:$("#le-d").value, hasta:$("#le-h").value, franja:$("#le-f").value, estado:"esperando", creado:HOY});
  toast("Anotada en la lista de espera"); listaEspera(); render();
}
function enFranja(e, ini){ return e.franja==="a la mañana" ? ini<780 : e.franja==="a la tarde" ? ini>=780 : true; }
function candidatosEspera(t){
  const ini=mins(t.hora);
  return S.espera.filter(e=>e.estado==="esperando" && t.fecha>=e.desde && t.fecha<=e.hasta && enFranja(e,ini)).filter(e=>{
    const s=serv(e.servId); const ps=e.proId?[pro(e.proId)]:prosPara(e.servId);
    return ps.some(p=>libreParaPro(p.id,t.fecha,ini,s.dur,null,s.id)); });
}
function avisarEspera(t){
  const cand=candidatosEspera(t); if(!cand.length) return false;
  const ini=mins(t.hora);
  openModal(`<h3>Se liberó un lugar</h3><p><b>${cap(fechaLarga(t.fecha))} a las ${t.hora}</b>. ${cand.length===1?"Hay una clienta en la lista de espera a la que le sirve:":"Hay "+cand.length+" clientas en la lista de espera a las que les sirve:"}</p>
    ${cand.map(e=>{ const s=serv(e.servId); const msg=`¡Hola ${e.nombre.split(" ")[0]}! Se liberó un lugar para ${s.nombre.toLowerCase()} el ${fechaLarga(t.fecha)} a las ${t.hora} hs en ${SALON.nombre} ✨ ¿Lo quieres? Responde este mensaje y te lo reservamos.`;
      return `<div class="list-item"><div class="grow"><b>${esc(e.nombre)}</b><small>${s.nombre}${e.proId?" con "+pro(e.proId).nombre:""} · anotada el ${parse(e.creado).getDate()}/${parse(e.creado).getMonth()+1}</small></div>
      <a class="btn sm wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(e.tel,msg)}" onclick="S.espera.find(x=>x.id==='${e.id}').estado='ofrecido';const c=S.clientes.find(x=>x.nombre===S.espera.find(y=>y.id==='${e.id}').nombre);if(c)logCli(c.id,'Otro',{nota:'Lugar libre (lista de espera)'})">Ofrecer</a>
      <button class="btn sm dark" style="margin-left:4px" onclick="darLugarEspera('${e.id}','${t.fecha}',${ini})">Darle el turno</button></div>`; }).join("")}
    <div class="mfoot"><button class="btn" onclick="closeModal()">Después</button></div>`);
  return true;
}
function darLugarEspera(eid, f, ini){
  const e=S.espera.find(x=>x.id===eid), s=serv(e.servId);
  const p=(e.proId?[pro(e.proId)]:prosPara(e.servId)).find(p=>libreParaPro(p.id,f,ini,s.dur,null,s.id));
  if(!p) return toast("Ese lugar ya no está libre");
  asegurarCliente(e.nombre, e.tel);
  const t={id:uid("t"), fecha:f, hora:hm(ini), dur:s.dur, proId:p.id, servId:s.id, precio:precioLargo(s,null,p.id), cliente:e.nombre, tel:e.tel, estado:"confirmado", origen:"Lista de espera", pago:null}; its(t); S.turnos.push(t);
  e.estado="resuelto"; closeModal(); render(); toast(`Turno dado a ${e.nombre.split(" ")[0]}`);
}

/* 4. llegó / en curso */
function marcarLlego(id){ const t=S.turnos.find(x=>x.id===id); t.llego=hm(Math.min(NOW_MIN,1439)); t.tarde=Math.max(0,mins(t.llego)-mins(t.hora)); render(); if($("#ov").classList.contains("show")) verTurno(id); toast(`${t.cliente.split(" ")[0]} llegó${t.tarde>10?` (${t.tarde} min tarde)`:""}`); }
function marcarEnCurso(id){ const t=S.turnos.find(x=>x.id===id); if(!t.llego) t.llego=hm(Math.min(NOW_MIN,1439)); t.enCurso=hm(Math.min(NOW_MIN,1439)); render(); if($("#ov").classList.contains("show")) verTurno(id); }
function chipLlegada(t){
  if(t.estado==="realizado"||t.estado==="porcobrar"||t.estado==="cancelado"||t.estado==="ausente") return "";
  if(t.enCurso) return `<span class="chip curso">En curso desde ${t.enCurso}</span>`;
  if(t.llego) return `<span class="chip llego">En el salón${t.tarde>10?` · llegó ${t.tarde} min tarde`:""}</span>`;
  return "";
}
function botonesLlegada(t){
  if(t.fecha!==HOY || !(t.estado==="confirmado"||t.estado==="pendiente")) return "";
  if(!t.llego) return `<button class="btn sm" onclick="event.stopPropagation();marcarLlego('${t.id}')">Llegó</button>`;
  if(!t.enCurso) return `<button class="btn sm" onclick="event.stopPropagation();marcarEnCurso('${t.id}')">Empezar</button>`;
  return `<button class="btn sm dark" onclick="event.stopPropagation();abrirComanda('${t.id}')">${puedeCobrar()?"Cobrar":"Terminé"}</button>`;
}

/* 5. resumen para la contadora */
function datosMes(){
  const y=NOW.getFullYear(), m=NOW.getMonth(), c=calcMes();
  const dias=[]; for(let d=1; d<=NOW.getDate(); d++){ const f=ymd(new Date(y,m,d)); const {ing,egr}=movimientosDia(f); if(!ing.length&&!egr.length) continue;
    const r={f}; PAGOS.forEach(p=>r[p]=ing.filter(x=>x.medio===p).reduce((a,x)=>a+x.monto,0)); r.total=ing.reduce((a,x)=>a+x.monto,0); r.egr=egr.reduce((a,x)=>a+x.monto,0); dias.push(r); }
  const gastos=S.gastos.filter(g=>mesActual(g.fecha)).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const equipo=S.personal.map(p=>{ const fact=factDe(c.partes,p.id); const com=comAPagar(c.partes,p.id,baseDe(p)), cp=comisProdMes(p.id), ad=adelantosMes(p.id); return {p, base:baseDe(p), com, cp, ad, total:baseDe(p)+com+cp-ad}; });
  return {c, dias, gastos, equipo, mes:MESES[m], y};
}
function reporteMes(){
  const d=datosMes(), T=k=>d.dias.reduce((a,r)=>a+r[k],0);
  openModal(`<h3>Resumen de ${d.mes} para la contadora</h3><p class="muted" style="margin-top:-8px">Del 1 al ${NOW.getDate()} de ${d.mes} de ${d.y}.</p>
    <h2 style="font-size:14px;margin:12px 0 6px">Lo que entró, por medio de pago</h2>
    <table><tbody>${PAGOS.map(p=>`<tr><td>${rot(p)}</td><td class="n">${fmt(T(p))}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total</td><td class="n">${fmt(T("total"))}</td></tr></tfoot></table>
    <h2 style="font-size:14px;margin:16px 0 6px">Lo que salió</h2>
    <table><tbody>${Object.entries(d.gastos.reduce((a,g)=>(a[g.cat]=(a[g.cat]||0)+g.monto,a),{})).map(([k,v])=>`<tr><td>${k}</td><td class="n">${fmt(v)}</td></tr>`).join("")}</tbody><tfoot><tr><td>Total pagado</td><td class="n">${fmt(d.gastos.reduce((a,g)=>a+g.monto,0))}</td></tr></tfoot></table>
    <h2 style="font-size:14px;margin:16px 0 6px">Sueldos y comisiones</h2>
    <table><thead><tr><th>Persona</th><th class="n">Sueldo</th><th class="n">Comisiones</th><th class="n">Adelantos</th><th class="n">A pagar</th></tr></thead><tbody>${d.equipo.map(e=>`<tr><td>${e.p.nombre}</td><td class="n">${fmt(e.base)}</td><td class="n">${fmt(e.com+e.cp)}</td><td class="n">${e.ad?"− "+fmt(e.ad):"–"}</td><td class="n"><b>${fmt(e.total)}</b></td></tr>`).join("")}</tbody></table>
    <p class="note">La planilla descargable trae además el detalle día por día y cada gasto con su fecha, para que la contadora la abra en Excel.</p>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button><button class="btn dark" id="rep-dl" onclick="descargarReporte()">Descargar planilla (Excel)</button></div>`, true);
  if(!(window.claude&&window.claude.use)){ if($("#rep-dl")) $("#rep-dl").style.display="none"; }
  else window.claude.use("downloads").then(dl=>{ if(!dl && $("#rep-dl")) $("#rep-dl").style.display="none"; }).catch(()=>{});
}
async function descargarReporte(){
  const d=datosMes(), q=v=>`"${String(v).replace(/"/g,'""')}"`, L=[];
  L.push(q(`${SALON.completo} · Resumen de ${d.mes} ${d.y}`)); L.push("");
  L.push(["Fecha",...PAGOS,"Total entró","Total salió"].map(q).join(";"));
  d.dias.forEach(r=>L.push([r.f,...PAGOS.map(p=>r[p]),r.total,r.egr].join(";")));
  L.push(""); L.push(["Fecha","Categoría","Concepto","Medio","Monto"].map(q).join(";"));
  d.gastos.forEach(g=>L.push([g.fecha,q(g.cat),q(g.desc),q(g.pago),g.monto].join(";")));
  L.push(""); L.push(["Persona","Sueldo base","Comisión servicios","Comisión productos","Adelantos","A pagar"].map(q).join(";"));
  d.equipo.forEach(e=>L.push([q(e.p.nombre),e.base,Math.round(e.com),Math.round(e.cp),e.ad,Math.round(e.total)].join(";")));
  const csv="\ufeff"+L.join("\r\n");
  try{ const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null; if(!dl){ $("#err").textContent="Las descargas no están disponibles en esta vista de la demo. En el sistema real se descarga directo."; return; }
    await dl.save({filename:`${SALON.corto}-resumen-${d.mes}-${d.y}.csv`, data:csv}); toast("Planilla descargada"); }
  catch(e){ if(e&&e.code!=="declined") $("#err").textContent="No se pudo descargar la planilla."; }
}

/* ============ galería de trabajos (se administra desde el sistema) ============ */
function galeriaAdmin(){
  const items=todosLosTrabajos();
  $("#main").innerHTML = `
  <div class="head"><div><h1>Trabajos</h1><div class="sub">Las fotos que se ven en "Nuestros trabajos" del turnero. Las que tienen antes y después se comparan deslizando.</div></div><button class="btn dark sm" onclick="subirTrabajo()">Subir trabajo</button></div>
  <div class="panel"><p class="muted" style="margin:0 0 12px;font-size:14px">Sube fotos directo acá (por ejemplo, las que ya tienen en Instagram) o publica antes y después desde la ficha de cada clienta. Con "Ocultar" la sacas del turnero sin borrarla, y con "Destacar" aparece primera.</p>
    <div class="galadm">${items.map(w=>`<div class="ga ${w.visible?"":"off"}"><div class="ga-img"><img src="${w.despues.src}" alt="">${w.antes?`<img class="gal-a" src="${w.antes.src}" alt="Antes">`:""}${w.destacado?'<span class="ga-star">★ Destacado</span>':""}</div>
      <div class="ga-b"><b>${esc(serv(w.servId).nombre)}</b><small>${pro(w.proId).nombre} · ${w.origen}</small>
      <div class="row" style="gap:4px;margin-top:6px"><button class="btn sm" onclick="toggleTrabajo('${w.key}','visible')">${w.visible?"Ocultar":"Mostrar"}</button><button class="btn sm" onclick="toggleTrabajo('${w.key}','destacado')">${w.destacado?"Quitar ★":"Destacar ★"}</button>${w.propio?`<button class="btn sm ghost" onclick="S.galeria=S.galeria.filter(g=>g.id!=='${w.key}');render()" aria-label="Borrar">Borrar</button>`:""}</div></div></div>`).join("")||'<p class="muted">Todavía no hay trabajos.</p>'}</div></div>`;
}
function todosLosTrabajos(){
  const out=S.galeria.map(g=>({key:g.id, antes:g.antes?{src:g.antes}:null, despues:{src:g.despues}, servId:g.servId, proId:g.proId, fecha:g.fecha, visible:g.visible!==false, destacado:!!g.destacado, origen:g.ejemplo?"ejemplo de maqueta":"subido a la galería", propio:true}));
  S.clientes.forEach(c=>{ const g={}; (c.fotos||[]).filter(f=>f.publicar!==undefined&&f.turnoId).forEach(f=>{ (g[f.turnoId]=g[f.turnoId]||{})[f.tipo==="Después"?"d":"a"]=f; });
    Object.entries(g).forEach(([tid,x])=>{ if(!x.d) return; const t=S.turnos.find(y=>y.id===tid); if(!t) return; out.push({key:"t:"+c.id+":"+tid, antes:x.a, despues:x.d, servId:t.servId, proId:t.proId, fecha:t.fecha, visible:!!x.d.publicar, destacado:!!x.d.destacado, origen:"ficha de "+c.nombre.split(" ")[0]}); });
    (c.fotos||[]).filter(f=>f.publicar!==undefined&&!f.turnoId&&f.servId&&f.proId).forEach(f=>out.push({key:"f:"+c.id+":"+f.id, antes:null, despues:f, servId:f.servId, proId:f.proId, fecha:f.fecha, visible:!!f.publicar, destacado:!!f.destacado, origen:"ficha de "+c.nombre.split(" ")[0]})); });
  return out.sort((a,b)=>(b.destacado-a.destacado)||b.fecha.localeCompare(a.fecha));
}
function toggleTrabajo(key, campo){
  if(!key.includes(":")){ const g=S.galeria.find(x=>x.id===key); g[campo]=campo==="visible"?g.visible===false:!g[campo]; }
  else { const [tipo,cid,ref]=key.split(":"); const c=S.clientes.find(x=>x.id===cid); const fs=tipo==="t"?c.fotos.filter(f=>f.turnoId===ref):c.fotos.filter(f=>f.id===ref);
    const val=campo==="visible"?!fs.find(f=>f.tipo==="Después"||tipo==="f").publicar:!fs[0].destacado; fs.forEach(f=>{ if(campo==="visible") f.publicar=val; else f.destacado=val; }); }
  render();
}
function subirTrabajo(){
  S.nt={};
  openModal(`<h3>Subir trabajo</h3>
    <div class="pb-fotos" id="st-f"></div>
    <div class="f2" style="margin-top:12px"><div class="f"><label for="st-s">Servicio</label><select id="st-s">${S.servicios.filter(x=>x.precio>0).map(x=>`<option value="${x.id}">${esc(x.nombre)}</option>`).join("")}</select></div>
    <div class="f"><label for="st-p">Lo hizo</label><select id="st-p">${S.personal.filter(x=>x.servs.length).map(x=>`<option value="${x.id}">${x.nombre}</option>`).join("")}</select></div></div>
    <label class="chk"><input type="checkbox" id="st-d"> Destacar (aparece primero)</label>
    <p class="note">Si subes solo la foto final, se muestra sola. Con el antes, la clienta ve el comparador deslizable.</p>
    <div class="err" id="err"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarTrabajo()">Publicar en el turnero</button></div>`);
  fotosST();
}
function fotosST(){
  $("#st-f").innerHTML = `<label class="pb-fup ${S.nt.d?"ok":""}"><input type="file" accept="image/*" hidden onchange="subirFoto(this,src=>{S.nt.d=src;fotosST()})">${S.nt.d?`<img src="${S.nt.d}" alt="">`:""}<span>${S.nt.d?"✓ Resultado":"+ Foto del resultado *"}</span><small>Cómo quedó</small></label>
    <label class="pb-fup ${S.nt.a?"ok":""}"><input type="file" accept="image/*" hidden onchange="subirFoto(this,src=>{S.nt.a=src;fotosST()})">${S.nt.a?`<img src="${S.nt.a}" alt="">`:""}<span>${S.nt.a?"✓ Antes":"+ Foto de antes"}</span><small>Opcional</small></label>`;
}
function guardarTrabajo(){
  if(!S.nt.d) return $("#err").textContent="Sube la foto del resultado.";
  S.galeria.unshift({id:uid("gl"), despues:S.nt.d, antes:S.nt.a||null, servId:$("#st-s").value, proId:$("#st-p").value, fecha:HOY, visible:true, destacado:$("#st-d").checked});
  closeModal(); render(); toast("Publicado en el turnero");
}

/* ============ etapa 4: historial, compartidos, áreas, privacidad, depósito ============ */
/* --- quién está usando el sistema --- */
function quienSoy(){ return S.user==="admin" ? "Administración" : (pro(S.user)||{}).nombre || "Equipo"; }
function logA(accion, detalle, ref, quien){
  S.log=S.log||[]; S.log.unshift({id:uid("l"), fecha:HOY, hora:hm(Math.min(NOW_MIN,1439)), ts:Date.now(), quien:quien||quienSoy(), accion, detalle:detalle||"", ref:ref||null});
  if(S.log.length>5000) S.log.length=5000;
}
const turnoTxt = t => `${t.cliente} · ${nombresServ(t)} · ${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1} ${t.hora}`;
function envolver(nombre, antes, despues){
  const orig=window[nombre]; if(typeof orig!=="function") return;
  window[nombre]=function(...a){ const ctx=antes?antes(...a):null; const r=orig.apply(this,a); try{ despues&&despues(ctx,...a); }catch(e){} return r; };
}
const tPor = id => S.turnos.find(x=>x.id===id);

/* --- servicio compartido --- */
const partes = i => (i.comp && i.comp.length) ? i.comp : [{proId:i.proId, pct:1}];
function expandir(items){ return items.flatMap(i=>partes(i).map(pt=>({...i, proId:pt.proId, factor:pt.pct}))); }
function toggleCompartido(k){
  const it=S.cmd.items[k];
  if(it.comp){ it.comp=null; }
  else { const otra=S.personal.find(p=>p.id!==it.proId && p.servs.length) || S.personal.find(p=>p.id!==it.proId); it.comp=[{proId:it.proId,pct:.5},{proId:otra?otra.id:it.proId,pct:.5}]; }
  renderComanda();
}
function setComp(k, j, campo, val){ const it=S.cmd.items[k]; if(campo==="pro"){ it.comp[j].proId=val; if(j===0) it.proId=val; } else { const v=Math.max(0,Math.min(100,+val||0))/100; it.comp[j].pct=v; it.comp[1-j].pct=Math.round((1-v)*100)/100; } renderComanda(); }

/* --- áreas de trabajo (peluquería, uñas…) --- */
const AREAS=["Peluquería","Uñas","Depilación","Estética"];
const AREA_CAT={"Cortes":"Peluquería","Color":"Peluquería","Trabajos técnicos":"Peluquería","Tratamientos":"Peluquería","Alisados":"Peluquería","Consulta":"Peluquería","Uñas":"Uñas","Manos y pies":"Uñas","Depilación":"Depilación","Estética":"Estética"};
/* si una categoría no está registrada, el rubro se deduce de su nombre (así manos, pies, cejas, depilación o estética nunca se tratan como peluquería) */
const AREA_PALABRAS=[[/depil|l[aá]ser|\bcera\b|\bhilo\b|bozo/i,"Depilación"],[/u[ñn]a|manic|pedic|\bmanos?\b|\bpies?\b|esmalt|semiperm|capping|kapping|soft ?gel|acr[ií]lic/i,"Uñas"],[/ceja|pesta[ñn]|facial|est[eé]tic|masaje|limpieza|maquill|lifting|laminad|perfilad/i,"Estética"]];
const areaInferida = txt => { const t=String(txt||""); const r=AREA_PALABRAS.find(([re])=>re.test(t)); return r?r[1]:null; };
const areaCat = (c, nombre) => { const x=(S.categorias||[]).find(k=>k.nombre===c); return x ? x.area : (AREA_CAT[c]||areaInferida(c+" "+(nombre||""))||"Peluquería"); };
const areaDe = sid => { const sv=serv(sid)||{}; return areaCat(catDe(sv), sv.nombre); };
/* reparación: si un servicio usa una categoría que no está registrada, se registra con su rubro */
function repararCategorias(){
  if(!esAdmin()||!S.servicios||!S.servicios.length) return;
  S.categorias=S.categorias||[]; const nuevas=[];
  [...S.servicios,...(S.serviciosBaja||[])].forEach(sv=>{ const c=catDe(sv); if(!c||S.categorias.some(k=>k.nombre===c)||nuevas.some(k=>k.nombre===c)) return;
    const ar=AREA_CAT[c]||areaInferida(c+" "+(sv.nombre||"")); if(ar) nuevas.push({nombre:c, area:ar}); });
  if(!nuevas.length) return;
  S.categorias.push(...nuevas); logA("Reparó las categorías de servicios", nuevas.map(k=>`${k.nombre} (${k.area})`).join(", "), null, "Sistema (automático)"); render();
}
/* la dueña no cobra sueldo ni comisión: lo que genera queda en el salón (se puede marcar en la ficha de la persona) */
const esDuena = p => !!p && (p.duena!=null ? !!p.duena : (rolesDe(p).some(r=>r.rol==="Dueña")));
function comDe(pid, sid){ const p=pro(pid); if(!p||esDuena(p)) return 0; if(p.roles&&p.roles.length){ const r=p.roles.find(x=>x.area===areaDe(sid))||p.roles.find(x=>x.area); return r?(+r.com||0):0; } const a=p.areas&&p.areas[areaDe(sid)]; return a ? a.com : (p.com||0); }
function baseConfig(p){ if(p.roles&&p.roles.length) return p.roles.reduce((a,r)=>a+(+r.base||0),0); return p.areas ? Object.values(p.areas).reduce((a,x)=>a+(+x.base||0),0) : (p.base||0); }
/* sueldo fijo de un mes: respeta los aumentos registrados (un aumento "desde noviembre" no cambia octubre ni los meses anteriores) */
function baseDe(p, mes, crudo){ if(!crudo && esDuena(p)) return 0; mes=mes||HOY.slice(0,7); const h=(p.sueldoHist||[]).slice().sort((a,b)=>a.desde.localeCompare(b.desde)); if(!h.length) return baseConfig(p);
  const v=h.filter(x=>x.desde<=mes).pop(); return v?v.monto:h[0].monto; }
/* la comisión se paga solo en lo que supera el sueldo fijo (el sueldo funciona como mínimo garantizado) */
const comExc = (com, base) => Math.max(0, (+com||0) - (+base||0));
const tieneComision = p => (p.roles||[]).some(r=>+r.com>0) || +p.com>0 || (p.areas&&Object.values(p.areas).some(a=>+a.com>0));
const factDe = (lista,pid) => lista.filter(x=>x.proId===pid).reduce((a,x)=>a+valorItem(x)*x.factor,0);
/* el sueldo fijo funciona como mínimo solo contra las comisiones de peluquería; las de otros rubros (uñas, estética…) se pagan siempre */
const AREA_MINIMO = "Peluquería";
function comPartes(partes, pid){ let pel=0, otras=0; partes.filter(x=>x.proId===pid).forEach(x=>{ const v=valorCom(x)*x.factor*comDe(pid,x.servId); if(areaDe(x.servId)===AREA_MINIMO) pel+=v; else otras+=v; }); return {pel, otras, tot:pel+otras}; }
const comAPagar = (partes, pid, base) => { const c=comPartes(partes,pid); return comExc(c.pel, base) + c.otras; };
const comisDe = (lista,pid) => lista.filter(x=>x.proId===pid).reduce((a,x)=>a+valorCom(x)*x.factor*comDe(pid,x.servId),0);

/* --- privacidad: solo administración ve teléfonos y mails de clientas --- */
const veContacto = () => esAdmin();
const telCli = tel => veContacto() ? telLindo(tel) : "Teléfono oculto";

/* --- depósito y consumo --- */
const retirosDe = (pid, desde) => (S.retirosStock||[]).filter(r=>r.prodId===pid && (!desde || r.fecha>=desde));
function serviciosDeTipo(p, desde, hasta){
  const cats=p.usoEn||[]; const todos=!cats.length||cats.includes("Todos");
  return S.turnos.filter(t=>t.estado==="realizado"&&t.fecha>=desde&&(!hasta||t.fecha<=hasta)).flatMap(t=>its(t)).filter(i=>todos||cats.includes(catDe(serv(i.servId)))).length;
}
function ritmo(p){
  const desde=addDias(HOY,-30), rs=retirosDe(p.id,desde);
  if(rs.length<3) return {pocos:true, n:rs.length};
  const primero=rs.reduce((a,r)=>r.fecha<a?r.fecha:a,HOY), dias=Math.max(1,diasDesde(primero)+1);
  const porDia=rs.length/dias, servs=serviciosDeTipo(p,primero);
  return {n:rs.length, cadaDias:1/porDia, porDia, servPorEnvase: servs? servs/rs.length : null, alcanza: porDia? p.stock/porDia : null};
}
function alertasStock(){
  const out=[];
  S.productos.filter(p=>p.cat==="Uso interno").forEach(p=>{
    const r=ritmo(p), hoyN=retirosDe(p.id,HOY).length;
    if(!r.pocos && hoyN>=2){
      const servHoy=serviciosDeTipo(p,HOY,HOY), esperado = r.servPorEnvase ? servHoy/r.servPorEnvase : r.porDia;
      if(hoyN > esperado*1.8+0.5) out.push({p, tipo:"raro", txt:`Hoy se sacaron ${hoyN} y lo habitual sería ${Math.max(1,Math.round(esperado))}${r.servPorEnvase?` (${servHoy} servicios del tipo hoy)`:""}.`});
    }
    if(!r.pocos && r.alcanza!=null && r.alcanza<4 && p.stock>0) out.push({p, tipo:"pronto", txt:`Al ritmo actual alcanza para ${Math.max(0,Math.round(r.alcanza))} ${Math.round(r.alcanza)===1?"día":"días"}.`});
  });
  return out;
}
function saqueUno(pid){
  const p=prod(pid); if(!p) return;
  if(p.stock<=0) return toast("No queda stock cargado de este producto");
  p.stock=Math.max(0,Math.round((p.stock-1)*100)/100);
  S.retirosStock=S.retirosStock||[]; const r={id:uid("rs"), fecha:HOY, hora:hm(Math.min(NOW_MIN,1439)), ts:Date.now(), prodId:pid, quien:quienSoy()}; S.retirosStock.unshift(r);
  logA("Sacó del depósito", `1 ${uRet(p,1)} de ${p.nombre} (quedan ${num(p.stock)})`, r.id);
  render(); toast(`Registrado: ${p.nombre}`);
}
function deshacerRetiro(id){
  const r=(S.retirosStock||[]).find(x=>x.id===id); if(!r) return; const p=prod(r.prodId); if(p) p.stock=Math.round((p.stock+1)*100)/100;
  S.retirosStock=S.retirosStock.filter(x=>x.id!==id); logA("Deshizo un retiro del depósito", p?p.nombre:"", id); render(); toast("Retiro deshecho");
}
function deposito(){
  const q=(S.depQ||"").toLowerCase(), da=S.depArea||"", lista=S.productos.filter(p=>p.cat==="Uso interno" && !p.tint && prodEnArea(p,da) && (!q||p.nombre.toLowerCase().includes(q)));
  const hoyR=(S.retirosStock||[]).filter(r=>r.fecha===HOY);
  const hoyG=[]; hoyR.forEach(r=>{ if(r.grupo){ let g=hoyG.find(x=>x.grupo===r.grupo); if(!g) hoyG.push(g={grupo:r.grupo,hora:r.hora,quien:r.quien,nota:r.nota,ts:r.ts,items:{}}); g.items[r.prodId]=(g.items[r.prodId]||0)+1; } else hoyG.push({r}); });
  $("#main").innerHTML = `
  <div class="head"><div><h1>Depósito</h1><div class="sub">Cada vez que saques algo, registralo acá. Así el stock se actualiza solo.</div></div></div>
  ${areasUsadas().length>1?`<div class="seg" style="margin-bottom:10px">${[["","Todo"],...areasUsadas().map(a=>[a,a])].map(([k,l])=>`<button class="${da===k?"on":""}" onclick="S.depArea='${k}';render()">${l}</button>`).join("")}</div>`:""}
  <input class="search" style="max-width:none;margin-bottom:14px" placeholder="Buscar producto" value="${esc(S.depQ||"")}" oninput="S.depQ=this.value;clearTimeout(window._dq);window._dq=setTimeout(()=>{render();const i=document.querySelector('.search');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)">
  ${!da||da==="Peluquería"?tinturasDeposito():""}
  ${lista.length?`<div class="dep-grid">${lista.map(p=>{ const low=p.stock<p.min; return `<div class="dep-card ${low?"low":""}"><b>${esc(p.nombre)}</b><small>Quedan ${num(p.stock)} ${uRet(p,p.stock)}${low?" · reponer":""}</small><button class="btn dark" onclick="saqueUno('${p.id}')">Saqué 1 ${uRet(p,1)}</button></div>`; }).join("")}</div>`
    :`<div class="panel"><p class="muted" style="margin:0">${S.productos.some(p=>p.cat==="Uso interno")?"No hay productos con ese nombre.":"Todavía no hay productos de uso interno. Se cargan en Stock → Nuevo producto (tipo uso interno)."}</p></div>`}
  <div class="panel" style="margin-top:18px"><h2>Retiros de hoy (${hoyG.length})</h2>
    ${hoyG.length?hoyG.map(g=>g.grupo?`<div class="list-item"><div class="t">${g.hora}</div><div class="grow"><b>Tinturas: ${Object.entries(g.items).map(([id,n])=>{ const pp=prod(id); return pp?`${esc(tintInfo(pp).marca==="Otras"?"":tintInfo(pp).marca+" ")}${esc(tintInfo(pp).tono)} ×${n}`:""; }).join(", ")}</b><small>${esc(g.quien)}${g.nota?` · ${esc(g.nota)}`:""}</small></div>${g.quien===quienSoy()&&Date.now()-g.ts<10*60000?`<button class="btn sm ghost" onclick="deshacerSalidaTint('${g.grupo}')">Deshacer</button>`:""}</div>`:`<div class="list-item"><div class="t">${g.r.hora}</div><div class="grow"><b>${esc((prod(g.r.prodId)||{}).nombre||"Producto")}</b><small>1 ${prod(g.r.prodId)?uRet(prod(g.r.prodId),1):"envase"} · ${esc(g.r.quien)}</small></div>${g.r.quien===quienSoy()&&Date.now()-g.r.ts<10*60000?`<button class="btn sm ghost" onclick="deshacerRetiro('${g.r.id}')">Deshacer</button>`:""}</div>`).join(""):'<p class="muted" style="margin:0">Todavía no se sacó nada hoy.</p>'}
  </div>`;
  if(S.tintQ) filtrarTint(S.tintQ);
}
/* costo promedio de productos por servicio (sin recetas): reparte lo retirado del depósito */
let _cpCache={k:null,m:{}};
function costoPromServ(sid){
  const k=(S.retirosStock||[]).length+"|"+S.turnos.length+"|"+(S._tv||0);
  if(_cpCache.k!==k){
    const desde=addDias(HOY,-30), m={};
    const items=S.turnos.filter(t=>t.estado==="realizado"&&t.fecha>=desde).flatMap(t=>its(t));
    S.productos.filter(p=>p.cat==="Uso interno").forEach(p=>{
      const pool=retirosDe(p.id,desde).length*(p.costo||0); if(!pool) return;
      const cats=p.usoEn||[], todos=!cats.length||cats.includes("Todos");
      const rel=items.filter(i=>todos||cats.includes(catDe(serv(i.servId)))); const den=rel.reduce((a,i)=>a+(i.dur||serv(i.servId).dur),0); if(!den) return;
      const porMin=pool/den; [...new Set(rel.map(i=>i.servId))].forEach(id=>{ m[id]=(m[id]||0)+porMin*serv(id).dur; });
    });
    _cpCache={k,m};
  }
  return Math.round(_cpCache.m[sid]||0);
}
const valorRetirosMes = () => (S.retirosStock||[]).filter(r=>mesActual(r.fecha)).reduce((a,r)=>a+((prod(r.prodId)||{}).costo||0),0);

/* --- abrir caja --- */
function abrirCaja(){
  openModal(`<h3>Abrir la caja</h3><p class="muted" style="margin-top:-8px">${cap(fechaLarga(S.fechaCaja))}</p>
    <div class="f"><label for="ac-f">¿Con cuánto efectivo arranca la caja? (cambio)</label><input id="ac-f" type="number" value="${S.fondo||0}"></div>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="guardarApertura()">Abrir caja</button></div>`);
}
function guardarApertura(){ const f=+$("#ac-f").value||0; S.aperturas=S.aperturas||{}; S.aperturas[S.fechaCaja]={fondo:f, por:quienSoy(), hora:hm(Math.min(NOW_MIN,1439))}; logA("Abrió la caja", `Fondo ${fmt(f)} · ${S.fechaCaja}`); closeModal(); render(); toast("Caja abierta"); }

/* --- historial --- */
async function verAuditoria(){
  openModal(`<h3>Registro técnico</h3><p class="muted">Cargando…</p>`);
  try{ const r=await apiCMG("auditoria"); const f=r.filas||[];
    openModal(`<h3>Registro técnico</h3><p class="muted" style="font-size:13px;margin-top:-6px">Cada vez que un celu o compu guarda cambios queda acá: quién, con qué versión de la app y cuántos registros tocó. Sirve para encontrar qué equipo manda datos viejos. "Bloqueado" es lo que el servidor frenó.</p>
    <div style="max-height:60vh;overflow:auto">${f.length?f.map(x=>{ let rs={}; try{ rs=JSON.parse(x.resumen); }catch(e){} const tx=Object.entries(rs).map(([k,v])=>`${{nuevo:"nuevos",edit:"editados",borra:"borrados",bloq:"BLOQUEADO"}[k]||k}: ${Object.entries(v).map(([c,n])=>c+" "+n).join(", ")}`).join(" · "); const d=new Date(+x.ts);
      return `<div class="list-item" style="display:block"><b>${esc(x.usuario)}</b> <small class="muted">${d.getDate()}/${d.getMonth()+1} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")} · app v${esc(x.appv||"?")} · ${esc(x.ip)}</small><div style="font-size:13px">${esc(tx)}</div><small class="muted">${esc(String(x.ua||"").slice(0,90))}</small></div>`; }).join(""):'<p class="muted">Todavía no hay movimientos registrados.</p>'}</div>
    <div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`);
  }catch(e){ openModal(`<h3>Registro técnico</h3><p>No se pudo cargar: ${esc(e.message)}</p><div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`); }
}
function historial(){
  const tsDe=x=>+x.ts||Date.parse(`${x.fecha}T${x.hora||"00:00"}:00`)||0;
  const L=(S.log||[]).slice().sort((a,b)=>tsDe(b)-tsDe(a)), qn=S.hQuien||"", qa=S.hAccion||"", qd=S.hDesde||"", lim=S.hLim||300;
  const personas=[...new Set(L.map(x=>x.quien))].sort(), acciones=[...new Set(L.map(x=>x.accion))].sort();
  const todos_=L.filter(x=>(!qn||x.quien===qn)&&(!qa||x.accion===qa)&&(!qd||x.fecha>=qd)), vis=todos_.slice(0,lim);
  $("#main").innerHTML = `
  <div class="head"><div><h1>Historial</h1><div class="sub">Quién hizo cada cosa en el sistema.</div></div><button class="btn sm ghost" onclick="verAuditoria()">Registro técnico</button></div>
  <div class="row" style="margin-bottom:12px;gap:8px">
    <select class="inl" style="max-width:200px" onchange="S.hQuien=this.value;render()"><option value="">Todas las personas</option>${personas.map(p=>`<option ${qn===p?"selected":""}>${esc(p)}</option>`).join("")}</select>
    <select class="inl" style="max-width:240px" onchange="S.hAccion=this.value;render()"><option value="">Todas las acciones</option>${acciones.map(a=>`<option ${qa===a?"selected":""}>${esc(a)}</option>`).join("")}</select>
    <label class="muted" style="font-size:13px">Desde <input type="date" class="inl" style="width:auto" value="${qd}" onchange="S.hDesde=this.value;S.hLim=300;render()"></label>${qd||qn||qa?`<button class="btn sm" onclick="S.hDesde='';S.hQuien='';S.hAccion='';render()">Ver todo</button>`:""}<span class="muted" style="font-size:13px">${todos_.length} movimientos · lo más nuevo primero</span></div>
  <div class="panel hl">
    ${vis.map(x=>{ const d=String(x.detalle||"").split(" · "), sub=d[0]||""; return `<button type="button" class="hl-r" onclick="verLog('${x.id}')"><span class="hl-t"><b>${esc(x.quien)}</b> <span class="muted">${parse(x.fecha).getDate()}/${parse(x.fecha).getMonth()+1} ${x.hora}</span></span><span class="hl-a">${esc(x.accion)}</span>${sub?`<span class="hl-s">${esc(sub)}</span>`:""}<i class="hl-c">›</i></button>`; }).join("")||'<p class="muted" style="padding:12px">Todavía no hay movimientos registrados.</p>'}
  ${todos_.length>vis.length?`<div style="text-align:center;padding:12px"><button class="btn sm" onclick="S.hLim=(S.hLim||300)+300;render()">Ver más (${todos_.length-vis.length} más)</button></div>`:""}</div>`;
}
/* los movimientos viejos se guardaron con un formato técnico: se traducen al mostrarlos */
function legibleLog(d){
  const out=[]; let hayRoles=false;
  d.forEach(t=>{ let m;
    if((m=t.match(/^roles: (\[.*\]) → (\[.*\])$/))){ try{ out.push(...rolesDif(JSON.parse(m[1]),JSON.parse(m[2]))); hayRoles=true; }catch(e){} return; }
    if((m=t.match(/^acceso: (.*) → (.*)$/))){ out.push(`Permisos en el sistema: de ${ACC_N[m[1]]||m[1]} a ${ACC_N[m[2]]||m[2]}`); return; }
    if((m=t.match(/^sueldo fijo: (.*) → (.*)$/))){ out.push({sueldo:t, m}); return; }
    if((m=t.match(/^dueña: .* → (true|false)$/))){ out.push(m[1]==="true"?"Quedó marcada como dueña (sin sueldo ni comisión)":"Ya no está marcada como dueña"); return; }
    if(/^horario: /.test(t)){ out.push("Se cambió el horario de trabajo"); return; }
    if(/^(historial de sueldos|nombre): /.test(t) && /\[|\{/.test(t)){ out.push(t.startsWith("historial")?"Se registró un aumento de sueldo":t); return; }
    if((m=t.match(/^(comisión|nombre): (.*) → (.*)$/))){ out.push(`${m[1]==="nombre"?"Nombre":"Comisión"}: de ${m[2]} a ${m[3]}`); return; }
    if((m=t.match(/^([^:]{2,40}): (.*) → (.*)$/)) && !/[\[{"]/.test(t)){ out.push(`${m[1].charAt(0).toUpperCase()+m[1].slice(1)}: de ${m[2]} a ${m[3]}`); return; }
    out.push(t.replace(/\[\{.*\}\]/g,"(ver detalle)")); });
  return out.map(x=>typeof x==="string"?x:(hayRoles?null:`Sueldo: de ${x.m[1]} a ${x.m[2]}`)).filter(Boolean);
}
function verLog(id){
  const x=(S.log||[]).find(l=>l.id===id); if(!x) return;
  let d=String(x.detalle||"").split(" · ").filter(Boolean); const sujeto=d.shift()||"";
  d=legibleLog(d);
  openModal(`<h3>${esc(x.accion)}</h3>
    <div class="kv"><span>Quién</span><div><b>${esc(x.quien)}</b></div><span>Cuándo</span><div>${parse(x.fecha).getDate()}/${parse(x.fecha).getMonth()+1} a las ${esc(x.hora)}</div>${sujeto?`<span>Sobre</span><div>${esc(sujeto)}</div>`:""}</div>
    ${d.length?`<h2 style="font-size:14px;margin:14px 0 6px">Qué cambió</h2><ul class="hl-ul">${d.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
    <div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`);
}
function historialDe(ref){ return (S.log||[]).filter(x=>x.ref===ref).slice().reverse(); }

/* ============ etapa 5: notas de la reunión ============ */
/* fotos del equipo */
function avHTML(p, cls, estilo){ return p.foto ? `<img class="${cls} av-foto" src="${p.foto}" alt="${esc(p.nombre)}" style="${estilo||""}">` : `<div class="${cls}" style="background:${p.color};${estilo||""}">${esc(p.nombre.charAt(0))}</div>`; }
function fotoPersona(id, input){ subirFoto(input, src=>{ const p=pro(id); p.foto=src; logA("Cambió la foto de perfil", p.nombre); render(); toast("Foto guardada"); }); }
function fotoEquipo(input){ subirFoto(input, src=>{ S.fotoEquipo=src; logA("Cambió la foto general del equipo",""); render(); toast("Foto del equipo guardada"); }); }

/* unidades de retiro */
const U_RET=[["envase","envases"],["litro","litros"],["pomo","pomos"],["frasco","frascos"],["paquete","paquetes"],["caja","cajas"],["unidad","unidades"]];
const uRet = (p,n) => { const u=U_RET.find(x=>x[0]===(p.uRet||"envase"))||U_RET[0]; return n===1?u[0]:u[1]; };

/* áreas del depósito y de la agenda */
const AREA_DE_USO = c => c==="Todos" ? null : areaCat(c);
function prodEnArea(p, area){ if(!area) return true; const u=p.usoEn||["Todos"]; return u.includes("Todos") || u.some(c=>AREA_DE_USO(c)===area); }
function turnoEnArea(t, area){ return !area || its(t).some(i=>areaDe(i.servId)===area); }
function proEnArea(p, area){ if(soloMio()&&p.id!==S.user) return false; return !area || p.servs.some(([sid])=>serv(sid)&&areaDe(sid)===area); }
const areasUsadas = () => AREAS.filter(a=>S.servicios.some(s=>areaDe(s.id)===a));

/* comisión sobre precio de lista */
/* Comisiones: siempre sobre el precio en efectivo (lo que efectivamente recibe el salón), aunque se cobre a precio de lista.
   Si se cobró menos (descuento), sobre lo cobrado. Las sesiones de paquete, sobre su valor por sesión. */
function efDeLista(i){ const s=serv(i.servId), lista=+i.precioLista||+i.precio||0; if(!s||!lista) return lista;
  const base=s.escala?s.escala[i.largo||"medio"]:s.precio, ef=precioLargoEf(s,i.largo); if(!base||!ef||ef>=base) return lista;
  return Math.round(lista*ef/base/1000)*1000; }
const valorCom = i => { if(i.bono) return valorItem(i); const ef=i.precioEfBase!=null?+i.precioEfBase:efDeLista(i), cob=+i.precio||0; return cob>0 ? Math.min(ef,cob) : ef; };

/* facturas de proveedores */
function camposFactura(){ return `<div class="f2"><div class="f"><label for="fa-n">N.º de factura <small class="muted" style="font-weight:500">(opcional)</small></label><input id="fa-n" placeholder="Ej: A 0003-00012345"></div>
  <div class="f"><label>Factura <small class="muted" style="font-weight:500">(foto o PDF)</small></label><label class="btn sm" style="cursor:pointer;display:inline-block"><input type="file" id="fa-f" accept="image/*,application/pdf" hidden onchange="subirFoto(this,src=>{window._fa=src;this.parentElement.firstChild.textContent='✓ Adjunta '})">Adjuntar</label></div></div>`; }
function leerFactura(){ const n=($("#fa-n")||{}).value||"", src=window._fa||null; window._fa=null; return (n||src)?{id:uid("fa"), num:n.trim(), src}:null; }
function verFacturaId(id){ const x=[...S.gastos,...S.cuentas].find(g=>g.factura&&g.factura.id===id); if(x&&x.factura.src) verFactura(x.factura.src); }
function verFactura(src){ if(src.startsWith("data:application/pdf")){ const w=window.open(); if(w) w.document.write(`<iframe src="${src}" style="border:0;width:100%;height:100%"></iframe>`); else toast("Descarga la factura desde la ficha"); return; }
  openModal(`<h3>Factura</h3><img src="${src}" alt="Factura" style="width:100%;border-radius:12px"><div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`); }
function historialProveedor(id){
  const pagos=S.gastos.filter(g=>g.provId===id).map(g=>({fecha:g.fecha, desc:g.desc.replace(/^[^:]+:\s*/,""), monto:g.monto, estado:"Pagado", medio:g.pago, factura:g.factura}));
  const deu=S.cuentas.filter(c=>c.provId===id&&c.estado==="pendiente").map(c=>({fecha:c.vence, desc:c.desc, monto:c.monto, estado:"A pagar", factura:c.factura}));
  return [...deu,...pagos].sort((a,b)=>b.fecha.localeCompare(a.fecha));
}

/* agenda: vista por día */
function vistaDia(){
  const f=S.diaAgenda||HOY, area=S.filtroArea||"", fp=S.filtroPro;
  const pros=S.personal.filter(p=>p.servs.length && proEnArea(p,area) && (fp==="todas"||p.id===fp));
  const ts=S.turnos.filter(t=>t.fecha===f && t.estado!=="cancelado" && turnoEnArea(t,area));
  if(fp==="todas" && ts.some(t=>t.estado!=="ausente"&&its(t).some(i=>i.proId===SIN))) pros.unshift(SIN_ASIG);
  const finTs=Math.max(CIERRE,...ts.flatMap(t=>its(t).map(i=>mins(t.hora)+(i.ini||0)+(i.dur||serv(i.servId).dur)))), FIN=Math.ceil(finTs/60)*60;   // si hay turnos cargados a mano que pasan del cierre, la agenda se estira
  const INI=Math.floor(Math.min(APERTURA,...ts.map(t=>mins(t.hora)))/60)*60, PX=1.1, alto=(FIN-INI)*PX;
  const col = p => {
    const bloques=[]; ts.forEach(t=>its(t).forEach(i=>{ if(!partes(i).some(x=>x.proId===p.id) && i.proId!==p.id) return; const ini=mins(t.hora)+(i.ini||0), d=i.dur||serv(i.servId).dur; bloques.push({t,i,ini,fin:ini+d,seg:segmentos(i.servId,ini,d)}); }));
    bloques.sort((a,b)=>a.ini-b.ini); const lanes=[];
    bloques.forEach(b=>{ let l=lanes.findIndex(fin=>fin<=b.ini); if(l<0){ l=lanes.length; lanes.push(b.fin); } else lanes[l]=b.fin; b.lane=l; });
    bloques.forEach(b=>{ b.n=Math.max(1,...bloques.filter(o=>o.ini<b.fin&&b.ini<o.fin).map(o=>o.lane+1)); b.choca=p.id!==SIN&&bloques.some(o=>o!==b&&o.seg.some(([x1,y1])=>b.seg.some(([x2,y2])=>x1<y2&&x2<y1))); });
    return `<div class="dcol"><div class="dcol-h">${avHTML(p,"dav")}<b>${esc(p.nombre)}</b></div><div class="dcol-b" style="height:${alto}px">
      ${bloques.map(b=>{ const pos=b.seg.length>1?[b.seg[0][1],b.seg[1][0]]:null;
        return `<button class="dblk ${b.t.estado} ${b.choca?"choca":""}" style="top:${(b.ini-INI)*PX}px;height:${(b.fin-b.ini)*PX-2}px;left:calc(${b.lane}*100%/${b.n});width:calc(100%/${b.n} - 3px);--pc:${p.color}" onclick="verTurno('${b.t.id}')">
          ${pos?`<span class="dpose" style="top:${(pos[0]-b.ini)*PX}px;height:${(pos[1]-pos[0])*PX}px">pose</span>`:""}
          <b>${b.t.hora} ${esc(b.t.cliente)}</b><small>${esc(serv(b.i.servId).nombre)}${b.i.comp?" · compartido":""}</small>${b.choca?'<em>Se superpone</em>':""}</button>`; }).join("")}
    </div></div>`; };
  const horas=[]; for(let m=INI;m<FIN;m+=60) horas.push(m);
  return `<div class="dnav"><button class="btn sm" onclick="S.diaAgenda=addDias(S.diaAgenda||HOY,-1);render()">‹ Día anterior</button><b>${cap(fechaLarga(f))}</b><button class="btn sm" onclick="S.diaAgenda=addDias(S.diaAgenda||HOY,1);render()">Día siguiente ›</button>${f!==HOY?'<button class="btn sm" onclick="S.diaAgenda=HOY;render()">Hoy</button>':""}</div>
    ${pros.length?`<div class="dgrid"><div class="dhoras" style="height:${alto}px;margin-top:46px">${horas.map(m=>`<span style="top:${(m-INI)*PX}px">${hm(m)}</span>`).join("")}</div><div class="dcols">${pros.map(col).join("")}</div></div>
    <p class="note">Las franjas rayadas son tiempos de pose: la profesional puede atender a otra clienta en ese rato. Si dos turnos de la misma persona se pisan fuera de la pose, se marcan en rojo con "Se superpone".</p>`:'<div class="panel"><p class="muted" style="margin:0">No hay profesionales para esta área.</p></div>'}`;
}

/* ============ historial de la clienta en el turnero ============ */
function historialClienta(cli){
  const vis=S.turnos.filter(t=>t.cliente===cli.nombre&&t.estado==="realizado").sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const prox=S.turnos.filter(t=>t.cliente===cli.nombre&&t.fecha>=HOY&&(t.estado==="pendiente"||t.estado==="confirmado")).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))[0];
  const fotos=(cli.fotos||[]).filter(f=>f.tipo==="Después").slice(0,6);
  const fechas=[...new Set(vis.map(t=>t.fecha))]; const cada = fechas.length>=3 ? Math.round((parse(fechas[0])-parse(fechas[fechas.length-1]))/864e5/(fechas.length-1)/7) : null;
  if(!vis.length && !prox) return "";
  return `<div class="hc">
    ${prox?`<button class="hc-prox" onclick="TW.mt='${prox.id}';TW.paso='miturno';render();window.scrollTo(0,0)"><small>Tu próxima cita</small><b>${cap(fechaLarga(prox.fecha))}, ${prox.hora} h</b><span>${nombresServ(prox)} con ${nombresPros(prox)} · Ver o cambiar</span></button>`:""}
    ${vis.length?`<div class="hc-t">Tus visitas${cada?` · sueles venir cada ${cada} ${cada===1?"semana":"semanas"}`:""}</div>
      ${vis.slice(0,4).map(t=>`<div class="hc-v"><span>${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1}/${String(parse(t.fecha).getFullYear()).slice(2)}</span><div><b>${nombresServ(t)}</b><small>con ${nombresPros(t)}</small></div></div>`).join("")}
      ${vis.length>4?`<p class="muted" style="font-size:12.5px;margin:4px 0 0">Y ${vis.length-4} visitas más.</p>`:""}`:""}
    ${fotos.length?`<div class="hc-t">Tus resultados</div><div class="hc-fotos">${fotos.map(f=>`<img src="${f.src}" alt="Resultado del ${parse(f.fecha).getDate()}/${parse(f.fecha).getMonth()+1}">`).join("")}</div>`:""}
  </div>`;
}
/* trabajos de cada profesional, desde su ficha */
function trabajosDePro(pid){ return todosLosTrabajos().filter(w=>w.proId===pid); }
function subirTrabajoDe(pid){ subirTrabajo(); setTimeout(()=>{ const sel=$("#st-p"); if(sel) sel.value=pid; },30); }

/* ============ confirmación a la clienta (mail + WhatsApp) ============ */
const TRAT_PREV = ["Coloración","Mechas o decoloración","Alisado o keratina","Tratamiento de hidratación","Henna o tintes naturales","Nada"];
const esPeluServ = sid => { const s=serv(sid); return !!s && s.id!=="diag" && areaDe(sid)==="Peluquería"; };
const esPelo = t => its(t).some(i=>esPeluServ(i.servId));
/* la pregunta de tratamientos previos no aplica si solo viene a cortarse (con o sin lavado) */
const pideTratServ = sid => esPeluServ(sid) && !/corte/i.test(catDe(serv(sid))) && !/lavado/i.test(serv(sid).nombre);
const pideTrat = t => its(t).some(i=>pideTratServ(i.servId));
const pideTratTW = () => [TW.servId,...(TW.extras||[])].some(pideTratServ);
function datosTurnoTxt(t){ return {serv:nombresServ(t), cuando:separado(t)?`${cap(fechaLarga(t.fecha))}: ${horasServTxt(t)}`:`${cap(fechaLarga(t.fecha))}, ${t.hora} h`, con:nombresPros(t), precio:precioTurnoTxt(t,true), largo:t.largo?` (cabello ${t.largo})`:""}; }
function waConfirmacion(t){
  const d=datosTurnoTxt(t), n=t.cliente.split(" ")[0];
  let m=`¡Hola ${n}! ✨ ${t.sena?`Recibimos tu anticipo de ${fmt(t.sena.monto)} y tu cita quedó *confirmada*`:"Tu cita quedó *confirmada*"}:\n\n💇‍♀️ *${d.serv}*\n📅 ${d.cuando}\n👩 Con ${d.con}\n📍 ${SALON.dirLarga}\n\n`;
  if(necesitaTest(t)) m+=`🧪 Si es tu primera coloración con nosotros, pasa por el salón 48 h antes para una prueba de alergia (5 minutos, sin costo).\n\n`;
  return m+`Si necesitas cambiarla, avísanos con ${CANCELA_TXT} de anticipación. ¡Te esperamos! 💛`;
}
function mailConfirmacion(t){
  const d=datosTurnoTxt(t), n=t.cliente.split(" ")[0], conf=t.estado==="confirmado";
  return `<div class="ml">
    <div class="ml-top"><img src="${location.origin}/app/media/logo-ryh-texto.png" alt="Rock Your Hair" width="170" style="display:inline-block;max-width:170px;height:auto"></div>
    <div class="ml-body">
      <h3>${conf?`¡Tu cita está confirmada, ${esc(n)}!`:`¡Recibimos tu reserva, ${esc(n)}!`}</h3>
      <p>${conf?(t.sena?`Recibimos tu anticipo de <b>${fmt(t.sena.monto)}</b>${t.sena.tarjeta?` con tarjeta (${esc(t.sena.tarjeta)})`:""}. Te esperamos:`:"Te esperamos:"):"Tu cita queda <b>pendiente de confirmación</b>. Apenas verifiquemos el anticipo te avisamos por WhatsApp."}</p>
      <div class="ml-card">
        <div><span>Servicio</span><b>${d.serv}</b></div>
        <div><span>Cuándo</span><b>${d.cuando}</b></div>
        <div><span>Con</span><b>${d.con}</b></div>
        <div><span>Dónde</span><b>${SALON.dirLarga}</b></div>
      </div>
      ${conf&&necesitaTest(t)?`<p class="ml-small">🧪 Si es tu primera coloración con nosotros, pasa por el salón 48 h antes para una prueba de alergia (5 minutos, sin costo).</p>`:""}
      <a class="ml-btn" style="background:#111" href="${t.token?location.origin+"/?turno="+t.token:"#"}" onclick="if(window.MODO&&this.getAttribute('href')!=='#')return;event.preventDefault();if(S.view==='turnero'){TW.mt='${t.id}';TW.paso='miturno';render();window.scrollTo(0,0)}">Ver o cambiar mi cita</a>
      <p class="ml-small">Si necesitas cambiarla, puedes hacerlo hasta ${CANCELA_TXT} antes.</p>
    </div>
    <div class="ml-foot">${SALON.completo} · ${SALON.dirLarga}</div>
  </div>`;
}
function previewConfirmacion(t, tab){
  return `<div class="pv"><div class="pv-h"><span>Vista previa de lo que recibe la clienta</span><div class="seg"><button class="${tab==="mail"?"on":""}" onclick="S.pvTab='mail';${S.view==="turnero"?"render()":`verConfirmacion('${t.id}')`}">Correo</button><button class="${tab==="wa"?"on":""}" onclick="S.pvTab='wa';${S.view==="turnero"?"render()":`verConfirmacion('${t.id}')`}">WhatsApp</button></div></div>
    ${tab==="wa"?`<div class="wa-chat"><div class="wa-b">${esc(waConfirmacion(t)).replace(/\*(.+?)\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}<small>${hm(NOW_MIN)} ✓✓</small></div></div>`:mailConfirmacion(t)}</div>`;
}
function verConfirmacion(id){
  const t=S.turnos.find(x=>x.id===id), conf=t.estado==="confirmado";
  const tc={...t, estado:"confirmado", sena:t.sena&&(t.sena.pagada||senaAVerificar(t))?{...t.sena, pagada:true}:null};
  const accion = senaAVerificar(t) ? `<button class="btn dark" onclick="verComprobante('${t.id}')">Verificar el anticipo</button>`
    : conf ? `<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,waConfirmacion(tc))}" onclick="logT('${t.id}','Confirmación')">Reenviar por WhatsApp</a>`
    : `<a class="btn wa" style="text-decoration:none" target="_blank" rel="noopener" href="${waLink(t.tel,waConfirmacion(tc))}" onclick="logT('${t.id}','Confirmación');confirmarTurno('${t.id}')">Confirmar y enviar por WhatsApp</a>`;
  openModal(`<h3>Confirmación para ${esc(t.cliente.split(" ")[0])}</h3>
    <p class="muted" style="margin-top:-8px">${conf?"La cita ya está confirmado. Este es el mensaje que recibió.":senaAVerificar(t)?"Se envía cuando verificas el anticipo. Primero revisa el comprobante.":"Se envía cuando confirmas la cita."}${t.email?" Si dejó correo, le llega también por correo.":""}</p>
    ${previewConfirmacion(tc, S.pvTab||"wa")}
    <div class="mfoot">${accion}<button class="btn" onclick="verTurno('${id}')">Volver a la cita</button></div>`, true);
}
function tratToggle(k){ TW.trat=TW.trat||[]; const i=TW.trat.indexOf(k); if(i>=0) TW.trat.splice(i,1); else { if(k===TRAT_PREV[5]) TW.trat=[]; else TW.trat=TW.trat.filter(x=>x!==TRAT_PREV[5]); TW.trat.push(k);} document.querySelectorAll(".tp-chips button").forEach(b=>b.classList.toggle("on",TW.trat.includes(b.dataset.k))); }

/* ============ modal ============ */
/* paneles dentro de paneles: se guarda el anterior para poder volver con "← Volver" */
let _mPila=[], _mVolviendo=false;
const _mTitulo = h => ((h||"").match(/<h3[^>]*>(.*?)<\/h3>/)||[])[1]||"";
function openModal(html, wide){
  const m=$("#modal"), abierto=$("#ov").classList.contains("show");
  if(!abierto && enSistema()) histModalAbre();
  if(abierto && !_mVolviendo && m.innerHTML && _mTitulo(m.innerHTML)!==_mTitulo(html)) _mPila.push({html:m.innerHTML, wide:m.classList.contains("wide")});
  else if(!abierto) _mPila=[];
  _mVolviendo=false;
  m.classList.toggle("wide",!!wide); m.innerHTML=(_mPila.length?'<button class="back mback" type="button" onclick="modalVolver()">← Volver</button>':'<button class="back mback mb-solo" type="button" onclick="closeModal()">← Volver</button>')+html; $("#ov").classList.add("show");
  const f=m.querySelector("input,select,button:not(.mback),a"); if(f) f.focus();
}
function modalVolver(){ const a=_mPila.pop(); if(!a) return closeModal(); const m=$("#modal"); m.classList.toggle("wide",a.wide); m.innerHTML=a.html; m.scrollTop=0; }
async function exportarDatos(){
  const txt=JSON.stringify(datosActuales(),null,1), nombre=SALON.corto+"-datos-sistema-"+HOY+".json";
  try{ const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
    if(dl){ await dl.save({filename:nombre, data:txt}); toast("Datos exportados"); return; }
    const u=URL.createObjectURL(new Blob([txt],{type:"application/json"})), a=document.createElement("a"); a.href=u; a.download=nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); toast("Datos exportados");
  }catch(e){ if(!e||e.code!=="declined") toast("No se pudo exportar"); }
}
function importarDatos(){
  openModal(`<h3>Importar datos</h3><p class="muted" style="margin-top:-8px">Elige un archivo exportado antes. Reemplaza todo lo que hay ahora en este navegador.</p>
    <label class="pb-up"><input type="file" accept=".json,application/json" hidden onchange="leerImport(this)">Elegir archivo .json</label>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button></div>`);
}
function leerImport(input){ const f=input.files&&input.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const d=JSON.parse(r.result); if(!d.servicios) throw 0; aplicarDatos(d); closeModal(); render(); toast("Datos importados"); }catch(e){ toast("Ese archivo no es una exportación del sistema"); } }; r.readAsText(f); }
function pedirBorrar(){
  openModal(`<h3>¿Borrar todos los datos?</h3><p>Se borran turnos, clientas, caja, gastos, stock y todo lo cargado en este navegador. Los servicios vuelven a la lista original. <b>Antes, exporta los datos si los vas a necesitar.</b></p>
    <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn" onclick="exportarDatos()">Exportar primero</button><button class="btn dark" style="background:var(--alert);border-color:var(--alert)" onclick="try{localStorage.removeItem(STORE_KEY)}catch(e){};location.reload()">Borrar todo</button></div>`);
}
function closeModal(){ $("#ov").classList.remove("show"); _mPila=[]; histModalCierra(); }
$("#ov").addEventListener("click", e=>{ if(e.target.id==="ov") closeModal(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeModal(); });

/* estilos visuales del sistema y del turnero (fuentes, colores, formas y menú) */
const ESTILOS=[["rockstar","Rock Your Hair","Igual que su web: blanco, Oswald y rojo.",["#FFFFFF","#151515","#D0021B"],"Oswald"]];
function renderFuentes(){ const cur=document.documentElement.dataset.look||"rockstar"; const fp=document.querySelector(".fontpick"); if(fp) fp.style.display=ESTILOS.length>1?"":"none";
  $("#fpm").innerHTML=ESTILOS.map(([k,n,d,c,f])=>`<button class="${cur===k?"on":""}" onclick="setLook('${k}')"><span class="t1" style="font-family:'${f}'">${n}</span><span class="t2">${d}</span><span class="look-sw">${c.map(x=>`<i style="background:${x}"></i>`).join("")}</span></button>`).join(""); }
function setLook(k){ document.documentElement.dataset.look=k; try{localStorage.setItem("ryh-look",k)}catch(e){} renderFuentes(); render(); toast("Estilo: "+ESTILOS.find(x=>x[0]===k)[1]); }
const setFuente = setLook;
if(!document.documentElement.dataset.look||!ESTILOS.some(x=>x[0]===document.documentElement.dataset.look)) document.documentElement.dataset.look="rockstar";
try{ const f=localStorage.getItem("ryh-look"); if(f&&ESTILOS.some(x=>x[0]===f)) document.documentElement.dataset.look=f; }catch(e){}
/* ===== registro automático en el historial ===== */
(function(){
  const ult = arr => arr&&arr.length ? arr[arr.length-1] : null;
  envolver("confirmarTurno", null, (c,id)=>{ const t=tPor(id); if(t) logA("Confirmó el turno", turnoTxt(t), id); });
  envolver("cancelarTurno", null, (c,id)=>{ const t=tPor(id); if(t) logA("Canceló el turno", turnoTxt(t), id); });
  envolver("marcarAusente", null, (c,id)=>{ const t=tPor(id); if(t) logA("Marcó que no vino", turnoTxt(t), id); });
  envolver("marcarLlego", null, (c,id)=>{ const t=tPor(id); if(t) logA("Marcó que llegó", turnoTxt(t), id); });
  envolver("marcarEnCurso", null, (c,id)=>{ const t=tPor(id); if(t) logA("Empezó el servicio", turnoTxt(t), id); });
  envolver("guardarReprog", id=>{ const t=tPor(id); return t?`${t.fecha} ${t.hora}`:null; }, (antes,id)=>{ const t=tPor(id); if(t&&antes&&antes!==`${t.fecha} ${t.hora}`) logA("Reprogramó el turno", `${t.cliente} · de ${antes.slice(8,10)}/${antes.slice(5,7)} ${antes.slice(11)} a ${parse(t.fecha).getDate()}/${parse(t.fecha).getMonth()+1} ${t.hora}`, id); });
  envolver("guardarTurno", ()=>S.turnos.length, n=>{ if(S.turnos.length>n){ const t=ult(S.turnos); logA("Dio un turno", turnoTxt(t), t.id); } });
  envolver("finReserva", null, (c,t)=>{ if(t&&S.turnos.includes(t)) logA("Reservó online", turnoTxt(t), t.id, "Clienta (turnero online)"); });
  envolver("guardarLoHecho", ()=>S.cmd&&S.cmd.id, id=>{ const t=tPor(id); if(t&&t.estado==="porcobrar") logA("Cargó la comanda (falta cobrar)", turnoTxt(t), id); });
  envolver("cerrarComanda", ()=>S.cmd&&S.cmd.id, id=>{ const t=tPor(id); if(t&&t.estado==="realizado"&&!t._logCobro){ t._logCobro=1; const tot=(t.pagos||[]).reduce((a,p)=>a+p.monto,0); logA("Cobró", `${t.cliente} · ${fmt(tot)} · ${(t.pagos||[]).map(p=>p.medio).join(" + ")}${its(t).some(i=>i.comp)?" · servicio compartido":""}`, id); } });
  envolver("verificarSena", null, (c,tid,ok)=>{ const t=tPor(tid); if(t) logA(ok?"Confirmó el anticipo":"Rechazó el anticipo", `${turnoTxt(t)} · ${fmt(t.sena?t.sena.monto:0)}`, tid); });
  envolver("guardarCierre", null, ()=>{ const c=S.cierres[S.fechaCaja]; if(c) logA("Cerró la caja", `Esperado ${fmt(c.esperado)} · contado ${fmt(c.contado)} · ${c.dif===0?"cerró justa":c.dif>0?"sobraron "+fmt(c.dif):"faltaron "+fmt(-c.dif)}${c.nota?` · "${c.nota}"`:""}`); });
  envolver("guardarRetiro", ()=>S.retiros.length, n=>{ if(S.retiros.length>n){ const r=ult(S.retiros); logA(r.proId?"Dio un adelanto":"Retiró efectivo", `${r.proId?pro(r.proId).nombre+" · ":""}${fmt(r.monto)}${r.motivo?" · "+r.motivo:""}`); } });
  envolver("guardarGasto", ()=>[S.gastos.length,S.cuentas.length], ([g,c])=>{ if(S.gastos.length>g){ const x=ult(S.gastos); logA("Registró un pago", `${x.desc} · ${fmt(x.monto)} · ${x.pago||""}`); } else if(S.cuentas.length>c){ const x=ult(S.cuentas); logA("Cargó una cuenta por pagar", `${x.desc||x.prov||""} · ${fmt(x.monto)}`); } });
  envolver("confirmarPago", ()=>S.gastos.length, n=>{ if(S.gastos.length>n){ const x=ult(S.gastos); logA("Pagó una cuenta", `${x.desc} · ${fmt(x.monto)}`); } });
  envolver("guardarCompra", ()=>S.productos.map(p=>p.stock).join(","), ()=>{ logA("Registró una compra de stock", ""); });
  envolver("guardarProducto", id=>id?{st:(prod(id)||{}).stock}:null, (a,id)=>{ if(id){ const p=prod(id); logA("Editó un producto", `${p.nombre}${a&&a.st!==p.stock?` · stock de ${num(a.st)} a ${num(p.stock)}`:""}`); } else { const p=ult(S.productos); if(p) logA("Agregó un producto", p.nombre); } });
  const difCampos=(a,b,ks)=>ks.map(([k,n,f])=>{ let x=a?a[k]:undefined, y=b[k]; if(x===null) x=undefined; if(y===null) y=undefined; const sx=JSON.stringify(x), sy=JSON.stringify(y); if(sx===sy) return null; const fm=f||(v=>v===undefined||v===null||v===""?"vacío":typeof v==="object"?JSON.stringify(v):String(v)); return `${n}: ${fm(x)} → ${fm(y)}`; }).filter(Boolean).join(" · ");
  const snapObj=o=>o?JSON.parse(JSON.stringify(o)):null, $$=v=>typeof v==="number"?fmt(v):(v===undefined||v===null?"vacío":String(v));
  envolver("guardarServicio", id=>id?snapObj(serv(id)):null, (c,id)=>{ const s=id?serv(id):ult(S.servicios); if(!s) return; const d=id&&c?difCampos(c,s,[["nombre","Nombre"],["precio","Precio de lista",$$],["ef","Precio en efectivo",$$],["escala","Precios por largo (corto / medio / largo)",v=>v?`${fmt(v.corto)} / ${fmt(v.medio)} / ${fmt(v.largo)}`:"sin escala"],["dur","Duración en minutos"],["cat","Categoría"],["sena","Anticipo"]]):""; logA(id?"Editó un servicio":"Agregó un servicio", s.nombre+(d?" · "+d:"")); });
  envolver("aplicarPrecios", ()=>S.cambios.length, n=>{ if(S.cambios.length>n) logA("Actualizó precios", S.cambios[0].txt); });
  window.rolesDif=(a,b)=>{ const k=r=>r.area||r.rol, A=Object.fromEntries((a||[]).map(r=>[k(r),r])), B=Object.fromEntries((b||[]).map(r=>[k(r),r])), out=[], quit=[], nuevo=[];
    Object.keys({...A,...B}).forEach(n=>{ const x=A[n], y=B[n];
      if(!y) return quit.push(x);
      if(!x) return nuevo.push(y);
      if(x.rol!==y.rol) out.push(`Cargo en ${n}: de ${x.rol} a ${y.rol}`);
      if((+x.base||0)!==(+y.base||0)) out.push(`Sueldo en ${n}: de ${fmt(+x.base||0)} a ${fmt(+y.base||0)}`);
      if((+x.com||0)!==(+y.com||0)) out.push(`Comisión en ${n}: de ${Math.round((+x.com||0)*100)}% a ${Math.round((+y.com||0)*100)}%`); });
    const det=y=>`sueldo ${fmt(+y.base||0)}, comisión ${Math.round((+y.com||0)*100)}%`;
    if(quit.length===1&&nuevo.length===1) out.unshift(`Cambió de rol: de ${quit[0].rol} a ${nuevo[0].rol} (${det(nuevo[0])})`);
    else { quit.forEach(x=>out.push(`Se quitó el rol de ${x.rol}`)); nuevo.forEach(y=>out.push(`Se agregó el rol de ${y.rol} (${det(y)})`)); }
    return out; };
  window.ACC_N={profesional:"Profesional",recepcion:"Recepción",ambos:"Profesional y recepción",admin:"Administración"};
  envolver("guardarPersona", id=>id?{...snapObj(pro(id)), _hist:snapObj(pro(id).sueldoHist)}:null, (c,id)=>{ const p=id?pro(id):ult(S.personal); if(!p) return; const d=[];
    if(id&&c){ if(c.nombre!==p.nombre) d.push(`Nombre: de ${c.nombre} a ${p.nombre}`); d.push(...rolesDif(rolesDe(c),rolesDe(p)));
      if((c.acceso||"profesional")!==(p.acceso||"profesional")) d.push(`Permisos en el sistema: de ${ACC_N[c.acceso||"profesional"]||c.acceso} a ${ACC_N[p.acceso]||p.acceso}`);
      if(!!c.duena!==!!p.duena) d.push(p.duena?"Quedó marcada como dueña (sin sueldo ni comisión)":"Ya no está marcada como dueña");
      if(JSON.stringify(c.horario||{})!==JSON.stringify(p.horario||{})) d.push("Se cambió el horario de trabajo");
      if(JSON.stringify(c._hist||[])!==JSON.stringify(p.sueldoHist||[])) d.push("Se registró un aumento de sueldo"); }
    logA(id?"Editó datos del equipo":"Agregó a alguien al equipo", p.nombre+(id?(d.length?" · "+d.join(" · "):" · Se guardó la ficha sin cambiar sueldo, comisión ni permisos"):"")); });
  envolver("guardarBloqueo", ()=>S.bloqueos.length, n=>{ if(S.bloqueos.length>n){ const b=ult(S.bloqueos); logA("Bloqueó un horario", `${b.proId?pro(b.proId).nombre:"Todo el salón"} · ${b.motivo} · ${b.desde}${b.hasta!==b.desde?" a "+b.hasta:""}`); } });
  envolver("quitarBloqueo", null, ()=>logA("Quitó un bloqueo de horario",""));
  envolver("guardarVenta", ()=>S.ventas.length, n=>{ if(S.ventas.length>n){ const v=ult(S.ventas); logA("Vendió un producto", `${(prod(v.prodId)||{}).nombre||""} x${v.cant} · ${fmt(v.precio*v.cant)}`); } });
  envolver("guardarCliente", ()=>S.clientes.length, (n,id)=>{ const c=id?S.clientes.find(x=>x.id===id):ult(S.clientes); if(c) logA(id&&S.clientes.length===n?"Editó la ficha de una clienta":"Agregó una clienta", c.nombre); });
  envolver("guardarVentaPaq", null, (c,cid)=>{ const x=S.clientes.find(y=>y.id===cid); logA("Vendió un paquete", x?x.nombre:""); });
  envolver("darLugarEspera", null, ()=>logA("Dio un lugar de la lista de espera", ""));
})();
if(location.hash==="#reservar") S.view="turnero";
renderFuentes();
document.addEventListener("click",e=>{ if(!e.target.closest(".fontpick")) $("#fpm").classList.remove("show"); });
if(window.ARRANQUE) ARRANQUE(); else render();

/* ============ depilación definitiva ============
   Se ejecuta cuando entra administración (no duplica nada):
   1) agrega los servicios de zona superior e inferior que falten, para Denis;
   2) pasa todos los de depilación a la categoría "Depilación definitiva", con subcategoría
      Rostro y cuello / Zona superior / Zona inferior (el turnero filtra por eso). */
const CAT_DEPI="Depilación definitiva";
const DEPI_NUEVOS=[
  ["Zona superior",[["Media pierna",20000],["Pierna entera",30000],["Antebrazos",15000],["Brazos completos",30000],["Abdomen bajo",15000],["Abdomen completo",20000],["Glúteos",20000]]],
  ["Zona inferior",[["Axilas",15000],["Cavado completo",25000],["Tira de cola",20000],["Tira de ombligo",15000],["Espalda completa",35000],["Hombros",20000],["Manos y dedos",0],["Empeine y dedos",0]]]];
const DEPI_ROSTRO=["bozo","menton","patillas","orejas","cuello","1/2 rostro","½ rostro","medio rostro","rostro completo","rostro"];
function zonaDepi(s){
  const n=sinTilde(s.nombre), c=sinTilde(s.cat||"");
  if(/zona superior/.test(c)) return "Zona superior"; if(/zona inferior/.test(c)) return "Zona inferior"; if(/rostro/.test(c)) return "Rostro y cuello";
  for(const [z,l] of DEPI_NUEVOS) if(l.some(([x])=>sinTilde(x)===n)) return z;
  if(DEPI_ROSTRO.some(k=>n.startsWith(sinTilde(k)))) return "Rostro y cuello";
  return s.zona||null;
}
const esDepi = s => /depila|rostro y cuello|zona superior|zona inferior/i.test((s.cat||"")+" "+(s.zona||"")) || areaCat(s.cat||"")==="Depilación"
  || (areaCat(s.cat||"")!=="Peluquería" && areaCat(s.cat||"")!=="Uñas" && (DEPI_ROSTRO.some(k=>sinTilde(s.nombre)===sinTilde(k)||sinTilde(s.nombre).startsWith(sinTilde(k)+" ")) || DEPI_NUEVOS.some(([,l])=>l.some(([x])=>sinTilde(x)===sinTilde(s.nombre)))));
function migrarExtrasUnas(){
  if(!esAdmin() || S.servicios.some(x=>x.extra) || (S.serviciosBaja||[]).some(x=>x.extra)) return;
  const ref=S.servicios.find(x=>areaDe(x.id)==="Uñas"); if(!ref) return;   // si todavía no hay servicios de uñas, no hace nada
  const cat=catDe(ref), quienes=S.personal.filter(p=>p.servs.some(([x])=>areaDe(x)==="Uñas"));
  [["retiro","Retiro de capping / esculpidas (de otro salón)",9000,30],["retiroCMG","Retiro de capping / esculpidas (hecho en CMG)",0,30],["deco1","Decoración por uña",2000,0],["deco10","Decoración 10 uñas",8000,0]].forEach(([k,n,pr,d])=>{
    const id=uid("s"); S.servicios.push({id, nombre:n, cat, dur:d, precio:pr, ef:pr, escala:null, escalaEf:null, receta:[], sena:-1, retoque:0, test:false, pose:null, desc:"", incluye:[], extra:k, soloExtra:true, sinDescEf:true});
    quienes.forEach(p=>p.servs.push([id,1])); });
  logA("Agregó extras de uñas", "Retiro de capping/esculpidas $9.000 (sin cargo si fue en CMG) · Decoración por uña $2.000 · Decoración 10 uñas $8.000", null);
  render();
}
/* ===== Lista de precios (hoja de Celia, oct 2026): el precio mayor es el de lista; el efectivo se calcula solo ===== */
const CATS_PELU=["Cortes","Color","Trabajos técnicos","Tratamientos","Alisados"];   // la lista de precios solo toca estas categorías de peluquería
const LISTA_PRECIOS=[
  {n:"Corte", re:/^corte( adulto)?$/, l:40000, cat:"Cortes", dur:60},
  {n:"Corte de flequillo", re:/flequillo/, l:25000, cat:"Cortes", dur:30},
  {n:"Corte niños", re:/^corte ni/, l:25000, cat:"Cortes", dur:30},
  {n:"Color fantasía", re:/fantas/, l:85000, cat:"Color", dur:180},
  {n:"Color tradicional", re:/^color.*trad/, l:75000, cat:"Color", dur:120},
  {n:"Color sin amoníaco", re:/sin amon/, l:85000, cat:"Color", dur:120},
  {n:"Baño de luz", re:/ba(n|ñ)o de luz/, l:54000, cat:"Color", dur:60},
  {n:"Balayage (mechas en papel)", re:/balayage/, l:250000, cat:"Trabajos técnicos", dur:210},
  {n:"Contorno", re:/contorno/, l:95000, cat:"Trabajos técnicos", dur:60},
  {n:"Reflejos media cabeza", re:/media cabeza|1\/2 cab/, l:150000, cat:"Trabajos técnicos", dur:120},
  {n:"Reflejos con gorra", re:/reflejos con gorra|^reflejos$/, l:250000, cat:"Trabajos técnicos", dur:150},
  {n:"Ampollas", re:/^ampollas$/, l:40000, cat:"Tratamientos", dur:30},
  {n:"Hidratación colágeno", re:/colageno|hidratacion/, l:40000, cat:"Tratamientos", dur:60},
  {n:"Restructor", re:/restruct/, l:55000, cat:"Tratamientos", dur:60},
  {n:"Lavado", re:/^lavado( neutro)?$/, l:18000, cat:"Tratamientos", dur:30},
  {n:"Lavado especial", re:/lavado (especial|moroc)/, l:25000, cat:"Tratamientos", dur:30},
  {n:"Alisado sin formol y botox", re:/(alisado|botox) sin formol/, esc:[110000,110000,135000], cat:"Alisados", dur:150},
  {n:"Alisado tradicional y botox", re:/(alisado|botox) trad/, esc:[90000,90000,120000], cat:"Alisados", dur:150},
  {n:"Keratina", re:/keratina/, esc:[78000,78000,99000], cat:"Alisados", dur:90},
  {n:"Peinado recogido", re:/peinado|recogido/, l:60000, desde:true, cat:"Trabajos técnicos", dur:60},
  {n:"Brushing", re:/brushing/, l:30000, desde:true, cat:"Cortes", dur:45},
];
/* ===== Revisar precios contra la hoja del salón (solo mira: cambia un precio únicamente cuando vos tocás "Corregir") ===== */
const HOJA_PRECIOS=[
  {n:"Manicura semipermanente", re:/^manicura semi/, l:42000, ef:36000},
  {n:"Manicura tradicional", re:/^manicura trad/, l:31000, ef:27000},
  {n:"Capping", re:/^(capping|esculpid)/, l:48000, ef:42000},
  {n:"Soft gel", re:/^soft ?gel/, l:59000, ef:52000},
  {n:"Pedicura semipermanente", re:/^pedicura semi/, l:44000, ef:38000},
  {n:"Pedicura tradicional", re:/^pedicura trad/, l:37000, ef:32000},
  {n:"Corte", re:/^corte( adulto)?$/, l:40000, ef:34000},
  {n:"Corte de flequillo", re:/flequillo/, l:25000, ef:21000},
  {n:"Corte niños", re:/^corte ni/, l:25000, ef:21000},
  {n:"Color fantasía", re:/fantas/, l:85000, ef:72000},
  {n:"Color tradicional", re:/^color.*trad/, l:75000, ef:64000},
  {n:"Color sin amoníaco", re:/sin amon/, l:85000, ef:72000},
  {n:"Baño de luz", re:/ba(n|ñ)o de luz/, l:54000, ef:46000},
  {n:"Balayage (mechas en papel)", re:/balayage/, l:250000, ef:213000},
  {n:"Contorno", re:/contorno/, l:95000, ef:81000},
  {n:"Reflejos media cabeza", re:/media cabeza|1\/2 cab/, l:150000, ef:130000},
  {n:"Reflejos con gorra", re:/reflejos con gorra|^reflejos$/, l:250000, ef:213000},
  {n:"Ampollas", re:/^ampollas$/, l:40000, ef:34000},
  {n:"Hidratación colágeno", re:/colageno|hidratacion/, l:40000, ef:34000},
  {n:"Restructor", re:/restruct/, l:55000, ef:47000},
  {n:"Lavado", re:/^lavado( neutro)?$/, l:18000, ef:15000},
  {n:"Lavado especial", re:/lavado (especial|moroc)/, l:25000, ef:21000},
  {n:"Alisado sin formol y botox", re:/(alisado|botox) sin formol/, esc:[110000,110000,135000], escEf:[94000,94000,115000]},
  {n:"Alisado tradicional y botox", re:/(alisado|botox) trad/, esc:[90000,90000,120000], escEf:[77000,77000,102000]},
  {n:"Keratina", re:/keratina/, esc:[78000,78000,99000], escEf:[66000,66000,84000]},
  {n:"Peinado recogido (desde)", re:/peinado|recogido/, l:60000, ef:51000, desde:true},
  {n:"Brushing (desde)", re:/brushing/, l:30000, ef:25000, desde:true},
];
const efRegla = v => efDe(v);
function hojaIgual(sv,r){
  if(r.esc){ const e=sv.escala, f=sv.escalaEf; return !!(e&&f&&e.corto===r.esc[0]&&e.medio===r.esc[1]&&e.largo===r.esc[2]&&f.corto===efRegla(r.esc[0])&&f.medio===efRegla(r.esc[1])&&f.largo===efRegla(r.esc[2])); }
  return !sv.escala && sv.precio===r.l && sv.ef===efRegla(r.l) && !!sv.desde===!!r.desde;
}
const hojaTxt=(sv,r)=> r.esc?`${fmt(r.esc[0])} a ${fmt(r.esc[2])} (efectivo ${fmt(efRegla(r.esc[0]))} a ${fmt(efRegla(r.esc[2]))})`:`${r.desde?"desde ":""}${fmt(r.l)} (efectivo ${fmt(efRegla(r.l))})${r.ef&&r.ef!==efRegla(r.l)?` · tu hoja dice efectivo ${fmt(r.ef)}`:""}`;
function svTxt(sv){ const e=sv.escala, f=sv.escalaEf; return e?`${fmt(e.corto)} a ${fmt(e.largo)}${f?` (efectivo ${fmt(f.corto)} a ${fmt(f.largo)})`:""}`:`${sv.desde?"desde ":""}${fmt(sv.precio)} (efectivo ${fmt(sv.ef)})`; }
function revisarPrecios(){
  if(!esAdmin()) return;
  const filas=[]; HOJA_PRECIOS.forEach((r,ri)=>{ const ms=S.servicios.filter(x=>!x.soloExtra&&!x.consultar&&!/^retiro|^decoraci/.test(sinTilde(x.nombre))&&r.re.test(sinTilde(x.nombre))); if(ms.length) ms.forEach(x=>filas.push({ri,sid:x.id})); else filas.push({ri,sid:null}); });
  window._hp=filas;
  const bien=filas.filter(f=>f.sid&&hojaIgual(serv(f.sid),HOJA_PRECIOS[f.ri])).length, dif=filas.filter(f=>f.sid&&!hojaIgual(serv(f.sid),HOJA_PRECIOS[f.ri])).length, falta=filas.filter(f=>!f.sid).length;
  openModal(`<h3>Revisar precios</h3><p class="muted" style="margin-top:-8px;font-size:13px">Compara los precios del sistema con tus hojas (lista y efectivo). No cambia nada solo: cada precio distinto tiene su botón "Corregir".</p>
  <p><b style="color:var(--ok,#2a7)">${bien} bien</b> · <b style="color:#b45">${dif} distintos</b> · <span class="muted">${falta} no están en el sistema</span></p>
  <div style="max-height:56vh;overflow:auto">${filas.map((f,k)=>{ const r=HOJA_PRECIOS[f.ri], sv=f.sid?serv(f.sid):null, ok=sv&&hojaIgual(sv,r);
    return `<div class="list-item" style="display:block;${ok?"opacity:.6":""}"><b>${sv?esc(sv.nombre):esc(r.n)}</b> ${!sv?'<span class="chip">no está en el sistema</span>':ok?'<span class="chip">✓ bien</span>':'<span class="chip" style="background:#fde8e8;color:#a33">distinto</span>'}
      <div style="font-size:13px" class="muted">Hoja: ${hojaTxt(sv,r)}</div>${sv&&!ok?`<div style="font-size:13px">Sistema: ${svTxt(sv)}</div><button class="btn sm dark" style="margin-top:6px" onclick="corregirPrecioHoja(${k})">Corregir a la hoja</button>`:""}</div>`; }).join("")}</div>
  <div class="mfoot"><button class="btn dark" onclick="closeModal()">Cerrar</button></div>`);
}
function corregirPrecioHoja(k){
  const f=(window._hp||[])[k]; if(!f||!f.sid) return; const sv=serv(f.sid), r=HOJA_PRECIOS[f.ri], antes=svTxt(sv);
  if(r.esc){ sv.escala={corto:r.esc[0],medio:r.esc[1],largo:r.esc[2]}; sv.escalaEf={corto:efRegla(r.esc[0]),medio:efRegla(r.esc[1]),largo:efRegla(r.esc[2])}; sv.precio=r.esc[1]; sv.ef=efRegla(r.esc[1]); }
  else { sv.escala=null; sv.escalaEf=null; sv.precio=r.l; sv.ef=efRegla(r.l); }
  if(r.desde) sv.desde=true; else delete sv.desde;
  logA("Corrigió el precio de un servicio", `${sv.nombre}: ${antes} → ${svTxt(sv)}`, null); render(); revisarPrecios(); toast("Precio corregido: "+sv.nombre);
}
const lpNuevo = r => r.esc ? `${fmt(r.esc[0])} a ${fmt(r.esc[2])}` : fmt(r.l);
function formListaPrecios(){
  if(!esAdmin()) return;
  const plan=[]; LISTA_PRECIOS.forEach((r,ri)=>{ const ms=S.servicios.filter(s=>!s.soloExtra&&r.re.test(sinTilde(s.nombre))); if(ms.length) ms.forEach(s=>plan.push({ri,sid:s.id})); else plan.push({ri,sid:null,baja:(S.serviciosBaja||[]).some(s=>!s.soloExtra&&r.re.test(sinTilde(s.nombre)))}); });
  window._lp=plan.map(x=>{ const r=LISTA_PRECIOS[x.ri], s=x.sid?serv(x.sid):null; const igual=s&&(r.esc?(s.escala&&s.escala.corto===r.esc[0]&&s.escala.largo===r.esc[2]):(!s.escala&&s.precio===r.l))&&(!!r.desde===!!s.desde); return {...x, on:!igual&&!x.baja, igual}; });
  const usados=new Set(plan.map(x=>x.sid).filter(Boolean));
  window._lq=S.servicios.filter(x=>!x.soloExtra&&!usados.has(x.id)&&areaDe(x.id)==="Peluquería"&&catDe(x)!=="Consulta"&&CATS_PELU.includes(catDe(x))&&!/u[ñn]a|manic|pedic|ceja|pesta|depil|facial|laser|l[aá]ser|masaje|esteti|maquill|cera|ped[iy]|spa/i.test(sinTilde(x.nombre))).map(x=>({sid:x.id, on:true}));
  openModal(`<h3>Cargar lista de precios</h3><p class="muted" style="margin-top:-8px">Tomé el precio más alto de la hoja como precio de lista. El de efectivo se calcula solo (−15%). Desmarca lo que no quieras cambiar.</p>
  <div class="lp-l">${window._lp.map((x,k)=>{ const r=LISTA_PRECIOS[x.ri], s=x.sid?serv(x.sid):null;
    return `<label class="lp-r ${x.igual?"ok":""}"><input type="checkbox" ${x.on?"checked":""} onchange="_lp[${k}].on=this.checked"><span class="grow"><b>${s?esc(s.nombre):"Nuevo: "+esc(r.n)}</b>${s?`<small class="muted"> ${x.igual?"ya está así":"ahora "+precioDoble(s).split(" · ")[0]}</small>`:`<small class="muted"> ${x.baja?"lo eliminaste antes: no se crea salvo que lo tildes":"no existe, se crea"+(r.cat?" en "+r.cat:"")}</small>`}</span><span class="lp-p"><b>${r.desde?"desde ":""}${lpNuevo(r)}</b></span></label>`; }).join("")}</div>
  ${window._lq.length?`<h4 style="margin:14px 0 4px">Se quitan de peluquería (no están en la lista)</h4><p class="muted" style="margin:0 0 6px;font-size:13px">Dejan de aparecer en el turnero y la comanda. Los turnos y cobros que ya tienen se conservan, y los puedes restaurar desde Servicios.</p>
  <div class="lp-l">${window._lq.map((x,k)=>{ const v=serv(x.sid), prox=S.turnos.filter(t=>t.fecha>=HOY&&(t.estado==="pendiente"||t.estado==="confirmado")&&its(t).some(i=>i.servId===x.sid)).length; return `<label class="lp-r"><input type="checkbox" checked onchange="_lq[${k}].on=this.checked"><span class="grow"><b>${esc(v.nombre)}</b><small class="muted">${esc(catDe(v))}${prox?` · ${prox} ${prox===1?"turno próximo":"turnos próximos"}`:""}</small></span></label>`; }).join("")}</div>`:""}
  <div class="mfoot"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="aplicarListaPrecios()">Aplicar</button></div>`, true);
}
function aplicarListaPrecios(){
  const efE=a=>({corto:efDe(a[0]),medio:efDe(a[1]),largo:efDe(a[2])}); let act=0, nue=0;
  const cats=(S.categorias||[]).map(c=>c.nombre), catPel=(S.categorias||[]).find(c=>c.area==="Peluquería");
  (window._lp||[]).filter(x=>x.on).forEach(x=>{ const r=LISTA_PRECIOS[x.ri]; let s=x.sid?serv(x.sid):null;
    if(!s){ const cat=cats.includes(r.cat)?r.cat:(catPel?catPel.nombre:r.cat), id=uid("s");
      s={id, nombre:r.n, cat, dur:r.dur||60, precio:0, ef:0, escala:null, escalaEf:null, receta:[], sena:0, retoque:0, test:false, pose:null, desc:"", incluye:[]};
      S.servicios.push(s); S.personal.forEach(p=>{ if(p.servs.some(([y])=>{ const o=serv(y); return o&&o.cat===cat; })) p.servs.push([id,1]); }); nue++; } else act++;
    if(r.esc){ s.escala={corto:r.esc[0],medio:r.esc[1],largo:r.esc[2]}; s.precio=r.esc[1]; s.escalaEf=efE(r.esc); s.ef=s.escalaEf.medio; }
    else { s.escala=null; s.escalaEf=null; s.precio=r.l; s.ef=s.sinDescEf?r.l:efDe(r.l); }
    if(r.desde) s.desde=true; else delete s.desde; });
  let baj=0; (window._lq||[]).filter(x=>x.on).forEach(x=>{ const i=S.servicios.findIndex(y=>y.id===x.sid); if(i<0) return; const v=S.servicios.splice(i,1)[0]; v.baja=HOY; v.hacian=S.personal.filter(p=>p.servs.some(([y])=>y===x.sid)).map(p=>p.id); S.serviciosBaja=S.serviciosBaja||[]; S.serviciosBaja.push(v); S.personal.forEach(p=>{ p.servs=p.servs.filter(([y])=>y!==x.sid); }); baj++; });
  if(!act&&!nue&&!baj) return closeModal();
  S.cambios.unshift({id:uid("cb"), fecha:HOY, txt:`Lista de precios cargada: ${act} actualizados${nue?`, ${nue} nuevos`:""}${baj?`, ${baj} quitados`:""}`});
  logA("Cargó la lista de precios", `${act} servicios actualizados${nue?` · ${nue} nuevos`:""}${baj?` · ${baj} quitados de peluquería`:""}`, null); closeModal(); render(); toast(`Listo: ${act} actualizados${nue?`, ${nue} nuevos`:""}${baj?`, ${baj} quitados`:""}`);
}

/* ===== Stock de tinturas contado en el depósito (fotos oct 2026) ===== */
const TINTURAS=[["Luxury","5.1",11],["Luxury","5.3",7],["Luxury","5.60",5],["Luxury","6.21",7],["Luxury","6.3",1],["Luxury","6.60",2],["Luxury","6.66",7],["Luxury","6.73",17],["Luxury","6.11",9],["Luxury","7.3",10],["Luxury","7.11",7],["Luxury","7.13",22],["Luxury","7.14",4],["Luxury","7.73",25],["Luxury","8.13",23],["Luxury","9.1",16],["Luxury","9.2",5],["Luxury","9.21",8],["Luxury","9.3",4],["Luxury","10",23],["Luxury","10.1",5],["Luxury","Amarillo",2],
  ["Yosei","1",8],["Yosei","6.1",14],["Yosei","7.1",8],["Yosei","8",6],["Yosei","8.1",24],["Yosei","9.21",7],["Luxury","7.65",2]];
function migrarTinturas(){
  if(esAdmin() && S.productos){ const f=S.productos.find(p=>p.tint&&p.nombre==="Tintura 7.65"); if(f){ f.nombre="Tintura Luxury 7.65"; render(); } }
  if(esAdmin() && S.productos){ const sc=S.productos.filter(p=>p.tint&&!(p.costo>0)); if(sc.length){ sc.forEach(p=>{ p.costo=9800; }); logA("Cargó el costo de las tinturas", `${sc.length} tonos a ${fmt(9800)} la caja`, null); render(); } }
  if(!esAdmin() || !S.productos || S.productos.some(p=>p.tint)) return;
  TINTURAS.forEach(([m,t,n])=>S.productos.push({id:uid("p"), nombre:`Tintura ${m==="Otra marca"?"":m+" "}${t}`.replace("  "," "), cat:"Uso interno", provId:null, costo:9800, stock:n, min:3, usoEn:["Todos"], uRet:"pomo", tint:true}));
  logA("Cargó el stock de tinturas", `${TINTURAS.length} tonos · ${TINTURAS.reduce((a,x)=>a+x[2],0)} cajas contadas por foto`, null, "Sistema (automático)");
  render(); setTimeout(()=>toast(`Se cargaron ${TINTURAS.length} tonos de tintura al stock`),400);
}
function migrarDepilacion(){
  if(!esAdmin()) return;
  let cambios=0, nuevos=0;
  const todos=[...S.servicios,...(S.serviciosBaja||[])], tiene=n=>todos.some(s=>sinTilde(s.nombre)===sinTilde(n));
  const ref=S.servicios.find(s=>esDepi(s) && DEPI_ROSTRO.some(k=>sinTilde(s.nombre).startsWith(sinTilde(k))));
  const denis=S.personal.find(p=>sinTilde(p.nombre).startsWith("denis"));
  const ratio=ref&&ref.precio>0&&ref.ef>0&&ref.ef<ref.precio?ref.precio/ref.ef:1;
  const quienes=[...new Set([...(ref?S.personal.filter(p=>p.servs.some(([x])=>x===ref.id)):[]),...(denis?[denis]:[])])];
  // 1) agregar los que falten (los que no tienen precio en la lista no se agregan)
  DEPI_NUEVOS.forEach(([z,l])=>l.forEach(([n,ef])=>{ if(true) return; const id=uid("s");
    S.servicios.push({id, nombre:n, cat:CAT_DEPI, zona:z, soloDia:{n:3,dow:2}, dur15:true, dur:15, precio:Math.round(ef*ratio/1000)*1000, ef, escala:null, escalaEf:null, receta:[], sena:ref?ref.sena||0:0, retoque:ref?ref.retoque||0:0, test:false, pose:null, desc:ref&&ref.desc||"", incluye:[]});
    quienes.forEach(p=>{ if(!p.servs.some(([x])=>x===id)) p.servs.push([id,1]); }); nuevos++; }));
  // 2) categoría única + subcategoría
  [...S.servicios,...(S.serviciosBaja||[])].forEach(s=>{ if(!esDepi(s)) return; const z=zonaDepi(s);
    if(!("soloDia" in s)){ s.soloDia={n:3, dow:2}; cambios++; }
    if(!s.dur15){ s.dur=15; s.dur15=true; cambios++; }
    if(s.cat!==CAT_DEPI||(z&&s.zona!==z)){ s.cat=CAT_DEPI; if(z) s.zona=z; cambios++; } });
  S.categorias=S.categorias||[];
  if(!S.categorias.some(c=>c.nombre===CAT_DEPI)){ const i=S.categorias.findIndex(c=>/depila|rostro|zona (superior|inferior)/i.test(c.nombre)); const x={nombre:CAT_DEPI, area:"Depilación"}; if(i>=0) S.categorias.splice(i,0,x); else S.categorias.push(x); cambios++; }
  const usadas=new Set([...S.servicios,...(S.serviciosBaja||[])].map(s=>s.cat));
  const antes=S.categorias.length; S.categorias=S.categorias.filter(c=>c.nombre===CAT_DEPI||!(/depila|rostro y cuello|zona superior|zona inferior/i.test(c.nombre))||usadas.has(c.nombre)); cambios+=antes-S.categorias.length;
  if(!nuevos&&!cambios) return;
  logA("Ordenó depilación definitiva", `${nuevos?nuevos+" servicios nuevos · ":""}categoría "${CAT_DEPI}" con subcategorías`, null, "Sistema (automático)");
  render();
  if(nuevos) setTimeout(()=>toast(`Se cargaron ${nuevos} servicios de depilación${denis?" para "+denis.nombre:""}`),400);
}

