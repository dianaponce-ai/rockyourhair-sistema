/*
 * DATOS DE EJEMPLO — solo para la demo (no se sube al hosting ni lo carga el sistema real).
 * Arma 8 meses de historia de Rock Your Hair: clientas con su frecuencia, agenda de hoy y de las
 * próximas semanas, anticipos pagados con tarjeta en el turnero, ventas de productos y gastos.
 * Se carga ANTES de app.js; app.js llama a ARRANQUE() al final.
 */
window.ARRANQUE = function(){
  const R = mulberry32(6553);
  const pk = a => a[Math.floor(R()*a.length)];
  const ws = l => { const t=l.reduce((a,[,w])=>a+w,0); let r=R()*t; for(const [v,w] of l){ if((r-=w)<0) return v; } return l[0][0]; };
  const N1=["Fernanda","Ximena","Regina","Camila","Valentina","Sofía","Daniela","Andrea","Mariana","Paola","Lucía","Natalia","Alejandra","Carolina","Gabriela","Renata","Jimena","Montserrat","Itzel","Ana Paula","María José","Karla","Brenda","Diana","Lorena","Mónica","Estefanía","Frida","Paulina","Sara","Isabella","Victoria","Adriana","Claudia","Verónica","Alexa","Michelle","Tania","Elena","Valeria"];
  const H1=["Santiago","Diego","Emilio","Pablo","Rodrigo","Héctor","Ricardo","Andrés","Tomás","Iván","Mauricio","Arturo","Javier","Luis","Alejandro","Sebastián","Mateo","Gael","Leonardo","Bruno"];
  const AP=["Lozano","Herrera","Palacios","Beltrán","Méndez","Cárdenas","Aguirre","Salinas","Fuentes","Ibarra","Rentería","Navarro","Montes","Galindo","Vidal","Rocha","Zavala","Treviño","Luna","Sáenz","Ochoa","Gómez","Castañeda","Villarreal","Garza","Escobar","Ponce","Robles","Campos","Duarte","Pineda","Arriaga","Quiroz","Medina","Ortega","Ruelas","Solís","Tapia","Valdez","Zamora"];
  const usados=new Set(), nombre=(l)=>{ for(let i=0;i<50;i++){ const n=pk(l)+" "+pk(AP); if(!usados.has(n)){ usados.add(n); return n; } } return pk(l)+" "+pk(AP)+" "+pk(AP); };
  const telR = () => "5255"+String(10000000+Math.floor(R()*89999999));
  const abiertos = f => { const d=parse(f).getDay(); return d>=2 && d<=6; };
  const sigAbierto = f => { let x=f; for(let i=0;i<7&&!abiertos(x);i++) x=addDias(x,1); return x; };
  const ocup={};   // ocupación por profesional y día, para que no se pisen los turnos
  const libre = (pid,f,a,d) => { const o=ocup[pid+f]||[]; return !o.some(([x,y])=>a<y&&x<a+d); };
  const tomar = (pid,f,a,d) => (ocup[pid+f]=ocup[pid+f]||[]).push([a,a+d]);
  const horaPara = (p,f,d) => { const h=p.horario&&p.horario[parse(f).getDay()]; if(!h) return null;
    const ops=[]; for(let m=Math.max(h[0],APERTURA); m+d<=Math.min(h[1],CIERRE); m+=30) if(libre(p.id,f,m,d)) ops.push(m); return ops.length?pk(ops):null; };
  const pros = S.personal.filter(p=>p.servs.length);
  const servsDe = pid => pro(pid).servs.map(([id])=>id);
  const MEDIOS=[[TARJ,55],["Efectivo",25],[TRANSF,20]];
  const ORIG=[["Instagram",38],["Recomendación",20],["Google",14],["TikTok",12],["Pasó por la puerta",8],["Otro",3]];
  const inicio = addDias(HOY,-245);

  /* ---- clientas ---- */
  const perfiles=[];
  const PERF=[ // [servicios habituales, cada cuántos días, pro preferida, peso]
    [["corte_h","barba"],21,["danny","emiliano"],18], [["corte_h"],28,["emiliano","danny"],10], [["corte_m","blowdry"],50,["danny","renata"],12],
    [["raiz","matiz"],35,["valeria","renata"],10], [["balayage","matiz","av_botanical"],80,["valeria","danny"],8], [["color","av_nutri"],40,["valeria"],6],
    [["fantasia","bnb_triple"],45,["renata"],5], [["blowdry","abc_glow"],18,["renata","valeria"],6], [["antifrizz","av_curly"],110,["valeria","renata"],4],
    [["platinado","matiz"],42,["valeria"],4], [["corte_nino"],35,["emiliano","renata"],4], [["fleco","corte_m"],30,["renata","danny"],4], [["av_scalp","nioxin_derma"],40,["emiliano"],3]];
  for(let i=0;i<150;i++){
    const pf=ws(PERF.map(x=>[x,x[3]])), hombre=pf[0].some(id=>/corte_h|barba|corte_nino|av_scalp/.test(id));
    const n=nombre(hombre?H1:N1), alta=addDias(inicio, Math.floor(R()*200));
    const cumple = pad(1+Math.floor(R()*12))+"-"+pad(1+Math.floor(R()*28));
    const c={id:uid("cl"), nombre:n, tel:telR(), email:R()<.7?n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ /g,".")+"@gmail.com":"", cumple:R()<.75?cumple:"", alta, notas:"", origen:ws(ORIG), acepta:R()<.85};
    S.clientes.push(c);
    const tipo = i<14 ? "nueva" : i<40 ? "dormida" : "regular";
    perfiles.push({c, servs:pf[0], cada:pf[1], pros:pf[2], tipo});
  }
  /* algunas cumplen este mes */
  S.clientes.slice(20,32).forEach((c,k)=>{ c.cumple=pad(NOW.getMonth()+1)+"-"+pad(Math.min(28,1+k*2)); });

  const mkTurno = (pf, f, estado, extra) => {
    const sid = pf.servs[0], s=serv(sid), quiere=[sid, ...(R()<.35&&pf.servs[1]?[pf.servs[1]]:[])];
    const cand = pf.pros.map(pro).filter(Boolean).filter(p=>servsDe(p.id).includes(sid)).concat(pros.filter(p=>servsDe(p.id).includes(sid)));
    const largo = s.escala ? ws([["corto",25],["medio",45],["largo",30]]) : null;
    for(const p of cand){
      const durT = quiere.reduce((a,id)=>a+serv(id).dur,0), m=horaPara(p,f,durT); if(m==null) continue;
      tomar(p.id,f,m,durT);
      let off=0; const items=quiere.map(id=>{ const x=serv(id), it={servId:id, proId:servsDe(p.id).includes(id)?p.id:p.id, ini:off, dur:x.dur, precio:precioLargo(x,largo,p.id)}; off+=x.dur; return it; });
      const t={id:uid("t"), fecha:f, hora:hm(m), dur:durT, items, largo, cliente:pf.c.nombre, tel:pf.c.tel, estado, origen:ws([["Online",50],["WhatsApp",30],["Mostrador",20]]), pago:null, ...(extra||{})};
      sincronizar(t); return t;
    }
    return null;
  };
  const senaOnline = (t, fechaPago) => { const m=Math.round(t.precio*SENA_DEF/100/10)*10; if(!m) return;
    t.origen="Online"; t.sena={monto:m, pagada:true, medio:ONLINE, fecha:fechaPago, aut:String(100000+Math.floor(R()*899999)), tarjeta:pk(["Visa","Mastercard"])+" •• "+String(1000+Math.floor(R()*8999))};
    comisionAnticipo(t); };
  const cobrar = t => {
    const medio=ws(MEDIOS), resto=t.precio-senaDe(t);
    t.estado="realizado"; t.pagos=resto>0?[{medio, monto:resto}]:[]; t.pago=t.pagos[0]?medio:ONLINE;
    t.pagos.forEach(pg=>{ const pct=COM_BANCO[pg.medio]; if(!pct) return; const fee=Math.round(pg.monto*pct/100);
      if(fee>0) S.gastos.push({id:uid("g"), fecha:t.fecha, cat:"Comisiones bancarias", desc:`${pg.medio} ${pct}% · ${t.cliente}`, monto:fee, pago:pg.medio, turnoId:t.id, auto:"banco"}); });
    if(R()<.12){ const pr=pk(S.productos); S.ventas.push({id:uid("v"), fecha:t.fecha, prodId:pr.id, cant:1, precio:pr.precio, costo:pr.costo, pago:medio, cliente:t.cliente, vendidoPor:t.proId}); }
    if(R()<.18) t.encuesta={estado:"respondida", nota:R()<.8?5:4};
  };

  /* ---- historia: hasta ayer ---- */
  perfiles.forEach(pf=>{
    let f = pf.tipo==="nueva" ? addDias(HOY,-Math.floor(5+R()*25)) : addDias(pf.c.alta, Math.floor(R()*20));
    const hasta = pf.tipo==="dormida" ? addDias(HOY,-Math.floor(pf.cada*2.2+20+R()*40)) : addDias(HOY,-1);
    if(pf.tipo==="nueva") pf.c.alta=f;
    let n=0;
    while(f<=hasta && n<30){
      const fd=sigAbierto(f); if(fd>hasta) break;
      const t=mkTurno(pf, fd, "realizado");
      if(t){ const r=R(); if(r<.025){ t.estado="cancelado"; } else if(r<.045){ t.estado="ausente"; } else { if(t.origen==="Online") senaOnline(t, addDias(fd,-Math.floor(1+R()*6))); cobrar(t); } S.turnos.push(t); n++; }
      f = addDias(fd, Math.round(pf.cada*(.8+R()*.45)));
      if(pf.tipo==="nueva" && n>=1+Math.floor(R()*2)) break;
    }
  });

  /* ---- hoy ---- */
  const hoyAbierto = abiertos(HOY);
  const regulares = perfiles.filter(p=>p.tipo!=="dormida");
  const proxDe = new Set();
  const llenarDia = (f, prob, modo) => {
    for(let k=0;k<44;k++){ if(R()>prob) continue; const pf=pk(regulares); if(proxDe.has(pf.c.id)) continue;
      const t=mkTurno(pf, f, "confirmado"); if(!t) continue;
      proxDe.add(pf.c.id);
      if(modo==="hoy"){
        const ini=mins(t.hora), fin=ini+t.dur;
        if(t.origen==="Online") senaOnline(t, addDias(HOY,-Math.floor(1+R()*8)));
        if(fin<=NOW_MIN) cobrar(t); else if(ini<=NOW_MIN){ t.llego=t.hora; t.enCurso=t.hora; } else if(R()<.2) t.estado="pendiente";
      } else {
        if(t.origen==="Online") senaOnline(t, addDias(HOY,-Math.floor(R()*5))); else if(R()<.25) t.estado="pendiente";
      }
      S.turnos.push(t);
    }
  };
  if(hoyAbierto) llenarDia(HOY, .55, "hoy");
  for(let i=1;i<=28;i++){ const f=addDias(HOY,i); if(!abiertos(f)) continue; llenarDia(f, Math.max(.05, .42-i*.016), "futuro"); }
  /* hoy hay reservas online nuevas pagadas con tarjeta: confirmadas solas */
  S.turnos.filter(t=>t.fecha>HOY&&t.sena&&t.sena.medio===ONLINE).slice(0,3).forEach(t=>{ t.sena.fecha=HOY; t.reservadoHoy=true; });

  /* ---- ventas de productos sueltas ---- */
  for(let i=0;i<70;i++){ const f=sigAbierto(addDias(HOY,-Math.floor(R()*120))); if(f>HOY) continue; const pr=pk(S.productos);
    S.ventas.push({id:uid("v"), fecha:f, prodId:pr.id, cant:R()<.15?2:1, precio:pr.precio, costo:pr.costo, pago:ws(MEDIOS), cliente:"", vendidoPor:pk(pros).id}); }

  /* ---- gastos de meses anteriores (pagados) y compras ---- */
  const FIJOS=[["Renta",45000,"Renta y mantenimiento",5],["Luz (CFE)",3800,"Servicios",20],["Agua",900,"Servicios",20],["Internet y teléfono",1200,"Servicios",15],["Contador",4500,"Honorarios",10],["Publicidad en redes",6000,"Marketing",1]];
  for(let m=1;m<=7;m++){ const d=new Date(NOW.getFullYear(), NOW.getMonth()-m, 1);
    FIJOS.forEach(([desc,monto,cat,dia])=>S.gastos.push({id:uid("g"), fecha:ymd(new Date(d.getFullYear(), d.getMonth(), dia)), cat, desc, monto:Math.round(monto*(.95+R()*.1)), pago:TRANSF}));
    S.gastos.push({id:uid("g"), fecha:ymd(new Date(d.getFullYear(), d.getMonth(), 12)), cat:"Compra de productos", desc:"Pedido AVEDA", monto:Math.round(9000+R()*6000), pago:TRANSF});
    S.gastos.push({id:uid("g"), fecha:ymd(new Date(d.getFullYear(), d.getMonth(), 3)), cat:"Limpieza y café", desc:"Café, agua y artículos de limpieza", monto:Math.round(1800+R()*900), pago:"Efectivo"}); }

  /* ---- caja de hoy abierta, gift cards y lista de espera ---- */
  if(hoyAbierto) S.aperturas={[HOY]:{por:"Mariana Ríos", hora:"09:52", fondo:1500}};
  S.giftcards=[
    {id:uid("gc"), codigo:"RYH-K7Q2M", monto:1500, saldo:1500, servId:null, de:"Daniela Montes", para:"Sofía Navarro", mensaje:"¡Feliz cumple! 🖤", tel:"525512340000", estado:"activa", medio:ONLINE, fecha:addDias(HOY,-9), cobrada:addDias(HOY,-9)},
    {id:uid("gc"), codigo:"RYH-P3X8D", monto:4600, saldo:4600, servId:"balayage", de:"Pablo Méndez", para:"Ximena Palacios", mensaje:"", tel:"525598760000", estado:"activa", medio:ONLINE, fecha:addDias(HOY,-3), cobrada:addDias(HOY,-3)}];
  const e1=pk(regulares).c; S.espera=[{id:uid("e"), nombre:e1.nombre, tel:e1.tel, servId:"balayage", proId:"valeria", desde:sigAbierto(addDias(HOY,1)), hasta:sigAbierto(addDias(HOY,4)), franja:"por la tarde", estado:"esperando", creado:HOY, online:true}];
  S.retiros=[];
  /* el sueldo del mes pasado ya se pagó */
  const mp=ymd(new Date(NOW.getFullYear(), NOW.getMonth()-1, 1)).slice(0,7);
  S.sueldosPagados={[mp]:{_todo:{fecha:HOY.slice(0,7)+"-05", monto:Infinity}}};
  render();
};
