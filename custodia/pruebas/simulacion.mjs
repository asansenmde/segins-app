// Prueba de Custodia de aplicaciones contra un SharePoint simulado con dos sitios (sin datos reales).
// Uso: node custodia/pruebas/simulacion.mjs  ·  MODO=verbose (SharePoint 2013)  ·  CUS_HTML=custodia/colabora/custodia.html copia protegida
//      ·  PROXY=1 filtro de la red (mete un <script> antes de </head>)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const html = fs.readFileSync(process.env.CUS_HTML ? process.env.CUS_HTML : new URL('../custodia.html', import.meta.url), 'utf8');
const ORIGEN = 'https://colabora.mdef.es', SUIGE = '/et/SUIGESUR/JSUIGE', JIGE = '/et/jige/colaborativo';
const PAGINA = ORIGEN + SUIGE + '/aplicaciones/custodia.html';
const MODOS = process.env.MODO ? [process.env.MODO] : ['ligero', 'verbose'];

let fallos = 0;
const ok = (cond, txt) => { console.log((cond ? '  ✔ ' : '  ✖ ') + txt); if (!cond) fallos++; };

const FC = 1073741829, DIS = 1073741828, EDI = 1073741830, LEE = 1073741826, LIM = 1073741825;
const TODO = { High: '2147483647', Low: '4294967295' };
const ROL_ABRIR = 0x1 | 0x20 | 0x10000 | 0x20000, FORMULARIOS = 0x1000, ABRIR_EL = 0x20;
const roles0 = () => [
  { Id: FC, Name: 'Control total', RoleTypeKind: 5, BasePermissions: TODO },
  { Id: DIS, Name: 'Diseño', RoleTypeKind: 4, BasePermissions: { High: '432', Low: '1012866047' } },
  { Id: EDI, Name: 'Editar', RoleTypeKind: 6, BasePermissions: { High: '432', Low: '1011030767' } },
  { Id: LEE, Name: 'Leer', RoleTypeKind: 2, BasePermissions: { High: '176', Low: '138612833' } },
  { Id: LIM, Name: 'Acceso limitado', RoleTypeKind: 1, BasePermissions: { High: '16', Low: '134287360' } }];
const PRINC = { 10: ['SANCHEZ SENDER ALFREDO', 1], 11: ['COMPAÑERO CONTROL TOTAL', 1], 12: ['ADMINISTRADOR COLECCION', 1], 5: ['Propietarios', 8], 6: ['Miembros', 8], 7: ['Visitantes', 8] };
const GRUPOS = { 5: [10, 11], 6: [], 7: [] };

function servidor(modo) {
  const it = (id, nombre, carpeta) => ({ Id: id, FileLeafRef: nombre, FileRef: carpeta + '/' + nombre, FSObjType: 0, Modified: '2026-12-10T09:00:00Z', unica: false, asig: null });
  const web = (titulo, listas) => ({ titulo, roles: roles0(), asig: { 5: [FC], 6: [EDI], 7: [LEE], 11: [FC] }, listas });
  const lista = (id, titulo, ruta, items) => ({ Id: id, Title: titulo, ruta, Hidden: false, unica: false, asig: null, items });
  const S = {
    modo, yo: 10, posts: [], subidos: {},
    webs: {
      [SUIGE]: web('JSUIGE', [lista('aaaa-1', 'aplicaciones', SUIGE + '/aplicaciones', [it(1, 'custodia.html', SUIGE + '/aplicaciones'), it(2, 'CENTRO_CONTROL_NLT_SUIGESUR.html', SUIGE + '/aplicaciones')])]),
      [JIGE]: web('Colaborativo IGE', [
        lista('bbbb-2', 'Documentos compartidos', JIGE + '/Documentos compartidos', [it(1, 'cesion.html', JIGE + '/Documentos compartidos'), it(2, 'incidentes.html', JIGE + '/Documentos compartidos'),
          it(3, 'informe.docx', JIGE + '/Documentos compartidos'), it(4, '<b>raro</b>.html', JIGE + '/Documentos compartidos')]),
        lista('cccc-3', 'Otra biblioteca', JIGE + '/Otra biblioteca', [it(1, 'vsa.html', JIGE + '/Otra biblioteca')])])
    }
  };
  return S;
}
const copia = a => JSON.parse(JSON.stringify(a));
const asigDe = (w, l) => l.unica ? l.asig : w.asig;
// Permisos efectivos de una persona en una biblioteca (directos y por grupos), sin contar al administrador de la colección
function efectivo(S, w, l, uid) {
  const a = asigDe(w, l); let m = 0;
  Object.entries(a).forEach(([pid, rs]) => { pid = +pid; if (pid === uid || (GRUPOS[pid] || []).includes(uid)) rs.forEach(r => { m |= Number(w.roles.find(x => x.Id === r).BasePermissions.Low) >>> 0; }); });
  return m >>> 0;
}

