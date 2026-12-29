// Prueba de accesos.html (consola central de accesos) contra un Colabora simulado (datos inventados).
// Uso: node accesos/pruebas/simulacion.mjs   ·   ACC_HTML=accesos/colabora/accesos.html PROXY=1 para la copia protegida
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const html = fs.readFileSync(process.env.ACC_HTML ? process.env.ACC_HTML : new URL('../accesos.html', import.meta.url), 'utf8');
const O = 'https://colabora.mdef.es', WEB = '/et/jige/colaborativo', WEB2 = '/et/SUIGESUR/colaborativo', PAGINA = O + '/et/SUIGESUR/JSUIGE/aplicaciones/accesos.html';
let fallos = 0, total = 0;
const ok = (c, m, extra) => { total++; if (c) console.log('  ✔ ' + m); else { fallos++; console.log('  ✘ ' + m + (extra !== undefined ? ' → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); } };

const P = {
  1: { Id: 1, Title: 'ADMINISTRADOR', Email: 'asansen@et.mde.es', LoginName: 'i:0#.w|et\\asansen' },
  10: { Id: 10, Title: 'JEFE UNIDAD X', Email: 'jefex@et.mde.es', LoginName: 'i:0#.w|et\\jefex' },
  11: { Id: 11, Title: 'COMPAÑERO X', Email: 'compx@et.mde.es', LoginName: 'i:0#.w|et\\compx' },
  20: { Id: 20, Title: 'NEGOCIADO SUR', Email: 'sur@et.mde.es', LoginName: 'i:0#.w|et\\sur' },
  30: { Id: 30, Title: 'ANALISTA IGE', Email: 'ige1@et.mde.es', LoginName: 'i:0#.w|et\\ige1' },
  40: { Id: 40, Title: 'PEDRO SOLICITA', Email: 'pedro@et.mde.es', LoginName: 'i:0#.w|et\\pedro' },
  41: { Id: 41, Title: 'LUIS RECHAZO', Email: 'luis@et.mde.es', LoginName: 'i:0#.w|et\\luis' },
  50: { Id: 50, Title: 'NUEVA ALTA', Email: 'nueva@et.mde.es', LoginName: 'i:0#.w|et\\nueva' }
};
const pers = id => ({ Id: id, Title: P[id].Title, EMail: P[id].Email });
let G, L, L2, correos, posts, roles, yoId, admin;
function servidor() {
  const nombres = ['INCIDENTES_UNIDADES', 'VSA_BAE', 'CECONSEG_UNIDADES', 'CESION_UNIDADES', 'SINTSEG_CESION', 'MESEINS_UNIDADES', 'DIACU_MESEINS', 'SEGURIDAD_SUIGESUR', 'SEGURIDAD_SUIGENOR', 'SEGURIDAD_IGE', 'OTRO GRUPO'];
  G = {}; nombres.forEach((n, i) => { G[n] = { Id: 100 + i, Title: n, users: [] }; });
  G.INCIDENTES_UNIDADES.users = [10, 11]; G.VSA_BAE.users = [10]; G.MESEINS_UNIDADES.users = [11]; G.SEGURIDAD_SUIGESUR.users = [20]; G.SEGURIDAD_IGE.users = [30]; G['OTRO GRUPO'].users = [40];
  L = {
    'SOLICITUDES ACCESO APLICACIONES': { items: [
      { Id: 1, Title: 'PEDRO SOLICITA', Solicitante: pers(40), Correo: 'pedro@et.mde.es', Empleo: 'SARGENTO', MandoSegundo: 'SUIGESUR', Unidad: 'ACUARTELAMIENTO X', Telefono: '600', Papel: 'Unidad: notificar incidentes de seguridad', Motivo: 'Jefe de seguridad', Aplicacion: 'INCIDENTES', EstadoSolicitud: 'PENDIENTE', Created: new Date(Date.now() - 6 * 864e5).toISOString() },
      { Id: 2, Title: 'LUIS RECHAZO', Solicitante: pers(41), Correo: 'luis@et.mde.es', Empleo: 'CABO', MandoSegundo: 'SUIGENOR', Unidad: 'BASE NORTE', Papel: 'Unidad: partes de MESEINS', Aplicacion: 'MESEINS', EstadoSolicitud: 'PENDIENTE', Created: new Date(Date.now() - 864e5).toISOString() },
      { Id: 3, Title: 'JEFE UNIDAD X', Solicitante: pers(10), Correo: 'jefex@et.mde.es', Empleo: 'TENIENTE', Unidad: 'ACUARTELAMIENTO X', Telefono: '611', Papel: 'Responsable de BAE', Aplicacion: 'VSA', EstadoSolicitud: 'APROBADA', GrupoAsignado: 'VSA_BAE', Created: new Date(Date.now() - 40 * 864e5).toISOString() }], n: 3 },
    'USUARIOS UNIDADES': { items: [{ Id: 1, Persona: pers(10), UNIDADESM3N: '1', NOMBRESM3N: 'ACUARTELAMIENTO X' }], n: 1 },
    M1N: { items: [{ Id: 1, Title: 'IGE' }] },
    M2N: { items: [{ Id: 1, Title: 'SUIGESUR', ID_M1NId: 1 }, { Id: 2, Title: 'SUIGENOR', ID_M1NId: 1 }] },
    M3N: { items: [{ Id: 1, Title: 'ACUARTELAMIENTO X', M2NId: 1, M1NId: 1 }, { Id: 2, Title: 'BASE NORTE', M2NId: 2, M1NId: 1 }, { Id: 5, Title: 'Base Norte', M2NId: 2, M1NId: 1 }] }
  };
  L2 = {};   // sitio de SUIGESUR: aún sin las listas de unidades ni la ficha de personal
  // Lista antigua de fichas en IGE (versiones anteriores): se traslada a SUIGESUR
  L['PERSONAL APLICACIONES'] = { items: [{ Id: 1, Title: 'ANALISTA IGE', Persona: pers(30), EMPLEO: 'COMANDANTE', SITUACION: 'ALTA', HISTORIALP: 'alta antigua' }], n: 1, campos: ['Persona', 'EMPLEO'] };
  correos = []; posts = []; roles = [];
}
const lista = n => L[n];
async function abrir(b, id, opc) {
  const verbose = !!opc.verbose; yoId = id; admin = !!opc.admin;
  const ctx = await b.newContext({ acceptDownloads: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await ctx.route(O + '/**', async r => {
    const req = r.request(), u = decodeURIComponent(req.url()), met = req.method();
    if (!u.includes('/_api/')) return r.fulfill({ contentType: 'text/html', body: process.env.PROXY ? html.replace(/<\/head>/gi, '<script>/*filtro*/</script></head>') : html });
    const enSur = u.startsWith(O + WEB2 + '/_api/'), ST = enSur ? L2 : L;
    if (!u.startsWith(O + WEB + '/_api/') && !enSur) return r.fulfill({ status: 404, body: '' });
    const resto = u.split('/_api/')[1], acc = req.headers()['accept'] || '';
    if (verbose && met === 'GET' && acc.includes('nometadata')) return r.fulfill({ status: 406, body: '' });
    const J = (x, st) => r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(acc.includes('verbose') ? { d: Array.isArray(x) ? { results: x } : x } : Array.isArray(x) ? { value: x } : x) });
    const ERR = (st, m) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify({ error: { message: { value: m } } }) });
    const lm = resto.match(/^web\/lists\/getbytitle\('([^']+)'\)(.*)$/), Lx = lm && ST[lm[1]], sub = lm ? lm[2] : '';
    if (met === 'POST') {
      const c = (() => { try { return JSON.parse(req.postData() || '{}'); } catch (e) { return {}; } })(); posts.push({ resto, c });
      if (resto === 'contextinfo') return J({ GetContextWebInformation: { FormDigestValue: 'D', FormDigestTimeoutSeconds: 1800 } });
      if (resto.startsWith('SP.Utilities.Utility.SendEmail')) { const pr = c.properties; correos.push({ to: pr.To.results, cc: (pr.CC || { results: [] }).results, bcc: (pr.BCC || { results: [] }).results, asunto: pr.Subject, cuerpo: pr.Body }); return J({}); }
      if (resto === 'web/ensureuser' && c.logonName === 'c:0(.s|true') return J({ Id: 999, Title: 'Todos los usuarios autenticados', LoginName: 'c:0(.s|true' });
      if (resto === 'web/ensureuser') { const pe = Object.values(P).find(x => x.Email === String(c.logonName).toLowerCase() || x.LoginName.endsWith(String(c.logonName).replace(/^et\\/, ''))); return pe ? J({ Id: pe.Id, Title: pe.Title, Email: pe.Email, LoginName: pe.LoginName }) : ERR(404, 'El usuario no existe.'); }
      const ga = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)\/users(\/removebyid\((\d+)\))?$/);
      if (ga) { if (!admin) return ERR(403, 'Acceso denegado.'); const g = G[ga[1]]; if (!g) return ERR(404, 'No existe el grupo'); if (ga[3]) g.users = g.users.filter(x => x !== +ga[3]); else { const pe = Object.values(P).find(x => x.LoginName === c.LoginName); if (pe && !g.users.includes(pe.Id)) g.users.push(pe.Id); } return J({}); }
      if (resto === 'web/lists') { if (!admin) return ERR(403, 'Acceso denegado.'); ST[c.Title] = { items: [], n: 0, campos: [], nuevo: true }; return J({ Title: c.Title }, 201); }
      if (lm) {
        if (!Lx) return ERR(404, 'List does not exist');
        if (sub.includes('createfieldasxml')) { Lx.campos.push((c.parameters.SchemaXml.match(/Name="(\w+)"/) || [])[1]); return J({}); }
        const br = sub.match(/^\/breakroleinheritance\(copyRoleAssignments=(true|false)/); if (br) { Lx.unica = true; Lx.copia = br[1] === 'true'; return J({}); }
        const ra = sub.match(/^\/roleassignments\/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/); if (ra) { roles.push([lm[1], +ra[1], +ra[2]]); return J({}); }
        if (sub === '' && c.Description !== undefined) { Lx.desc = c.Description; return r.fulfill({ status: 204, body: '' }); }
        const mi = sub.match(/^\/items\((\d+)\)$/);
        const conPer = o => { Object.keys(o).forEach(k => { const m = k.match(/^(\w+)Id$/); if (m && o[k] && P[o[k]]) { o[m[1]] = pers(o[k]); } }); return o; };
        if (mi) { const it = Lx.items.find(x => x.Id === +mi[1]); if (!it) return ERR(404, 'Item does not exist.'); delete c.__metadata; Object.assign(it, conPer(c), { Modified: new Date().toISOString() }); return r.fulfill({ status: 204, body: '' }); }
        if (sub === '/items') { delete c.__metadata; const it = { Id: ++Lx.n, ...conPer(c), Created: new Date().toISOString(), Modified: new Date().toISOString() }; Lx.items.push(it); return J({ Id: it.Id }, 201); }
      }
      return ERR(400, 'POST no simulado: ' + resto);
    }
    if (resto.startsWith('web/currentuser')) { const q = P[yoId]; return J({ Id: q.Id, Title: q.Title, Email: q.Email, LoginName: q.LoginName }); }
    if (resto.startsWith('web/effectivebasepermissions')) return J(acc.includes('verbose') ? { EffectiveBasePermissions: { High: '2147483647', Low: admin ? '4294967295' : '1011028719' } } : { High: '2147483647', Low: admin ? '4294967295' : '1011028719' });
    if (resto.startsWith('web/sitegroups?')) return J(Object.values(G).map(g => ({ Id: g.Id, Title: g.Title })));
    const gu = resto.match(/^web\/sitegroups\((\d+)\)\/users/); if (gu) { const g = Object.values(G).find(x => x.Id === +gu[1]); return J(g.users.map(id => P[id])); }
    const gi = resto.match(/^web\/getuserbyid\((\d+)\)/); if (gi) return J({ LoginName: P[+gi[1]].LoginName });
    if (resto.startsWith('web/siteusers')) { const f = (u.match(/Email eq '([^']+)'/) || [])[1]; return J(Object.values(P).filter(x => !f || x.Email === f).map(x => ({ Id: x.Id, Title: x.Title, Email: x.Email, LoginName: x.LoginName }))); }
    if (resto.startsWith('web/roledefinitions/getbytype(5)')) return J({ Id: 1073741829 });
    if (resto.startsWith('web/roledefinitions/getbytype(2)')) return J({ Id: 1073741826 });
    if (resto.startsWith('web/AssociatedOwnerGroup')) return J({ Id: 99, Title: 'Propietarios Colaborativo' });
    if (lm) {
      if (!Lx) return ERR(404, 'List does not exist');
      if (sub.startsWith('/fields')) return J((Lx.campos || ['Persona', 'EMPLEO']).map(n => ({ InternalName: n })));
      const mi = sub.match(/^\/items\((\d+)\)/); if (mi) { const it = Lx.items.find(x => x.Id === +mi[1]); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ d: { __metadata: { etag: '"' + it.Modified + '"' }, ...it } }) }); }
      if (sub.startsWith('/items')) return J(Lx.items);
      return J({ Description: Lx.desc || '', Id: 'g' + lm[1].length, Title: lm[1], ListItemEntityTypeFullName: 'SP.Data.' + lm[1].replace(/\W/g, '') + 'ListItem', HasUniqueRoleAssignments: !!Lx.unica });
    }
    return ERR(404, 'GET no simulado: ' + resto);
  });
  await p.goto(PAGINA); await p.waitForTimeout(1500);
  return { c: ctx, p, errs };
}
const texto = p => p.textContent('#vista');
const tab = async (p, v) => { await p.click('#tabs a[data-v="' + v + '"]'); await p.waitForTimeout(400); };

