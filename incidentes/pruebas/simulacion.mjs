// Prueba de incidentes.html contra una lista «INCIDENTES DE SEGURIDAD» simulada (datos inventados).
// Uso: node incidentes/pruebas/simulacion.mjs   (Playwright global y Chromium ya instalados)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
// SOLO_CUENTAS=1 imita el Colabora real (17/11/2026): rechaza las direcciones de correo y acepta las cuentas de usuario
process.on('exit', () => { if (process.env.SOLO_CUENTAS) console.log('SOLO_CUENTAS · correos aceptados: ' + (globalThis.__aceptados || 0) + ' · rechazados por llevar dirección: ' + (globalThis.__rechazados || 0)); });
const fs = require('fs');
const html = fs.readFileSync(process.env.INC_HTML ? process.env.INC_HTML : new URL('../incidentes.html', import.meta.url), 'utf8');  // INC_HTML=incidentes/colabora/incidentes.html para probar la versión protegida
const O = 'https://colabora.mdef.es', WEB = '/et/jige/colaborativo';
const YO = { Id: 50, Title: 'USUARIO DE PRUEBA', EMail: 'usuario@et.mde.es' };
const P = { 61: { Id: 61, Title: 'JEFE UNIDAD A', EMail: 'jefea@et.mde.es' }, 62: { Id: 62, Title: 'JEFE UNIDAD B', EMail: 'jefeb@et.mde.es' } };
const GRUPOS = { SEGURIDAD_SUIGESUR: 101, SEGURIDAD_SUIGENOR: 102, SEGURIDAD_SUIGECAN: 103, SEGURIDAD_DIAPER: 104, SEGURIDAD_IGE: 105, 'Integrantes de la Colaborativo': 106 };
const MIEMBROS = { 'Propietarios Colaborativo': ['admin1@et.mde.es'], SEGURIDAD_SUIGESUR: ['sur1@et.mde.es', 'sur2@et.mde.es'], SEGURIDAD_SUIGENOR: ['nor1@et.mde.es'], SEGURIDAD_SUIGECAN: ['can1@et.mde.es'], SEGURIDAD_DIAPER: ['diacu1@et.mde.es'], SEGURIDAD_IGE: ['ige1@et.mde.es'] };
const d = n => { const x = new Date(); x.setDate(x.getDate() + n); x.setHours(9, 0, 0, 0); return x.toISOString(); };
let biblioOculta = false;
// Colabora que rechaza direcciones («destinatario válido»): buzonMal = direcciones o cuentas rechazadas; enviados = las que acepta
let buzonMal = [], enviados = [], correoDenegado = false, listaDesc = '', soloCuentas = false;
let reciclados = [];
// 28/12/2026: lista «INCIDENTES RFI» (null = no existe); rfiRoles = permisos copiados; rfiUnidadYo = el usuario es la unidad del nº 1
let otrosSitios = [], uniNuevas = false, rfiLista = null, rfiRoles = [], rfiUnidadYo = false, rolSB = null, conSB = {}, sinCol = {};
// Responsables de los avisos: null = falta la lista; gruposOcultos = quien tramita no puede ver los integrantes de los grupos
let respLista = null, gruposOcultos = false, sinDirectorio = false;   // sinDirectorio: como una unidad, no puede buscar cuentas
const NOMBRE_DE = { 'sur1@et.mde.es': 'SUR UNO', 'sur2@et.mde.es': 'SUR DOS', 'nor1@et.mde.es': 'NOR UNO', 'can1@et.mde.es': 'CAN UNO', 'diacu1@et.mde.es': 'DIACU UNO', 'ige1@et.mde.es': 'IGE UNO', 'admin1@et.mde.es': 'ADMIN UNO' };
const CUENTAS_NUEVAS = [{ Id: 301, Title: 'Uno, Ige', Email: 'ige1b@et.mde.es' }];   // otra cuenta (con buzón) de IGE UNO
let expandRoto = false, faltaCampo = null, items, misGrupos = [], admin = false, sinSubstringof = false, ultimoFiltro = '', lecturaMinima = '';
const base = { A_x00f1_o: '2026', Provincia: 'SEVILLA', Empleo: 'SARGENTO', ZONASE_x00d1_ALIZADA: true, Reiterada: 'NO', Denuncia: false, ValoradoPorSUIGE: false, ValoradoPorDIACU: false, ValoradoPorIGE: false,
  OBSERVACION: '<p>TEXTO RESERVADO DEL PARTE</p>', ANALISIS: '<div>Análisis</div>', MEDIDAS: 'Medidas', CONTROLMEDIDASADOPTADAS: 'Control', CONCLUSION: 'Conclusión', ObservacionesDelExpediente: '',
  ResponsableDeLaInformacion: P[61], correosPersonasInfo: 'info1@et.mde.es; info2@et.mde.es', MANDO1N: '1', MANDO2N: '', MANDO3N: '', OData__x004d_N1: 'IGE', OData__x004d_N2: '', OData__x004d_N3: '', OData__x004d_N4: '',
  Title: '', ESTADO: '', REGISTRODEACTIVIDAD: '', ModificadoPorTEXTO: '', SUIGES: null, Unidad: null, OTRO: '', NDenuncia: '', PROBABILIDADES: '', ACEPTACION: true, TipoDeIncidente: '', ResponsableDelParte: '', DIACU: null, VALORACIONSUIGES: '', VALORACIONDIACU: '', valoracionIGE: '', Usuario: null, grupo: [] };