async function enrutar(page, S) {
  await page.route(ORIGEN + '/**', async r => {
    const req = r.request(), metodo = req.method();
    const u = decodeURIComponent(req.url()), sinOrigen = u.replace(ORIGEN, '');
    const acc = req.headers()['accept'] || '', verbose = acc.includes('verbose');
    if (!u.includes('/_api/')) {
      const ruta = sinOrigen.replace(/[?#].*$/, '');
      if (S.subidos[ruta]) return r.fulfill({ body: S.subidos[ruta], contentType: 'text/html' });
      if (/\/(Documentos compartidos|Otra biblioteca)\/[^/]+\.html$/.test(ruta)) return r.fulfill({ body: '<!doctype html><html><head><title>Cesión de imágenes · IGE</title></head><body><p id="app">APLICACION OK ' + ruta + '</p><p id="q"></p><script>document.getElementById("q").textContent=location.search</script></body></html>', contentType: 'text/html' });
      return r.fulfill({ body: process.env.PROXY ? html.replace(/<\/head>/gi, '<script>/*filtro*/</script></head>') : html, contentType: 'text/html' });
    }
    const [base, resto0] = sinOrigen.split('/_api/');
    const resto = resto0.replace(/\?.*$/, '');
    const w = S.webs[base];
    const err = (st, m) => r.fulfill({ status: st, json: { error: { code: '-1', message: { lang: 'es', value: m } } } });
    if (!w) return err(404, 'not found');
    if (!verbose && S.modo === 'verbose') return r.fulfill({ status: 406, body: '' });
    const env = d => verbose ? (Array.isArray(d) ? { d: { results: d } } : { d }) : (Array.isArray(d) ? { value: d } : d);
    const res = v => verbose ? { results: v } : v;
    const json = d => r.fulfill({ json: env(d) });
    const porGuid = g => w.listas.find(l => l.Id === g);
    const porTitulo = t => w.listas.find(l => l.Title === t);
    const asigJson = a => Object.entries(a).map(([pid, rs]) => ({ PrincipalId: +pid, Member: { Title: PRINC[pid][0], PrincipalType: PRINC[pid][1] },
      RoleDefinitionBindings: res(rs.map(id => copia(w.roles.find(x => x.Id === id)))) }));
    let m;
    if (metodo === 'GET') {
      if (resto === 'web') return json({ Title: w.titulo, ServerRelativeUrl: base });
      if ((m = /^web\/GetFileByServerRelativeUrl\('(.+)'\)\/ListItemAllFields\/ParentList$/.exec(resto))) {
        const l = w.listas.find(x => m[1].startsWith(x.ruta + '/')); return l ? json({ Title: l.Title, RootFolder: { ServerRelativeUrl: l.ruta } }) : err(404, 'no');
      }
      if ((m = /^web\/GetList\('(.+)'\)$/.exec(resto))) {
        const l = w.listas.find(x => x.ruta.toLowerCase() === m[1].toLowerCase()); if (!l) return err(404, 'List does not exist');
        const ef = S.yo === 12 ? 0xffffffff : efectivo(S, w, l, S.yo);
        return json({ Id: l.Id, Title: l.Title, Hidden: l.Hidden, HasUniqueRoleAssignments: l.unica, EffectiveBasePermissions: { High: '0', Low: String(ef) } });
      }
      if (resto === 'web/currentuser') return json({ Id: S.yo, Title: PRINC[S.yo][0], IsSiteAdmin: S.yo === 12 });
      if (resto === 'web/roledefinitions') return json(copia(w.roles));
      if (resto === 'web/siteusers') return json([{ Id: 12, Title: PRINC[12][0], IsSiteAdmin: true }]);
      if ((m = /^web\/lists\(guid'(.+?)'\)\/roleassignments$/.exec(resto))) return json(asigJson(asigDe(w, porGuid(m[1]))));
      if ((m = /^web\/lists\(guid'(.+?)'\)\/items$/.exec(resto))) return json(porGuid(m[1]).items.map(x => ({ Id: x.Id, FileLeafRef: x.FileLeafRef, FileRef: x.FileRef, FSObjType: 0, Modified: x.Modified, HasUniqueRoleAssignments: x.unica })));
      if ((m = /^web\/lists\(guid'(.+?)'\)\/items\((\d+)\)\/roleassignments$/.exec(resto))) {
        const l = porGuid(m[1]), x = l.items.find(y => y.Id === +m[2]); return json(Object.keys(x.unica ? x.asig : asigDe(w, l)).map(p => ({ PrincipalId: +p })));
      }
      if ((m = /^web\/lists\/getbytitle\('(.+?)'\)$/.exec(resto))) { const l = porTitulo(m[1]); return l ? json({ Id: l.Id, Hidden: l.Hidden, RootFolder: { ServerRelativeUrl: l.ruta } }) : err(404, 'List does not exist'); }
      if ((m = /^web\/lists\/getbytitle\('(.+?)'\)\/items$/.exec(resto))) { const l = porTitulo(m[1]); return l ? json(l.items.map(x => ({ Id: x.Id, FileLeafRef: x.FileLeafRef, FileRef: x.FileRef, FSObjType: 0 }))) : err(404, 'no'); }
      return err(400, 'GET no simulado: ' + resto);
    }
    // POST
    const cuerpo = req.postData() || '';
    S.posts.push({ web: base, ruta: resto, cab: req.headers(), cuerpo });
    if (resto === 'contextinfo') return r.fulfill({ json: { d: { GetContextWebInformation: { FormDigestValue: 'DIGEST-' + base, FormDigestTimeoutSeconds: 1800 } } } });
    if (req.headers()['x-requestdigest'] !== 'DIGEST-' + base) return err(403, 'The security validation for this page is invalid.');
    const xm = req.headers()['x-http-method'];
    const gestiona = l => S.yo === 12 || (efectivo(S, w, l, S.yo) & 0x1000000);
    const ok204 = () => r.fulfill({ status: 204, body: '' });
    if ((m = /^web\/lists\(guid'(.+?)'\)\/(.*)$/.exec(resto)) || (m = /^web\/lists\(guid'(.+?)'\)()$/.exec(resto))) {
      const l = porGuid(m[1]), acc2 = m[2];
      if (!gestiona(l)) return err(403, 'Access denied.');
      if (acc2 === '' && xm === 'MERGE') { l.Hidden = JSON.parse(cuerpo).Hidden; return ok204(); }
      if (/^breakroleinheritance/.test(acc2)) { if (!l.unica) { l.unica = true; l.asig = copia(w.asig); } return ok204(); }
      if (acc2 === 'resetroleinheritance') { l.unica = false; l.asig = null; return ok204(); }
      if ((m = /^roleassignments\/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/.exec(acc2))) {
        if (!l.unica) return err(400, 'inherits'); const a = l.asig[m[1]] = l.asig[m[1]] || []; if (!a.includes(+m[2])) a.push(+m[2]); return ok204();
      }
      if ((m = /^roleassignments\/removeroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/.exec(acc2))) {
        const a = l.asig[m[1]] || []; l.asig[m[1]] = a.filter(x => x !== +m[2]); if (!l.asig[m[1]].length) delete l.asig[m[1]]; return ok204();
      }
      if ((m = /^RootFolder\/Files\/add\(url='(.+?)',overwrite=true\)$/.exec(acc2))) {
        const ref = l.ruta + '/' + m[1], x = l.items.find(y => y.FileRef === ref);
        if (x) x.Modified = '2026-12-17T10:00:00Z'; else l.items.push({ Id: Math.max(0, ...l.items.map(y => y.Id)) + 1, FileLeafRef: m[1], FileRef: ref, FSObjType: 0, Modified: '2026-12-17T10:00:00Z', unica: false, asig: null });
        S.subidos[ref] = cuerpo; return r.fulfill({ status: 200, json: { d: { ServerRelativeUrl: ref } } });
      }
      if ((m = /^items\((\d+)\)\/recycle$/.exec(acc2))) { const x = l.items.find(y => y.Id === +m[1]); l.items = l.items.filter(y => y !== x); delete S.subidos[x.FileRef]; return r.fulfill({ json: { d: { Recycle: 'x' } } }); }
      if ((m = /^items\((\d+)\)\/(.*)$/.exec(acc2))) {
        const x = l.items.find(y => y.Id === +m[1]), a2 = m[2];
        if (/^breakroleinheritance/.test(a2)) { x.unica = true; x.asig = copia(asigDe(w, l)); return ok204(); }
        if (a2 === 'resetroleinheritance') { x.unica = false; x.asig = null; return ok204(); }
        if ((m = /^roleassignments\/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/.exec(a2))) { const a = x.asig[m[1]] = x.asig[m[1]] || []; if (!a.includes(+m[2])) a.push(+m[2]); return ok204(); }
        if ((m = /^roleassignments\/getbyprincipalid\((\d+)\)$/.exec(a2)) && xm === 'DELETE') { delete x.asig[m[1]]; return ok204(); }
      }
      return err(400, 'POST de lista no simulado: ' + acc2);
    }
    if (resto === 'web/roledefinitions') {
      const c = JSON.parse(cuerpo), id = 1073741924 + w.roles.length;
      w.roles.push({ Id: id, Name: c.Name, RoleTypeKind: 0, BasePermissions: { High: c.BasePermissions.High, Low: c.BasePermissions.Low } });
      return r.fulfill({ status: 201, json: { d: { Id: id, Name: c.Name } } });
    }
    if ((m = /^web\/roledefinitions\((\d+)\)$/.exec(resto)) && xm === 'MERGE') {
      const c = JSON.parse(cuerpo), x = w.roles.find(y => y.Id === +m[1]); x.BasePermissions = { High: c.BasePermissions.High, Low: c.BasePermissions.Low }; return ok204();
    }
    if (resto === 'web/lists') {
      const c = JSON.parse(cuerpo); w.listas.push({ Id: 'nueva-' + w.listas.length, Title: c.Title, ruta: base + '/' + c.Title, Hidden: false, unica: false, asig: null, items: [] });
      return r.fulfill({ status: 201, json: { d: { Title: c.Title } } });
    }
    if ((m = /^web\/lists\/getbytitle\('(.+?)'\)$/.exec(resto)) && xm === 'MERGE') { porTitulo(m[1]).Hidden = JSON.parse(cuerpo).Hidden; return ok204(); }
    if ((m = /^web\/lists\/getbytitle\('(.+?)'\)\/RootFolder\/Files\/add\(url='(.+?)',overwrite=true\)$/.exec(resto))) {
      const l = porTitulo(m[1]), ref = l.ruta + '/' + m[2];
      if (!l.items.find(x => x.FileRef === ref)) l.items.push({ Id: l.items.length + 1, FileLeafRef: m[2], FileRef: ref, FSObjType: 0, Modified: '2026-12-16T10:00:00Z', unica: false, asig: null });
      S.subidos[ref] = cuerpo; return r.fulfill({ status: 200, json: { d: { ServerRelativeUrl: ref } } });
    }
    if ((m = /^web\/lists\/getbytitle\('(.+?)'\)\/items\((\d+)\)\/recycle$/.exec(resto))) {
      const l = porTitulo(m[1]), x = l.items.find(y => y.Id === +m[2]); l.items = l.items.filter(y => y !== x); delete S.subidos[x.FileRef]; return r.fulfill({ json: { d: { Recycle: 'x' } } });
    }
    return err(400, 'POST no simulado: ' + resto);
  });
}

const navegador = await chromium.launch();
for (const modo of MODOS) {
  console.log('\n== Modo ' + modo + (process.env.CUS_HTML ? ' (copia protegida)' : '') + (process.env.PROXY ? ' · filtro de la red' : '') + ' ==');
  const S = servidor(modo);
  const ctx = await navegador.newContext({ viewport: { width: 1400, height: 1000 } });
  const page = await ctx.newPage();
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  page.on('dialog', d => d.accept());
  await enrutar(page, S);
  const jige = S.webs[JIGE], dc = jige.listas[0], suige = S.webs[SUIGE];
  const tarjeta = t => page.locator('.card[data-bib]', { hasText: t });
  const dosVeces = async (loc) => { await loc.click(); await loc.click(); };
  const esperar = async (fn, txt) => { for (let i = 0; i < 50; i++) { if (await fn()) return true; await page.waitForTimeout(100); } ok(false, 'tiempo agotado: ' + txt); return false; };

  await page.goto(PAGINA);
  await page.waitForSelector('.card[data-bib]');
  ok(await page.locator('.card[data-bib]').count() === 2, 'Salen las dos bibliotecas: Documentos compartidos de IGE y la de esta página');
  ok(/SANCHEZ SENDER/.test(await page.locator('#quien').textContent()), 'Sabe quién eres');
  ok(await tarjeta('Documentos compartidos').locator('text=Abierta').count() === 1, 'Documentos compartidos empieza abierta');
  ok(await tarjeta('Documentos compartidos').locator('text=ADMINISTRADOR COLECCION').count() === 1, 'Avisa del administrador de la colección (no se le puede cerrar)');
  ok(await page.locator('b:text("raro")').count() === 0 && await page.locator('text=<b>raro</b>.html').count() >= 1, 'Los nombres de archivo se escapan');
  ok(await tarjeta('Documentos compartidos').locator('tr:has(button[data-soloyo])', { hasText: 'informe.docx' }).count() === 0, 'Solo lista las páginas .html; los demás documentos se cuentan aparte');
  const antes = efectivo(S, jige, dc, 11);
  ok((antes & FORMULARIOS) !== 0, 'Antes: el compañero con Control total ve la carpeta');

  // Cerrar
  await dosVeces(tarjeta('Documentos compartidos').locator('button[data-cerrar]'));
  await esperar(async () => await tarjeta('Documentos compartidos').locator('text=Cerrada: solo tú').count() === 1, 'cerrar');
  const rol = jige.roles.find(x => x.Name === 'Solo abrir aplicaciones');
  ok(rol && Number(rol.BasePermissions.Low) === ROL_ABRIR && rol.BasePermissions.High === '0', 'Crea el nivel «Solo abrir aplicaciones» (ver y abrir elementos, abrir, ver páginas)');
  ok(dc.unica && JSON.stringify(dc.asig[10]) === JSON.stringify([FC]), 'Tú quedas con Control total propio en la biblioteca');
  ok([5, 6, 7, 11].every(p => JSON.stringify(dc.asig[p]) === JSON.stringify([rol.Id])), 'Propietarios, Miembros, Visitantes y el compañero: solo «Solo abrir aplicaciones»');
  const des = efectivo(S, jige, dc, 11);
  ok((des & FORMULARIOS) === 0 && (des & ABRIR_EL) !== 0, 'Después: el compañero abre las aplicaciones, pero no la carpeta ni sus vistas (sin «ver páginas de aplicación»)');
  ok((des & 0x1000000) === 0, 'Y no puede cambiar los permisos de la biblioteca');
  ok((efectivo(S, jige, dc, 10) & FORMULARIOS) !== 0, 'Tú sigues viendo la carpeta');
  const pAdd = S.posts.findIndex(p => /addroleassignment\(principalid=10,roledefid=1073741829\)/.test(p.ruta)), pRem = S.posts.findIndex(p => /removeroleassignment/.test(p.ruta));
  ok(pAdd >= 0 && pAdd < pRem, 'Se te da Control total antes de quitar nada a nadie');
  ok(!suige.listas[0].unica, 'La biblioteca de SUIGESUR no se ha tocado');

  // Alguien con Control total en el sitio toca el nivel
  rol.BasePermissions.Low = String(ROL_ABRIR | FORMULARIOS);
  await page.click('#recargar');
  await page.waitForSelector('text=Alguien ha añadido permisos');
  ok(true, 'Detecta que alguien ha añadido permisos al nivel «Solo abrir aplicaciones»');
  await page.click('button[data-reparar]');
  await esperar(async () => Number(rol.BasePermissions.Low) === ROL_ABRIR, 'reparar');
  ok(Number(rol.BasePermissions.Low) === ROL_ABRIR, 'Lo vuelve a dejar en solo abrir');

  // Medio cerrada: alguien se vuelve a dar Editar
  dc.asig[11].push(EDI);
  await page.click('#recargar');
  await page.waitForSelector('text=Cerrada a medias');
  ok(await page.locator('text=COMPAÑERO CONTROL TOTAL (Editar)').count() === 1, 'Si alguien vuelve a tener más que abrir, sale «cerrada a medias» con su nombre');
  await dosVeces(tarjeta('Documentos compartidos').locator('button[data-cerrar]'));
  await esperar(async () => JSON.stringify(dc.asig[11]) === JSON.stringify([rol.Id]), 'volver a cerrar');
  ok(JSON.stringify(dc.asig[11]) === JSON.stringify([rol.Id]), 'Al volver a cerrar se le quita');

  // Solo yo en un archivo
  const fila = n => tarjeta('Documentos compartidos').locator('tr', { hasText: n });
  await dosVeces(fila('incidentes.html').locator('button[data-soloyo]'));
  await esperar(async () => await fila('incidentes.html').locator('text=solo tú (oculto)').count() === 1, 'solo yo');
  const inc = dc.items[1];
  ok(inc.unica && Object.keys(inc.asig).join() === '10', '«Solo yo»: el archivo queda solo con tu cuenta');
  await fila('incidentes.html').locator('button[data-heredar]').click();
  await esperar(async () => !inc.unica, 'heredar');
  ok(!inc.unica, '«Como la biblioteca» le devuelve los permisos de la biblioteca');

  // Dirección camuflada
  await fila('cesion.html').locator('button[data-camuflar]').click();
  await esperar(async () => await fila('cesion.html').locator('button[data-copiar]').count() === 1, 'camuflar');
  const portal = jige.listas.find(l => l.Title === 'Portal');
  ok(portal && portal.Hidden && !portal.unica, 'Crea la biblioteca «Portal» (oculta y con los permisos del sitio)');
  const puente = S.subidos[JIGE + '/Portal/cesion.html'] || '';
  ok(/<title>Cesión de imágenes · IGE<\/title>/.test(puente), 'La puente lleva el título de la aplicación');
  ok(!/Documentos compartidos|cesion\.html/i.test(puente), 'En el código de la puente no se lee la dirección real');
  ok(await fila('cesion.html').locator('a', { hasText: 'colabora.mdef.es/et/jige/colaborativo/Portal/cesion.html' }).count() === 1, 'Muestra la dirección camuflada para darla a los usuarios');
  const p2 = await ctx.newPage(); await enrutar(p2, S);
  await p2.goto(ORIGEN + JIGE + '/Portal/cesion.html?id=7');
  const marco = p2.frameLocator('#a');
  await marco.locator('#app').waitFor();
  ok(/APLICACION OK \/et\/jige\/colaborativo\/Documentos compartidos\/cesion\.html/.test(await marco.locator('#app').textContent()), 'La puente abre la aplicación real a pantalla completa');
  ok((await marco.locator('#q').textContent()) === '?id=7', 'Pasa a la aplicación lo que va detrás de «?» (enlaces a un parte concreto)');
  ok(p2.url().endsWith('/Portal/cesion.html?id=7'), 'En la barra del navegador queda la dirección camuflada');
  ok(await p2.title() === 'Cesión de imágenes · IGE', 'La pestaña lleva el nombre de la aplicación');
  await p2.close();
  ok(await fila('incidentes.html').locator('button[data-camuflar]').count() === 1, 'Las demás aplicaciones ofrecen «Crear»');
  await dosVeces(fila('cesion.html').locator('button[data-sinpuente]'));
  await esperar(async () => !S.subidos[JIGE + '/Portal/cesion.html'], 'quitar puente');
  ok(!portal.items.length, '«Quitar» manda la puente a la papelera');
  await page.waitForSelector('#toast:has-text("enviada a la papelera")');
  if (process.env.CAPTURAS) await page.screenshot({ path: new URL('./custodia.png', import.meta.url).pathname, fullPage: true });

  // Gestionar archivos desde aquí
  const tdc = tarjeta('Documentos compartidos');
  ok(await tdc.locator('text=📂 Abrir la carpeta (solo tú)').count() === 1, 'Enlace para que tú abras la carpeta cerrada');
  await tdc.locator('input[data-subir]').setInputFiles([{ name: 'nueva.html', mimeType: 'text/html', buffer: Buffer.from('<!doctype html><title>Aplicación nueva</title>NUEVA') },
    { name: 'cesion.html', mimeType: 'text/html', buffer: Buffer.from('<!doctype html><title>Cesión de imágenes · IGE</title>CESION V2') }]);
  await page.waitForSelector('#toast:has-text("2 archivos subidos")');
  ok(S.subidos[JIGE + '/Documentos compartidos/cesion.html'] === '<!doctype html><title>Cesión de imágenes · IGE</title>CESION V2', 'Sube y reemplaza una aplicación (avisando antes de reemplazar)');
  ok(dc.items.filter(x => x.FileLeafRef === 'cesion.html').length === 1, 'El reemplazo no duplica el archivo');
  ok(!!S.subidos[JIGE + '/Portal/nueva.html'] && /<title>Aplicación nueva<\/title>/.test(S.subidos[JIGE + '/Portal/nueva.html']), 'A la .html nueva se le crea su dirección camuflada');
  ok((efectivo(S, jige, dc, 11) & FORMULARIOS) === 0, 'Lo subido sigue la regla de la carpeta cerrada');
  ok(await tdc.locator('details[data-detarch][open]').count() === 1, 'La lista de archivos se queda abierta tras subir');
  ok(await tdc.locator('a[download="informe.docx"]').count() === 1, 'Se puede descargar cualquier archivo');
  await dosVeces(tdc.locator('tr', { hasText: 'nueva.html' }).locator('button[data-borrar]'));
  await page.waitForSelector('#toast:has-text("papelera del sitio")');
  ok(!dc.items.some(x => x.FileLeafRef === 'nueva.html') && !S.subidos[JIGE + '/Portal/nueva.html'], 'A la papelera, y su dirección camuflada también');

  // Añadir otra biblioteca pegando su dirección
  await page.fill('#nueva', 'https://colabora.mdef.es/et/jige/colaborativo/Otra%20biblioteca/Forms/AllItems.aspx');
  await page.click('#anadir');
  await page.waitForSelector('.card[data-bib]:has-text("Otra biblioteca")');
  ok(true, 'Añade otra biblioteca pegando la dirección de su carpeta');
  await page.fill('#nueva', 'https://colabora.mdef.es/et/jige/colaborativo/No existe');
  await page.click('#anadir');
  await page.waitForSelector('text=No se pudo leer');
  ok(await page.locator('button[data-quitar]').count() === 2, 'Una dirección que no existe sale con error y se puede quitar');
  await page.locator('.card', { hasText: 'No existe' }).locator('button[data-quitar]').click();
  await page.waitForFunction(() => !document.body.textContent.includes('/No existe'));
  ok(true, 'Quitar de la lista');

  // Volver a abrir
  await dosVeces(tarjeta('Documentos compartidos').locator('button[data-abrir]'));
  await esperar(async () => !dc.unica, 'abrir');
  ok(!dc.unica && (efectivo(S, jige, dc, 11) & FORMULARIOS) !== 0, '«Volver a abrir» devuelve los permisos del sitio');

  // El compañero abre esta página con la biblioteca cerrada
  await dosVeces(tarjeta('Documentos compartidos').locator('button[data-cerrar]'));
  await esperar(async () => dc.unica && !dc.asig[11].includes(FC), 'cerrar otra vez');
  S.yo = 11;
  await page.click('#recargar');
  await page.waitForSelector('.card[data-bib]');
  ok(await tarjeta('Documentos compartidos').locator('text=no puede cambiar los permisos').count() === 1 && await tarjeta('Documentos compartidos').locator('button[data-abrir]').count() === 0,
    'Si el compañero abre esta página, no puede volver a abrir la biblioteca');
  ok(errores.length === 0, 'Sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await ctx.close();
}
await navegador.close();
console.log(fallos ? '\n✖ ' + fallos + ' fallos' : '\n✔ TODO BIEN');
process.exit(fallos ? 1 : 0);
