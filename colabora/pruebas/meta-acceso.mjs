// Prueba de «Quién ve los expedientes de META» (solo en META, la copia --propio) contra un Colabora simulado.
// node colabora/pruebas/meta-acceso.mjs   ·   VERBOSE=1 (SharePoint 2013)   ·   TAREAS_HTML=colabora/colabora/META.html (copia protegida)
// Datos ficticios. Usuario 7 (USUARIO DE PRUEBA).
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const html = process.env.TAREAS_HTML ? fs.readFileSync(process.env.TAREAS_HTML, 'utf8')
  : fs.readFileSync(new URL('../tareas-nlt-colabora.html', import.meta.url), 'utf8').replace('var PROPIO = false;', 'var PROPIO = true;');
const LISTA = 'Gestor de Tareas MENSADEF', MIEM = 'META MIEMBROS';
const VERBOSE = !!process.env.VERBOSE;
const aVerbose = j => j && !j.d && !j.error ? (Array.isArray(j.value) ? { d: { results: j.value, __next: j['odata.nextLink'] } } : { d: j }) : j;
const WEB = '/et/SUIGESUR/JSUIGE';
const h = n => new Date(Date.now() + n * 3600e3).toISOString();
const YO = { Id: 7, Title: 'USUARIO DE PRUEBA', EMail: 'usuario@et.mde.es' }, OTRO = { Id: 20, Title: 'OTRA PERSONA', EMail: 'otra@et.mde.es' };
const per = l => VERBOSE ? { results: l } : l;
// 1 lo creé yo · 2 soy responsable · 3 estoy implicado · 4 de PRL (asignado) · 5 PRL como implicado · 6 de Seguridad, nada mío
const items = [
  { Id: 1, Title: 'Creado por mí', Author: YO, ResponsableDeLaInformacion: OTRO, NegociadoAsignado: 'Seguridad' },
  { Id: 2, Title: 'Soy responsable', Author: OTRO, ResponsableDeLaInformacion: YO, NegociadoAsignado: 'Seguridad' },
  { Id: 3, Title: 'Estoy implicado', Author: OTRO, ResponsableDeLaInformacion: OTRO, PersonalImplicado0: [YO], NegociadoAsignado: 'Seguridad' },
  { Id: 4, Title: 'Del negociado PRL', Author: OTRO, ResponsableDeLaInformacion: OTRO, NegociadoAsignado: 'PRL' },
  { Id: 5, Title: 'PRL implicado', Author: OTRO, ResponsableDeLaInformacion: OTRO, NegociadoAsignado: 'Seguridad', NegociadosImplicados: ['PRL'] },
  { Id: 6, Title: 'Ajeno de Seguridad', Author: OTRO, ResponsableDeLaInformacion: OTRO, NegociadoAsignado: 'Seguridad' },
].map(x => ({ ESTADO: 'EN CURSO', Prioridad: 'Media', DescripcionDelAsunto: 'Texto ficticio', Comentarios: '', Created: h(-48), Modified: h(-24), Editor: OTRO,
  PersonalImplicado0: [], NegociadosImplicados: [], ...x }));