// Listas auxiliares del formulario: M2N apunta a M1N (ID_M1N) y M3N a M2N; «OFICINA X» no tiene SUIGE
const AUXL = {
  M1N: [{ Id: 1, Title: 'IGE' }, { Id: 2, Title: 'MCANA' }],
  M2N: [{ Id: 1, Title: 'SUIGESUR', ID_M1NId: 1 }, { Id: 2, Title: 'SUIGENOR', ID_M1NId: 1 }, { Id: 3, Title: 'SUIGECAN', ID_M1NId: 2 }, { Id: 4, Title: 'OFICINA X', ID_M1NId: 1 }],
  M3N: [{ Id: 1, Title: 'ACUARTELAMIENTO X', M1NId: 1, M2NId: 1 }, { Id: 2, Title: 'BASE NORTE', M1NId: 1, M2NId: 2 }, { Id: 3, Title: 'BASE CANARIAS', M1NId: 2, M2NId: 3 }, { Id: 4, Title: 'UNIDAD SIN SUIGE', M1NId: 1, M2NId: 4 }],
  PROVINCIAS: [{ Id: 1, Title: 'SEVILLA' }, { Id: 2, Title: 'LEÓN' }, { Id: 3, Title: 'BURGOS' }],
  empleos: [{ Id: 1, Title: 'CORONEL' }, { Id: 2, Title: 'COMANDANTE' }, { Id: 3, Title: 'SARGENTO' }]
};
// Permisos de la lista de incidentes: los grupos SEGURIDAD_* con Colaborar; INCIDENTES_UNIDADES solo con Leer (como en
// Colabora el 01/11/2026: las unidades acreditadas entraban pero Colabora les rechazaba el borrador con «Acceso denegado»)
let cortarAlta = false, fallaRecarga = false, soloLectura = false, rolesInc = { SEGURIDAD_SUIGESUR: 3, SEGURIDAD_IGE: 3, INCIDENTES_UNIDADES: 2 }, permisosDados = [];
let sols = [], unidades = [], anadidos = [], sinEmpleos = false, rechazaFrom = false, grupoUnico = false;
const sur = { MANDO2N: '1', MANDO3N: '1', OData__x004d_N2: 'SUIGESUR', OData__x004d_N3: 'ACUARTELAMIENTO X' };
const nor = { MANDO2N: '2', MANDO3N: '2', OData__x004d_N2: 'SUIGENOR', OData__x004d_N3: 'BASE NORTE' };
const nuevoStore = () => {
  items = [
    { Id: 1, ESTADO: 'REMITIDO A SUIGE', TipoDeIncidente: 'Intrusión no autorizada', ...sur, PROBABILIDADES: 'MUY ALTO', FechaNotificacion: d(-10), Created: d(-9), Author: P[61] },
    { Id: 2, ESTADO: 'REMITIDO A DIACU', TipoDeIncidente: 'Robo o sustracción', ...nor, ValoradoPorSUIGE: true, PROBABILIDADES: 'MEDIO', FechaNotificacion: d(-20), Created: d(-19), Author: P[62], Provincia: 'LEÓN', VALORACIONSUIGES: 'Valorado NOR' },
    { Id: 3, ESTADO: 'REMITIDO A M1', TipoDeIncidente: 'Incidentes con UAS', MANDO1N: '2', MANDO2N: '3', OData__x004d_N1: 'MCANA', OData__x004d_N2: 'SUIGECAN', SUIGES: 'SUIGECAN', ValoradoPorSUIGE: true, DIACU: 'ELEVADO POR DIACU', ValoradoPorDIACU: true, PROBABILIDADES: 'ALTO', FechaNotificacion: d(-40), Created: d(-39), Author: P[62], Provincia: 'LAS PALMAS' },
    // Parte antiguo: la cadena de mando está escrita en MANDOxN y no hay MNx
    { Id: 4, ESTADO: 'VALORADO INCIDENTE POR JIGE', TipoDeIncidente: 'Pintadas', MANDO1N: 'FUTER', MANDO2N: 'SUIGESUR', OData__x004d_N1: '', ValoradoPorSUIGE: true, ValoradoPorIGE: true, PROBABILIDADES: 'BAJO', FechaNotificacion: d(-60), Created: d(-59), Author: P[61] },
    { Id: 5, ESTADO: 'EXP CERRADO', TipoDeIncidente: 'Otro', ...sur, ValoradoPorSUIGE: true, PROBABILIDADES: 'MUY BAJO', FechaNotificacion: d(-90), Created: d(-89), Author: P[61], Denuncia: true, NDenuncia: '123/26' },
    { Id: 6, ESTADO: 'BORRADOR', TipoDeIncidente: 'Sabotaje', ...sur, PROBABILIDADES: 'MEDIO', FechaNotificacion: d(-1), Created: d(-1), Author: YO },
    { Id: 7, ESTADO: 'REMITIDO A SUIGE', TipoDeIncidente: 'Intrusión no autorizada', ...nor, grupo: [P[62]], PROBABILIDADES: 'ALTO', FechaNotificacion: d(-3), Created: d(-3), Author: P[62], Provincia: 'BURGOS' },
    { Id: 8, ESTADO: 'REMITIDO A SUIGE', TipoDeIncidente: 'Intrusión no autorizada', ...sur, Reiterada: 'SI', PROBABILIDADES: 'ALTO', FechaNotificacion: d(-2), Created: d(-2), Author: P[61] },
    // De otra SUIGE, pero el usuario figura entre el «personal que puede visualizar la información»
    { Id: 9, ESTADO: 'REMITIDO A SUIGE', TipoDeIncidente: 'Pintadas', ...nor, grupo: [P[62], YO], PROBABILIDADES: 'BAJO', FechaNotificacion: d(-4), Created: d(-4), Author: P[62] },
    // MADOC: el InfoPath lo envía a la SUIGESUR
    { Id: 10, ESTADO: 'REMITIDO A SUIGE', TipoDeIncidente: 'Otro', MANDO2N: '9', OData__x004d_N2: 'MADOC', OData__x004d_N3: 'ACADEMIA', PROBABILIDADES: 'MEDIO', FechaNotificacion: d(-5), Created: d(-5), Author: P[62] },
  ].map(x => ({ ...base, Title: '2026-01-01', Modified: d(-1), Editor: { Id: 61, Title: 'JEFE UNIDAD A' }, Attachments: x.Id === 1 || x.Id === 3, ...x }));
};
// Evalúa el $filter de alcance (or de igualdades de persona, SUIGES y substringof)
// Al escribir, las personas llegan por su número (XId); se guardan como objetos para leerlas después
const quien = id => id === YO.Id ? YO : P[id] || { Id: id, Title: 'Usuario ' + id };
const personasDe = c => {
  if ('ResponsableDeLaInformacionId' in c) c.ResponsableDeLaInformacion = c.ResponsableDeLaInformacionId ? quien(c.ResponsableDeLaInformacionId) : null;
  if ('grupoId' in c) c.grupo = (c.grupoId && c.grupoId.results ? c.grupoId.results : c.grupoId ? [c.grupoId] : []).map(quien);
  return c;
};
const cumple = (it, filtro) => filtro.split(' or ').some(c => {
  let m;
  if ((m = c.match(/\(grupo\/Id eq (\d+)\)/))) return (it.grupo || []).some(g => g.Id === +m[1]);
  if ((m = c.match(/\((\w+)Id eq (\d+)\)/))) return it[m[1]] && it[m[1]].Id === +m[2];
  if ((m = c.match(/\(SUIGES eq '([^']+)'\)/))) return it.SUIGES === m[1];
  if ((m = c.match(/substringof\('([^']+)',(\w+)\)/))) return String(it[m[2]] || '').includes(m[1]);
  if ((m = c.match(/\(Id eq (\d+)\)/))) return it.Id === +m[1];
  return false;
});
async function prueba(verbose, escenario) {
  if (process.env.SOLO && escenario !== process.env.SOLO) return;
  nuevoStore();
  biblioOculta = false;
  sols = [{ Id: 1, Title: 'JEFE UNIDAD B', Solicitante: P[62], Correo: P[62].EMail, Empleo: 'CAPITAN', MandoSegundo: 'SUIGENOR', Unidad: 'BASE NORTE', Telefono: '600', Papel: 'Unidad: notificar incidentes de seguridad', Motivo: 'Jefe de seguridad', Aplicacion: 'INCIDENTES', EstadoSolicitud: 'PENDIENTE', Created: d(-1), Modified: d(-1) },
    { Id: 3, Title: 'JEFE UNIDAD A', Solicitante: P[61], Correo: P[61].EMail, Empleo: 'TENIENTE', MandoSegundo: 'SUIGESUR', Unidad: 'ACUARTELAMIENTO X', Telefono: '601', Papel: 'Unidad: notificar incidentes de seguridad', Motivo: 'Curiosidad', Aplicacion: 'INCIDENTES', EstadoSolicitud: 'PENDIENTE', AvisoCorreo: '19/11/2026 10:00 · NO ENVIADO (Acceso denegado)', Created: d(-2), Modified: d(-2) },
    { Id: 2, Title: 'OTRO', Solicitante: P[61], Correo: P[61].EMail, Papel: 'x', Aplicacion: 'VSA', EstadoSolicitud: 'PENDIENTE', Created: d(-1), Modified: d(-1) }];
  unidades = [{ Id: 61, Title: P[61].Title, Email: P[61].EMail, LoginName: 'i:0#.w|et\\jefea' }]; anadidos = [];
  if (rfiUnidadYo) { const i1 = items.find(x => x.Id === 1); i1.ResponsableDeLaInformacion = YO; }
  if (escenario === 'sin acceso' || escenario === 'solo información') items = items.filter(x => !(x.Author && x.Author.Id === YO.Id) && !(x.ResponsableDeLaInformacion && x.ResponsableDeLaInformacion.Id === YO.Id));
  if (escenario === 'sin acceso') items.forEach(x => { if (x.grupo) x.grupo = x.grupo.filter(g => g.Id !== YO.Id); });
  if (escenario === 'plazo DIACU') {
    const h = n => { const x = new Date(); x.setDate(x.getDate() - n); x.setHours(10, 5, 0, 0); return x.toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
    const plantilla = items.find(x => x.Id === 2);
    items.push({ ...plantilla, ...sur, Id: 11, Modified: d(-10), ObservacionesDelExpediente: h(12) + ' · JEFE · Alta\n' + h(10) + ' · SUR1 · Valoración SUIGESUR · INFORMADO A DIACU' });
    items.push({ ...plantilla, ...sur, Id: 12, Modified: d(-10), ObservacionesDelExpediente: h(0) + ' · SUR1 · Valoración SUIGESUR · INFORMADO A DIACU' });
  }
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true }); if (escenario !== 'Control total y solo SUIGESUR') await ctx.addInitScript(() => { try { localStorage.setItem('incidentes-seguridad-ige', JSON.stringify({ agrupar: '' })); } catch (e) {} });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); const posts = [], gets = [], dialogos = [];
  // Confirmación dentro de la ficha: la deja en «dialogos» y pulsa «Sí, guardar y enviar»
  const ok = async () => { await p.waitForTimeout(150); const bk = await p.$('#detAcc [data-accok]'); if (bk) { dialogos.push((await p.textContent('#detAcc .confirma')).replace(/\s+/g, ' ')); await bk.click(); } };
  p.on('dialog', dl => { dialogos.push(dl.message()); dl.accept().catch(() => {}); });
  await p.route(O + '/**', async r => {
    const req = r.request(), u = decodeURIComponent(req.url());
    if (u.includes('/SitePages/Incidentes.aspx')) return r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body><iframe id="app" style="width:100%;height:800px;border:0"></iframe><script>var m=(location.search+location.hash).match(/[?&]id=(\\d+)/);document.getElementById("app").src="/et/jige/colaborativo/Documentos%20compartidos/incidentes.html"+(m?"?id="+m[1]:"");</script></body></html>' });
    if (!u.includes('/_api/')) {
      if (/\.png$/.test(u)) return r.fulfill({ status: 404, body: '' });
      // PROXY=1: imita el filtro de la red de Defensa (03/11/2026), que mete su código delante de cada «</head>» que encuentra,
      // también dentro del programa; si el programa contiene «</head>» literal, se parte y sale como texto
      return r.fulfill({ body: process.env.PROXY ? html.replace(/<\/head>/gi, '<script>/*filtro*/</script></head>') : html, contentType: 'text/html' });
    }
    if (verbose && req.method() === 'GET' && (req.headers()['accept'] || '').includes('nometadata')) return r.fulfill({ status: 415, body: '' });
    const J = x => r.fulfill({ json: verbose ? { d: Array.isArray(x.value) ? { results: x.value, __next: x['odata.nextLink'] } : x } : x });
    const resto = u.split('/_api/')[1];
    if (sinDirectorio && /^web\/(siteusers|getuserbyid|ensureuser)/.test(resto)) return r.fulfill({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } });
    if (req.method() === 'POST') {
      posts.push({ ruta: resto, cab: req.headers(), cuerpo: req.postData() });
      if (resto.startsWith("web/lists(guid'lib1')")) { biblioOculta = JSON.parse(req.postData()).Hidden; return r.fulfill({ status: 204, body: '' }); }
      if (resto === 'contextinfo') return r.fulfill({ json: { d: { GetContextWebInformation: { FormDigestValue: 'DG' } } } });
      if (resto === 'web/lists' && /INCIDENTES RFI/.test(req.postData())) { if (!admin) return r.fulfill({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } }); rfiLista = { campos: [], items: [], unica: false }; return r.fulfill({ status: 201, json: { d: { Id: 'rfi' } } }); }
      if (resto.startsWith("web/lists/getbytitle('INCIDENTES RFI')")) {
        if (resto.includes('createfieldasxml')) { const nm = (JSON.parse(req.postData()).parameters.SchemaXml.match(/Name="(\w+)"/) || [])[1]; rfiLista.campos.push(nm); return r.fulfill({ json: { d: {} } }); }
        if (resto.includes('breakroleinheritance')) { rfiLista.unica = true; return r.fulfill({ json: { d: {} } }); }
        const radj = resto.match(/items\((\d+)\)\/AttachmentFiles\/add\(FileName='([^']+)'\)/); if (radj) { const it = rfiLista.items.find(x => x.Id === +radj[1]); (it.Adj ||= []).push(radj[2]); return r.fulfill({ json: { d: { FileName: radj[2] } } }); }
        const rra = resto.match(/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)/); if (rra) { rfiRoles.push([+rra[1], +rra[2]]); return r.fulfill({ json: { d: {} } }); }
        const c = JSON.parse(req.postData() || '{}'); delete c.__metadata; const mr = resto.match(/items\((\d+)\)$/);
        if (mr) { const it = rfiLista.items.find(x => x.Id === +mr[1]); if (req.headers()['if-match'] !== '"' + it.Modified + '"') return r.fulfill({ status: 412, body: '' }); Object.assign(it, c, { Modified: new Date(Date.now() + 1000 * (++rfiLista.m || (rfiLista.m = 1))).toISOString() }); return r.fulfill({ status: 204, body: '' }); }
        if (resto.endsWith('/items')) { const it = { Id: rfiLista.items.length + 1, ...c, Modified: new Date().toISOString() }; rfiLista.items.push(it); return r.fulfill({ status: 201, json: { d: { Id: it.Id } } }); }
        return r.fulfill({ status: 400, body: '' });
      }
      if (resto === 'web/lists' && /INCIDENTES RESPONSABLES/.test(req.postData())) { respLista = []; return r.fulfill({ status: 201, json: { d: { Id: 'rl' } } }); }
      if (resto.startsWith("web/lists/getbytitle('INCIDENTES RESPONSABLES')")) {
        if (resto.includes('createfieldasxml')) return r.fulfill({ json: { d: {} } });
        if (!admin) return r.fulfill({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } });
        const c = JSON.parse(req.postData()); delete c.__metadata;
        const per = (c.ResponsablesId && c.ResponsablesId.results || []).map(id => P[id] || (id === YO.Id ? YO : { Id: id, Title: 'Usuario ' + id, EMail: '' }));
        const mm = resto.match(/items\((\d+)\)$/);
        if (mm) { Object.assign(respLista.find(x => x.Id === +mm[1]), { Title: c.Title, Correos: c.Correos, Responsables: per }); return r.fulfill({ status: 204, body: '' }); }
        const it = { Id: respLista.length + 1, Title: c.Title, Correos: c.Correos, Responsables: per }; respLista.push(it); return r.fulfill({ status: 201, json: { d: it } });
      }
      if ((process.env.SOLO_CUENTAS || soloCuentas) && /SP\.Utilities\.Utility\.SendEmail/.test(resto)) { const pr0 = JSON.parse(req.postData()).properties, d0 = [pr0.To, pr0.CC, pr0.BCC].flatMap(x => x ? x.results : []); if (d0.some(x => /@/.test(x))) { globalThis.__rechazados = (globalThis.__rechazados || 0) + 1; if (process.env.VER_RECHAZOS) console.log('RECHAZO', JSON.stringify(d0)); return r.fulfill({ status: 400, json: { error: { message: { value: 'No se puede enviar el correo electrónico. Asegúrese de que tenga un destinatario válido.' } } } }); } globalThis.__aceptados = (globalThis.__aceptados || 0) + 1; }
      if (resto.startsWith('SP.Utilities.Utility.SendEmail') && correoDenegado) return r.fulfill({ status: 401, json: { error: { message: { value: 'Acceso denegado. No tiene el permiso necesario para realizar esta acción o tener acceso a este recurso.' } } } });
      if (resto.startsWith('SP.Utilities.Utility.SendEmail')) {
        const pr = JSON.parse(req.postData()).properties, dest = [].concat(pr.To.results, pr.CC.results, pr.BCC ? pr.BCC.results : []);
        if (dest.some(x => buzonMal.includes(String(x).toLowerCase()))) return r.fulfill({ status: 400, json: { error: { message: { value: 'No se puede enviar el mensaje de correo electrónico. Asegúrese de que tenga un destinatario válido.' } } } });
        if (!dest.some(x => /malo@/.test(x))) enviados.push(...dest);
        if (dest.some(x => /malo@/.test(x))) return r.fulfill({ status: 500, json: { error: { message: { value: 'No se puede enviar el correo electrónico. Asegúrese de que tenga un destinatario válido.' } } } });
        return rechazaFrom && pr.From ? r.fulfill({ status: 400, json: { error: { message: { value: 'From no válido' } } } }) : r.fulfill({ json: { d: {} } });
      }
      if (resto.startsWith("web/lists/getbytitle('SOLICITUDES ACCESO APLICACIONES')")) {
        const c = JSON.parse(req.postData() || '{}'); delete c.__metadata; const ms = resto.match(/items\((\d+)\)/);
        if (ms) { Object.assign(sols.find(x => x.Id === +ms[1]), c, c.ResueltoPorId ? { ResueltoPor: quien(c.ResueltoPorId) } : {}); return r.fulfill({ status: 204, body: '' }); }
        if (resto.endsWith('/items')) { const it = { Id: sols.length + 1, ...c, Solicitante: quien(c.SolicitanteId), Created: new Date().toISOString() }; sols.push(it); return r.fulfill({ status: 201, json: { d: { Id: it.Id } } }); }
        if (c.Description !== undefined) listaDesc = c.Description;
        return r.fulfill({ status: 204, body: '' });
      }
      if (resto.includes("getbytitle('INCIDENTES DE SEGURIDAD')/breakroleinheritance")) return r.fulfill({ status: 200, json: { d: {} } });
      if (resto === 'web/roledefinitions') { rolSB = { Id: 1073741930 }; return r.fulfill({ status: 201, json: { d: rolSB } }); }
      { const rs = resto.match(/getbytitle\('INCIDENTES DE SEGURIDAD'\)\/roleassignments\/(add|remove)roleassignment\(principalid=(5\d\d),roledefid=(\d+)\)/);
        if (rs) { const nom = Object.keys(rolesInc)[+rs[2] - 500]; if (rs[1] === 'add' && +rs[3] === 1073741930) conSB[nom] = true; if (rs[1] === 'remove') sinCol[nom] = true; return r.fulfill({ json: { d: {} } }); } }
      const ra = resto.match(/getbytitle\('INCIDENTES DE SEGURIDAD'\)\/roleassignments\/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)/);
      if (ra) { const nom = Object.keys(GRUPOS).concat(['INCIDENTES_UNIDADES', 'Propietarios Colaborativo'])[+ra[1] - 1]; rolesInc[nom] = 3; permisosDados.push(nom + ':' + ra[2]); return r.fulfill({ status: 200, json: { d: {} } }); }
      if (soloLectura && resto.includes("getbytitle('INCIDENTES DE SEGURIDAD')/items")) return r.fulfill({ status: 401, json: { error: { message: { value: 'Acceso denegado. No tiene el permiso necesario para realizar esta acción o tener acceso a este recurso.' } } } });
      const gu = resto.match(/sitegroups\/getbyname\('([^']+)'\)\/users(\/removebyid\((\d+)\))?/);
      if (gu) { if (gu[3]) unidades = unidades.filter(x => x.Id !== +gu[3]); else anadidos.push({ grupo: gu[1], login: JSON.parse(req.postData()).LoginName }); return r.fulfill({ status: 200, json: { d: {} } }); }
      const ad = resto.match(/items\((\d+)\)\/AttachmentFiles\/add\(FileName='([^']+)'\)/);
      if (ad) { const it = items.find(x => x.Id === +ad[1]); it.Attachments = true; (it.Adjuntos ||= []).push(ad[2]); return r.fulfill({ json: { d: { FileName: ad[2] } } }); }
      const rc = resto.match(/items\((\d+)\)\/recycle\(\)/);
      if (rc) { if (!admin) return r.fulfill({ status: 403, json: { error: { message: { value: 'Access denied' } } } }); items = items.filter(x => x.Id !== +rc[1]); reciclados.push(+rc[1]); return r.fulfill({ json: { d: { Recycle: 'guid' } } }); }
      const mi = resto.match(/items\((\d+)\)/);
      if (mi) {
        const it = items.find(x => x.Id === +mi[1]);
        if (req.headers()['if-match'] !== '"' + it.Modified + '"') return r.fulfill({ status: 412, json: { error: { message: { value: 'conflict' } } } });
        if (typeof JSON.parse(req.postData()).DIACU === 'string') return r.fulfill({ status: 400, json: { error: { message: { value: "Se encontró un nodo 'PrimitiveValue' inesperado. Se esperaba un nodo 'StartObject'." } } } });
        const c = personasDe(JSON.parse(req.postData())); delete c.__metadata; Object.assign(it, c, { Modified: new Date().toISOString(), Editor: { Id: YO.Id, Title: YO.Title } });
        return r.fulfill({ status: 204, body: '' });
      }
      // Lista con «grupo» de una sola persona: rechaza la forma {results: […]} como Colabora
      if (grupoUnico && /items/.test(resto) && (JSON.parse(req.postData() || '{}').grupoId || 0).results) return r.fulfill({ status: 400, json: { error: { message: { value: "Se encontró un nodo 'StartObject' inesperado al leer del lector JSON. Se esperaba un nodo 'PrimitiveValue'." } } } });
      if (resto.endsWith('/items')) {
        const c = personasDe(JSON.parse(req.postData())); delete c.__metadata;
        const it = { ...base, Id: Math.max(...items.map(x => x.Id)) + 1, Created: new Date().toISOString(), Modified: new Date().toISOString(), Author: { Id: YO.Id, Title: YO.Title, EMail: YO.EMail }, Editor: { Id: YO.Id, Title: YO.Title }, Attachments: false, ...c };
        items.push(it);
        // Respuesta cortada: Colabora crea el parte pero la página no recibe la respuesta
        if (cortarAlta) { cortarAlta = false; return r.fulfill({ status: 500, body: '' }); }
        return r.fulfill({ status: 201, json: { d: { Id: it.Id } } });
      }
      return r.fulfill({ status: 400, body: '' });
    }
    gets.push(resto); otrosSitios.push(u.split('/_api/')[0]);
    if (resto.includes('GetFileByServerRelativeUrl')) return J({ Id: 'lib1', Title: 'Documentos compartidos', Hidden: biblioOculta, BaseTemplate: 101 });
    if (resto.startsWith('web/currentuser/groups')) return J({ value: misGrupos.map(n => ({ Id: GRUPOS[n], Title: n })) });
    if (resto.startsWith('web/currentuser')) return J({ Id: YO.Id, Title: YO.Title, Email: YO.EMail, LoginName: 'i:0#.w|et\\usuario' });
    if (resto.startsWith('web/AssociatedOwnerGroup')) return J({ Title: 'Propietarios Colaborativo' });
    if (resto.startsWith('SP.UserProfiles.PeopleManager/GetMyProperties')) return J({ DisplayName: YO.Title, Title: 'COMANDANTE', UserProfileProperties: verbose ? { results: [{ Key: 'Department', Value: 'NEGOCIADO X' }] } : [{ Key: 'Department', Value: 'NEGOCIADO X' }] });
    const gid = resto.match(/web\/getuserbyid\((\d+)\)/);
    if (gid) return J({ LoginName: 'i:0#.w|et\\usuario' + gid[1] });
    if (resto.startsWith('web/sitegroups?')) return J({ value: Object.keys(GRUPOS).concat(['INCIDENTES_UNIDADES', 'Propietarios Colaborativo']).map((t, i) => ({ Id: i + 1, Title: t })) });
    { const gi = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)\?/); if (gi) return J({ Id: Object.keys(GRUPOS).concat(['INCIDENTES_UNIDADES', 'Propietarios Colaborativo']).indexOf(decodeURIComponent(gi[1])) + 1 }); }
    if (resto.startsWith('web/roledefinitions/getbyname')) return rolSB ? J({ Id: rolSB.Id, Name: 'Colaborar sin eliminar' }) : r.fulfill({ status: 404, body: '' });
    if (resto.startsWith('web/roledefinitions/getbytype(3)')) return J({ Id: 1073741827 });
    { const gt = resto.match(/^web\/roledefinitions\/getbytype\((\d+)\)/); if (gt) return J({ Id: 1073741824 + +gt[1] }); }
    if (resto.includes("getbytitle('INCIDENTES DE SEGURIDAD')/roleassignments")) return J({ value: Object.keys(rolesInc).map((g, i) => ({ PrincipalId: 500 + i, Member: { Id: 500 + i, Title: g, LoginName: g }, RoleDefinitionBindings: (b => verbose ? { results: b } : b)((sinCol[g] ? [] : [{ RoleTypeKind: rolesInc[g] }]).concat(conSB[g] ? [{ RoleTypeKind: 0, Name: 'Colaborar_sin_eliminar', Id: 1073741930 }] : [])) })) });
    if (resto.startsWith("web/sitegroups/getbyname('INCIDENTES_UNIDADES')/users")) return J({ value: unidades });
    if (resto.startsWith("web/lists/getbytitle('SOLICITUDES ACCESO APLICACIONES')")) {
      if (resto.includes('/roleassignments')) return J({ value: [{ PrincipalId: 7, Member: { Id: 7, Title: 'MDEF\\usuarios del dominio', LoginName: 'c:0+.w|s-1-5-21-513' }, RoleDefinitionBindings: verbose ? { results: [{ RoleTypeKind: 3 }] } : [{ RoleTypeKind: 3 }] }] });
      if (resto.includes('/fields')) return J({ value: ['Title', 'Solicitante', 'Correo', 'Empleo', 'MandoSegundo', 'Unidad', 'Telefono', 'Papel', 'Motivo', 'Aplicacion', 'EstadoSolicitud', 'GrupoAsignado', 'Resolucion', 'ResueltoPor', 'FechaResolucion'].map(n => ({ InternalName: n })) });
      if (resto.includes('HasUniqueRoleAssignments')) return J({ HasUniqueRoleAssignments: true });
      if (!resto.includes('/items')) return J({ Id: 'a1b2', RootFolder: { ServerRelativeUrl: WEB + '/Lists/SOLICITUDES ACCESO APLICACIONES' }, Title: 'SOLICITUDES ACCESO APLICACIONES', ListItemEntityTypeFullName: 'SP.Data.SOLICITUDESItem', ReadSecurity: 2, WriteSecurity: 2, Description: listaDesc });
      const fl = decodeURIComponent((u.match(/\$filter=([^&]*)/) || [])[1] || ''), me = fl.match(/SolicitanteId eq (\d+)/), app = fl.match(/Aplicacion eq '([^']+)'/);
      return J({ value: sols.filter(x => (!me || x.Solicitante.Id === +me[1]) && (!app || x.Aplicacion === app[1])) });
    }
    if (resto.startsWith("web/lists/getbytitle('INCIDENTES RFI')")) {
      if (!rfiLista) return r.fulfill({ status: 404, json: { error: { message: { value: 'List does not exist' } } } });
      if (resto.includes('/fields')) return J({ value: ['Title'].concat(rfiLista.campos).map(n => ({ InternalName: n })) });
      const raf = resto.match(/items\((\d+)\)\/AttachmentFiles/); if (raf) { const it = rfiLista.items.find(x => x.Id === +raf[1]); return J({ value: ((it && it.Adj) || []).map(n => ({ FileName: n, ServerRelativeUrl: WEB + '/Lists/INCIDENTES RFI/Attachments/' + it.Id + '/' + n })) }); }
      const mr = resto.match(/items\((\d+)\)/); if (mr) { const it = rfiLista.items.find(x => x.Id === +mr[1]); return r.fulfill({ json: { d: { __metadata: { etag: '"' + it.Modified + '"' }, ...it } } }); }
      if (resto.includes('/items')) return J({ value: rfiLista.items });
      return J({ Id: 'rfi', Title: 'INCIDENTES RFI', ListItemEntityTypeFullName: 'SP.Data.INCIDENTES_x0020_RFIListItem', HasUniqueRoleAssignments: rfiLista.unica });
    }
    if (resto.startsWith("web/lists/getbytitle('INCIDENTES RESPONSABLES')")) {
      if (!respLista) return r.fulfill({ status: 404, json: { error: { message: { value: 'List does not exist' } } } });
      if (!resto.includes('/items')) return J({ Id: 'rl', ListItemEntityTypeFullName: 'SP.Data.INCIDENTES_x0020_RESPONSABLESListItem' });
      const conCuenta = l => l.map(u2 => /Responsables%2FName|Responsables\/Name/.test(u) ? { ...u2, Name: 'i:0#.w|et\\resp' + u2.Id } : u2);
      return J({ value: respLista.map(x => ({ ...x, Responsables: verbose ? { results: conCuenta(x.Responsables) } : conCuenta(x.Responsables) })) });
    }
    const g = resto.match(/sitegroups\/getbyname\('([^']+)'\)\/users/);
    if (g && gruposOcultos && MIEMBROS[g[1]]) return r.fulfill({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } });
    if (g) return MIEMBROS[g[1]] ? J({ value: MIEMBROS[g[1]].map(e => ({ Id: 200 + Object.keys(NOMBRE_DE).indexOf(e), Title: NOMBRE_DE[e] || e, Email: e })) }) : r.fulfill({ status: 404, body: '' });
    { const af = resto.match(/items\((\d+)\)\/AttachmentFiles/); if (af) { const it = items.find(x => x.Id === +af[1]); return J({ value: ((it && it.Adjuntos) || []).map(n => ({ FileName: n, ServerRelativeUrl: WEB + '/Lists/INTRUSIONES/Attachments/' + it.Id + '/' + n })) }); } }
    const mi = resto.match(/items\((\d+)\)/);
    if (mi) { const it = items.find(x => x.Id === +mi[1]); return r.fulfill({ json: { d: { __metadata: { etag: '"' + it.Modified + '"' }, ...it } } }); }
    if (/getbytitle\('M3N'\)\?\$select=Description/.test(resto)) return J({ Description: uniNuevas ? 'Unidades\n[UNIDADES EN SUIGESUR]' : 'Unidades' });
    { const un = resto.match(/getbytitle\('UNIDADES_M([123])N'\)\/items/);
      if (un) { if (!uniNuevas || !u.includes('/et/SUIGESUR/colaborativo/_api/')) return r.fulfill({ status: 404, body: '' });
        const k = 'M' + un[1] + 'N', base0 = AUXL[k].map(x => ({ Id: x.Id + 50, Title: x.Title, IDAPP: x.Id, PADREAPP: k === 'M2N' ? x.ID_M1NId : k === 'M3N' ? x.M2NId : null, M1APP: k === 'M3N' ? x.M1NId : null, ACTIVA: 'SI' }));
        if (k === 'M3N') { base0.find(x => x.IDAPP === 1).Title = 'ACUARTELAMIENTO X (CÁDIZ)'; base0.find(x => x.IDAPP === 4).ACTIVA = 'NO'; base0.push({ Id: 1, Title: 'DESTACAMENTO NUEVO', IDAPP: 100001, PADREAPP: 1, M1APP: 1, ACTIVA: 'SI' }); }
        return J({ value: base0 }); } }
    const aux = resto.match(/getbytitle\('(PROVINCIAS|M1N|M2N|M3N|empleos)'\)\/items/);
    if (aux) {
      if (aux[1] === 'empleos' && (sinEmpleos || !u.includes('/et/SUIGESUR/colaborativo/CALIDAD-VIDA/_api/'))) return r.fulfill({ status: 404, body: '' });
      return J({ value: AUXL[aux[1]].slice().reverse() });
    }
    if (resto.startsWith('web/siteusers')) return J({ value: [YO, ...Object.values(P)].map(x => ({ Id: x.Id, Title: x.Title, Email: x.EMail, LoginName: 'i:0#.w|et\\u' + x.Id })).concat(CUENTAS_NUEVAS) });
    if (resto.includes("getbytitle('INCIDENTES DE SEGURIDAD')/fields")) { const ch = a => verbose ? { results: a } : a; return J({ value: [
      { InternalName: 'TipoDeIncidente', Choices: ch(['Intrusión no autorizada', 'Robo o sustracción', 'Pintadas', 'Otro']) }, { InternalName: 'Reiterada', Choices: ch(['SI', 'NO', 'ES LA PRIMERA VEZ']) },
      { InternalName: 'PROBABILIDADES', Choices: ch(['MUY BAJO', 'BAJO', 'MEDIO', 'ALTO', 'MUY ALTO']) }, { InternalName: 'SUIGES', Choices: ch(['JEFATURA DE IGE', 'SECOORCEN', 'SUIGESUR', 'SUIGEPIR', 'SUIGENOR', 'SUIGECAN', 'DIIN']) },
      { InternalName: 'A_x00f1_o', Choices: ch(['2025', '2026', '2027']) }].concat(grupoUnico ? [] : [{ InternalName: 'grupo', TypeAsString: 'UserMulti' }], [{ InternalName: 'DIACU', TypeAsString: 'MultiChoice' }]) }); }
    if (resto.includes('/items') && expandRoto && u.includes('$expand')) return r.fulfill({ status: 400, body: '' });
    if (resto.includes('/items') && fallaRecarga && u.includes('Title')) { fallaRecarga = false; return r.fulfill({ status: 500, body: '' }); }
    if (resto.includes('/items')) {
      const selRaw = ((u.match(/\$select=([^&]*)/) || [])[1] || '').split(',').filter(Boolean);
      const exp = ((u.match(/\$expand=([^&]*)/) || [])[1] || '').split(',');
      const malo = selRaw.find(f => { const [a, b] = f.split('/'); if (a === faltaCampo) return true; if (b) return !exp.includes(a); if (/Id$/.test(a) && (a.slice(0, -2) in base || ['Author', 'Editor'].includes(a.slice(0, -2)))) return false; return !(a in base) && !['Id', 'Created', 'Modified', 'Attachments', 'Author', 'Editor', 'ValoradoPorSUIGE', 'ValoradoPorDIACU', 'ValoradoPorIGE', 'FechaNotificacion', 'Reiterada', 'ZONASE_x00d1_ALIZADA', 'Denuncia', 'A_x00f1_o', 'Provincia', 'Empleo', 'correosPersonasInfo', 'ResponsableDeLaInformacion'].includes(a); });
      if (malo) return r.fulfill({ status: 400, json: { 'odata.error': { message: { value: "The field or property '" + malo.split('/')[0] + "' does not exist." } } } });
      const filtro = (u.match(/\$filter=([^&]*)/) || [])[1] || '';
      ultimoFiltro = filtro;
      if (filtro.includes('substringof') && sinSubstringof) return r.fulfill({ status: 400, body: '' });
      const lista = filtro ? items.filter(it => cumple(it, filtro)) : items;
      // Lectura mínima de la vía alternativa: solo las columnas pedidas en $select
      const campos = ((u.match(/\$select=([^&]*)/) || [])[1] || '').split(',');
      if (!campos.includes('Title')) {
        lecturaMinima = campos.join(',');
        return J({ value: lista.map(it => { const o = {}; campos.forEach(k => { if (k === 'grupo/Id') o.grupo = verbose ? { results: it.grupo.map(g => ({ Id: g.Id })) } : it.grupo.map(g => ({ Id: g.Id })); else if (/Id$/.test(k) && k !== 'Id') o[k] = it[k.slice(0, -2)] ? it[k.slice(0, -2)].Id : null; else o[k] = it[k]; }); return o; }) });
      }
      return J({ value: verbose ? lista.map(it => ({ ...it, grupo: { results: it.grupo } })) : lista });
    }
    if (resto.includes("getbytitle('INCIDENTES DE SEGURIDAD')")) return J({ Id: 'g', Title: 'INCIDENTES DE SEGURIDAD', ListItemEntityTypeFullName: 'SP.Data.INTRUSIONESListItem',
      EffectiveBasePermissions: { High: '0', Low: String(admin ? 0x2000BFF : soloLectura ? 0x21 : 0x7) }, DefaultNewFormUrl: WEB + '/Lists/INTRUSIONES/NewForm.aspx', DefaultEditFormUrl: WEB + '/Lists/INTRUSIONES/EditForm.aspx', DefaultDisplayFormUrl: WEB + '/Lists/INTRUSIONES/DispForm.aspx' });
    return r.fulfill({ status: 404, body: '' });
  });
  const tag = (verbose ? '[verbose] ' : '[ligero] ') + escenario;
  const correos = () => posts.filter(x => x.ruta.startsWith('SP.Utilities')).map(x => JSON.parse(x.cuerpo).properties);
  // Último guardado del incidente (sin contar la anotación del aviso por correo, que va después)
  const esAnotacion = x => { const c = JSON.parse(x.cuerpo); return Object.keys(c).filter(k => k !== '__metadata').join() === 'ObservacionesDelExpediente' && /AVISO POR CORREO/.test(c.ObservacionesDelExpediente); };
  const merge = id => { const m = posts.filter(x => new RegExp('items\\(' + id + '\\)').test(x.ruta) && x.cab['x-http-method'] === 'MERGE' && !esAnotacion(x)).pop(); return m && JSON.parse(m.cuerpo); };
  const anotacion = id => { const m = posts.filter(x => new RegExp('items\\(' + id + '\\)').test(x.ruta) && x.cab['x-http-method'] === 'MERGE' && esAnotacion(x)).pop(); return m ? JSON.parse(m.cuerpo).ObservacionesDelExpediente.split('\n').pop().slice(0, 220) : 'NINGUNA'; };
  await p.goto(O + '/et/SUIGESUR/JSUIGE/Documentos%20compartidos/incidentes.html' + (escenario === 'enlace' ? '?id=3' : '')); await p.waitForTimeout(900);
  const pestañas = await p.$$eval('#tabs a', a => a.map(x => x.textContent).join(' | '));
  if (escenario === 'maqueta') {
    await p.waitForFunction(() => /Partes con unidad/.test((document.querySelector('#maqueta') || {}).textContent || ''), null, { timeout: 25000 }).catch(() => {});
    const banda = (await p.textContent('#maqueta')).replace(/\s+/g, ' ');
    const nCon = items.filter(x => x.MANDO3N).length;
    const bienB = /MAQUETA · solo lectura/.test(banda) && /Partes con unidad: (\d+) · la encuentran: \1(?!\d)/.test(banda) && !/NO la encuentran/.test(banda) && /4 unidades activas/.test(banda) && /nombre corregido en la lista nueva: \d+/.test(banda);
    console.log(tag, '| banda de la maqueta (todos los partes encuentran su unidad):', bienB ? 'bien' : 'MAL', banda.slice(0, 300)); if (!bienB) console.log('HAY FALLOS: maqueta banda');
    await p.click('#nuevo'); await p.waitForTimeout(1500);
    await p.selectOption('[name=m1]', '1').catch(() => {}); await p.waitForTimeout(200); await p.selectOption('[name=m2]', '1').catch(() => {}); await p.waitForTimeout(300);
    const ops = await p.$$eval('[name=m3] option', o => o.map(x => x.textContent));
    const bienF = ops.some(x => /ACUARTELAMIENTO X \(CÁDIZ\)/.test(x)) && ops.some(x => /DESTACAMENTO NUEVO/.test(x)) && !ops.some(x => /UNIDAD SIN SUIGE/.test(x));
    console.log(tag, '| formulario con las unidades nuevas (activas, renombradas y nuevas):', bienF ? 'bien' : 'MAL', ops.join(', ')); if (!bienF) console.log('HAY FALLOS: maqueta formulario');
    const pr0 = posts.filter(x => !/contextinfo/.test(x.ruta)).length;
    console.log(tag, '| solo lectura (no ha escrito nada):', pr0 === 0 ? 'bien' : 'MAL', pr0); if (pr0) console.log('HAY FALLOS: maqueta escribe');
    console.log(tag, '| errores:', errs); if (errs.length) console.log('HAY FALLOS: ' + tag + ' errores de página');
    await b.close(); return;
  }
  if (escenario === 'sin marca') {
    await p.click('#nuevo'); await p.waitForTimeout(1500);
    const pide = gets.filter(x => /UNIDADES_M/.test(x)).length + otrosSitios.filter(x => !/\/et\/jige\/colaborativo$/.test(x)).length, ops = await p.$$eval('[name=m1] option', o => o.length);
    const bien0 = pide === 0 && ops > 1;
    console.log(tag, '| al dar un parte no pide nada fuera del sitio de Incidentes (ni unidades de SUIGESUR ni empleos de CALIDAD-VIDA: nadie recibe la petición de contraseña) y usa las de IGE:', bien0 ? 'bien' : 'MAL', pide, ops); if (!bien0) console.log('HAY FALLOS: sin marca');
    await b.close(); return;
  }
  if (escenario === 'unidades nuevas') {
    const fl = m => console.log('HAY FALLOS: ' + tag + ' · ' + m), bien = (c0, m, extra) => { console.log(tag, '|', m + ':', c0 ? 'bien' : 'MAL', c0 ? '' : JSON.stringify(extra || '').slice(0, 300)); if (!c0) fl(m); };
    await p.click('#nuevo'); await p.waitForTimeout(1500); await p.selectOption('[name=m1]', '1').catch(() => {}); await p.waitForTimeout(200); await p.selectOption('[name=m2]', '1').catch(() => {}); await p.waitForTimeout(300);
    const ops = await p.$$eval('[name=m3] option', o => o.map(x => x.textContent));
    bien(ops.some(x => /ACUARTELAMIENTO X \(CÁDIZ\)/.test(x)) && ops.some(x => /DESTACAMENTO NUEVO/.test(x)), 'el formulario ofrece las unidades de SUIGESUR (activas, con el nombre corregido y las nuevas)', ops);
    await p.click('#dlg [data-cerrar]').catch(() => {}); await p.waitForTimeout(300);
    await p.click('#tabs a[data-v=consulta]'); await p.waitForTimeout(300); await p.click('.inc[data-id="1"]'); await p.waitForTimeout(1800);
    await p.evaluate(() => { const d = document.querySelector('#corrDet'); if (d) d.open = true; });
    bien(!!(await p.$('#cUni')), 'el administrador tiene «Corregir los datos del parte»');
    await p.selectOption('#cUni', '100001'); await p.selectOption('#cProb', 'BAJO'); await p.click('[data-acc=corregir]'); await p.waitForTimeout(500);
    bien(/motivo de la corrección/.test(await p.textContent('#accMsg')), 'la corrección exige el motivo');
    await p.fill('#cMotivo', 'Unidad mal elegida'); await p.click('[data-acc=corregir]'); await p.waitForTimeout(2500);
    const m = merge(1) || {};
    bien(m.MANDO3N === '100001' && m.OData__x004d_N3 === 'DESTACAMENTO NUEVO' && m.PROBABILIDADES === 'BAJO' && /CORREGIDO POR EL ADMINISTRADOR \(Unidad mal elegida\): Probabilidad: «MUY ALTO» → «BAJO»/.test(m.ObservacionesDelExpediente || ''), 'corrige la unidad y la probabilidad, con el antes y el después en el historial', m);
    await p.click('#dlg [data-cerrar]').catch(() => {}); await p.waitForTimeout(300);
    await p.click('#tabs a[data-v=accesos]'); await p.waitForTimeout(1500);
    bien(/Se dan de alta y se corrigen en la Consola central de accesos/.test(await p.textContent('#vista')), 'Accesos remite a la consola para dar de alta unidades');
    console.log(tag, '| errores:', errs); if (errs.length) fl('errores de página');
    await b.close(); return;
  }
  if (escenario.startsWith('rfi')) {
    const fallo = m => console.log('HAY FALLOS: ' + tag + ' · ' + m), bien = (c, m, extra) => { console.log(tag, '|', m + ':', c ? 'bien' : 'MAL', c ? '' : JSON.stringify(extra || '')); if (!c) fallo(m); };
    const abre1 = async () => { await p.click('#tabs a[data-v=consulta]'); await p.waitForTimeout(400); await p.click('.inc[data-id="1"]'); await p.waitForTimeout(1200); };
    const ultimo = () => correos().pop() || { To: { results: [] }, CC: { results: [] }, Subject: '' }, dest = m => [].concat(m.To.results, m.CC.results, m.BCC ? m.BCC.results : []).join(' ');
    const rfi1 = () => rfiLista && rfiLista.items.find(x => x.INCIDENTEID === 1), js = () => JSON.parse((rfi1() || {}).RFIJSON || '{"p":[]}');
    if (escenario === 'rfi unidad antes') {
      await abre1(); bien(!/Solicitud de información \(RFI\)/.test(await p.textContent('#dlg')), 'la unidad no ve el RFI mientras la SUIGE no lo pide');
    }
    if (escenario === 'rfi suige') {
      await p.click('#tabs a[data-v=accesos]'); await p.waitForTimeout(1500);
      bien(/Falta la lista «INCIDENTES RFI»/.test(await p.textContent('#vista')), 'Accesos avisa de que falta la lista de RFI');
      await p.click('[data-rficrear]'); await p.waitForTimeout(2500);
      bien(rfiLista && rfiLista.campos.length === 5 && rfiLista.unica && rfiRoles.length >= 2, 'crea la lista de RFI con sus columnas y los permisos de la de incidentes', { c: rfiLista && rfiLista.campos, rfiRoles });
      await abre1(); await p.evaluate(() => { const d = [...document.querySelectorAll('#detRfi details')][0]; if (d) d.open = true; });
      bien((await p.$$('.rfiBase')).length === 14, 'ofrece las 14 preguntas básicas (genéricas)', (await p.$$('.rfiBase')).length);
      await p.uncheck('.rfiBase[value="13"]'); await p.fill('#rfiNuevas', '¿Quién autorizó la entrada?\n¿Se avisó a la Guardia Civil?'); await p.fill('#rfiNota', 'Contestar en 5 días');
      posts.length = 0; await p.click('[data-rfi=pedir]'); await p.waitForTimeout(2500);
      const x = rfi1(), m = ultimo();
      bien(x && x.ESTADORFI === 'UNIDAD' && js().p.length === 15 && /jefea|info1|usuario61/.test(dest(m)) && /RFI · SOLICITUD DE INFORMACIÓN/.test(m.Subject), 'la SUIGE pide el RFI (13 básicas + 2 añadidas) y avisa a la unidad', { e: x && x.ESTADORFI, n: js().p.length, s: m.Subject, d: dest(m) });
      bien(/Pendiente de la unidad/.test(await p.textContent('#dlg')) && !/Sin acceso a «INCIDENTES RFI»/.test(await p.textContent('#dlg')), 'la ficha muestra el RFI pendiente de la unidad');
    }
    if (escenario === 'rfi unidad') {
      await p.click('#tabs a[data-v=pendientes]'); await p.waitForTimeout(400);
      bien(/RFI: contestar la solicitud de información/.test(await p.textContent('#vista')), 'la unidad ve el RFI en «Pendiente»');
      await abre1(); const ids = await p.$$eval('[data-rfiresp]', n => n.map(x => x.dataset.rfiresp));
      bien(ids.length === 15, 'la unidad puede contestar las 15 preguntas', ids.length);
      await p.fill('[data-rfiresp="1"]', 'Sí, constan nombre y DNI'); await p.selectOption('[data-rfitipo="1"]', 'COMPROBACIÓN REALIZADA'); await p.click('[data-rfi=guardar]'); await p.waitForTimeout(2000);
      bien(js().p[0].resp === 'Sí, constan nombre y DNI' && rfi1().ESTADORFI === 'UNIDAD', 'guarda las respuestas sin enviar');
      await p.click('[data-rfi=responder]'); await p.waitForTimeout(500);
      bien(/Falta contestar 14 preguntas/.test(await p.textContent('#rfiMsg')), 'no deja enviar con preguntas sin contestar');
      for (const id of ids) { await p.fill('[data-rfiresp="' + id + '"]', 'Respuesta ' + id); await p.selectOption('[data-rfitipo="' + id + '"]', { index: 1 + (id % 4) }); }
      posts.length = 0; await p.click('[data-rfi=responder]'); await p.waitForTimeout(2500); const m = ultimo();
      bien(rfi1().ESTADORFI === 'SUIGE' && /RFI CONTESTADO POR LA UNIDAD/.test(m.Subject) && /sur1|negsur|usuario20[01]/.test(dest(m)), 'la unidad envía las respuestas a la SUIGE', { e: rfi1().ESTADORFI, s: m.Subject, d: dest(m) });
    }
    if (escenario === 'rfi suige remite') {
      await abre1(); bien(!!(await p.$('#rfiArch')), 'la SUIGE puede adjuntar documentos en su turno');
      { await p.evaluate(() => { const d = [...document.querySelectorAll('#detAcc details')].find(x => /Comunicar por correo/.test(x.textContent)); if (d) d.open = true; });
        posts.length = 0; await p.fill('#vComAsunto', 'Refuerzo'); await p.fill('#vCom', 'Refuercen la vigilancia del perímetro'); await p.click('[data-acc=comunicar]'); await p.waitForTimeout(2500); const mc = ultimo();
        bien(/COMUNICACIÓN DE SUIGESUR/.test(mc.Subject) && /usuario20[01]|sur1/.test(dest(mc)) && /usuario61|info1|jefea/.test(dest(mc)) && !/usuario20[45]|ige1|diacu1/.test(dest(mc)), 'la SUIGE comunica por correo a la unidad y a su SUIGE (no a DIACU ni IGE)', { s: mc.Subject, d: dest(mc) }); }
      await p.click('#dlg [data-cerrar]').catch(() => {}); await p.waitForTimeout(300); await abre1(); posts.length = 0; await p.fill('#rfiNotaS', 'Conforme'); await p.click('[data-rfi=remitir]'); await p.waitForTimeout(2500); const m = ultimo();
      bien(rfi1().ESTADORFI === 'IGE' && /RFI REMITIDO A IGE/.test(m.Subject) && /ige1|usuario205/.test(dest(m)), 'la SUIGE, conforme, lo remite a IGE', { s: m.Subject, d: dest(m) });
    }
    if (escenario === 'rfi ige') {
      await abre1(); await p.setInputFiles('#rfiArch', { name: 'informe-ige.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }); await p.click('[data-rfi=adjuntar]'); await p.waitForTimeout(2500);
      bien((rfi1().Adj || []).includes('informe-ige.pdf') && /informe-ige\.pdf/.test(await p.textContent('#rfiAdj')) && /IGE ADJUNTA informe-ige\.pdf/.test(rfi1().HISTORIALRFI || ''), 'IGE adjunta un documento al RFI (y queda en su historial)', { a: rfi1().Adj, h: rfi1().HISTORIALRFI });
      { await p.evaluate(() => { const d = [...document.querySelectorAll('#detAcc details')].find(x => /Comunicar por correo/.test(x.textContent)); if (d) d.open = true; });
        posts.length = 0; await p.fill('#vCom', 'Se activa el protocolo de contrainteligencia'); await p.click('[data-acc=comunicar]'); await p.waitForTimeout(2500); const mc = ultimo();
        bien(/COMUNICACIÓN DE IGE/.test(mc.Subject) && /usuario205|ige1/.test(dest(mc)) && /usuario20[45]|diacu1/.test(dest(mc)) && /usuario20[01]|sur1/.test(dest(mc)) && /usuario61|info1|jefea/.test(dest(mc)), 'IGE comunica a todos los implicados (unidad, SUIGE, DIACU e IGE)', { s: mc.Subject, d: dest(mc) }); }
      await p.click('#dlg [data-cerrar]').catch(() => {}); await p.waitForTimeout(300); await abre1(); posts.length = 0; await p.fill('#rfiMasI', '¿Se identificó el vehículo?'); await p.click('[data-rfi=masIge]'); await p.waitForTimeout(2500); const m = ultimo();
      bien(rfi1().ESTADORFI === 'UNIDAD' && rfi1().DESTINORFI === 'IGE' && js().p.length === 16 && js().rondas.length === 2 && /jefea|info1|usuario61/.test(dest(m)) && /sur1|negsur|usuario20[01]/.test(dest(m)), 'IGE pide más información: llega a la unidad y a la SUIGE', { e: rfi1().ESTADORFI, d: dest(m), s: m.Subject });
    }
    if (escenario === 'rfi unidad a IGE') {
      await abre1(); await p.fill('[data-rfiresp="16"]', 'Furgoneta blanca, matrícula no registrada'); await p.selectOption('[data-rfitipo="16"]', 'HECHO OBSERVADO');
      posts.length = 0; await p.click('[data-rfi=responder]'); await p.waitForTimeout(2500); const m = ultimo();
      bien(rfi1().ESTADORFI === 'IGE' && /PARA IGE/.test(m.Subject) && /ige1|usuario205/.test(m.To.results.join(' ')) && /sur1|negsur|usuario20[01]/.test(dest(m)), 'la unidad contesta directamente a IGE con copia a la SUIGE', { s: m.Subject, to: m.To.results, d: dest(m) });
    }
    if (escenario === 'rfi ige cierra') {
      await abre1(); const pop = p.waitForEvent('popup').catch(() => null); await p.click('[data-rfi=pdf]'); const w = await pop; await p.waitForTimeout(800);
      const txt = w ? await w.textContent('body') : '';
      bien(/ANEXO I · RFI/.test(txt) && /parte de incidente de seguridad nº 1/.test(txt) && /IDENTIFICACIÓN, CONTROL DE ACCESO Y REGISTROS/.test(txt) && /Furgoneta blanca/.test(txt) && /hechos observados, comprobaciones realizadas/.test(txt), 'Anexo I imprimible con preguntas, respuestas y rondas', txt.slice(0, 200));
      if (w) await w.close();
      await p.click('[data-rfi=cerrar]'); await p.waitForTimeout(2500);
      bien(rfi1().ESTADORFI === 'CERRADO' && /RFI cerrado/.test(await p.textContent('#dlg')), 'IGE cierra el RFI');
      await p.setInputFiles('#rfiArch', { name: 'conclusiones.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }); await p.click('[data-rfi=adjuntar]'); await p.waitForTimeout(2500);
      bien((rfi1().Adj || []).includes('conclusiones.pdf'), 'IGE puede adjuntar documentos también con el RFI cerrado');
    }
    console.log(tag, '| errores:', errs); if (errs.length) console.log('HAY FALLOS: ' + tag + ' errores de página');
    await b.close(); return;
  }
  if (escenario === 'solo información') {
    console.log(tag, '| panel:', (await p.textContent('#vista .okmsg').catch(() => 'SIN AVISO')).replace(/\s+/g, ' ').slice(0, 110), '| partes:', await p.$$eval('#vista .inc', n => n.map(x => x.dataset.id).join(',')), '| nuevo visible:', await p.$eval('#nuevo', b => !b.hidden), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'sin acceso' || escenario === 'provisional') {
    if (escenario === 'provisional') {
      console.log(tag, '| panel:', (await p.textContent('#vista .aviso').catch(() => 'SIN AVISO')).replace(/\s+/g, ' ').slice(0, 120), '| partes:', await p.$$eval('#vista .inc', n => n.length));
      await p.click('[data-accpedir]'); await p.waitForTimeout(800);
    }
    console.log(tag, '| pestañas:', await p.$$eval('#tabs a', a => a.length), '| nuevo visible:', await p.$eval('#nuevo', b => !b.hidden), '| pantalla:', (await p.textContent('#vista h3')).trim());
    await p.selectOption('#fAcceso [name=empleo]', { index: 3 }); await p.selectOption('#fAcceso [name=m2]', { index: 1 }); await p.waitForTimeout(100);
    await p.selectOption('#fAcceso [name=m3]', { index: 1 }).catch(() => {}); await p.fill('#fAcceso [name=unidadTxt]', 'UNIDAD X'); await p.selectOption('#fAcceso [name=papel]', { index: 1 });
    posts.length = 0; await p.click('[data-accsolicitar]'); await p.waitForTimeout(1500);
    const alta = posts.find(x => x.ruta.includes("SOLICITUDES ACCESO APLICACIONES')/items")), m = correos().pop();
    console.log(tag, '| solicitud:', alta && JSON.stringify((({ Title, Papel, Aplicacion, EstadoSolicitud }) => ({ Title, Papel, Aplicacion, EstadoSolicitud }))(JSON.parse(alta.cuerpo))), '| aviso a:', m && m.To.results, '|', m && m.Subject);
    console.log(tag, '| después:', (await p.$$eval('#vista .okmsg, #vista .aviso', n => n.map(x => x.textContent).join(' / '))).replace(/\s+/g, ' ').slice(0, 330), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'unidad sin permiso') {
    console.log(tag, '| nuevo visible:', await p.$eval('#nuevo', b => !b.hidden), '| vista:', (await p.textContent('#vista')).replace(/\s+/g, ' ').slice(0, 120));
    await p.click('#nuevo'); await p.waitForTimeout(900);
    console.log(tag, '| aviso en el formulario:', (await p.textContent('#fSinPermiso').catch(() => 'SIN AVISO')).replace(/\s+/g, ' ').slice(0, 160));
    await p.fill('#fParte [name=fecha]', new Date(Date.now() - 864e5).toISOString().slice(0, 10));
    await p.click('#fBorrador'); await p.waitForTimeout(1200);
    console.log(tag, '| al guardar:', (await p.textContent('#fError')).replace(/\s+/g, ' ').slice(0, 200), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'ciclo') {
    const rellenar = async (hora) => {
      await p.click('#nuevo'); await p.waitForTimeout(900);
      await p.fill('#fParte [name=fecha]', new Date(Date.now() - 864e5).toISOString().slice(0, 10)); await p.fill('#fParte [name=hora]', hora);
      await p.selectOption('#fParte [name=m2]', '1'); await p.selectOption('#fParte [name=m3]', '1'); await p.selectOption('#fParte [name=tipo]', 'Pintadas');
    };
    const altas = () => posts.filter(x => x.ruta.endsWith("getbytitle('INCIDENTES DE SEGURIDAD')/items")).length;
    const merges = () => posts.filter(x => /items\(\d+\)$/.test(x.ruta) && x.cab['x-http-method'] === 'MERGE').length;
    // 1) Doble clic en «Guardar borrador»: un solo alta
    await rellenar('08:10'); posts.length = 0; const n0 = items.length;
    await p.evaluate(() => { const b = document.querySelector('#fBorrador'); b.click(); b.click(); b.click(); }); await p.waitForTimeout(2000);
    console.log(tag, '| triple clic: altas', altas(), '| partes nuevos', items.length - n0, '| ficha:', await p.textContent('#dlg h2').catch(() => '-'));
    await p.click('[data-acc=anotar]').catch(() => {}); await p.waitForTimeout(200);
    console.log(tag, '| ficha tras guardar responde:', (await p.textContent('#accMsg').catch(() => '')).trim() || 'NO RESPONDE');
    await p.click('#dlg [data-cerrar]').catch(() => {});
    // 2) Respuesta cortada: el parte se crea pero la página no lo sabe; al repetir, se reutiliza (no se duplica)
    await rellenar('09:20'); posts.length = 0; const n1 = items.length; cortarAlta = true;
    await p.click('#fBorrador'); await p.waitForTimeout(1500);
    console.log(tag, '| corte: mensaje', (await p.textContent('#fError')).replace(/\s+/g, ' ').slice(0, 110), '| botones activos:', !(await p.$eval('#fBorrador', b => b.disabled)));
    await p.click('#fBorrador'); await p.waitForTimeout(2000);
    console.log(tag, '| corte y repetir: altas', altas(), '| actualizaciones', merges(), '| partes nuevos', items.length - n1, '| ficha:', await p.textContent('#dlg h2').catch(() => '-'));
    await p.click('#dlg [data-cerrar]').catch(() => {});
    // 3) Falla un paso DESPUÉS de guardar (la recarga): no dice «No se pudo guardar»
    await rellenar('10:30'); posts.length = 0; const n2 = items.length; fallaRecarga = true;
    await p.click('#fBorrador'); await p.waitForTimeout(2000);
    const tx = (await p.textContent('#dlg').catch(() => '')) + ' ' + (await p.textContent('#estadoCarga').catch(() => ''));
    console.log(tag, '| fallo tras guardar: partes nuevos', items.length - n2, '| «No se pudo guardar»:', /No se pudo guardar/.test(tx), '| dice guardado:', /guardado|Borrador nº/.test(tx), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'suige rechaza') {
    const abrir = async id => { await p.evaluate(i => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = String(i); document.body.append(a); a.click(); a.remove(); }, id); await p.waitForTimeout(800); };
    // 1) Devolver el nº 1 a la unidad
    await abrir(1);
    console.log(tag, '| botones de la SUIGE:', await p.$$eval('#detAcc button[data-acc]', b => b.map(x => x.textContent).join(' | ')));
    await p.click('[data-acc=suigeDevolver]'); await p.waitForTimeout(200);
    console.log(tag, '| devolver sin motivo:', (await p.textContent('#accMsg')).trim());
    await p.fill('#vRechazo', 'Falta la hora y la unidad exacta'); posts.length = 0; await p.click('[data-acc=suigeDevolver]'); await p.waitForTimeout(200);
    await p.click('[data-accok]'); await p.waitForTimeout(2500);
    const c1 = merge(1), m1 = correos().pop();
    console.log(tag, '| devuelto:', JSON.stringify(c1 && { ESTADO: c1.ESTADO }), '| historial:', anotacion(1) || (items.find(x => x.Id === 1).ObservacionesDelExpediente || '').split('\n').filter(l => /DEVUELTO/.test(l)).pop(), '| correo:', m1 && m1.Subject, '→', m1 && m1.To.results.join(','), '| motivo en el correo:', !!(m1 && /Falta la hora/.test(m1.Body)));
    await abrir(1); await p.waitForTimeout(500); console.log(tag, '| ficha del devuelto:', (await p.textContent('#detAcc .aviso').catch(() => 'SIN AVISO')).replace(/\s+/g, ' ').slice(0, 160));
    await p.click('#dlg [data-cerrar]').catch(() => {});
    // 2) «No procede» el nº 8
    await abrir(8); await p.fill('#vRechazo', 'No es un incidente de seguridad: obra autorizada'); posts.length = 0;
    await p.click('[data-acc=suigeNoProcede]'); await p.waitForTimeout(300); await p.click('[data-accok]'); await p.waitForTimeout(2500);
    const c8 = merge(8), m8 = correos().pop();
    console.log(tag, '| no procede:', JSON.stringify(c8 && { ESTADO: c8.ESTADO, ValoradoPorSUIGE: c8.ValoradoPorSUIGE, val: String(c8.VALORACIONSUIGES || '').replace(/<[^>]+>/g, '').slice(0, 60) }), '| correo:', m8 && m8.Subject, '→', m8 && m8.To.results.length, 'destinatarios', '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'portal') {
    await p.goto(O + '/et/jige/colaborativo/SitePages/Incidentes.aspx?id=7'); await p.waitForTimeout(2500);
    const fr = p.frames().find(x => x.url().includes('incidentes.html'));
    console.log(tag, '| iframe:', fr && fr.url().replace(O, ''), '| ficha abierta:', fr && await fr.textContent('#dlg h2').catch(() => 'no'));
    posts.length = 0; await fr.click('[data-acc=recordar]'); await fr.waitForTimeout(1200);
    const mm = correos().pop(); const enl = mm && (mm.Body.match(/href="([^"]*\?id=\d+)"/) || [])[1];
    console.log(tag, '| enlace del correo:', enl && enl.replace(O, ''), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'responsables') {
    await p.click('#tabs a[data-v=ajustes]'); await p.waitForTimeout(500);
    console.log(tag, '| sin lista:', (await p.textContent('#vista')).includes('Falta la lista «INCIDENTES RESPONSABLES»'));
    posts.length = 0; await p.click('[data-respcrear]'); await p.waitForTimeout(1500);
    console.log(tag, '| crear lista:', posts.some(x => x.ruta === 'web/lists'), posts.filter(x => x.ruta.includes('createfieldasxml')).length, 'columnas | escalones:', await p.$$eval('[data-respeditar]', n => n.map(x => x.dataset.respeditar).join(',')));
    await p.click('[data-respeditar="SUIGESUR"]'); await p.waitForTimeout(300);
    await p.fill('#respPersonas input', 'JEFE UNIDAD A'); await p.waitForTimeout(700); await p.click('#respPersonas .sugs button'); await p.waitForTimeout(300);
    await p.fill('#respCorreos', 'negsur@et.mde.es; mal-correo'); await p.click('[data-respguardar]'); await p.waitForTimeout(300);
    console.log(tag, '| dirección mal escrita:', (await p.textContent('#respMsg')).slice(0, 60));
    await p.fill('#respCorreos', 'negsur@et.mde.es'); await p.click('[data-respguardar]'); await p.waitForTimeout(1200);
    console.log(tag, '| guardado:', JSON.stringify(respLista.map(x => ({ T: x.Title, P: x.Responsables.map(u => u.Title), C: x.Correos }))));
    console.log(tag, '| fila SUIGESUR:', (await p.$eval('[data-respeditar="SUIGESUR"]', b => b.closest('tr').innerText)).replace(/\s+/g, ' '));
    gruposOcultos = true; posts.length = 0; await p.click('[data-respprobar="SUIGESUR"]'); await p.waitForTimeout(900);
    { const m = correos().pop(); console.log(tag, '| probar SUIGESUR (grupos ocultos):', m && m.To.results.join(','), '|', (await p.textContent('#respPrueba')).replace(/\s+/g, ' ').slice(0, 90)); }
    // 20/11/2026: como una unidad (ni grupos ni directorio) y con Colabora rechazando direcciones: va a la cuenta del responsable
    posts.length = 0; sinDirectorio = true; soloCuentas = true; globalThis.__rechazados = 0;
    await p.reload(); await p.waitForTimeout(900); await p.click('#tabs a[data-v=ajustes]'); await p.waitForTimeout(600);
    await p.click('[data-respprobar="SUIGESUR"]'); await p.waitForTimeout(1200);
    { const m = correos().filter(x => /PRUEBA · AVISOS/.test(x.Subject)); console.log(tag, '| como una unidad, el aviso a SUIGESUR llega a:', JSON.stringify(m.map(x => x.To.results)), '| ¿a la cuenta del responsable?', m.some(x => x.To.results.includes('i:0#.w|et\\resp61'))); }
    sinDirectorio = false; soloCuentas = false;
    posts.length = 0; await p.click('[data-respprobar="SUIGENOR"]'); await p.waitForTimeout(700);
    console.log(tag, '| probar SUIGENOR sin responsable:', (await p.textContent('#respPrueba')).replace(/\s+/g, ' ').slice(0, 80), '| correos:', correos().length);
    gruposOcultos = false;
    console.log(tag, '| autoría en la cabecera:', (await p.textContent('header .sub')).includes('Cte. Alfredo Sánchez Sender'), '| pie:', (await p.textContent('footer.autor')).replace(/\s+/g, ' ').slice(0, 80));
    console.log(tag, '| errores:', errs); await b.close(); return;
  }
  if (escenario === 'accesos') {
    // 20/11/2026: al entrar, el administrador ve las solicitudes pendientes (de esta y de las otras aplicaciones)
    console.log(tag, '| recuadro de pendientes al entrar:', (await p.textContent('#vista .pendacc').catch(() => 'NO SALE')).replace(/\s+/g, ' ').slice(0, 200));
    await p.click('[data-iraccesos]'); await p.waitForTimeout(800);
    console.log(tag, '| en Accesos, constancia del aviso:', (await p.$$eval('[data-sol]', n => n.map(x => (x.textContent.match(/✉[^]*?(?=Dar acceso)/) || ['?'])[0].trim().slice(0, 140)).join(' / '))));
    console.log(tag, '| enlaces de la lista:', await p.$$eval('#vista a[href*="SubNew.aspx"], #vista a[href*="/Lists/"]', n => n.map(x => x.textContent.slice(0, 40) + ' → ' + x.getAttribute('href').replace(/^https:\/\/colabora\.mdef\.es/, '').slice(0, 90)).join(' · ')));
    console.log(tag, '| pestaña:', await p.textContent('#tabs a[data-v=accesos]'), '| pendientes (solo INCIDENTES):', await p.$$eval('[data-sol]', n => n.length), '| grupo propuesto:', await p.$eval('.accGrupo', s => s.value));
    { conSB = {}; sinCol = {}; rolSB = null; const qb = await p.$('[data-quitarborrar]');
      if (qb) { await qb.click(); await p.waitForTimeout(3000); }
      const bien = !!qb && rolSB && conSB.SEGURIDAD_SUIGESUR && sinCol.SEGURIDAD_SUIGESUR && conSB.INCIDENTES_UNIDADES === undefined;
      console.log(tag, '| «🛡 Que nadie pueda borrar» (Colaborar → Colaborar sin eliminar; Leer no cambia):', bien ? 'bien' : 'MAL', JSON.stringify({ conSB, sinCol })); if (!bien) console.log('HAY FALLOS: quitar borrar');
      rolesInc.SEGURIDAD_SUIGESUR = 3; conSB = {}; sinCol = {}; }
    posts.length = 0; await p.click('[data-accprueba]'); await p.waitForTimeout(800);
    { const m = correos().pop(); console.log(tag, '| prueba del aviso:', m && m.To.results, '|', m && m.Subject, '|', (await p.textContent('#accPrueba')).replace(/\s+/g, ' ').slice(0, 110)); }
    posts.length = 0; await p.click('[data-accaprobar]'); await p.waitForTimeout(1500);
    const m = correos().pop(); console.log(tag, '| aprobar:', JSON.stringify(anadidos), '| correo:', m && m.To.results, m && m.Subject, '| errores:', errs);
    if (await p.$('[data-accdenegar]')) {
      await p.click('[data-accdenegar]'); await p.waitForTimeout(300);
      console.log(tag, '| denegar sin motivo:', (await p.textContent('[data-sol] .accMsg')).trim());
      await p.fill('[data-sol] .accMotivo', 'No pertenece a una unidad de la cadena IGE'); posts.length = 0; await p.click('[data-accdenegar]'); await p.waitForTimeout(1500);
      const den = sols.find(x => x.EstadoSolicitud === 'DENEGADA'), md = correos().pop();
      console.log(tag, '| denegada con motivo:', den && den.Resolucion, '| correo:', md && md.Subject, '| motivo en el correo:', !!(md && /Motivo del rechazo/.test(md.Body) && /cadena IGE/.test(md.Body)));
    } else console.log(tag, '| (no queda otra solicitud pendiente para denegar)');
    biblioOculta = false; await p.click('#tabs a[data-v=panel]'); await p.click('#tabs a[data-v=accesos]'); await p.waitForTimeout(800);
    let dlgTxt = ''; p.once('dialog', dd => { dlgTxt = dd.message(); dd.accept().catch(() => {}); }); await p.click('[data-accbiblio="1"]'); await p.waitForTimeout(1200);
    console.log(tag, '| permiso para guardar partes:', (await p.textContent('#vista p:has([data-accescritura])').catch(() => 'SIN LÍNEA')).replace(/\s+/g, ' ').slice(0, 220));
    p.once('dialog', dd => dd.accept().catch(() => {})); posts.length = 0; await p.click('[data-accescritura]'); await p.waitForTimeout(1500);
    console.log(tag, '| dado:', permisosDados.join(', '), '| herencia rota:', posts.some(x => x.ruta.includes('breakroleinheritance')), '| línea después:', (await p.$$eval('#vista p.small', n => (n.find(x => /Permiso para guardar partes/.test(x.textContent)) || { textContent: '-' }).textContent)).replace(/\s+/g, ' ').slice(0, 160));
    rolesInc.INCIDENTES_UNIDADES = 2; permisosDados = [];
    console.log(tag, '| ocultar biblioteca:', biblioOculta, '| aviso:', dlgTxt.slice(0, 60), '|', (await p.textContent('[data-accbiblio]').catch(() => '')));
    await b.close(); return;
  }
  if (escenario === 'informe') {
    await p.click('#tabs a[data-v=informe]'); await p.waitForTimeout(300);
    const t = async s => (await p.$$eval(s, n => n.map(x => x.textContent.replace(/\s+/g, ' ').trim())));
    console.log(tag, '| apartados:', (await t('#vista .inf h3')).join(' | '));
    console.log(tag, '| resumen:', (await t('#vista .inf .kp div')).join(' · '));
    await p.selectOption('#iAgr', 'suige'); await p.waitForTimeout(200);
    console.log(tag, '| comparativa SUIGE:', (await t('#vista .inf h3 + table tr')).slice(0, 4).join(' / '));
    await p.check('[data-isec=detalle]'); await p.check('[data-isec=valoraciones]'); await p.waitForTimeout(200);
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-iimp]')]);
    await pop.waitForLoadState(); const imp = await pop.evaluate(() => document.body.innerText);
    console.log(tag, '| impreso:', (imp.match(/^\d+\. [A-ZÁÉÍÓÚ][^\n]*$/gm) || []).join(' | '), '| texto del parte leído:', /TEXTO RESERVADO DEL PARTE/.test(imp), '| valoración SUIGE:', /Valorado NOR/.test(imp));
    if (!verbose) await pop.screenshot({ path: new URL('informe.png', import.meta.url).pathname, fullPage: true });
    await pop.close();
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-icsv]')]);
    const csvT = fs.readFileSync(await dl.path(), 'utf8');
    console.log(tag, '| CSV:', dl.suggestedFilename(), csvT.split('\r\n').length, 'filas ·', csvT.split('\r\n')[3], '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'plazo DIACU') {
    await p.click('#tabs a[data-v=pendientes]'); await p.waitForTimeout(300);
    console.log(tag, '| pendientes:', (await p.$$eval('#vista .sec', s => s.map(x => x.textContent.replace(/(\d+)$/, ' = $1')))).join(' · '));
    await p.click('#tabs a[data-v=consulta]'); await p.click('.inc[data-id="1"]'); await p.waitForTimeout(600);
    console.log(tag, '| SUIGE (parte 1, de la BAE):', await p.$$eval('#detAcc button[data-acc]', b => b.map(x => x.textContent).join(' | ')));
    await p.click('#dlg [data-cerrar]'); await p.click('.inc[data-id="12"]'); await p.waitForTimeout(800);
    console.log(tag, '| informado hoy:', (await p.textContent('#detAcc .panel')).replace(/\s+/g, ' ').slice(0, 170), '| botón IGE:', !!(await p.$('[data-acc=suigeIgeSD]')));
    await p.click('#dlg [data-cerrar]'); await p.click('.inc[data-id="11"]'); await p.waitForTimeout(800);
    console.log(tag, '| hace 10 días:', (await p.textContent('#detAcc .panel')).replace(/\s+/g, ' ').slice(0, 140));
    posts.length = 0; await p.click('[data-acc=suigeIgeSD]'); await ok(); await p.waitForTimeout(1400);
    const c = merge(11), m = correos().pop();
    console.log(tag, '| eleva a IGE:', JSON.stringify({ ESTADO: c.ESTADO, Hist: (c.ObservacionesDelExpediente || '').split('\n').pop().replace(/^.*? · .*? · /, '') }), '| correo a:', m && m.To.results, 'cc:', m && m.CC.results, '|', m && m.Subject, '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'columna inexistente') { console.log(tag, '| carga:', await p.textContent('#estadoCarga'), '| aviso:', await p.textContent('#vista .aviso').catch(() => 'ninguno'), '| errores:', errs); await b.close(); return; }
  if (escenario === 'enlace') { await p.waitForTimeout(500); console.log(tag, '| adjuntos en la ficha:', await p.$$eval('#detAdj a', n => n.map(a => a.textContent + ' → ' + a.getAttribute('href').replace(/^https:\/\/colabora\.mdef\.es/, '')).join(' · ')), '| botones de Colabora:', await p.$$eval('#dlg a.btn', n => n.map(a => a.textContent).join(',') || 'ninguno'), '| errores:', errs);
    console.log(tag, '| ficha abierta:', await p.textContent('#dlg h2').catch(() => 'nada'), '| URL limpia:', p.url().endsWith('incidentes.html')); await b.close(); return; }
  console.log(tag, '| pestañas:', pestañas, '| filtro:', ultimoFiltro ? (ultimoFiltro.includes('substringof') ? 'con cadena de mando' : 'sin cadena de mando') : 'ninguno (ve todo)');
  console.log(tag, '| panel:', (await p.$$eval('.mini > div', k => k.map(x => x.textContent.replace(/^\D*?(\d+)/, '$1 ')))).join(' · '), '| circuito:', (await p.$$eval('.flujo .fp', k => k.map(x => x.textContent.replace(/^\S+/, '').replace(/(\d+)$/, ':$1')))).join(' › '));
  if (!verbose && escenario === 'control total') await p.screenshot({ path: new URL('panel.png', import.meta.url).pathname, fullPage: true });
  if (escenario === 'IGE valora') {
    await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '3'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(700);
    console.log(tag, '| paneles:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
    await p.fill('#vIge', 'Remitido 26/10/2026 análisis incidente'); posts.length = 0; await p.click('[data-acc=valIge]'); await ok(); await p.waitForTimeout(2500);
    const c = merge(3);
    console.log(tag, '| confirmación:', dialogos.pop(), '| ficha cerrada:', !(await p.evaluate(() => document.querySelector('#dlg').open)));
    console.log(tag, '| guardado:', JSON.stringify(c && { ESTADO: c.ESTADO, ValoradoPorIGE: c.ValoradoPorIGE }), '| mensaje:', (await p.textContent('#vista .resultado').catch(() => '')).replace(/\s+/g, ' ').slice(0, 250), '| errores:', errs);
    // Colabora no le deja enviar correo a este usuario (401 «Acceso denegado»): se guarda igual y se dice, sin error de la página
    correoDenegado = true;
    for (const vez of [1, 2]) {
      await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '3'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(700);
      if (vez === 1) console.log(tag, '| botón ya valorado:', await p.textContent('[data-acc=valIge]'));
      await p.fill('#vIge', 'Nueva valoración ' + vez); posts.length = 0; await p.click('[data-acc=valIge]'); await ok(); await p.waitForTimeout(2500);
      console.log(tag, '| correo denegado, intento', vez, ':', (await p.textContent('#vista .resultado').catch(() => 'SIN RESULTADO')).replace(/\s+/g, ' ').slice(0, 300), '| anotado:', anotacion(3), '| errores:', errs);
    }
    correoDenegado = false;
    await b.close(); return;
  }
  if (escenario === 'adjuntos y eliminar') {
    items.find(x => x.Id === 3).Adjuntos = ['parte firmado.pdf', 'foto valla.jpg']; items.find(x => x.Id === 3).Attachments = true;
    await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '3'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(800);
    console.log(tag, '| adjuntos de la 3:', await p.$$eval('#detAdj a', n => n.map(x => x.textContent.trim() + ' → ' + x.getAttribute('href').replace('https://colabora.mdef.es', '')).join(' · ')), '| botón eliminar (admin=' + admin + '):', await p.$$eval('#dlg [data-borrar]', n => n.length));
    if (admin) {
      await p.click('#dlg [data-borrar]'); await p.waitForTimeout(200);
      console.log(tag, '| confirmación:', (await p.textContent('#borrarPanel .confirma')).replace(/\s+/g, ' ').slice(0, 90));
      await p.click('#dlg [data-borrarno]'); await p.waitForTimeout(150);
      console.log(tag, '| cancelar deja el botón:', await p.$$eval('#dlg [data-borrar]', n => n.length));
      await p.click('#dlg [data-borrar]'); await p.waitForTimeout(150); await p.click('#dlg [data-borrarok]'); await p.waitForTimeout(1200);
      console.log(tag, '| eliminado:', reciclados.join(','), '| ficha cerrada:', !(await p.evaluate(() => document.querySelector('#dlg').open)), '| resultado:', (await p.textContent('#vista .resultado').catch(() => '')).replace(/\s+/g, ' ').slice(0, 110));
    }
    console.log(tag, '| errores:', errs); await b.close(); return;
  }
  if (escenario === 'solo SEGURIDAD_IGE') { await p.click('#tabs a[data-v=panel]'); await p.waitForTimeout(200); }
  await p.click('#tabs a[data-v=pendientes]'); await p.waitForTimeout(200);
  console.log(tag, '| pendientes:', (await p.$$eval('#vista .sec', s => s.map(x => x.textContent.replace(/(\d+)$/, ' = $1')))).join(' · '), '| ids:', await p.$$eval('#vista .inc', n => n.map(x => x.dataset.id).join(',')));
  if (escenario === 'solo SEGURIDAD_IGE') { console.log(tag, '| papeles:', await p.$$eval('#vista .badge.rol', n => n.map(x => x.textContent).join(', ')).catch(() => ''), '| errores:', errs); await b.close(); return; }
  if (escenario === 'Control total y solo SUIGESUR') {
    await p.click('#tabs a[data-v=consulta]'); await p.waitForTimeout(200);
    await p.selectOption('#fAgrupar', 'suige'); await p.waitForTimeout(200);
    console.log(tag, '| grupos:', await p.$$eval('#vista details summary', n => n.map(x => x.textContent.replace(/\s+/g, ' ')).join(' / ')));
    console.log(tag, '| ve:', await p.$$eval('#vista .inc', n => n.map(x => x.dataset.id).sort().join(',')), '|', await p.textContent('#vista > p.muted.small:last-child'));
    await p.selectOption('#fAgrupar', 'prob'); await p.waitForTimeout(200);
    console.log(tag, '| por probabilidad:', await p.$$eval('#vista details summary b', n => n.map(x => x.textContent).join(' / ')), '| errores:', errs);
    if (!verbose) await p.screenshot({ path: new URL('consulta.png', import.meta.url).pathname, fullPage: true });
    await b.close(); return;
  }
  if (escenario === 'solo SUIGESUR' || escenario === 'SUIGESUR sin substringof') {
    await p.click('#tabs a[data-v=consulta]'); await p.waitForTimeout(200);
    console.log(tag, '| ve:', await p.$$eval('#vista .inc', n => n.map(x => x.dataset.id).sort((a, b) => a - b).join(',')), lecturaMinima ? '| lectura mínima: ' + lecturaMinima : '');
    await p.click('.inc[data-id="9"]'); await p.waitForTimeout(500);
    console.log(tag, '| ficha 9 (figuro en «grupo», SUIGENOR): paneles:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
    await p.click('#dlg [data-cerrar]');
    await p.click('.inc[data-id="10"]'); await p.waitForTimeout(500);
    console.log(tag, '| ficha 10 (MADOC): paneles:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
    await p.click('#dlg [data-cerrar]');
    await p.click('#tabs a[data-v=pendientes]'); await p.waitForTimeout(200); await p.click('.inc[data-id="6"]'); await p.waitForTimeout(400);
    console.log(tag, '| borrador propio 6:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')), '| InfoPath:', !!(await p.$('#dlg a[href*="EditForm"]')), '| errores:', errs);
    await b.close(); return;
  }
  if (escenario === 'correo rechazado') {
    // IGE UNO (destinatario del aviso a DIACU) figura en su grupo con una cuenta antigua cuya dirección y cuenta Colabora no acepta: el aviso va a su otra cuenta
    buzonMal = ['ige1@et.mde.es', 'i:0#.w|et\\usuario205']; enviados = [];
    await p.click('.inc[data-id="1"]'); await p.waitForTimeout(600);
    await p.fill('#vSuige', 'Riesgo alto.'); posts.length = 0; await p.click('[data-acc=suigeDiacu]'); await ok(); await p.waitForTimeout(2200);
    console.log(tag, '| mensaje:', (await p.textContent('#vista .resultado')).replace(/\s+/g, ' ').slice(0, 330));
    console.log(tag, '| llegó a:', enviados.join(', '), '| estado guardado:', merge(1).ESTADO, '| anotado:', anotacion(1), '| errores:', errs);
    buzonMal = []; await b.close(); return;
  }
  // 1) SUIGE valora el 1 (sin texto, error; con texto, informa a DIACU)
  await p.click('.inc[data-id="1"]'); await p.waitForTimeout(600);
  console.log(tag, '| pasos 1:', (await p.textContent('#dlg .pasos')).replace(/\s+/g, ' '), '| aviso reiterado:', (await p.textContent('#dlg .aviso').catch(() => '')).slice(0, 40));
  console.log(tag, '| textos leídos:', (await p.textContent('#detTextos')).includes('TEXTO RESERVADO DEL PARTE'), '| botones:', await p.$$eval('#detAcc [data-acc]', n => n.map(x => x.textContent).join(' | ')));
  await p.fill('#vSuige', ''); await p.click('[data-acc=suigeDiacu]'); await ok(); await p.waitForTimeout(150);
  console.log(tag, '| informar sin valoración:', await p.textContent('#accMsg'));
  await p.fill('#vSuige', 'Riesgo alto: reforzar el vallado.\nRevisar cámaras.'); posts.length = 0;
  await p.click('[data-acc=suigeDiacu]'); await ok(); await p.waitForTimeout(1400);
  let c = merge(1), m = correos().pop();
  console.log(tag, '| SUIGE › DIACU:', JSON.stringify({ ESTADO: c.ESTADO, ValoradoPorSUIGE: c.ValoradoPorSUIGE, VALORACIONSUIGES: c.VALORACIONSUIGES, Obs: (c.ObservacionesDelExpediente || '').slice(-50), Mod: c.ModificadoPorTEXTO }));
  console.log(tag, '| correo:', (m ? m.To.results : '(sin correo)'), 'cc', (m ? m.CC.results : []), 'cco', (m && m.BCC ? m.BCC.results : []), '|', (m && m.Subject), '| sin texto del parte:', !(m ? m.Body : '').includes('TEXTO RESERVADO'), '| enlace:', ((m ? m.Body : '').match(/href="([^"]+)"/) || [])[1]);
  if (!verbose && m) fs.writeFileSync(new URL('correo.html', import.meta.url), m.Body);
  console.log(tag, '| confirmación:', dialogos.pop(), '| ficha cerrada:', !(await p.evaluate(() => document.querySelector('#dlg').open)), '| resultado:', (await p.textContent('#vista .resultado')).slice(0, 90));
  await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '1'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(700); console.log(tag, '| pasos:', (await p.textContent('#dlg .pasos')).replace(/\s+/g, ' '));
  await p.click('#dlg [data-cerrar]');
  // 2) DIACU informa a IGE el 2 (sin texto, error)
  await p.click('#tabs a[data-v=pendientes]'); await p.click('.inc[data-id="2"]'); await p.waitForTimeout(600);
  console.log(tag, '| ficha 2, paneles:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
  await p.click('[data-acc=diacuIge]'); await ok(); await p.waitForTimeout(150);
  console.log(tag, '| informar a IGE sin texto:', await p.textContent('#accMsg'));
  await p.fill('#vDiacu', 'Se informa a IGE por reincidencia.'); posts.length = 0; await p.click('[data-acc=diacuIge]'); await ok(); await p.waitForTimeout(1400);
  c = merge(2); m = correos().pop();
  console.log(tag, '| DIACU › IGE:', JSON.stringify({ ESTADO: c.ESTADO, DIACU: c.DIACU, ValoradoPorDIACU: c.ValoradoPorDIACU, VALORACIONDIACU: c.VALORACIONDIACU }), '| correo a:', (m ? m.To.results : '(sin correo)'), 'cc:', (m ? m.CC.results : []), '|', (m && m.Subject));
  // 3) IGE valora el 3
  await p.click('#tabs a[data-v=pendientes]'); await p.click('.inc[data-id="3"]'); await p.waitForTimeout(600);
  await p.fill('#vIge', 'Conforme con las medidas.'); posts.length = 0; await p.click('[data-acc=valIge]'); await ok(); await p.waitForTimeout(1400);
  c = merge(3); m = correos().pop();
  console.log(tag, '| IGE:', JSON.stringify({ ESTADO: c.ESTADO, ValoradoPorIGE: c.ValoradoPorIGE, valoracionIGE: c.valoracionIGE }), '| correo a:', (m ? m.To.results : '(sin correo)'), 'cc:', (m ? m.CC.results : []), '|', (m && m.Subject), '| ficha cerrada:', !(await p.evaluate(() => document.querySelector('#dlg').open)));
  await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '3'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(700); console.log(tag, '| reabierta, paneles:', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
  // 4) Cierre del 3
  await p.fill('#vCierre', 'Medidas implantadas.'); posts.length = 0; await p.click('[data-acc=cerrar]'); await ok(); await p.waitForTimeout(1400);
  c = merge(3); m = correos().pop();
  console.log(tag, '| cerrar:', JSON.stringify({ ESTADO: c.ESTADO, Obs: (c.ObservacionesDelExpediente || '').split('\n').length + ' líneas' }), '| correo a:', (m ? m.To.results : '(sin correo)'), 'cc:', (m ? m.CC.results : []));
  if (!verbose) await p.screenshot({ path: new URL('ficha.png', import.meta.url).pathname });
  // 5) Reabrir exige motivo; anotar; recordatorio
  await p.evaluate(() => { const a = document.createElement('a'); a.className = 'inc'; a.dataset.id = '3'; document.body.append(a); a.click(); a.remove(); }); await p.waitForTimeout(700);
  await p.click('[data-acc=reabrir]'); await p.waitForTimeout(150);
  console.log(tag, '| reabrir sin motivo:', await p.textContent('#accMsg'));
  await p.fill('#vNota', 'Pendiente informe de la Guardia Civil.'); posts.length = 0; await p.click('[data-acc=anotar]'); await p.waitForTimeout(1200);
  c = merge(3);
  console.log(tag, '| anotar:', (c.ObservacionesDelExpediente || '').split('\n').pop().replace(/^.*? · /, '… · '), '| sin correo:', !correos().length);
  await p.click('#dlg [data-cerrar]');
  await p.click('#tabs a[data-v=consulta]'); await p.click('.inc[data-id="7"]'); await p.waitForTimeout(500);
  posts.length = 0; await p.click('[data-acc=recordar]'); await p.waitForTimeout(800);
  m = correos().pop(); console.log(tag, '| recordatorio:', m && m.To.results, m && m.Subject);
  // 6) Conflicto: otro cambia el 8 mientras está abierto
  await p.click('#dlg [data-cerrar]'); await p.click('.inc[data-id="8"]'); await p.waitForTimeout(500);
  items.find(x => x.Id === 8).Modified = new Date(Date.now() + 99999).toISOString();
  await p.fill('#vSuige', 'x'); await p.click('[data-acc=suigeDiacu]'); await ok(); await p.waitForTimeout(800);
  console.log(tag, '| conflicto:', await p.textContent('#accMsg'));
  await p.click('#dlg [data-cerrar]');
  // 6b) Correo de prueba desde Ajustes
  await p.click('#tabs a[data-v=ajustes]'); await p.waitForTimeout(200);
  await p.fill('#aPruebaA', 'yo@et.mde.es; otro@et.mde.es'); posts.length = 0; await p.click('[data-correoprueba]'); await p.waitForTimeout(800);
  { const m = correos().pop(); console.log(tag, '| correo de prueba:', m && m.To.results.join(','), '|', m && m.Subject, '| formato nuevo:', !!(m && /USO OFICIAL/.test(m.Body) && /<table/.test(m.Body)), '|', (await p.textContent('#aPrueba')).slice(0, 70)); }
  await p.fill('#aPruebaA', 'yo@et.mde.es; malo@et.mde.es'); posts.length = 0; await p.click('[data-correoprueba]'); await p.waitForTimeout(1200);
  console.log(tag, '| prueba con una dirección mala:', correos().map(m => m.To.results.join(',')).join(' / '), '|', (await p.textContent('#aPrueba')).replace(/\s+/g, ' ').slice(0, 220));
  await p.fill('#aPruebaA', 'malo@et.mde.es'); await p.click('[data-correoprueba]'); await p.waitForTimeout(1000);
  console.log(tag, '| solo dirección mala:', (await p.textContent('#aPrueba')).replace(/\s+/g, ' ').slice(0, 200));
  // 7) Consulta, filtros, impresión, CSV y estadísticas
  await p.click('#tabs a[data-v=estadisticas]'); await p.waitForTimeout(200);
  console.log(tag, '| estadísticas:', (await p.$$eval('.mini > div', k => k.map(x => x.textContent.replace(/^\D*?(\d+)/, '$1 ')))).join(' · '));
  if (!verbose) await p.screenshot({ path: new URL('estadisticas.png', import.meta.url).pathname, fullPage: true });
  await p.click('.mini [data-ir="prob:alta"]'); await p.waitForTimeout(200);
  console.log(tag, '| prob. alta abiertos →', await p.$$eval('#vista .inc', n => n.map(x => x.dataset.id).join(',')));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-csv]')]);
  console.log(tag, '| CSV:', dl.suggestedFilename(), fs.readFileSync(await dl.path(), 'utf8').split('\r\n').length - 1, 'filas');
  const [rel] = await Promise.all([ctx.waitForEvent('page'), p.click('[data-relimp]')]); await rel.waitForLoadState();
  console.log(tag, '| relación:', await rel.title(), (await rel.$$eval('table.r tr', r => r.length)) - 1, 'filas');
  if (!verbose) { await rel.setViewportSize({ width: 1123, height: 794 }); await rel.screenshot({ path: new URL('relacion.png', import.meta.url).pathname }); }
  await rel.close();
  await p.click('.inc[data-id="1"]'); await p.waitForTimeout(600);
  const [fic] = await Promise.all([ctx.waitForEvent('page'), p.click('[data-fichaimp]')]); await fic.waitForLoadState();
  console.log(tag, '| ficha impresa:', await fic.$$eval('h3', h => h.map(x => x.textContent).join(' | ')), '| con descripción:', (await fic.content()).includes('TEXTO RESERVADO'));
  if (!verbose) { await fic.setViewportSize({ width: 794, height: 1123 }); await fic.screenshot({ path: new URL('ficha-impresa.png', import.meta.url).pathname, fullPage: true }); }
  await fic.close(); await p.click('#dlg [data-cerrar]');
  await p.click('[data-limpiar]'); await p.click('#tabs a[data-v=estadisticas]'); await p.waitForTimeout(300);
  console.log(tag, '| estadísticas:', await p.$$eval('.estadis h3', h => h.map(x => x.textContent).join(' | ')));
  console.log(tag, '| por fase:', await p.$$eval('.estadis .card:nth-child(5) .barras .n', n => n.map(x => x.textContent).join(' / ')));
  if (!verbose) await p.screenshot({ path: new URL('estadisticas.png', import.meta.url).pathname, fullPage: true });
  // 8) Nuevo parte con el formulario de la página (el del InfoPath)
  await p.click('#nuevo'); await p.waitForTimeout(900);
  console.log(tag, '| formulario:', await p.$$eval('#fParte .fsec', n => n.map(x => x.textContent).join(' | ')), '| empleos:', await p.$$eval('#fParte [name=empleo] option', o => o.length - 1));
  console.log(tag, '| gestor:', await p.textContent('#fGestor'), '| azul activo:', !(await p.$eval('#fRemitir', b => b.disabled)));
  await p.click('#fRemitir'); await p.waitForTimeout(100);
  console.log(tag, '| informar vacío:', (await p.textContent('#fError')).slice(0, 90));
  await p.fill('#fParte [name=fecha]', new Date(Date.now() - 864e5).toISOString().slice(0, 10)); await p.fill('#fParte [name=hora]', '10:30');
  await p.selectOption('#fParte [name=empleo]', 'SARGENTO');
  console.log(tag, '| m2 antes de m1:', await p.$eval('#fParte [name=m2]', s => s.disabled));
  console.log(tag, '| primer nivel:', await p.$eval('#fParte [name=m1]', s => s.options[s.selectedIndex].textContent + (s.disabled ? ' (bloqueado)' : ' (editable)')), '| sección:', await p.textContent('#fParte .fsec:nth-of-type(2)').catch(() => ''));
  console.log(tag, '| m2 de IGE:', await p.$$eval('#fParte [name=m2] option', o => o.slice(1).map(x => x.textContent).join(', ')), '| m3:', await p.$eval('#fParte [name=m3]', s => s.disabled ? 'vacío' : 'activo'));
  // 14/12/2026: primer nivel libre; segundo nivel solo la cadena de seguridad (SECOORCEN, SUIGE…, JIGE), sin «OFICINA X»
  { const m1 = await p.$eval('#fParte [name=m1]', s => !s.disabled && s.options.length > 2), m2 = await p.$$eval('#fParte [name=m2] option', o => o.slice(1).map(x => x.textContent));
    const bien = m1 && m2.includes('SUIGESUR') && m2.includes('SUIGECAN') && !m2.includes('OFICINA X');
    console.log(tag, '| BAE: primer nivel libre y segundo nivel solo de seguridad:', bien ? 'bien' : 'MAL', m2.join(', ')); if (!bien) console.log('HAY FALLOS: BAE afectada');
    await p.selectOption('#fParte [name=m1]', '2'); }
  await p.selectOption('#fParte [name=m2]', '1');
  console.log(tag, '| m3 al cambiar m2:', await p.$eval('#fParte [name=m3]', s => s.value || 'vacío'), await p.$$eval('#fParte [name=m3] option', o => o.slice(1).map(x => x.textContent).join(', ')));
  await p.selectOption('#fParte [name=m3]', '1');
  console.log(tag, '| cadena:', await p.textContent('#fCadena'));
  await p.selectOption('#fParte [name=tipo]', 'Pintadas'); await p.selectOption('#fParte [name=provincia]', 'SEVILLA');
  await p.selectOption('#fParte [name=zona]', 'true'); await p.selectOption('#fParte [name=reiterada]', 'NO'); await p.selectOption('#fParte [name=prob]', 'MEDIO');
  await p.selectOption('#fParte [name=denuncia]', 'true'); await p.fill('#fParte [name=ndenuncia]', '45/26');
  await p.fill('#fGrupo input', 'JEFE UNIDAD A'); await p.waitForTimeout(600); await p.click('#fGrupo .sugs button'); await p.waitForTimeout(200);
  console.log(tag, '| personas que pueden verlo:', await p.textContent('#fGrupo .personas'));
  await p.setInputFiles('#fParte [name=adjuntos]', { name: 'foto vallado.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('JPEGFALSO') });
  if (!verbose) await p.screenshot({ path: new URL('nuevo-parte.png', import.meta.url).pathname, fullPage: true });
  posts.length = 0; await p.click('#fBorrador'); await p.waitForTimeout(1500);
  const altas = posts.filter(x => x.ruta.endsWith('/items')), alta = altas[altas.length - 1]; if (altas.length > 1) console.log(tag, '| alta repetida:', altas.length, 'intentos'); const ca = alta && JSON.parse(alta.cuerpo);
  console.log(tag, '| borrador:', ca && JSON.stringify({ ESTADO: ca.ESTADO, Title: ca.Title, Año: ca.A_x00f1_o, Empleo: ca.Empleo, M: [ca.MANDO1N, ca.MANDO2N, ca.MANDO3N], MN: [ca.OData__x004d_N1, ca.OData__x004d_N2, ca.OData__x004d_N3], grupo: ca.grupoId, correos: ca.correosPersonasInfo, Resp: ca.ResponsableDeLaInformacionId, RespParte: ca.ResponsableDelParte, Zona: ca.ZONASE_x00d1_ALIZADA, Den: [ca.Denuncia, ca.NDenuncia], hora: new Date(ca.FechaNotificacion).getHours() + ':' + new Date(ca.FechaNotificacion).getMinutes() }));
  console.log(tag, '| adjunto subido:', posts.filter(x => x.ruta.includes('AttachmentFiles/add')).map(x => x.ruta.replace(/.*FileName=/, '')).join(', '), '| sin correo:', !correos().length);
  console.log(tag, '| ficha del borrador:', await p.textContent('#dlg h2'), '|', await p.$$eval('#detAcc h3', h => h.map(x => x.textContent).join(' | ')));
  await p.click('[data-editar]'); await p.waitForTimeout(900);
  console.log(tag, '| formulario relleno:', await p.$eval('#fParte [name=m2]', i => i.value), await p.$eval('#fParte [name=m3]', i => i.value), await p.$eval('#fParte [name=ndenuncia]', i => i.value), await p.$eval('#fParte [name=hora]', i => i.value), '|', await p.textContent('#fGrupo .personas'));
  await p.click('#fRemitir'); await p.waitForTimeout(150);
  console.log(tag, '| informar sin descripción:', (await p.textContent('#fError')).slice(0, 140));
  for (const k of ['OBSERVACION', 'ANALISIS', 'MEDIDAS', 'CONTROLMEDIDASADOPTADAS', 'CONCLUSION']) await p.fill('#fParte [name=' + k + ']', 'Texto de ' + k + '\nsegunda línea');
  await p.check('#fParte [name=aceptacion]');
  posts.length = 0; await p.click('#fRemitir'); await p.waitForTimeout(1600);
  const nid = items[items.length - 1].Id; const cr = merge(nid); m = correos().pop();
  console.log(tag, '| remitente:', m && (m.From || '(el de Colabora)'), '| mensaje:', (await p.textContent('#dlg .okmsg, #dlg .aviso')).slice(0, 160));
  console.log(tag, '| informar a SUIGE:', JSON.stringify({ ESTADO: cr.ESTADO, SUIGES: cr.SUIGES, ACEPTACION: cr.ACEPTACION, OBS: cr.OBSERVACION, Hist: (cr.ObservacionesDelExpediente || '').split('\n').length + ' líneas' }), '| correo a:', m && m.To.results, 'cc:', m && m.CC.results, '|', m && m.Subject);
  console.log(tag, '| ahora:', (await p.textContent('#dlg .pasos')).replace(/\s+/g, ' '));
  await p.click('#dlg [data-cerrar]');
  // 9) Responsable distinto: el botón azul no se activa (solo puede enviarlo el responsable)
  await p.click('#nuevo'); await p.waitForTimeout(700);
  await p.click('#fResp [data-quitar]'); await p.fill('#fResp input', 'JEFE UNIDAD B'); await p.waitForTimeout(600); await p.click('#fResp .sugs button'); await p.waitForTimeout(200);
  console.log(tag, '| otro responsable: azul activo:', !(await p.$eval('#fRemitir', b => b.disabled)), '|', await p.textContent('#fSoloResp'));
  await p.click('#dlg [data-cerrar]');
  await p.click('#tabs a[data-v=panel]'); await p.waitForTimeout(200);
  if (!verbose) await p.screenshot({ path: new URL('panel.png', import.meta.url).pathname, fullPage: true });
  // 14/12/2026: consultar y agrupar por mando de primer nivel (primera pestaña, consulta, estadísticas e informes)
  { const enPanel = await p.$$eval('#panAgr option', o => o.map(x => x.value)).catch(() => []);
    await p.click('#tabs a[data-v=consulta]'); await p.waitForTimeout(300);
    const agr = await p.$$eval('#fAgrupar option', o => o.map(x => x.value)), fil = await p.$$eval('#fMando1 option', o => o.map(x => x.textContent));
    await p.selectOption('#fAgrupar', 'mando1'); await p.waitForTimeout(300);
    const grupos = await p.$$eval('details.card > summary > b', b => b.map(x => x.textContent));
    await p.click('#tabs a[data-v=estadisticas]'); await p.waitForTimeout(300); const est = /Por mando de primer nivel/.test(await p.textContent('#vista'));
    await p.selectOption('#fAgrupar', '').catch(() => {});
    const bien = enPanel.includes('mando1') && agr.includes('mando1') && agr.includes('mando2') && fil.includes('MCANA') && grupos.includes('MCANA') && est;
    console.log(tag, '| mando de primer nivel (panel, filtro, agrupar, estadísticas):', bien ? 'bien' : 'MAL', JSON.stringify({ enPanel, fil, grupos, est })); if (!bien) console.log('HAY FALLOS: mando de primer nivel');
    await p.click('#tabs a[data-v=consulta]'); await p.selectOption('#fAgrupar', ''); await p.click('#tabs a[data-v=panel]'); await p.waitForTimeout(200); }
  console.log(tag, '| errores:', errs);
  await b.close();
}
if (/maqueta/.test(process.env.INC_HTML || '')) { uniNuevas = true; misGrupos = ['SEGURIDAD_SUIGESUR']; admin = false; await prueba(false, 'maqueta'); await prueba(true, 'maqueta'); process.exit(0); }
const TODOS = ['SEGURIDAD_SUIGESUR', 'SEGURIDAD_SUIGENOR', 'SEGURIDAD_SUIGECAN', 'SEGURIDAD_DIAPER', 'SEGURIDAD_IGE', 'Integrantes de la Colaborativo'];
misGrupos = TODOS; admin = true; respLista = null; await prueba(false, 'responsables'); respLista = null; await prueba(true, 'responsables');
// La unidad no ve los integrantes de los grupos: sin responsables el aviso a la SUIGE no llega; con ellos, sí
gruposOcultos = true; respLista = null; await prueba(false, 'control total');
respLista = [{ Id: 1, Title: 'SUIGESUR', Correos: 'negsur@et.mde.es', Responsables: [P[61]] }, { Id: 2, Title: 'DIACU', Correos: 'diacu.resp@et.mde.es', Responsables: [] }, { Id: 3, Title: 'IGE', Correos: 'ige.resp@et.mde.es', Responsables: [] }]; await prueba(false, 'control total'); gruposOcultos = false; respLista = null;
misGrupos = TODOS; admin = true; await prueba(false, 'control total'); sinEmpleos = true; rechazaFrom = true; grupoUnico = true; await prueba(true, 'control total'); sinEmpleos = false; rechazaFrom = false; grupoUnico = false;
misGrupos = ['SEGURIDAD_SUIGESUR', 'Integrantes de la Colaborativo']; admin = false; await prueba(false, 'suige rechaza'); await prueba(true, 'suige rechaza'); await prueba(false, 'solo SUIGESUR'); await prueba(true, 'plazo DIACU');
sinSubstringof = true; await prueba(true, 'SUIGESUR sin substringof'); sinSubstringof = false;
misGrupos = ['SEGURIDAD_IGE']; admin = false; await prueba(false, 'adjuntos y eliminar'); admin = true; await prueba(false, 'adjuntos y eliminar'); await prueba(true, 'adjuntos y eliminar'); admin = false; await prueba(false, 'IGE valora'); await prueba(true, 'IGE valora'); if (process.env.SOLO_IGE) process.exit(0); await prueba(false, 'solo SEGURIDAD_IGE'); await prueba(false, 'informe'); await prueba(true, 'informe');
misGrupos = ['SEGURIDAD_SUIGESUR']; admin = true; await prueba(false, 'Control total y solo SUIGESUR'); admin = false;
misGrupos = []; await prueba(false, 'solo información'); await prueba(true, 'solo información'); await prueba(false, 'sin acceso'); await prueba(true, 'sin acceso'); await prueba(false, 'provisional');
misGrupos = TODOS; admin = true; await prueba(false, 'correo rechazado'); await prueba(true, 'correo rechazado'); admin = false;
misGrupos = []; buzonMal = ['admin1@et.mde.es', 'asansen@et.mde.es', 'i:0#.w|et\\usuario206']; enviados = []; await prueba(false, 'sin acceso'); buzonMal = [];
// Aviso directo al administrador (17/11/2026): al entrar deja su cuenta en la descripción de la lista; quien solicita
// (sin permiso para buscar a nadie) avisa a esa cuenta; si Colabora no le deja enviar, sale el botón de Outlook
YO.EMail = 'asansen@et.mde.es'; misGrupos = TODOS; admin = true; listaDesc = 'Lista común'; await prueba(false, 'solo información'); YO.EMail = 'usuario@et.mde.es'; admin = false;
console.log('aviso directo | descripción guardada:', JSON.stringify(listaDesc));
misGrupos = []; soloCuentas = true; await prueba(true, 'sin acceso'); correoDenegado = true; await prueba(false, 'sin acceso'); correoDenegado = false; soloCuentas = false; listaDesc = '';
console.log('constancia del aviso en las solicitudes:', JSON.stringify(sols.filter(x => x.AvisoCorreo).map(x => x.Id + ': ' + x.AvisoCorreo.slice(18, 140))));
misGrupos = TODOS; admin = true; await prueba(false, 'portal'); await prueba(false, 'accesos'); await prueba(true, 'accesos'); admin = false;
misGrupos = TODOS; admin = true; await prueba(false, 'enlace'); await prueba(false, 'ciclo'); await prueba(true, 'ciclo');
// 30/12/2026: Incidentes con las unidades propias de SUIGESUR y corrección de datos por el administrador
misGrupos = ['SEGURIDAD_SUIGESUR']; admin = false; await prueba(false, 'sin marca'); await prueba(true, 'sin marca');
uniNuevas = true; misGrupos = ['SEGURIDAD_SUIGESUR']; admin = true; await prueba(false, 'unidades nuevas'); await prueba(true, 'unidades nuevas'); uniNuevas = false; admin = false;
// 28/12/2026: RFI (Anexo I): SUIGE pide → unidad contesta → SUIGE remite a IGE → IGE pide más → unidad contesta a IGE → IGE cierra
for (const vb of [false, true]) {
  rfiLista = null; rfiRoles = [];
  rfiUnidadYo = true; misGrupos = ['INCIDENTES_UNIDADES']; admin = false; await prueba(vb, 'rfi unidad antes');
  rfiUnidadYo = false; misGrupos = ['SEGURIDAD_SUIGESUR']; admin = true; await prueba(vb, 'rfi suige'); admin = false;
  rfiUnidadYo = true; misGrupos = ['INCIDENTES_UNIDADES']; await prueba(vb, 'rfi unidad');
  rfiUnidadYo = false; misGrupos = ['SEGURIDAD_SUIGESUR']; await prueba(vb, 'rfi suige remite');
  misGrupos = ['SEGURIDAD_IGE']; await prueba(vb, 'rfi ige');
  rfiUnidadYo = true; misGrupos = ['INCIDENTES_UNIDADES']; await prueba(vb, 'rfi unidad a IGE');
  rfiUnidadYo = false; misGrupos = ['SEGURIDAD_IGE']; await prueba(vb, 'rfi ige cierra');
}
rfiLista = null; rfiUnidadYo = false;
misGrupos = ['INCIDENTES_UNIDADES']; admin = false; soloLectura = true; await prueba(false, 'unidad sin permiso'); await prueba(true, 'unidad sin permiso'); soloLectura = false;
faltaCampo = 'ResponsableDelParte'; await prueba(true, 'columna inexistente'); faltaCampo = null;
expandRoto = true; await prueba(false, 'columna inexistente'); expandRoto = false;