async function escenario(verbose) {
  const tag = verbose ? '[verbose] ' : '[ligero] ';
  console.log('== ' + (verbose ? 'SharePoint 2013 (verbose)' : 'JSON ligero'));
  servidor();
  const b = await chromium.launch();
  let { c, p, errs } = await abrir(b, 10, { verbose });
  ok(/Solo para el administrador/.test(await texto(p)), tag + 'sin Control total no se abre la consola');
  await c.close();
  ({ c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  { const ys = await p.$$eval('#tabs a', a => a.map(x => Math.round(x.getBoundingClientRect().top))); ok(ys.length === 8 && new Set(ys).size <= 2, tag + 'el menú va en horizontal (una o dos filas, no en columna)', ys); }
  ok(/personas con acceso/.test(await texto(p)) && /solicitudes pendientes/.test(await texto(p)), tag + 'resumen con las cifras');
  ok(/Incidentes de seguridad/.test(await texto(p)) && /MESEINS/.test(await texto(p)), tag + 'resumen por aplicación');
  // Ajustes: crear la lista de fichas, solo para el administrador
  await tab(p, 'ajustes');
  ok(/Falta la lista «PERSONAL APLICACIONES»/.test(await texto(p)), tag + 'Ajustes avisa de que falta la lista de fichas');
  await p.click('[data-percrear]'); await p.waitForTimeout(2500);
  const LP = L2['PERSONAL APLICACIONES'];
  ok(LP && LP.campos.length === 12 && LP.unica && LP.copia === false && roles.some(x => x[0] === 'PERSONAL APLICACIONES' && x[1] === 1 && x[2] === 1073741829) && roles.some(x => x[1] === 99), tag + 'crea «PERSONAL APLICACIONES» con sus columnas, solo para ti y los propietarios', { c: LP && LP.campos, roles });
  ok(LP && !L['PERSONAL APLICACIONES'].campos.includes('CUENTA'), tag + 'la ficha de personal se crea en SUIGESUR, no en IGE');
  ok(/Queda la lista antigua «PERSONAL APLICACIONES»/.test(await texto(p)), tag + 'avisa de la lista antigua en IGE');
  await p.click('[data-pertrasladar]'); await p.waitForTimeout(2500);
  ok(LP.items.some(x => x.Persona && x.Persona.Id === 30 && x.EMPLEO === 'COMANDANTE' && /FICHA TRASLADADA/.test(x.HISTORIALP || '')), tag + 'traslada las fichas de IGE a SUIGESUR', LP.items);
  await p.click('[data-perrellenar]'); await p.waitForTimeout(2500);
  ok(LP.items.length >= 4 && LP.items.some(x => x.Persona && x.Persona.Id === 10 && x.EMPLEO === 'TENIENTE'), tag + 'crea las fichas de quien ya tiene acceso con los datos de sus solicitudes', LP.items.map(x => [x.Title, x.EMPLEO]));
  // Solicitudes
  await tab(p, 'solicitudes');
  ok((await p.$$('[data-sol]')).length === 2 && /hace 6 días/.test(await texto(p)), tag + 'solicitudes pendientes de todas las aplicaciones');
  ok(await p.$eval('[data-sol="1"] .sGrupo', s => s.value) === 'INCIDENTES_UNIDADES' && await p.$eval('[data-sol="1"] .sUni', s => [...s.selectedOptions].map(o => o.value).join()) === '1', tag + 'propone el grupo según el papel y la unidad pedida');
  correos.length = 0; await p.click('[data-solok="1"]'); await p.waitForTimeout(3000);
  const s1 = L['SOLICITUDES ACCESO APLICACIONES'].items.find(x => x.Id === 1), uu40 = L['USUARIOS UNIDADES'].items.find(x => x.Persona && x.Persona.Id === 40), f40 = LP.items.find(x => x.Persona && x.Persona.Id === 40);
  ok(G.INCIDENTES_UNIDADES.users.includes(40) && s1.EstadoSolicitud === 'APROBADA' && s1.GrupoAsignado === 'INCIDENTES_UNIDADES' && uu40 && uu40.UNIDADESM3N === '1' && f40 && f40.EMPLEO === 'SARGENTO' && /ALTA por solicitud nº 1/.test(f40.HISTORIALP || ''), tag + 'dar acceso: al grupo, con su unidad, solicitud aprobada y ficha con historial', { s1, uu40, f40 });
  ok(correos.some(m => /ACCESO CONCEDIDO/.test(m.asunto) && m.to.join(' ').includes('pedro')), tag + 'le avisa por correo', correos.map(m => m.asunto));
  await p.fill('[data-sol="2"] .sTxt', ''); await p.click('[data-solno="2"]'); await p.waitForTimeout(500);
  ok(/Escribe el motivo del rechazo/.test(await p.textContent('[data-sol="2"] .sMsg')), tag + 'denegar exige el motivo');
  await p.fill('[data-sol="2"] .sTxt', 'No es de una unidad con MESEINS'); correos.length = 0; await p.click('[data-solno="2"]'); await p.waitForTimeout(2500);
  ok(L['SOLICITUDES ACCESO APLICACIONES'].items.find(x => x.Id === 2).EstadoSolicitud === 'DENEGADA' && correos.some(m => /DENEGADA/.test(m.asunto)), tag + 'denegar: solicitud denegada y aviso con el motivo');
  // Personas
  await tab(p, 'personas');
  ok(/JEFE UNIDAD X/.test(await texto(p)) && /PEDRO SOLICITA/.test(await texto(p)) && /INCIDENTES: Unidad/.test(await texto(p)), tag + 'lista de personas con sus aplicaciones y papel');
  await p.fill('#pQ', 'acuartelamiento'); await p.waitForTimeout(700);
  ok(/JEFE UNIDAD X/.test(await texto(p)) && !/ANALISTA IGE/.test(await texto(p)), tag + 'buscar en todos los campos (unidad)');
  await p.fill('#pQ', ''); await p.waitForTimeout(700);
  await p.selectOption('#pPapel', 'sinunidad'); await p.waitForTimeout(400);
  ok(/COMPAÑERO X/.test(await texto(p)) && !/JEFE UNIDAD X/.test(await texto(p)), tag + 'filtro «de unidad sin unidad asignada»');
  await p.selectOption('#pPapel', ''); await p.waitForTimeout(400);
  // Ficha: cambiar accesos
  await p.click('[data-per="10"]'); await p.waitForTimeout(800);
  ok(/TENIENTE/.test(await p.inputValue('#fEmp')) && await p.$eval('.gChk[value="VSA_BAE"]', x => x.checked), tag + 'ficha con datos y accesos actuales');
  await p.check('.gChk[value="SEGURIDAD_SUIGESUR"]'); await p.uncheck('.gChk[value="VSA_BAE"]'); correos.length = 0; await p.click('[data-faccesos]'); await p.waitForTimeout(3000);
  ok(G.SEGURIDAD_SUIGESUR.users.includes(10) && !G.VSA_BAE.users.includes(10) && correos.some(m => /CAMBIOS EN SUS ACCESOS/.test(m.asunto)), tag + 'guardar accesos: entra en SUIGESUR, sale de VSA y se le avisa');
  ok(/ACCESOS: \+ SEGURIDAD_SUIGESUR − VSA_BAE/.test((LP.items.find(x => x.Persona.Id === 10) || {}).HISTORIALP || ''), tag + 'el cambio queda en el historial de su ficha');
  await p.fill('#fTel', '699'); await p.fill('#fObs', 'Jefe de seguridad'); await p.click('[data-fguardar]'); await p.waitForTimeout(2000);
  ok((LP.items.find(x => x.Persona.Id === 10) || {}).TELEFONO === '699', tag + 'modificar los datos de la ficha');
  await p.selectOption('#fUni', ['1', '2']); await p.click('[data-funi]'); await p.waitForTimeout(2000);
  ok(L['USUARIOS UNIDADES'].items.find(x => x.Persona.Id === 10).UNIDADESM3N === '1;2', tag + 'cambiar sus unidades (USUARIOS UNIDADES)');
  // Baja total
  await p.fill('#fMotivo', 'Destinado a otra unidad'); correos.length = 0; await p.click('[data-fbaja]'); await p.waitForTimeout(3500);
  const f10 = LP.items.find(x => x.Persona.Id === 10);
  ok(!Object.values(G).some(g => g.users.includes(10)) && L['USUARIOS UNIDADES'].items.find(x => x.Persona.Id === 10).UNIDADESM3N === '' && f10.SITUACION === 'BAJA' && f10.MOTIVOBAJA === 'Destinado a otra unidad' && !!f10.FECHABAJA && correos.some(m => /BAJA EN/.test(m.asunto)), tag + 'baja total: fuera de todos los grupos y unidades, ficha BAJA con fecha y motivo, y aviso', f10);
  await p.click('#dlg [data-cerrar]'); await p.waitForTimeout(300);
  await p.selectOption('#pSit', 'BAJA'); await p.waitForTimeout(400);
  ok(/JEFE UNIDAD X/.test(await texto(p)) && /BAJA/.test(await texto(p)), tag + 'filtro de personas de baja');
  await p.selectOption('#pSit', 'ALTA'); await p.waitForTimeout(400);
  // Alta directa
  await p.click('[data-alta]'); await p.waitForTimeout(300); await p.fill('#aQuien', 'nueva@et.mde.es'); await p.click('[data-abuscar]'); await p.waitForTimeout(1200);
  ok(/NUEVA ALTA/.test(await p.textContent('#dlg')), tag + 'alta: busca a la persona en el directorio y abre su ficha');
  await p.check('.gChk[value="CECONSEG_UNIDADES"]'); await p.click('[data-faccesos]'); await p.waitForTimeout(3000);
  ok(G.CECONSEG_UNIDADES.users.includes(50) && LP.items.some(x => x.Persona && x.Persona.Id === 50), tag + 'alta directa: entra en CECONSEG y se crea su ficha');
  await p.click('#dlg [data-cerrar]'); await p.waitForTimeout(300);
  // CSV
  const dl = p.waitForEvent('download'); await p.click('[data-percsv]'); const csv = fs.readFileSync(await (await dl).path(), 'utf8');
  ok(/Persona;Correo;Cuenta;Empleo/.test(csv) && /PEDRO SOLICITA/.test(csv) && /INCIDENTES: Unidad/.test(csv), tag + 'CSV de personas');
  // Correo masivo a los usuarios de una aplicación
  await tab(p, 'correo'); await p.selectOption('#cA', 'app'); await p.waitForTimeout(300); await p.selectOption('#cApp', 'INCIDENTES'); await p.waitForTimeout(300);
  ok(/<b>4<\/b> destinatarios/.test(await p.innerHTML('#vista')), tag + 'destinatarios de una aplicación (unidades, SUIGE e IGE)', (await p.textContent('#vista')).match(/\d+ destinatarios[^.]*/));
  await p.selectOption('#cPapel', 'unidad'); await p.waitForTimeout(300);
  ok(/<b>2<\/b> destinatarios/.test(await p.innerHTML('#vista')), tag + 'solo las unidades de esa aplicación');
  await p.selectOption('#cPapel', ''); await p.waitForTimeout(300);
  await p.fill('#cAsunto', 'Aviso'); await p.fill('#cMsg', 'Mantenimiento el lunes'); correos.length = 0; await p.click('[data-cenviar]'); await p.waitForTimeout(2500);
  ok(correos.length === 1 && correos[0].bcc.length === 4 && /asansen/.test(correos[0].to.join(' ')), tag + 'correo masivo en copia oculta', correos);
  // Por aplicación: quién está en cada grupo de esa aplicación
  await tab(p, 'porapp'); await p.selectOption('#aApp', 'INCIDENTES'); await p.waitForTimeout(400);
  { const tx = await texto(p); ok(/Unidad · INCIDENTES_UNIDADES/.test(tx) && /PEDRO SOLICITA/.test(tx) && /SUIGE SUIGESUR · SEGURIDAD_SUIGESUR/.test(tx) && /NEGOCIADO SUR/.test(tx) && /IGE.*SEGURIDAD_IGE/.test(tx) && /ANALISTA IGE/.test(tx), tag + 'por aplicación: cada grupo de SharePoint con sus personas y su papel', tx.slice(0, 400)); }
  { const dl2 = p.waitForEvent('download'); await p.click('[data-appcsv]'); const csv2 = fs.readFileSync(await (await dl2).path(), 'utf8');
    ok(/Aplicación;Papel;Grupo de SharePoint;Persona/.test(csv2) && /Incidentes de seguridad;Unidad;INCIDENTES_UNIDADES;PEDRO SOLICITA/.test(csv2) && /SEGURIDAD_SUIGESUR;NEGOCIADO SUR/.test(csv2), tag + 'CSV por aplicación y grupo', csv2.slice(0, 300)); }
  { const pop = p.waitForEvent('popup'); await p.click('[data-appimp]'); const w = await pop; await w.waitForLoadState(); const t2 = await w.textContent('body'); await w.close();
    ok(/POR APLICACIÓN Y GRUPO/.test(t2) && /PEDRO SOLICITA/.test(t2) && /USO OFICIAL/.test(t2), tag + 'listado imprimible por aplicación'); }
  // Alertas
  await tab(p, 'alertas');
  ok(/Es de unidad pero no tiene unidad asignada/.test(await texto(p)) && /COMPAÑERO X/.test(await texto(p)), tag + 'alertas: de unidad sin unidad asignada', (await texto(p)).slice(0, 300));
  { const card = p.locator('.card', { hasText: 'Es de unidad pero no tiene unidad asignada' }).filter({ hasText: 'COMPAÑERO X' }).first();
    await card.locator('[data-alrev]').click(); await p.waitForTimeout(2500);
    const f11 = L2['PERSONAL APLICACIONES'].items.find(x => x.Persona && x.Persona.Id === 11);
    ok(!/COMPAÑERO X/.test(await texto(p)) && L2['PERSONAL APLICACIONES'].campos.includes('ALERTASREV') && /^sinunidad:COMPAÑERO X\|/.test(f11.ALERTASREV || '') && /ALERTA REVISADA/.test(f11.HISTORIALP || ''), tag + '«✔ Revisado» quita la alerta y lo anota en su ficha', f11); }
  await p.check('#verRev'); await p.waitForTimeout(400);
  ok(/COMPAÑERO X/.test(await texto(p)) && /Revisada el/.test(await texto(p)), tag + 'se pueden volver a ver las revisadas (con quién y cuándo)');
  await p.uncheck('#verRev'); await p.waitForTimeout(300);
  // Al corregirlo (ponerle unidad) la alerta desaparece sola: PEDRO tenía unidad desde que se aprobó
  ok(!/Es de unidad pero no tiene unidad asignada[\s\S]{0,40}PEDRO/.test(await texto(p)), tag + 'lo ya corregido no sale en alertas');
  // 🏢 Unidades propias en SUIGESUR
  await tab(p, 'unidades'); await p.waitForTimeout(1200);
  ok(/«UNIDADES_M3N» · no existe/.test(await texto(p)), tag + 'unidades: las listas de SUIGESUR aún no existen');
  await p.click('[data-unicrear]'); await p.waitForTimeout(3000);
  ok(['UNIDADES_M1N', 'UNIDADES_M2N', 'UNIDADES_M3N'].every(n => L2[n]) && L2.UNIDADES_M3N.campos.includes('IDAPP') && L2.UNIDADES_M3N.campos.includes('FUSIONADAEN') && !L.UNIDADES_M3N, tag + 'crea las tres listas en el sitio de SUIGESUR (no en el de IGE)', Object.keys(L2));
  await p.click('[data-uniimportar]'); await p.waitForTimeout(4000);
  { const u3 = L2.UNIDADES_M3N.items, u2 = L2.UNIDADES_M2N.items;
    ok(u3.length === 3 && u3.some(x => x.Title === 'ACUARTELAMIENTO X' && x.IDAPP === 1 && x.PADREAPP === 1 && x.M1APP === 1) && u3.some(x => x.IDAPP === 5) && u2.some(x => x.Title === 'SUIGENOR' && x.IDAPP === 2 && x.PADREAPP === 1), tag + 'importa de IGE conservando el número de cada unidad y su mando', u3); }
  ok(/Unidades con el mismo nombre[\s\S]{0,80}BASE NORTE \(nº 2\)[\s\S]{0,20}Base Norte \(nº 5\)/.test(await texto(p)), tag + 'detecta las unidades duplicadas', (await texto(p)).match(/Para corregir[\s\S]{0,200}/));
  await p.click('[data-uniedit="m3|5"]'); await p.waitForTimeout(400); await p.selectOption('#ufFus', '2'); await p.fill('#ufObs', 'Duplicada'); await p.click('[data-uniguardar]'); await p.waitForTimeout(2000);
  { const d5 = L2.UNIDADES_M3N.items.find(x => x.IDAPP === 5); ok(d5.ACTIVA === 'NO' && d5.FUSIONADAEN === 2 && /fusionada en nº 2/.test(d5.HISTORIALUNI || '') && !/Unidades con el mismo nombre/.test(await texto(p)), tag + 'fusionar la duplicada: queda de baja apuntando a la buena, con historial', d5); }
  await p.click('[data-uniedit="m3|1"]'); await p.waitForTimeout(400); await p.fill('#ufNom', 'ACUARTELAMIENTO X (CÁDIZ)'); await p.click('[data-uniguardar]'); await p.waitForTimeout(2000);
  ok(L2.UNIDADES_M3N.items.find(x => x.IDAPP === 1).Title === 'ACUARTELAMIENTO X (CÁDIZ)' && L.M3N.items.find(x => x.Id === 1).Title === 'ACUARTELAMIENTO X', tag + 'corregir el nombre en la lista nueva sin tocar la de IGE');
  await p.click('[data-uninueva]'); await p.waitForTimeout(400); await p.fill('#ufNom', 'DESTACAMENTO NUEVO'); await p.selectOption('#ufPadre', '1'); await p.click('[data-uniguardar]'); await p.waitForTimeout(2500);
  { const nu = L2.UNIDADES_M3N.items.find(x => x.Title === 'DESTACAMENTO NUEVO'); ok(nu && nu.IDAPP === 100000 + nu.Id && nu.PADREAPP === 1 && nu.M1APP === 1, tag + 'unidad nueva con número desde 100000 (no choca con los de IGE)', nu); }
  await p.click('[data-unicomparar]'); await p.waitForTimeout(1500);
  ok(/M3N nº 1: «ACUARTELAMIENTO X» → «ACUARTELAMIENTO X \(CÁDIZ\)»/.test(await texto(p)) && /nº 5 «Base Norte»: de baja/.test(await texto(p)) && /«DESTACAMENTO NUEVO»: nueva/.test(await texto(p)), tag + 'compara con las listas de IGE (renombradas, de baja y nuevas)');
  // Con las listas propias, la consola asigna las unidades nuevas a las personas
  await tab(p, 'personas'); await p.click('[data-per="11"]'); await p.waitForTimeout(800);
  { const ops = await p.$$eval('#fUni option', o => o.map(x => x.textContent)); ok(ops.some(x => /ACUARTELAMIENTO X \(CÁDIZ\)/.test(x)) && ops.some(x => /DESTACAMENTO NUEVO/.test(x)) && !ops.some(x => /^Base Norte/.test(x)), tag + 'la ficha ofrece las unidades propias activas (corregidas, nuevas y sin la fusionada)', ops); }
  await p.click('#dlg [data-cerrar]'); await p.waitForTimeout(300); await tab(p, 'unidades');
  await p.click('[data-unilectura]'); await p.waitForTimeout(2500);
  ok(['UNIDADES_M1N', 'UNIDADES_M2N', 'UNIDADES_M3N'].every(n => L2[n].unica && L2[n].copia) && roles.filter(x => x[1] === 999 && x[2] === 1073741826).length === 3, tag + '«Dar lectura a todos»: Leer en las tres listas, sin tocar el resto del sitio', roles);
  ok(/Sin activar/.test(await texto(p)), tag + 'las unidades de SUIGESUR empiezan sin activar en las aplicaciones');
  await p.click('[data-unimarca="1"]'); await p.waitForTimeout(2000);
  ok(/\[UNIDADES EN SUIGESUR\]/.test(L.M3N.desc || '') && /Activadas/.test(await texto(p)), tag + '«▶ Activar» deja la marca en M3N de IGE para que las aplicaciones usen las nuevas', L.M3N.desc);
  await p.click('[data-unimarca="0"]'); await p.waitForTimeout(2000);
  ok(!/UNIDADES EN SUIGESUR/.test(L.M3N.desc || '') && /Sin activar/.test(await texto(p)), tag + 'y «Volver a las de IGE» la quita');
  ok(errs.length === 0, tag + 'sin errores de página', errs.join(' | '));
  await c.close(); await b.close();
}
await escenario(false); await escenario(true);
console.log(fallos ? 'HAY FALLOS (' + fallos + ' de ' + total + ')' : 'TODO BIEN (' + total + ')');
process.exit(fallos ? 1 : 0);