let biblioOculta = false;
// Permisos de la biblioteca «aplicaciones»: hereda del sitio (Propietarios Control total, Miembros Colaborar, Usuarios del dominio Leer)
const ROLES = { 1073741826: ['Leer', 2], 1073741827: ['Colaborar', 3], 1073741829: ['Control total', 5] };
const asigSitio = () => [{ id: 3, nombre: 'Propietarios', roles: [1073741829] }, { id: 4, nombre: 'Miembros', roles: [1073741827] }, { id: 99, nombre: 'usuarios del dominio', roles: [1073741826] }];
let bUnica = false, bAsig = asigSitio(), rolCreado = null;
let yoCorreo = 'usuario@et.mde.es', solDesc = '', soloCuentasM = false, sinEnvio = false;
let admin = false, hayMiembros = true, filas = [], haySolic = false, solicitudes = [], correos = []; const SOL = 'META SOLICITUDES';
const posts = [];
let ok = true; const comprueba = (txt, c, extra) => { console.log((c ? '✔ ' : '✘ ') + txt + (extra !== undefined ? ': ' + extra : '')); if (!c) ok = false; };

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1100, height: 900 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('https://colabora.mdef.es/**', async r0 => {
  const req = r0.request();
  const ful = o => r0.fulfill(VERBOSE && o.json ? { ...o, json: aVerbose(o.json) } : o);
  if (VERBOSE && req.method() === 'GET' && /odata=nometadata/.test(req.headers().accept || '')) return r0.fulfill({ status: 406, body: '' });
  const u = decodeURIComponent(req.url());
  if (!u.includes('/_api/')) return ful({ body: html, contentType: 'text/html' });
  const resto = u.split('/_api/')[1];
  const lst = (resto.match(/getbytitle\('([^']*)'\)/) || [])[1] || '';
  if (req.method() === 'POST') {
    posts.push({ ruta: resto, cab: req.headers(), cuerpo: req.postData() });
    if (resto === 'contextinfo') return ful({ json: { d: { GetContextWebInformation: { FormDigestValue: 'D', FormDigestTimeoutSeconds: 1800 } } } });
    const c = JSON.parse(req.postData() || '{}');
    if (resto === 'web/lists') { if (c.Title === MIEM) hayMiembros = true; if (c.Title === SOL) haySolic = true; return ful({ status: 201, json: { d: { Id: 'm' } } }); }
    if (/^web\/lists\(guid'b1'\)\/breakroleinheritance/.test(resto)) { bUnica = true; return ful({ status: 200, json: { d: {} } }); }
    if (/^web\/lists\(guid'b1'\)\/resetroleinheritance/.test(resto)) { bUnica = false; bAsig = asigSitio(); return ful({ status: 200, json: { d: {} } }); }
    { const m = resto.match(/^web\/lists\(guid'b1'\)\/roleassignments\/(add|remove)roleassignment\(principalid=(\d+),roledefid=(\d+)\)/);
      if (m) { let a = bAsig.find(x => x.id === +m[2]); if (!a && m[1] === 'add') { a = { id: +m[2], nombre: '?', roles: [] }; bAsig.push(a); }
        if (m[1] === 'add') a.roles.push(+m[3]); else a.roles = a.roles.filter(r => r !== +m[3]); return ful({ status: 200, json: { d: {} } }); } }
    if (resto === 'web/roledefinitions') { ROLES[1500] = [c.Name, 0]; rolCreado = c; return ful({ status: 201, json: { d: { Id: 1500, Name: c.Name } } }); }
    if (/^web\/lists\(guid'b1'\)$/.test(resto)) { biblioOculta = !!c.Hidden; return ful({ status: 204, body: '' }); }
    if (resto === 'SP.Utilities.Utility.SendEmail' && sinEnvio) return ful({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } });
    if (resto === 'SP.Utilities.Utility.SendEmail' && soloCuentasM && [c.properties.To, c.properties.CC].flatMap(x => x ? x.results : []).some(x => /@/.test(x))) return ful({ status: 400, json: { error: { message: { value: 'No se puede enviar el correo electrónico. Asegúrese de que tenga un destinatario válido.' } } } });
    if (resto === 'SP.Utilities.Utility.SendEmail') { correos.push(c.properties); return ful({ json: { d: {} } }); }
    if (lst === SOL) {
      if (/getbytitle\('[^']*'\)$/.test(resto) && c.Description !== undefined) solDesc = c.Description;
      if (/createfieldasxml|breakroleinheritance|addroleassignment/.test(resto) || !resto.includes('/items')) return ful({ json: { d: {} } });
      const m = resto.match(/items\((\d+)\)$/); delete c.__metadata;
      if (m) { Object.assign(solicitudes.find(f => f.Id === +m[1]), c); return ful({ status: 204, body: '' }); }
      const quien = [YO, OTRO].find(x => x.Id === c.PersonaId); const f = { Id: solicitudes.length + 1, ...c, Persona: quien, Created: new Date().toISOString() }; solicitudes.push(f); return ful({ status: 201, json: { d: f } });
    }
    if (resto === 'web/ensureuser') return ful({ json: { d: { Id: 30, Title: 'NUEVA PERSONA', Email: 'nueva@et.mde.es' } } });
    if (resto.includes('clientPeoplePickerSearchUser')) return ful({ json: { d: { ClientPeoplePickerSearchUser: JSON.stringify([{ Key: 'i:0#.w|et\\nueva', DisplayText: 'NUEVA PERSONA', EntityType: 'User', EntityData: { Email: 'nueva@et.mde.es' } }]) } } });
    if (lst === MIEM) {
      if (resto.includes('createfieldasxml')) return ful({ json: { d: {} } });
      if (!admin) return ful({ status: 403, json: { error: { message: { value: 'Acceso denegado.' } } } });
      const rc = resto.match(/items\((\d+)\)\/recycle\(\)/); if (rc) { filas = filas.filter(f => f.Id !== +rc[1]); return ful({ json: { d: { Recycle: 'g' } } }); }
      const m = resto.match(/items\((\d+)\)$/); delete c.__metadata;
      if (m) { Object.assign(filas.find(f => f.Id === +m[1]), c); return ful({ status: 204, body: '' }); }
      const quien = [YO, OTRO, { Id: 30, Title: 'NUEVA PERSONA', EMail: 'nueva@et.mde.es' }].find(x => x.Id === c.PersonaId);
      const f = { Id: filas.length ? Math.max(...filas.map(x => x.Id)) + 1 : 1, ...c, Persona: quien }; filas.push(f); return ful({ status: 201, json: { d: f } });
    }
    return ful({ status: 400, body: '' });
  }
  if (resto.startsWith('web?')) return ful({ json: { Url: 'https://colabora.mdef.es' + WEB, Title: 'JSUIGE' } });
  if (resto.startsWith('web/currentuser')) return ful({ json: { Id: 7, Title: 'USUARIO DE PRUEBA', Email: yoCorreo, LoginName: 'i:0#.w|et\\usuario' } });
  if (lst === SOL) {
    if (!haySolic) return ful({ status: 404, json: { error: { message: { value: 'List does not exist' } } } });
    if (!resto.includes('/items')) return ful({ json: { Id: '{5a1}', Title: SOL, ListItemEntityTypeFullName: 'SP.Data.META_x0020_SOLICITUDESListItem', ReadSecurity: 2, WriteSecurity: 2, Description: solDesc } });
    return ful({ json: { value: solicitudes.filter(f => admin || f.PersonaId === 7).map(f => ({ ...f })).reverse() } });
  }
  if (/^web\/lists\(guid'b1'\)\?\$select=HasUniqueRoleAssignments/.test(resto)) return ful({ json: { HasUniqueRoleAssignments: bUnica } });
  if (/^web\/lists\(guid'b1'\)\/roleassignments/.test(resto)) return ful({ json: { value: bAsig.map(a => ({ PrincipalId: a.id, Member: { Id: a.id, Title: a.nombre }, RoleDefinitionBindings: per(a.roles.map(r => ({ Id: r, Name: ROLES[r][0], RoleTypeKind: ROLES[r][1] }))) })) } });
  if (resto.startsWith('web/roledefinitions?')) return ful({ json: { value: Object.entries(ROLES).filter(([k]) => k !== '1500' || rolCreado).map(([k, v]) => ({ Id: +k, Name: v[0], RoleTypeKind: v[1] })) } });
  if (resto.includes('GetFileByServerRelativeUrl') && resto.includes('ParentList')) return ful({ json: { Id: 'b1', Title: 'aplicaciones', Hidden: biblioOculta, BaseTemplate: 101 } });
  if (resto.startsWith('web/associatedownergroup/users')) return ful({ json: { value: [{ Title: 'ADMINISTRADOR', Email: 'admin@et.mde.es' }] } });
  if (resto.startsWith('web/roleassignments')) return ful({ json: { value: [{ PrincipalId: 99, Member: { Id: 99, Title: 'MDEF\\usuarios del dominio', LoginName: 'c:0-.f|rolemanager|usuarios del dominio' } }] } });
  if (resto.startsWith('web/roledefinitions/getbytype(3)')) return ful({ json: { Id: 1073741827 } });
  if (lst === MIEM) {
    if (!hayMiembros) return ful({ status: 404, json: { error: { message: { value: 'List does not exist' } } } });
    if (!resto.includes('/items')) return ful({ json: { Id: 'm', Title: MIEM, ListItemEntityTypeFullName: 'SP.Data.META_x0020_MIEMBROSListItem' } });
    return ful({ json: { value: filas.map(f => ({ Id: f.Id, Title: f.Title, Negociados: f.Negociados, Departamento: f.Departamento, VeTodo: f.VeTodo, Persona: f.Persona })) } });
  }
  if (lst === LISTA) {
    if (resto.includes('/fields?')) return ful({ json: { value: [{ InternalName: 'ESTADO', Choices: per(['EN CURSO', 'FINALIZADO']) }, { InternalName: 'NegociadoAsignado', Choices: per(['Seguridad', 'PRL', 'Infraestructura', 'ET 2SUIGE SETEC PRL']) }, { InternalName: 'NegociadosImplicados', Choices: per(['Seguridad', 'PRL', 'Infraestructura']) }] } });
    if (resto.includes('getbyinternalnameortitle')) return ful({ json: { InternalName: 'Comentarios', AppendOnly: false } });
    if (resto.includes('/items')) return ful({ json: { value: items.map(x => ({ ...x, PersonalImplicado0: per(x.PersonalImplicado0), NegociadosImplicados: per(x.NegociadosImplicados) })) } });
    return ful({ json: { Id: 'g', Title: LISTA, ItemCount: items.length, ListItemEntityTypeFullName: 'SP.Data.GestorListItem', EffectiveBasePermissions: { High: '0', Low: String(admin ? 0x7FFFFFFF : 0x7) }, RootFolder: { ServerRelativeUrl: WEB + '/Lists/Gestor' } } });
  }
  if (resto.includes('siteusers')) return ful({ json: { value: [YO, OTRO].map(x => ({ Id: x.Id, Title: x.Title, Email: x.EMail, PrincipalType: 1 })) } });
  if (resto.includes('_vti_bin')) return ful({ json: { value: [] } });
  return ful({ status: 404, body: '' });
});
const URL_ = 'https://colabora.mdef.es' + WEB + '/Documentos%20compartidos/meta.html';
const vistos = async () => { await p.selectOption('#fquien', 'todos').catch(() => {}); await p.waitForTimeout(300); return [...new Set(await p.$$eval('.tarea[data-id]', n => n.map(x => Number(x.dataset.id))))].sort().join(','); };
const recargar = async () => { await p.click('#recargar'); await p.waitForTimeout(1500); };
const ajVisible = () => p.$eval('#tabs a[data-v="ajustes"]', a => getComputedStyle(a).display !== 'none');

// 1. Sin la lista de miembros: solo lo suyo
hayMiembros = false;
await p.goto(URL_); await p.waitForTimeout(1800);
// 17/11/2026: ya no ve lo que solo creó (el nº 1): lo asignado a él y lo de su departamento
comprueba('sin lista de miembros ve lo suyo como responsable y donde está implicado (no lo que solo creó)', (await vistos()) === '2,3', await vistos());
comprueba('cabecera con «x de y»', /2 de 6 asuntos/.test(await p.textContent('#estadoCarga')), await p.textContent('#estadoCarga'));
comprueba('lo explica en la bienvenida', /Ves los expedientes de los que eres responsable/.test(await p.textContent('.hero')));
comprueba('sin verlo todo no tiene el filtro de responsable', !(await p.$('#fresp')));
comprueba('no ve Ajustes', !(await ajVisible()));

// 2. Dado de alta en PRL
hayMiembros = true; filas = [{ Id: 1, Title: 'USUARIO DE PRUEBA', Persona: YO, Negociados: 'PRL', VeTodo: false }];
await recargar();
comprueba('con PRL ve también los de PRL (asignado o implicado)', (await vistos()) === '2,3,4,5', await vistos());
comprueba('la bienvenida nombra sus negociados', /y los de PRL/.test(await p.textContent('.hero')));
// 12/11/2026: en los filtros solo sus departamentos (Control total, todos)
comprueba('filtro de departamento solo con los suyos', (await p.$$eval('#fneg option', o => o.map(x => x.textContent))).join() === 'Todos,PRL', (await p.$$eval('#fneg option', o => o.map(x => x.textContent))).join());
// 3. Lo ve todo
filas[0].VeTodo = true; await recargar();
comprueba('«Lo ve todo» ve los 6', (await vistos()) === '1,2,3,4,5,6', await vistos());
// 4. Control total: todo, y Ajustes con el alta
filas = []; hayMiembros = false; admin = true; await recargar();
comprueba('Control total ve los 6', (await vistos()) === '1,2,3,4,5,6');
comprueba('Control total ve todos los departamentos en el filtro', (await p.$$eval('#fneg option', o => o.length)) > 3);
comprueba('Control total ve Ajustes', await ajVisible());
await p.click('#tabs a[data-v="ajustes"]'); await p.waitForTimeout(400);
comprueba('Ajustes ofrece crear la lista', !!(await p.$('[data-mmcrear]')));
await p.waitForSelector('[data-biblio]', { timeout: 5000 }).catch(() => 0);
comprueba('dice en qué biblioteca está y ofrece ocultarla', /biblioteca «aplicaciones», que se ve/.test(await p.textContent('#vista')) && !!(await p.$('[data-biblio="1"]')));
await p.click('[data-biblio="1"]'); await p.waitForTimeout(1200);
comprueba('biblioteca oculta (Hidden = true) y lo dice', biblioOculta && /está oculta/.test(await p.textContent('#vista')));
await p.click('[data-biblio="0"]'); await p.waitForTimeout(1200); comprueba('y se puede volver a mostrar', !biblioOculta);
// Cerrar la carpeta: la gente pasa a «solo abrir» (sin ver la carpeta); Control total no cambia
await p.waitForSelector('[data-bibliocerrar]', { timeout: 5000 }).catch(() => 0);
comprueba('avisa de que la carpeta se ve entera y ofrece cerrarla', /ve todo lo que hay dentro/.test(await p.textContent('#vista')) && !!(await p.$('[data-bibliocerrar]')));
await p.click('[data-bibliocerrar]'); await p.click('[data-bibliocerrar]'); await p.waitForTimeout(2500);
{ const r = id => (bAsig.find(a => a.id === id) || { roles: [] }).roles;
  comprueba('cerrada: permisos propios, Miembros y Usuarios del dominio solo abrir, Propietarios Control total', bUnica && JSON.stringify(r(4)) === '[1500]' && JSON.stringify(r(99)) === '[1500]' && JSON.stringify(r(3)) === '[1073741829]', JSON.stringify(bAsig));
  comprueba('nivel «META solo abrir» sin ver formularios ni vistas', rolCreado && rolCreado.BasePermissions.Low === String(0x1 | 0x20 | 0x10000 | 0x20000));
  comprueba('lo dice', /Carpeta cerrada/.test(await p.textContent('#vista'))); }
await p.click('[data-biblioabrir]'); await p.click('[data-biblioabrir]'); await p.waitForTimeout(1500);
comprueba('se puede volver a abrir (hereda del sitio)', !bUnica && /ve todo lo que hay dentro/.test(await p.textContent('#vista')));
posts.length = 0; await p.click('[data-mmcrear]'); await p.waitForTimeout(1500);
comprueba('crea la lista y sus 4 columnas (con «Pertenece a»)', posts.some(x => x.ruta === 'web/lists' && /META MIEMBROS/.test(x.cuerpo)) && posts.filter(x => x.ruta.includes('createfieldasxml')).length === 4 && posts.some(x => /Name=\\"Departamento/.test(x.cuerpo)));
comprueba('después muestra el alta', !!(await p.$('#mmPersona')));
// Alta sin elegir persona
await p.click('[data-mmguardar]'); await p.waitForTimeout(200);
comprueba('sin persona lo pide', /Elige la persona/.test(await p.textContent('#mmMsg')));
await p.fill('#mmPersona', 'OTRA'); await p.waitForTimeout(400);
await p.click('#mmSug [data-sug="0"]'); await p.waitForTimeout(500);
await p.click('[data-mmguardar]'); await p.waitForTimeout(200);
comprueba('sin departamento ni «lo ve todo» lo pide', /departamento al que pertenece/.test(await p.textContent('#mmMsg')));
// Solo se ofrecen células de MENSADEF; los nombres de esta prueba se añaden con el campo «Añadir otra célula»
comprueba('no ofrece negociados antiguos', !(await p.$('#mmNegs input[value="PRL"]')));
// 16/12/2026: «Pertenece a» (su departamento) y «Además ve» (otros)
await p.fill('#mmDep', 'Infraestructura'); await p.fill('#mmDepTxt', 'PRL'); await p.click('[data-mmdep]');
await p.click('[data-mmguardar]'); await p.waitForTimeout(1200);
comprueba('alta guardada (pertenece a Infraestructura y además ve PRL)', filas.length === 1 && filas[0].PersonaId === 20 && filas[0].Negociados === 'Infraestructura; PRL' && filas[0].Departamento === 'Infraestructura' && filas[0].VeTodo === false, JSON.stringify(filas[0] && { P: filas[0].PersonaId, N: filas[0].Negociados, D: filas[0].Departamento, T: filas[0].VeTodo }));
comprueba('sale en la tabla', /OTRA PERSONA.*Infraestructura.*PRL/.test((await p.textContent('#vista table.t')).replace(/\s+/g, ' ')));
// Del directorio (no está en el sitio): ensureuser
await p.fill('#mmPersona', 'NUEVA'); await p.waitForTimeout(900);
const sug = await p.$$eval('#mmSug [data-sug]', n => n.map(x => x.textContent));
comprueba('busca en el directorio', sug.some(x => /NUEVA PERSONA/.test(x)), sug.join(' | '));
await p.click('#mmSug [data-sug="0"]'); await p.waitForTimeout(600); await p.check('#mmTodo'); await p.click('[data-mmguardar]'); await p.waitForTimeout(1200);
comprueba('alta del directorio con «lo ve todo»', filas.some(f => f.PersonaId === 30 && f.VeTodo === true));
// Modificar
await p.click('[data-mmeditar="1"]'); await p.waitForTimeout(900);
comprueba('✎ baja al formulario y deja el cursor en «Pertenece a»', await p.evaluate(() => document.activeElement && document.activeElement.id === 'mmDep' && document.querySelector('#mmForm').getBoundingClientRect().top < innerHeight));
comprueba('modificar muestra su departamento y lo que además ve', await p.inputValue('#mmDep') === 'Infraestructura' && await p.isChecked('#mmNegs input[value="PRL"]'), JSON.stringify([await p.inputValue('#mmDep').catch(() => 'sin mmDep'), await p.$$eval('#mmNegs input', i => i.map(x => x.value + ':' + x.checked)), (await p.textContent('#vista h4').catch(() => ''))]));
await p.uncheck('#mmNegs input[value="PRL"]'); posts.length = 0; await p.click('[data-mmguardar]'); await p.waitForTimeout(1200);
comprueba('cambio guardado con MERGE', filas.find(f => f.Id === 1).Negociados === 'Infraestructura' && filas.find(f => f.Id === 1).Departamento === 'Infraestructura' && posts.some(x => /items\(1\)$/.test(x.ruta) && x.cab['x-http-method'] === 'MERGE'));
// Elegir a alguien ya dado de alta pasa a modificarlo (no duplica)
await p.fill('#mmPersona', 'OTRA'); await p.waitForTimeout(400); await p.click('#mmSug [data-sug="0"]'); await p.waitForTimeout(500);
comprueba('elegir a quien ya está pasa a modificarlo', /Modificar a OTRA PERSONA/.test(await p.textContent('#vista')));
await p.click('[data-mmcancelar]'); await p.waitForTimeout(200);
// Quitar con doble pulsación
await p.click('[data-mmquitar="1"]'); await p.waitForTimeout(150);
comprueba('quitar pide confirmación', /Pulsa otra vez/.test(await p.textContent('[data-mmquitar="1"]')) && filas.length === 2);
await p.click('[data-mmquitar="1"]'); await p.waitForTimeout(1200);
comprueba('quitado (a la papelera)', filas.length === 1 && !filas.some(f => f.Id === 1));
// 5. Sin Control total no puede escribir aunque fuerce
admin = false; await recargar();
comprueba('sin Control total vuelve a Tareas y no ve Ajustes', !(await ajVisible()) && !(await p.$('#mmPersona')));
// 6. Sin alta (con la lista de miembros creada): no ve nada y pide acceso
filas = filas.filter(f => f.PersonaId !== 7 && (!f.Persona || f.Persona.Id !== 7)); await recargar();
let t6 = (await p.textContent('#vista')).replace(/\s+/g, ' ');
comprueba('sin alta: no ve expedientes, ni pestañas, ni «Nuevo asunto» / «Desde correo»', /No tienes acceso a META/.test(t6) && !(await p.$('.tarea[data-id]')) && await p.isHidden('#tabs') && await p.isHidden('#nuevo') && await p.isHidden('#desdeCorreo'), t6.slice(0, 120));
comprueba('sin la lista de solicitudes también sale el formulario, como en Incidentes', !!(await p.$('[data-solpedir]')) && !!(await p.$('#solEmpleo')) && /No tienes acceso a META/.test(t6));
await p.selectOption('#solEmpleo', 'COMANDANTE'); await p.fill('#solTel', '600111222'); await p.fill('#solMotivo', 'Destino nuevo'); await p.check('#solDeps input >> nth=0'); correos.length = 0; await p.click('[data-solpedir]'); await p.waitForTimeout(1200);
comprueba('la solicitud llega por correo solo a asansen@et.mde.es', correos.some(c => /solicitud de acceso de USUARIO DE PRUEBA/.test(c.Subject) && JSON.stringify(c.To) === JSON.stringify({ results: ['asansen@et.mde.es'] }) && /COMANDANTE/.test(c.Body)) && /enviado por correo al responsable/.test(await p.textContent('#vista')));
await p.evaluate(() => { location.hash = '#importar=' + encodeURIComponent(JSON.stringify({ v: 1, origen: 'MENSADEF', id: 'X1', asunto: 'Intento desde SENDERO' })); }); await p.waitForTimeout(800);
comprueba('sin acceso tampoco se abre el alta desde SENDERO', !(await p.$('#dlg[open] #nCrear')));
// el administrador crea la lista de solicitudes
admin = true; await recargar(); await p.click('#tabs a[data-v="ajustes"]'); await p.waitForTimeout(400);
posts.length = 0; await p.click('[data-solcrear]'); await p.waitForTimeout(2000);
comprueba('crea la lista de solicitudes, sus 7 columnas, solo sus elementos y abierta a todos', posts.some(x => x.ruta === 'web/lists' && /META SOLICITUDES/.test(x.cuerpo)) && posts.filter(x => x.ruta.includes(SOL) && x.ruta.includes('createfieldasxml')).length === 7
  && posts.some(x => /breakroleinheritance/.test(x.ruta)) && posts.some(x => /addroleassignment\(principalid=99,roledefid=1073741827\)/.test(x.ruta)) && posts.some(x => /ReadSecurity/.test(x.cuerpo || '')));
// el usuario pide acceso
admin = false; await recargar(); t6 = (await p.textContent('#vista')).replace(/\s+/g, ' ');
comprueba('ofrece pedir acceso con los departamentos', /Solicitar acceso/.test(t6) && !!(await p.$('#solDeps input')), t6.slice(0, 100));
await p.click('[data-solpedir]'); await p.waitForTimeout(200); comprueba('pide todos los campos obligatorios y los marca', /Completa los campos obligatorios: empleo, teléfono, departamento, para qué/.test(await p.textContent('#solMsg')) && await p.$$eval('.falta', l => l.length) === 4);
await p.selectOption('#solEmpleo', 'COMANDANTE'); await p.fill('#solTel', '600111222'); await p.check('#solDeps input >> nth=0'); await p.fill('#solMotivo', 'Destino nuevo'); await p.click('[data-solpedir]'); await p.waitForTimeout(1200);
comprueba('solicitud guardada con empleo y teléfono', solicitudes.length === 1 && solicitudes[0].PersonaId === 7 && solicitudes[0].Estado === 'Pendiente' && !!solicitudes[0].Departamentos && solicitudes[0].Empleo === 'COMANDANTE' && solicitudes[0].Telefono === '600111222', JSON.stringify(solicitudes[0]));
comprueba('la fecha de la solicitud es válida', !/Invalid|NaN/.test(await p.textContent('#vista')) && /\d{2}\/\d{2}\/\d{4}/.test(await p.textContent('#vista')));
comprueba('luego ve que está PENDIENTE y su historial', /está PENDIENTE de revisión/.test(await p.textContent('#vista')) && /Tus solicitudes/.test(await p.textContent('#vista')));
// el administrador la ve y lo da de alta
admin = true; await recargar();
comprueba('aviso de solicitudes pendientes en la bienvenida', /1 solicitud de acceso pendiente/.test(await p.textContent('.hero')));
await p.click('#tabs a[data-v="ajustes"]'); await p.waitForTimeout(400);
comprueba('la solicitud sale en Ajustes', /USUARIO DE PRUEBA/.test(await p.textContent('#vista table.t:last-of-type')));
await p.click('[data-solalta="1"]'); await p.waitForTimeout(1500);
comprueba('dado de alta en su departamento y solicitud aprobada', filas.some(f => f.PersonaId === 7 && f.Negociados === solicitudes[0].Departamentos) && solicitudes[0].Estado === 'Aprobada');
comprueba('al aprobar, el departamento pedido queda como «Pertenece a»', filas.some(f => f.PersonaId === 7 && f.Departamento === solicitudes[0].Departamentos.split(';')[0].trim()), JSON.stringify(filas.find(f => f.PersonaId === 7)));
await recargar(); await p.click('#tabs a[data-v="ajustes"]'); await p.waitForTimeout(400);
{ const tx = await p.textContent('#vista'); comprueba('Accesos muestra «Pertenece a» y «Además ve»', /Pertenece a/.test(tx) && /Además ve/.test(tx)); }
await p.check('#mmAgrupar'); await p.dispatchEvent('#mmAgrupar', 'change'); await p.waitForTimeout(300);
comprueba('se puede agrupar por departamento', (await p.$$eval('#vista table.t th[colspan="5"]', t => t.map(x => x.textContent))).some(x => /· \d+$/.test(x)));
await p.uncheck('#mmAgrupar'); await p.dispatchEvent('#mmAgrupar', 'change'); await p.waitForTimeout(200);
comprueba('correo de acceso concedido', correos.some(c => /acceso concedido/.test(c.Subject)));
admin = false; await recargar(); comprueba('ya entra en META', !(await p.isHidden('#tabs')) && !/No tienes acceso a META/.test(await p.textContent('#vista')));
{ await p.click('#nuevo').catch(() => {}); await p.waitForTimeout(500);
  const d = await p.$eval('#fNuevo [name=NegociadoAsignado]', e => [e.value, e.readOnly]).catch(() => ['', false]);
  comprueba('al dar de alta, el departamento asignado es el suyo y no se cambia', d[0] === solicitudes[0].Departamentos.split(';')[0].trim() && d[1] === true, JSON.stringify(d));
  await p.click('#dlg [data-cerrar]').catch(() => {}); }
// denegar: otra solicitud
filas = filas.filter(f => f.PersonaId !== 7); await recargar(); await p.selectOption('#solEmpleo', 'COMANDANTE'); await p.fill('#solTel', '600111222'); await p.fill('#solMotivo', 'Otra vez'); await p.check('#solDeps input >> nth=0'); await p.click('[data-solpedir]'); await p.waitForTimeout(1000);
admin = true; await recargar(); await p.click('#tabs a[data-v="ajustes"]'); await p.waitForTimeout(400);
p.once('dialog', d => d.accept('No corresponde a la sección')); await p.click('[data-soldeny="2"]'); await p.waitForTimeout(1200);
comprueba('denegada con motivo y correo', solicitudes[1].Estado === 'Denegada' && solicitudes[1].Respuesta === 'No corresponde a la sección' && correos.some(c => /denegada/.test(c.Subject)));
admin = false; await recargar(); comprueba('el usuario ve el motivo y puede pedir otra vez', /se denegó: «No corresponde a la sección»/.test(await p.textContent('#vista')) && !!(await p.$('[data-solpedir]')));
const entrar = async () => { await p.reload(); await p.waitForTimeout(1800); };
// Aviso directo al administrador (17/11/2026): deja su cuenta en la descripción de la lista y el aviso va a esa cuenta
yoCorreo = 'asansen@et.mde.es'; admin = true; await entrar(); await p.waitForTimeout(800); yoCorreo = 'usuario@et.mde.es'; admin = false;
comprueba('el administrador deja su cuenta en la descripción de «META SOLICITUDES»', solDesc === 'Aviso de solicitudes a: asansen@et.mde.es=i:0#.w|et\\usuario', JSON.stringify(solDesc));
const pedir = async (m) => { await entrar(); await p.selectOption('#solEmpleo', 'COMANDANTE'); await p.fill('#solTel', '600111222'); await p.fill('#solMotivo', m); await p.check('#solDeps input >> nth=0'); await p.click('[data-solpedir]'); await p.waitForTimeout(1500); };
soloCuentasM = true; correos.length = 0; await pedir('Con la cuenta');
comprueba('con Colabora que solo acepta cuentas, el aviso llega a la cuenta del administrador', correos.some(c => JSON.stringify(c.To.results) === JSON.stringify(['i:0#.w|et\\usuario'])) && /Se ha avisado por correo/.test(await p.textContent('#vista')), JSON.stringify(correos.map(c => c.To)));
solicitudes.forEach(f => { if (f.Estado === 'Pendiente') f.Estado = 'Denegada'; }); sinEnvio = true; await pedir('Sin poder enviar');
const outl = await p.$$eval('#vista a[href^="mailto:"]', a => a.map(x => x.textContent + ' ' + x.getAttribute('href').slice(0, 40)));
comprueba('si Colabora no deja enviar, «Falta un paso» y botón de Outlook a asansen', /Falta un paso: avisa al administrador/.test(await p.textContent('#vista')) && outl.some(x => /Avisar al administrador desde Outlook mailto:asansen%40et\.mde\.es/.test(x)), outl.join(' | '));
await entrar(); comprueba('al volver a entrar, con la solicitud pendiente, sigue el botón de Outlook', /No te contestan/.test(await p.textContent('#vista')) && !!(await p.$('#vista a[href^="mailto:asansen"]')));
sinEnvio = false; soloCuentasM = false; solicitudes.forEach(f => { if (f.Estado === 'Pendiente') f.Estado = 'Denegada'; });
// Ficha con «✕ Cerrar» (arriba y al final) y formulario con «Crear tarea» (16/11/2026)
admin = true; await recargar(); await p.click('#tabs a[data-v="nlt"]').catch(() => {}); await p.waitForTimeout(300);
await p.evaluate(() => { const t = document.querySelector('.tarea[data-id]'); t && t.click(); }); await p.waitForTimeout(800);
const cerrarFicha = await p.$$eval('#dlg button[data-cerrar]', n => n.map(x => x.textContent.trim() + (x.classList.contains('cerrarficha') ? ' (rojo)' : '') + (x.closest('.dh') ? ' [arriba]' : '')));
comprueba('«✕ Cerrar ficha» arriba en rojo y otro al final', cerrarFicha.length === 2 && cerrarFicha.every(x => /Cerrar ficha \(rojo\)/.test(x)) && /\[arriba\]/.test(cerrarFicha[0]), cerrarFicha.join(' | '));
comprueba('el estado dice «pulse para cambiar de estado»', /Estado \(pulse para cambiar de estado\)/.test(await p.textContent('#dlg .pasos.elegir')));
comprueba('con Control total sí está el filtro de responsable', !!(await p.$('#fresp')));
{ const [imp] = await Promise.all([p.context().waitForEvent('page'), p.click('#dlg .dh [data-fichaimp]')]); await imp.waitForLoadState(); await imp.waitForTimeout(800);
  const txt = (await imp.textContent('body')).replace(/\s+/g, ' ');
  comprueba('«🖨 Imprimir» saca la ficha completa', /META · Gestión de expedientes MENSADEF/.test(txt) && /Expediente nº \d+/.test(txt) && /Situación/.test(txt) && /En curso|Terminada/.test(txt) && /Descripción del asunto/.test(txt) && /Responsable de la información/.test(txt), txt.slice(0, 120));
  await imp.close(); }
comprueba('la pantalla principal ocupa todo el ancho', await p.evaluate(() => { const m = document.querySelector('main'); return m.getBoundingClientRect().width > window.innerWidth * 0.9; }));
await p.evaluate(() => { const b = [...document.querySelectorAll('#dlg button[data-cerrar]')].pop(); b.click(); }); await p.waitForTimeout(300);
comprueba('«Cerrar» del final cierra la ficha', !(await p.evaluate(() => document.querySelector('#dlg').open)));
await p.click('#nuevo'); await p.waitForTimeout(600);
comprueba('el formulario dice «Crear tarea»', (await p.textContent('#nCrear')).trim() === 'Crear tarea', await p.textContent('#nCrear'));
await p.evaluate(() => document.querySelector('#dlg').close());
comprueba('errores de página', errs.length === 0, JSON.stringify(errs));
await b.close();
console.log(ok ? 'TODO BIEN' : 'HAY FALLOS');
process.exit(ok ? 0 : 1);
