// Prueba de meseins.html contra un SharePoint simulado (datos inventados), en formato ligero y verbose.
// Uso: node meseins/pruebas/simulacion.mjs    ·  MES_HTML=meseins/colabora/meseins.html para la copia protegida  ·  PROXY=1 filtro de la red
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const fs = require('fs');
const html = fs.readFileSync(process.env.MES_HTML || new URL('../meseins.html', import.meta.url), 'utf8');
const O = 'https://colabora.mdef.es', WEB = '/et/jige/colaborativo', PAGINA = O + WEB + '/Documentos%20compartidos/meseins.html';
let fallos = 0;
const todosCorreos = [];
const ok = (c, m, det) => { if (!c) fallos++; console.log((c ? '  ✔ ' : '  ✘ ') + m + (!c && det !== undefined ? ' → ' + String(det).slice(0, 400) : '')); };

// ---------- Personas y grupos ----------
const GENTE = {
  1: { Id: 1, Title: 'ADMINISTRADOR', EMail: 'asansen@et.mde.es', Name: 'i:0#.w|et\\asansen' },
  10: { Id: 10, Title: 'JEFE UNIDAD X', EMail: 'jefex@et.mde.es', Name: 'i:0#.w|et\\jefex' },
  11: { Id: 11, Title: 'JEFE BASE NORTE', EMail: 'jefen@et.mde.es', Name: 'i:0#.w|et\\jefen' },
  20: { Id: 20, Title: 'NEGOCIADO SUR', EMail: 'sur1@et.mde.es', Name: 'i:0#.w|et\\sur1' },
  21: { Id: 21, Title: 'NEGOCIADO NORTE', EMail: 'nor1@et.mde.es', Name: 'i:0#.w|et\\nor1' },
  30: { Id: 30, Title: 'ANALISTA IGE', EMail: 'ige1@et.mde.es', Name: 'i:0#.w|et\\ige1' },
  40: { Id: 40, Title: 'SIN ACCESO', EMail: 'nadie@et.mde.es', Name: 'i:0#.w|et\\nadie' },
  31: { Id: 31, Title: 'ANALISTA DIACU', EMail: 'diacu1@et.mde.es', Name: 'i:0#.w|et\\diacu1' },
  12: { Id: 12, Title: 'COMPAÑERO X', EMail: 'compx@et.mde.es', Name: 'i:0#.w|et\\compx' },
  13: { Id: 13, Title: 'SIN UNIDAD', EMail: 'sinuni@et.mde.es', Name: 'i:0#.w|et\\sinuni' },
  22: { Id: 22, Title: 'RESPONSABLE INCIDENTES SUR', EMail: 'rsur@et.mde.es', Name: 'i:0#.w|et\\rsur' }
};
const OCULTOS = new Set(), CLAVE = [], NEGADO = [];
const ROLSB = {};
const GRUPOS = { SEGURIDAD_SUIGESUR: [20], SEGURIDAD_SUIGENOR: [21], SEGURIDAD_IGE: [30], MESEINS_UNIDADES: [10, 11, 12, 13] };
const quien = id => GENTE[id] || { Id: id, Title: 'USUARIO ' + id, EMail: 'u' + id + '@et.mde.es', Name: 'i:0#.w|et\\u' + id };
const persona = id => id ? { Id: id, Title: quien(id).Title, EMail: quien(id).EMail } : null;

// ---------- Listas ----------
let L, correos;
const nuevaLista = (titulo, campos, items) => ({ titulo, campos: ['Title'].concat(campos || []).map(n => typeof n === 'string' ? { InternalName: n, TypeAsString: 'Text' } : n), items: items || [], n: (items || []).length,
  info: { Id: 'g' + Math.random().toString(16).slice(2), Title: titulo, ListItemEntityTypeFullName: 'SP.Data.' + titulo.replace(/\W/g, '') + 'ListItem', Description: 'Lista común', ReadSecurity: 2, WriteSecurity: 2 } });
function servidor() {
  correos = [];
  L = {
    M1N: nuevaLista('M1N', [], [{ Id: 1, Title: 'IGE' }, { Id: 2, Title: 'MCANA' }]),
    M2N: nuevaLista('M2N', ['ID_M1NId'], [{ Id: 1, Title: 'SUIGESUR', ID_M1NId: 1 }, { Id: 2, Title: 'SUIGENOR', ID_M1NId: 1 }, { Id: 3, Title: 'OFICINA X', ID_M1NId: 1 }]),
    M3N: nuevaLista('M3N', ['M1NId', 'M2NId'], [{ Id: 1, Title: 'ACUARTELAMIENTO X', M1NId: 1, M2NId: 1 }, { Id: 2, Title: 'BASE SUR DOS', M1NId: 1, M2NId: 1 }, { Id: 3, Title: 'BASE NORTE', M1NId: 1, M2NId: 2 }]),
    // Responsables de Incidentes (mismo sitio): se usan si la aplicación no tiene los suyos
    'INCIDENTES RESPONSABLES': nuevaLista('INCIDENTES RESPONSABLES', ['Responsables', 'Correos'], [{ Id: 1, Title: 'SUIGESUR', ResponsablesId: { results: [22] }, Correos: '' }]),
    'SOLICITUDES ACCESO APLICACIONES': nuevaLista('SOLICITUDES ACCESO APLICACIONES', ['Solicitante', 'Correo', 'Empleo', 'MandoSegundo', 'Unidad', 'Telefono', 'Papel', 'Motivo', 'Aplicacion', 'EstadoSolicitud', 'GrupoAsignado', 'Resolucion', 'ResueltoPor', 'FechaResolucion'])
  };
}
const lista = n => L[Object.keys(L).find(k => k.toLowerCase() === String(n).toLowerCase())];
// Evalúa un $filter sencillo: or/and de «(Campo eq valor)» y «substringof('x',Campo)»
function cumple(it, f) {
  if (!f) return true;
  return f.split(/\)\s+or\s+\(/).some(parte => {
    const p = parte.replace(/^\(+|\)+$/g, '');
    return p.split(/\)\s+and\s+\(/).every(c => {
      const m = c.match(/^\(?(\w+)(?:\/Id)? eq (?:'([^']*)'|(\d+))\)?$/);
      if (m) return String(it[m[1]] == null ? '' : it[m[1]]) === (m[2] !== undefined ? m[2] : m[3]);
      return true;
    });
  });
}
function expandir(it) {
  const o = { ...it };
  ['Author', 'Editor', 'ResponsableDeLaInformacion', 'Solicitante', 'ResueltoPor'].forEach(k => { if (it[k + 'Id']) o[k] = persona(it[k + 'Id']); });
  if (it.RESPCONTRATOId) o.RESPCONTRATO = (it.RESPCONTRATOId.results || it.RESPCONTRATOId).map(id => persona(id));
  if (it.ResponsablesId) o.Responsables = (it.ResponsablesId.results || it.ResponsablesId).map(id => ({ ...persona(id), Name: quien(id).Name }));
  return o;
}

async function abrir(b, yoId, opc) {
  const verbose = opc.verbose, ctx = await b.newContext(), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.accept());
  const admin = !!opc.admin;
  await ctx.route(O + '/**', async r => {
    const req = r.request(), u = decodeURIComponent(req.url()), metodo = req.method();
    if (!u.includes('/_api/')) return r.fulfill({ body: process.env.PROXY ? html.replace(/<\/head>/gi, '<script>/*filtro*/</script></head>') : html, contentType: 'text/html' });
    const resto = u.split('/_api/')[1]; if (process.env.DEPURAR && /fields|lists'$|web\/lists$/.test(resto)) console.log('PET', metodo, resto.slice(0, 120));
    const acc = req.headers().accept || '';
    if (verbose && metodo === 'GET' && acc.includes('nometadata')) return r.fulfill({ status: 406, body: '' });
    const J = (x, st) => r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(acc.includes('verbose') ? { d: Array.isArray(x) ? { results: x } : x } : Array.isArray(x) ? { value: x } : x) });
    const NO = m => r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: { message: { value: m || 'List does not exist.' } } }) });
    const ERR = (st, m) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify({ error: { message: { value: m } } }) });
    const perm = { Low: String(admin ? 0x2000000 | 0x800 | 0xff : opc.disenio ? 0x800 | 0xff : 0x7), High: '0' };
    const lg = resto.match(/^web\/lists\(guid'([^']+)'\)$/);
    if (lg && metodo === 'POST') { const Lg = Object.values(L).find(x => x.info.Id === lg[1]); if (!Lg) return NO(); Object.assign(Lg.info, { Hidden: JSON.parse(r.request().postData()).Hidden }); return r.fulfill({ status: 204, body: '' }); }
    const lm = resto.match(/^web\/lists\/getbytitle\('([^']+)'\)(.*)$/), Lx = lm && lista(lm[1]), sub = lm ? lm[2] : '';
    const gNom = Object.keys(GRUPOS), puede = X => admin || !X || !X.propios || (X.roles || []).some(([pid]) => pid === yoId || (gNom[pid - 100] && GRUPOS[gNom[pid - 100]].includes(yoId)));
    if (Lx && !puede(Lx)) { NEGADO.push(Lx.titulo + ' · ' + yoId); return ERR(403, 'Acceso denegado. No tiene permiso para obtener acceso a este recurso.'); }
    if (metodo === 'POST') {
      let c = {}; try { c = JSON.parse(req.postData() || '{}'); } catch (e) { c = {}; }
      if (resto === 'contextinfo') return J({ GetContextWebInformation: { FormDigestValue: 'D', FormDigestTimeoutSeconds: 1800 } });
      if (resto.startsWith('SP.Utilities.Utility.SendEmail')) {
        const pr = c.properties, dest = [pr.To, pr.CC, pr.BCC].flatMap(x => x ? x.results : []);
        if (dest.some(x => /@/.test(x))) return ERR(400, 'No se puede enviar el correo electrónico. Asegúrese de que tenga un destinatario válido.');
        todosCorreos.push({ asunto: pr.Subject, cuerpo: pr.Body }); correos.push({ to: pr.To.results, cc: (pr.CC || { results: [] }).results, asunto: pr.Subject, cuerpo: pr.Body }); return J({});
      }
      if (resto === 'web/ensureuser') { const pe = Object.values(GENTE).find(x => x.EMail === String(c.logonName).toLowerCase() || x.Name === c.logonName); return pe ? J({ Id: pe.Id, Title: pe.Title, Email: pe.EMail, LoginName: pe.Name }) : ERR(404, 'no'); }
      if (resto === 'web/roledefinitions') { if (!admin) return ERR(403, 'Acceso denegado.'); ROLSB.creado = { Id: 1073741930, Name: c.Name, Low: c.BasePermissions.Low }; return J(ROLSB.creado, 201); }
      if (resto === 'web/lists') { if (!admin) return ERR(403, 'Acceso denegado.'); L[c.Title] = nuevaLista(c.Title, []); return J({ Title: c.Title }, 201); }
      if (lm) {
        if (!Lx) return NO();
        const br = sub.match(/^\/breakroleinheritance\(copyRoleAssignments=(true|false)/); if (br) { Lx.unica = true; if (br[1] === 'false') { Lx.propios = true; Lx.roles = []; } return J({}); }
        const rr = sub.match(/^\/roleassignments\/removeroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/); if (rr) { Lx.roles = (Lx.roles || []).filter(([x, y]) => !(x === +rr[1] && y === +rr[2])); return J({}); }
        const ra = sub.match(/^\/roleassignments\/addroleassignment\(principalid=(\d+),roledefid=(\d+)\)$/); if (ra) { (Lx.roles = Lx.roles || []).push([+ra[1], +ra[2]]); return J({}); }
        const av = sub.match(/^\/DefaultView\/ViewFields\/addviewfield\('([^']+)'\)$/); if (av) { (Lx.vista = Lx.vista || []).push(av[1]); return J({}); }
        if (/\/fields\/createfieldasxml$/.test(sub)) { if (!admin) return ERR(403, 'Acceso denegado.'); const x = c.parameters.SchemaXml, nm = x.match(/Name="([^"]+)"/)[1]; Lx.campos.push({ InternalName: /^[A-Za-z]{1,3}\d+$/.test(nm) ? '_x' + nm.charCodeAt(0).toString(16).padStart(4, '0') + '_' + nm.slice(1) : nm, TypeAsString: x.match(/Type="([^"]+)"/)[1] }); return J({}); }
        { const aa = sub.match(/^\/items\((\d+)\)\/AttachmentFiles\/add\(FileName='([^']+)'\)/); if (aa) { ((Lx.adj = Lx.adj || {})[aa[1]] = Lx.adj[aa[1]] || []).push(decodeURIComponent(aa[2])); const it = Lx.items.find(x => x.Id === +aa[1]); if (it) it.Attachments = true; return J({}); } }
        const rc = sub.match(/^\/items\((\d+)\)\/recycle\(\)$/); if (rc) { if (!admin) return ERR(403, 'Acceso denegado.'); Lx.items = Lx.items.filter(x => x.Id !== +rc[1]); return J({}); }
        if (sub === '' ) { Object.assign(Lx.info, c); delete Lx.info.__metadata; return r.fulfill({ status: 204, body: '' }); }
        const mi = sub.match(/^\/items\((\d+)\)$/); delete c.__metadata;
        for (const k of Object.keys(c)) { const base = k.replace(/Id$/, ''); if (!Lx.campos.some(f => f.InternalName === k || f.InternalName === base)) return ERR(400, "The property '" + k + "' does not exist on type '" + Lx.info.ListItemEntityTypeFullName + "'."); }
        if (mi) { const it = Lx.items.find(x => x.Id === +mi[1]); if (!it) return NO('Item does not exist.'); Object.assign(it, c, { Modified: new Date(Date.now() + 1000 * (++Lx.m || (Lx.m = 1))).toISOString(), EditorId: yoId }); return r.fulfill({ status: 204, body: '' }); }
        if (sub === '/items') { const it = { Id: ++Lx.n, ...c, Created: new Date().toISOString(), Modified: new Date().toISOString(), AuthorId: yoId, EditorId: yoId }; Lx.items.push(it); return J({ Id: it.Id, ID: it.Id }, 201); }
      }
      const gm = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)\/users$/);
      if (gm) { const pe = Object.values(GENTE).find(x => x.Name === c.LoginName); if (pe) (GRUPOS[gm[1]] = GRUPOS[gm[1]] || []).push(pe.Id); return J({}); }
      if (resto === 'web/sitegroups') { GRUPOS[c.Title] = []; if (c.OnlyAllowMembersViewMembership !== false) OCULTOS.add(c.Title); else OCULTOS.delete(c.Title); return J({ Id: 900, Title: c.Title }); }
      { const gv = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)$/); if (gv) { if (!admin) return ERR(403, 'Acceso denegado.'); if (c.OnlyAllowMembersViewMembership === false) OCULTOS.delete(gv[1]); return r.fulfill({ status: 204, body: '' }); } }
      return J({});
    }
    // ---------- GET ----------
    if (resto.startsWith('web/currentuser/groups')) return J(Object.keys(GRUPOS).filter(g => GRUPOS[g].includes(yoId)).map((g, i) => ({ Id: 100 + i, Title: g })));
    if (resto.startsWith('web/currentuser')) { const pe = quien(yoId); return J({ Id: pe.Id, Title: pe.Title, Email: pe.EMail, LoginName: pe.Name }); }
    if (resto.startsWith('web/EffectiveBasePermissions')) return J(acc.includes('verbose') ? { EffectiveBasePermissions: perm } : perm);
    { const gn = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)(\?|$)/); if (gn) return GRUPOS[gn[1]] ? J({ Id: 500 + Object.keys(GRUPOS).indexOf(gn[1]), Title: gn[1], OnlyAllowMembersViewMembership: OCULTOS.has(gn[1]) }) : NO('Group cannot be found.'); }
    const gu = resto.match(/^web\/sitegroups\/getbyname\('([^']+)'\)\/users/);
    if (gu && OCULTOS.has(gu[1]) && !admin && !GRUPOS[gu[1]].includes(yoId)) { CLAVE.push(gu[1]); return r.fulfill({ status: 401, body: '' }); }
    if (gu) return GRUPOS[gu[1]] ? J(GRUPOS[gu[1]].map(id => ({ Id: id, Title: quien(id).Title, Email: quien(id).EMail, LoginName: quien(id).Name }))) : NO('Group cannot be found.');
    if (resto.startsWith('web/sitegroups')) return J(Object.keys(GRUPOS).map((g, i) => ({ Id: 100 + i, Title: g })));
    if (resto.startsWith('web/siteusers')) { const f = (u.match(/Email eq '([^']+)'/) || [])[1]; return J(Object.values(GENTE).filter(x => !f || x.EMail === f).map(x => ({ Id: x.Id, Title: x.Title, Email: x.EMail, LoginName: x.Name }))); }
    const gb = resto.match(/^web\/getuserbyid\((\d+)\)/); if (gb) { const pe = quien(+gb[1]); return J({ Id: pe.Id, Title: pe.Title, Email: pe.EMail, LoginName: pe.Name }); }
    if (lm) {
      if (!Lx) return NO();
      if (sub === '/DefaultView/ViewFields') return J({ Items: acc.includes('verbose') ? { results: Lx.vista || [] } : (Lx.vista || []) });
      if (sub.startsWith('/fields')) return J(Lx.campos.map(f => ({ InternalName: f.InternalName, Title: f.InternalName, TypeAsString: f.TypeAsString, Choices: [] })));
      if (sub.startsWith('/roleassignments')) return J((Lx.roles || []).map(([pid, rid]) => ({ PrincipalId: pid, Member: { Id: pid }, RoleDefinitionBindings: [{ Id: rid, RoleTypeKind: rid === 1073741827 ? 3 : rid === 1073741829 ? 5 : 0, Name: rid === 1073741930 ? 'Colaborar sin eliminar' : rid === 1073741827 ? 'Colaborar' : 'Otro' }], Member: { Id: pid, Title: pid === 99 ? 'Propietarios Colaborativo' : (Object.keys(GRUPOS)[pid - 100] || ('Usuario ' + pid)), LoginName: '' } })));
      const ad = sub.match(/^\/items\((\d+)\)\/AttachmentFiles/); if (ad) return J(((Lx.adj || {})[ad[1]] || []).map(n => ({ FileName: n, ServerRelativeUrl: WEB + '/Lists/x/Attachments/' + ad[1] + '/' + n })));
      const mi = sub.match(/^\/items\((\d+)\)/);
      if (mi) { const it = Lx.items.find(x => x.Id === +mi[1]); if (!it) return NO('Item does not exist.'); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ d: { __metadata: { etag: '"' + it.Modified + '"' }, ...expandir(it) } }) }); }
      if (sub.startsWith('/items')) {
        const f = decodeURIComponent((u.match(/\$filter=([^&]*)/) || [])[1] || '');
        // Solo devuelve columnas existentes (como SharePoint: una columna que no existe da 400)
        const selq = decodeURIComponent((u.match(/\$select=([^&]*)/) || [])[1] || '').split(',').filter(Boolean);
        const malo = selq.map(x => x.split('/')[0]).find(x => !['Id', 'ID', 'Title', 'Created', 'Modified', 'Attachments', 'Author', 'Editor', 'AuthorId', 'EditorId'].includes(x) && !Lx.campos.some(c => c.InternalName === x || c.InternalName + 'Id' === x));
        if (malo) return ERR(400, "The field or property '" + malo + "' does not exist.");
        return J(Lx.items.filter(it => cumple(it, f)).map(expandir));
      }
      return J({ ...Lx.info, HasUniqueRoleAssignments: !!Lx.unica, EffectiveBasePermissions: perm, RootFolder: { ServerRelativeUrl: WEB + '/Lists/' + Lx.titulo } });
    }
    if (resto.includes('GetFileByServerRelativeUrl')) return J({ Id: 'lib', Title: 'Documentos compartidos', Hidden: false, BaseTemplate: 101 });
    if (resto.startsWith('web/roleassignments')) return J([]);
    if (resto.startsWith('web/AssociatedOwnerGroup')) return J({ Id: 99, Title: 'Propietarios Colaborativo' });
    if (resto.startsWith('web/roledefinitions/getbyname')) return ROLSB.creado ? J(ROLSB.creado) : ERR(404, 'No existe.');
    if (resto.startsWith('web/roledefinitions/getbytype(5)')) return J({ Id: 1073741829 });
    if (resto.startsWith('web/roledefinitions')) return J({ Id: 1073741827 });
    if (resto.startsWith('SP.UserProfiles')) return J({ DisplayName: quien(yoId).Title, UserProfileProperties: [] });
    if (resto.startsWith('web')) return J({ Url: O + WEB, Title: 'Colaborativo' });
    return J([]);
  });
  await p.goto(PAGINA); await p.waitForTimeout(1500);
  return { b: ctx, p, errs };
}
const texto = async p => (await p.textContent('body')).replace(/\s+/g, ' ');
// El menú enseña solo las pestañas del bloque elegido: si la pestaña está en otro bloque, se pulsa antes su bloque
// 28/12/2026: «＋ Nuevo parte» / «＋ Nueva necesidad» están en la fila del bloque activo (si el bloque no tiene, el de partes)
const nuevo = async (p) => {
  const b = await p.$('#tabs .gtabs:not([hidden]) .gnuevo');
  if (b) return b.click();
  await p.click('#tabs [data-gsel="inc"]'); await p.waitForTimeout(300); return p.click('#nuevo');
};
const tab = async (p, v) => {
  const g = await p.evaluate(v => { const a = document.querySelector('#tabs a[data-v="' + v + '"]'), box = a && a.closest('.gtabs'); return box && box.hidden ? box.dataset.g : null; }, v);
  if (g) { await p.click('#tabs [data-gsel="' + g + '"]'); await p.waitForTimeout(300); }
  await p.click('#tabs a[data-v="' + v + '"]'); await p.waitForTimeout(400);
};
const partes = () => (lista('MESEINS PARTES') || { items: [] }).items;
const contratosL = () => (lista('MESEINS CONTRATOS') || { items: [] }).items;
const cerrarDlg = async p => { await p.evaluate(() => { const d = document.querySelector('#dlg'); if (d.open) d.close(); }); await p.waitForTimeout(300); };
const abrirSol = async (p, id) => { await p.evaluate(i => { const e = document.querySelector('.inc[data-id="' + i + '"]'); if (e) e.click(); }, id); await p.waitForTimeout(900); };
const manana = () => { const d = new Date(Date.now() + 86400000); return d.toISOString().slice(0, 10) + 'T09:00'; };

const loc = ms => { const d = new Date(ms); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const descarga = async (p, accion) => { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), accion()]); return require('fs').readFileSync(await dl.path()); };
const elige = async (p, sel, etiqueta) => { await p.selectOption(sel, { label: etiqueta }); await p.waitForTimeout(150); };

async function escenario(verbose) {
  const tag = '[' + (verbose ? 'verbose' : 'ligero') + '] ';
  console.log('\n== ' + (verbose ? 'SharePoint 2013 (verbose)' : 'JSON ligero') + ' ==');
  servidor(); delete GRUPOS.DIACU_MESEINS;
  const b = await chromium.launch();
  // 1. El administrador prepara la aplicación, la lista de contratos, el acuerdo marco y el contrato basado de SUIGESUR
  let { b: c, p, errs } = await abrir(b, 1, { verbose, admin: true });
  ok(/Preparar la aplicación en Colabora/.test(await texto(p)), tag + 'sin la lista, el administrador ve «Preparar la aplicación»');
  await p.click('[data-preparar]'); await p.waitForTimeout(3000);
  const LP = lista('MESEINS PARTES');
  ok(LP && LP.campos.length >= 48 && LP.campos.some(f => f.InternalName === 'RECLAMACIONES') && !LP.campos.some(f => /^_x/.test(f.InternalName)), tag + 'crea la lista de partes con sus columnas (ninguna con nombre de celda de Excel)', LP && LP.campos.length);
  await tab(p, 'contratos'); await p.waitForTimeout(800);
  ok(/Crear la lista de contratos/.test(await texto(p)), tag + 'Contratos: ofrece crear la lista de contratos');
  await p.click('[data-contcrear]'); await p.waitForTimeout(2500);
  const LC = lista('MESEINS CONTRATOS');
  ok(LC && LC.campos.some(f => f.InternalName === 'HRESPUESTA') && LC.campos.some(f => f.InternalName === 'CORREOEMPRESA'), tag + 'crea la lista de contratos con sus columnas', LC && LC.campos.length);
  await p.click('[data-contnuevo]'); await p.waitForTimeout(400);
  await p.selectOption('#fCont [name=TIPOCONTRATO]', 'ACUERDO MARCO'); await p.fill('#fCont [name=Title]', 'Acuerdo marco MESEINS ET'); await p.fill('#fCont [name=EXPEDIENTE]', 'AM-2026/01');
  await p.fill('#fCont [name=EMPRESA]', 'SECURITAS'); await p.fill('#fCont [name=INICIO]', '2026-01-01'); await p.fill('#fCont [name=FIN]', '2027-12-31');
  await p.fill('#fCont [name=HRESPUESTA]', '8'); await p.fill('#fCont [name=HSOLUCION]', '48'); await p.fill('#fCont [name=HRESPCRITICA]', '4'); await p.fill('#fCont [name=HSOLCRITICA]', '24');
  await p.fill('#fCont [name=IMPORTEHORA]', '50'); await p.fill('#fCont [name=CORREOEMPRESA]', 'tecnico@empresa.es'); await p.fill('#fCont [name=PENALIZACIONES]', 'Cláusula 12: 50 € por hora de retraso.');
  await p.click('[data-contguardar]'); await p.waitForTimeout(1500);
  await p.click('[data-contnuevo]'); await p.waitForTimeout(400);
  await p.selectOption('#fCont [name=TIPOCONTRATO]', 'CONTRATO BASADO'); await p.fill('#fCont [name=Title]', 'Basado SUIGESUR'); await p.fill('#fCont [name=EXPEDIENTE]', 'CB-SUR-2026');
  await p.fill('#fCont [name=EMPRESA]', 'SECURITAS'); await elige(p, '#fCont [name=MARCOID]', 'Acuerdo marco MESEINS ET · SECURITAS'); await p.selectOption('#fCont [name=SUIGES]', 'SUIGESUR');
  await p.fill('#fCont [name=INICIO]', '2026-01-01'); await p.fill('#fCont [name=FIN]', '2027-12-31');
  await p.click('[data-contguardar]'); await p.waitForTimeout(1500);
  const cs = contratosL();
  ok(cs.length === 2 && cs[1].MARCOID === cs[0].Id && cs[1].SUIGES === 'SUIGESUR' && cs[0].HRESPCRITICA === 4, tag + 'registra el acuerdo marco (IGE) y el contrato basado de SUIGESUR que depende de él', JSON.stringify(cs.map(x => [x.Title, x.MARCOID, x.SUIGES])));
  ok(/respuesta 8 h · solución 48 h/.test(await p.innerText('#vista')), tag + 'el basado sin plazos toma los del acuerdo marco', (await p.innerText('#vista')).match(/Plazos[^\n]*/g));
  await tab(p, 'accesos'); await p.waitForTimeout(1500);
  const ta = (await p.innerText('#vista')).replace(/\s+/g, ' ');
  ok(/Crear el grupo «DIACU_MESEINS»/.test(ta) && /Listas de la aplicación/.test(ta) && /MESEINS CONTRATOS/.test(ta) && /Ocultar la biblioteca/.test(ta) && !/SINTSEG/.test(ta), tag + 'Accesos: grupo DIACU_MESEINS, ocultar biblioteca y listas (también la de contratos), sin SINTSEG', ta.slice(0, 400));
  await tab(p, 'necesidades'); await p.waitForTimeout(600);
  await p.click('[data-neccrear]'); await p.waitForTimeout(2500);
  const LN = lista('MESEINS NECESIDADES');
  ok(LN && LN.campos.some(f => f.InternalName === 'REFCONFIDENCIAL') && LN.campos.some(f => f.InternalName === 'MOTIVORES') && !LN.campos.some(f => /^_x/.test(f.InternalName)), tag + 'crea la lista de necesidades con sus columnas', LN && LN.campos.length);
  await tab(p, 'accesos'); await p.waitForTimeout(1500);
  await p.click('[data-acccreardiacu]'); await p.waitForTimeout(2000);
  ok(!!GRUPOS.DIACU_MESEINS && !OCULTOS.has('DIACU_MESEINS'), tag + 'crea DIACU_MESEINS con los miembros visibles');
  GRUPOS.DIACU_MESEINS.push(31);
  ok(errs.length === 0, tag + 'sin errores de página (administrador)', errs.join(' | '));
  await c.close();

  // 1b. Paso de la versión anterior: la lista sin las columnas nuevas. «Crearlas» solo añade las que faltan
  LP.campos = LP.campos.filter(f => !['FECHAENTERADO', 'ENTERADOPOR', 'COMUNICACIONES'].includes(f.InternalName)); LC.campos = LC.campos.filter(f => !['HENTERADO', 'CORREOSCOPIA'].includes(f.InternalName));
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  ok(/le faltan 3 columnas/.test(await texto(p)), tag + 'versión anterior: avisa de las 3 columnas nuevas que faltan en la lista de partes');
  const nAntes = LP.campos.length; await p.click('[data-preparar]'); await p.waitForTimeout(2500);
  ok(LP.campos.length === nAntes + 3 && LP.campos.some(f => f.InternalName === 'COMUNICACIONES'), tag + '«Crearlas» añade solo las que faltan', LP.campos.length - nAntes);
  await tab(p, 'contratos'); await p.waitForTimeout(800);
  ok(/Faltan 2 columnas/.test(await texto(p)), tag + 'y en la lista de contratos, las 2 nuevas');
  await p.click('[data-contcrear]'); await p.waitForTimeout(2000);
  ok(LC.campos.some(f => f.InternalName === 'HENTERADO') && LC.campos.some(f => f.InternalName === 'CORREOSCOPIA') && LC.items.length === 2, tag + 'crea las columnas nuevas de contratos sin tocar los contratos');
  await c.close();
  // Los plazos de enterado y la copia se rellenan ahora en el acuerdo marco
  LC.items[0].HENTERADO = 2; LC.items[0].CORREOSCOPIA = 'jefe.contrato@et.mde.es';

  // 1c. Plataforma pendiente de activación: solo la ven el administrador, IGE y DIACU; el resto solo solicita el acceso
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  ok(/pendiente de activación/.test(await texto(p)) && /nuevo acuerdo marco/.test(await texto(p)) && !(await p.$('#nuevo')) && !(await p.$('#tabs a')), tag + 'sin activar: la unidad ve «pendiente de activación» y no puede usarla');
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 40, { verbose }));
  ok(/pendiente de activación/.test(await texto(p)) && /Solicitar acceso/.test(await texto(p)), tag + 'sin activar: quien no tiene acceso puede solicitarlo (y ve el aviso)');
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  ok(!!(await p.$('#tabs a')) && /solo la ven el administrador, IGE y DIACU/.test(await texto(p)), tag + 'sin activar: IGE la ve (con el aviso de que está sin activar)');
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'ajustes'); await p.waitForTimeout(800);
  ok(/Plataforma pendiente de activación/.test(await texto(p)), tag + 'Ajustes: tarjeta de activación');
  await p.fill('#cFechaAct', '2027-01-15'); await p.click('[data-fechaact]'); await p.waitForTimeout(1500);
  ok(/"fechaAct":"2027-01-15"/.test(LP.info.Description || '') && !/"activa":true/.test(LP.info.Description || ''), tag + 'guarda la fecha prevista sin activar');
  await p.click('[data-activar]'); await p.waitForTimeout(1500);
  ok(/"activa":true/.test(LP.info.Description || '') && /Plataforma activa/.test(await texto(p)), tag + '«▶ Activar la plataforma» la activa para todos');
  ok(errs.length === 0, tag + 'sin errores de página (activación)', errs.join(' | '));
  await c.close();

  // 2. La unidad da un parte de avería crítica (aviso hace 30 h, plazo de solución crítica 24 h)
  // 03/12/2026: un «administrador local» con Diseño en Colabora (gestiona listas, sin Control total) es un usuario de unidad más
  ({ b: c, p, errs } = await abrir(b, 10, { verbose, disenio: true }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(!tv.includes('contratos') && !tv.includes('necprio') && !tv.includes('accesos'), tag + 'con «Diseño» en Colabora (sin Control total) no se gestiona: sin Contratos ni Priorizar', tv.join(',')); }
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(!tv.includes('contratos') && !tv.includes('necprio') && !tv.includes('ajustes') && tv.includes('panel') && tv.includes('necesidades') && tv.includes('estadisticas'), tag + 'quien es solo de unidad no ve las pestañas de gestión (Contratos, Priorizar)', tv.join(',')); }
  const m1 = L.M1N; delete L.M1N;
  await nuevo(p); await p.waitForTimeout(1500);
  const av = await p.textContent('#dlg');
  ok(/cadena de mando: M1N \(por título: HTTP 404/.test(av) && !!(await p.$('[data-reintentaraux]')), tag + 'si no puede leer M1N dice el motivo que da Colabora y ofrece reintentar', av.slice(0, 300));
  L.M1N = m1; await p.click('[data-reintentaraux]'); await p.waitForTimeout(1500);
  ok(!/No se pudieron leer las listas/.test(await p.textContent('#dlg')), tag + 'al reintentar ya lee la cadena de mando (el fallo no queda guardado)');
  const m3 = await p.$$eval('[name=m2] option', o => o.map(x => x.textContent));
  ok(m3.includes('SUIGESUR') && !m3.includes('SUIGENOR'), tag + 'el formulario solo ofrece los mandos con unidades cubiertas por un contrato', m3.join(','));
  await p.selectOption('[name=m1]', { index: 1 }); await elige(p, '[name=m2]', 'SUIGESUR'); await elige(p, '[name=m3]', 'ACUARTELAMIENTO X'); await p.waitForTimeout(300);
  ok(/Basado SUIGESUR/.test(await p.$eval('[name=CONTRATOID]', s => s.options[s.selectedIndex].textContent)) && await p.$eval('[name=EMPRESA]', s => s.value) === 'SECURITAS', tag + 'elige solo el contrato de la unidad y su empresa');
  ok(/solución según la gravedad: muy grave 24 h, grave 72 h, leve 7 d/.test(await p.textContent('#fPlazos')), tag + 'muestra los plazos al dar el parte (solución según la gravedad: 24 h, 72 h y 7 días)', await p.textContent('#fPlazos'));
  ok(JSON.stringify(await p.$$eval('[name=CRITICIDAD] option', o => o.map(x => x.value).filter(Boolean))) === '["MUY GRAVE","GRAVE","LEVE"]' && await p.$eval('[name=CRITICIDAD]', x => x.value) === 'LEVE', tag + 'gravedad: muy grave, grave o leve (leve por defecto)');
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1400, height: 1000 }); await p.locator('#fPlazos').scrollIntoViewIfNeeded(); await p.locator('.grid:has([name=CRITICIDAD])').screenshot({ path: process.env.FOTOS + 'gravedad.png' }); await p.locator('#fPlazos').screenshot({ path: process.env.FOTOS + 'gravedad-plazos.png' }); }
  await p.selectOption('[name=SISTEMA]', 'CCTV / VIDEOVIGILANCIA'); await p.selectOption('[name=CRITICIDAD]', 'MUY GRAVE'); await p.selectOption('[name=SERVICIO]', 'SIN SERVICIO');
  await p.fill('[name=ELEMENTOS]', 'Cámaras del perímetro norte'); await p.fill('[name=DESCRIPCION]', 'No graba ninguna cámara del perímetro');
  await p.fill('[name=FECHAAVERIA]', loc(Date.now() - 31 * 36e5)); await p.selectOption('[name=MEDIOAVISO]', 'TELÉFONO');
  await p.fill('[name=FECHAAVISO]', loc(Date.now() + 5 * 36e5)); await p.click('#fEnviar'); await p.waitForTimeout(600);
  ok(/futuro/.test(await p.textContent('#fError')), tag + 'no admite fechas en el futuro');
  await p.fill('[name=FECHAAVISO]', loc(Date.now() - 30 * 36e5)); correos.length = 0; await p.click('#fEnviar'); await p.waitForTimeout(3000);
  const p1 = () => partes()[0];
  ok(p1() && p1().ESTADO === 'ABIERTO' && p1().CONTRATOID === cs[1].Id && p1().EMPRESA === 'SECURITAS' && p1().SUIGES === 'SUIGESUR' && p1().CRITICIDAD === 'MUY GRAVE', tag + 'parte ABIERTO con su contrato, empresa y SUIGE', JSON.stringify(p1() && [p1().ESTADO, p1().CONTRATOID, p1().EMPRESA]));
  ok(correos.some(m => /PARTE ABIERTO/.test(m.asunto) && /sur1|rsur/.test(m.to.join(' '))), tag + 'aviso a la SUIGE (grupo y responsables de Incidentes)', JSON.stringify(correos.map(m => [m.asunto, m.to])));
  ok(/Fuera de plazo/.test(await texto(p)), tag + 'el parte sale ya fuera de plazo (30 h de 24 h en avería crítica)');
  // 2b. Otra avería sin aviso previo: se comunica a la empresa desde la plataforma y se registra su enterado
  await cerrarDlg(p); await nuevo(p); await p.waitForTimeout(1500);
  await p.selectOption('[name=m1]', { index: 1 }); await elige(p, '[name=m2]', 'SUIGESUR'); await elige(p, '[name=m3]', 'BASE SUR DOS'); await p.waitForTimeout(300);
  await p.selectOption('[name=SISTEMA]', 'CONTROL DE ACCESOS'); await p.selectOption('[name=SERVICIO]', 'SERVICIO DEGRADADO');
  await p.fill('[name=DESCRIPCION]', 'El torno de la puerta principal no lee las tarjetas'); await p.fill('[name=FECHAAVERIA]', loc(Date.now() - 1 * 36e5));
  await p.click('#fEnviar'); await p.waitForTimeout(3000);
  const p2 = () => partes().find(x => x.NOMBRE3N === 'BASE SUR DOS' && x.TIPOPARTE === 'AVERÍA');
  ok(p2() && p2().ESTADO === 'ABIERTO' && !p2().FECHAAVISO && !!(await p.$('[data-comunicar]')), tag + 'sin aviso previo, el parte se abre y ofrece «Comunicar la avería a la empresa»');
  const hc = decodeURIComponent(await p.$eval('[data-comunicar]', a => a.getAttribute('href')));
  ok(/^mailto:tecnico@empresa\.es\?cc=jefe\.contrato@et\.mde\.es/.test(hc) && /MESEINS Nº \d+/.test(hc) && /ENTERADO y su nº de parte/.test(hc) && /enterado 2 h/.test(hc), tag + 'correo a la empresa con copia a los responsables del contrato, referencia, plazos y petición de enterado', hc.slice(0, 260));
  await p.evaluate(() => { const a = document.querySelector('[data-comunicar]'); a.removeAttribute('href'); a.click(); }); await p.waitForTimeout(2500);
  ok(!!p2().FECHAAVISO && p2().MEDIOAVISO === 'CORREO DESDE MESEINS' && /SALIDA · COMUNICACIÓN DE LA AVERÍA/.test(p2().COMUNICACIONES), tag + 'al pulsarlo queda registrada la hora de la comunicación', p2().COMUNICACIONES);
  await p.selectOption('#vComTipo', 'ENTERADO'); await p.fill('#vComParte', 'SEC-900'); await p.fill('#vComQuien', 'Centro de servicio');
  await p.click('[data-acc=comEmpresa]'); await p.waitForTimeout(2500);
  ok(!!p2().FECHAENTERADO && p2().PARTEEMPRESA === 'SEC-900' && p2().ENTERADOPOR === 'Centro de servicio' && /ENTRADA · ENTERADO \(parte SEC-900\)/.test(p2().COMUNICACIONES), tag + 'registra el enterado de la empresa con su nº de parte', p2().COMUNICACIONES);
  const cr = await p.textContent('#dlg');
  ok(/Cronología/.test(cr) && /Comunicada a la empresa/.test(cr) && /Enterado de la empresa/.test(cr) && /Tiempo de enterado/.test(cr), tag + 'la ficha muestra la cronología y el tiempo de enterado');
  // Comunicación en PDF con firmas (como VSA)
  ok(!!(await p.$('[data-compdf]')) && !!(await p.$('[data-comfirmar]')) && !!(await p.$('[data-comzip]')), tag + 'ofrece la comunicación en PDF, firmarla con AutoFirma y «Todo para adjuntar»');
  const cpdf = (await descarga(p, () => p.click('[data-compdf]'))).toString('latin1');
  ok(/^%PDF-1\.4/.test(cpdf) && /COMUNICACI.N DE AVER.A/.test(cpdf) && /POR LA UNIDAD/.test(cpdf) && /ENTERADO: POR LA EMPRESA/.test(cpdf) && /\/Info \d+ 0 R/.test(cpdf), tag + 'PDF de la comunicación con los recuadros de la unidad y del enterado de la empresa');
  const id2 = p2().Id, nU = 'COMUNICACION-' + id2 + '-firmada-UNIDAD.pdf';
  (LP.adj = LP.adj || {})[id2] = (LP.adj[id2] || []).concat([nU]);   // la unidad ya la firmó con AutoFirma
  await cerrarDlg(p); await abrirSol(p, id2); await p.waitForTimeout(800);
  const zip = await descarga(p, () => p.click('[data-comzip]'));
  ok(zip.slice(0, 2).toString() === 'PK' && zip.toString('latin1').includes(nU), tag + 'el ZIP para adjuntar lleva la comunicación firmada');
  await p.setInputFiles('#comEmpFile', { name: 'devuelto.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n/ByteRange [0 1 2 3]\n/ByteRange [0 1 2 3]\n%%EOF') });
  await p.click('[data-comsubir]'); await p.waitForTimeout(2500);
  ok(LP.adj[id2].includes('COMUNICACION-' + id2 + '-firmada-UNIDAD-y-EMPRESA.pdf') && /ENTERADO FIRMADO POR LA EMPRESA/.test(p2().COMUNICACIONES), tag + 'sube el PDF con las dos firmas y registra el enterado de la empresa', p2().COMUNICACIONES);
  ok(/Firmada · /.test(await p.textContent('#detCom')), tag + 'la ficha muestra las dos firmas');
  ok(errs.length === 0, tag + 'sin errores de página (unidad)', errs.join(' | '));
  await c.close();

  // 3. La SUIGE ve lo fuera de plazo, reclama, requiere con oficio PDF y eleva a IGE
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  ok(/1 parte abierto fuera del plazo/.test(await texto(p)), tag + 'el panel de la SUIGE avisa del parte fuera de plazo');
  await tab(p, 'pendientes'); ok(/fuera de plazo sin reclamar/.test(await texto(p)), tag + 'Pendientes: «fuera de plazo sin reclamar»');
  await abrirSol(p, 1); correos.length = 0;
  ok(/MUY GRAVE/.test(await p.textContent('#dlg .ficha')) && /Tiempo de solución[^·]* de 24 h/.test(await p.textContent('#dlg')), tag + 'la avería muy grave se mide contra 24 h de solución', (await p.textContent('#dlg')).match(/Tiempo de solución.{0,40}/));
  ok(await p.$eval('#vRecl', x => /plazo fijado en el contrato/.test(x.value)), tag + 'propone el texto de la reclamación');
  await p.click('[data-acc=reclamar]'); await p.waitForTimeout(2500);
  ok(p1().NIVELRECL === 1 && /NIVEL 1 · RECLAMACIÓN · plazo 48 h · por NEGOCIADO SUR/.test(p1().RECLAMACIONES), tag + 'reclamación registrada (nivel 1) en el expediente', p1().RECLAMACIONES);
  ok(correos.some(m => /RECLAMACIÓN A SECURITAS/.test(m.asunto) && m.to.includes('i:0#.w|et\\jefex')), tag + 'la unidad queda avisada de la reclamación', JSON.stringify(correos.map(m => m.asunto)));
  const href = await p.$eval('[data-mailto="1"]', a => a.getAttribute('href'));
  ok(/^mailto:tecnico@empresa\.es\?cc=jefe\.contrato@et\.mde\.es;rsur@et\.mde\.es&subject=/.test(href) && /AM-2026|CB-SUR-2026/.test(decodeURIComponent(href)) && /plazo contractual 24 h/.test(decodeURIComponent(href)), tag + 'prepara el correo a la empresa (Outlook) con el contrato y los plazos', decodeURIComponent(href).slice(0, 300));
  await p.selectOption('#vNivel', '2'); await p.fill('#vRecl', 'Se requiere la reparación inmediata del CCTV perimetral.'); await p.click('[data-acc=reclamar]'); await p.waitForTimeout(2500);
  ok(p1().NIVELRECL === 2 && !!(await p.$('[data-firmaroficio="2"]')), tag + 'requerimiento formal (nivel 2) con botón para firmar el oficio con AutoFirma');
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1300, height: 1800 }); await p.screenshot({ path: process.env.FOTOS + 'ficha.png' }); }
  const pdf = await descarga(p, () => p.click('[data-oficio="2"]'));
  const pdfTxt = pdf.toString('latin1');
  ok(/^%PDF-1\.4/.test(pdfTxt) && /\/Info \d+ 0 R/.test(pdfTxt) && /REQUERIMIENTO FORMAL A SECURITAS/.test(pdfTxt) && /RECLAMACIONES ANTERIORES/.test(pdfTxt), tag + 'oficio en PDF (con /Info indirecto para AutoFirma, hechos y reclamaciones anteriores)', pdfTxt.slice(0, 80));
  ok(!(await p.$('[data-acc=elevar]')), tag + 'ya no se eleva a IGE (es analista del acuerdo marco)');
  correos.length = 0; await p.fill('#vInfIge', 'La empresa no atiende los requerimientos.'); await p.click('[data-acc=informarIge]'); await p.waitForTimeout(2500);
  const el = correos.find(m => /INFORMACIÓN A IGE/.test(m.asunto)) || { to: [], cc: [] }, elTodos = el.to.concat(el.cc).join(' ');
  ok(p1().ESTADO === 'ABIERTO' && !!p1().FECHAELEVADO && /ige1/.test(elTodos) && /diacu1/.test(elTodos), tag + '«Informar a IGE»: IGE y DIACU reciben la información y el parte sigue en la SUIGE', elTodos);
  p1().ESTADO = 'ELEVADO A IGE'; // lo elevado en versiones anteriores se sigue pudiendo terminar
  ok(errs.length === 0, tag + 'sin errores de página (SUIGE)', errs.join(' | '));
  await c.close();

  // 4. IGE: apercibimiento de penalización y devuelve a la SUIGE para el seguimiento
  ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  await tab(p, 'pendientes'); ok(/IGE: partes elevados/.test(await texto(p)), tag + 'IGE ve los partes elevados');
  { const tram = partes().filter(x => ['ELEVADO A IGE', 'CERRADO', 'SIN NOVEDAD'].includes(x.ESTADO) || x.NIVELRECL || x.VALORACIONSUIGE || x.FECHAELEVADO).length, env = partes().filter(x => !['BORRADOR', 'DEVUELTO A LA UNIDAD'].includes(x.ESTADO)).length;
    ok(new RegExp('^' + tram + ' partes').test((await p.textContent('#estadoCarga')).trim()) && tram < env, tag + 'IGE solo ve lo ya tramitado por la SUIGE (' + tram + ' de ' + env + ' enviados)', await p.textContent('#estadoCarga')); }
  await abrirSol(p, 1); await p.selectOption('#vNivel', '3'); await p.fill('#vRecl', 'Apercibimiento: se aplicarán las penalizaciones del acuerdo marco.'); correos.length = 0;
  await p.click('[data-acc=reclamar]'); await p.waitForTimeout(2500);
  const ap = correos.find(m => /APERCIBIMIENTO/.test(m.asunto)) || { to: [], cc: [] };
  ok(p1().NIVELRECL === 3 && /\(IGE, acuerdo marco\)/.test(p1().RECLAMACIONES) && /diacu1/.test(ap.to.concat(ap.cc).join(' ')), tag + 'IGE requiere con apercibimiento (nivel 3); DIACU informada', JSON.stringify(ap));
  await p.fill('#oIge', 'Requerido al adjudicatario del acuerdo marco. La SUIGE sigue la reparación.'); await p.selectOption('#vIgeAct', 'REQUERIMIENTO AL ADJUDICATARIO DEL ACUERDO MARCO');
  await p.click('[data-acc=igeDevolver]'); await p.waitForTimeout(2500);
  ok(p1().ESTADO === 'ABIERTO' && p1().INFORMEIGE === 'REQUERIMIENTO AL ADJUDICATARIO DEL ACUERDO MARCO', tag + 'IGE devuelve el parte a la SUIGE (vuelve a abierto)');
  ok(errs.length === 0, tag + 'sin errores de página (IGE)', errs.join(' | '));
  await c.close();

  // 5. La unidad anota la llegada del técnico y la reparación
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  await tab(p, 'pendientes'); await abrirSol(p, 1);
  await p.fill('#vParteEmp', 'SEC-778'); await p.fill('#vLlegada', loc(Date.now() - 6 * 36e5)); await p.fill('#vTecnico', 'Técnico 1');
  await p.click('[data-acc=unidadActualizar]'); await p.waitForTimeout(2000);
  ok(p1().PARTEEMPRESA === 'SEC-778' && !!p1().FECHALLEGADA, tag + 'la unidad guarda el nº de parte de la empresa y la llegada del técnico');
  await p.fill('#vSolucion', loc(Date.now() - 1 * 36e5)); await p.selectOption('#vAccion', 'SUSTITUCIÓN'); await p.selectOption('#vConf', 'CONFORME'); correos.length = 0;
  await p.click('[data-acc=unidadReparado]'); await p.waitForTimeout(2500);
  ok(p1().ESTADO === 'REPARADO' && p1().SERVICIO === 'OPERATIVO' && correos.some(m => /REPARACIÓN REGISTRADA/.test(m.asunto)), tag + 'reparación registrada: pasa a la SUIGE para validar');
  // Estadillo «sin novedad» de otra unidad (mes anterior) y duplicado
  await cerrarDlg(p); await nuevo(p); await p.waitForTimeout(1500);
  await p.selectOption('[name=CLASE]', 'SN'); await p.selectOption('[name=m1]', { index: 1 }); await elige(p, '[name=m2]', 'SUIGESUR'); await elige(p, '[name=m3]', 'BASE SUR DOS');
  const ant = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), MES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'][ant.getMonth()];
  await p.click('#fEnviar'); await p.waitForTimeout(2500);
  const sn = partes().find(x => x.ESTADO === 'SIN NOVEDAD');
  ok(sn && sn.NOMBRE3N === 'BASE SUR DOS' && sn.MESCORRESPONDIENTE === MES && sn.ANIO === ant.getFullYear(), tag + 'estadillo mensual «sin novedad» registrado', JSON.stringify(sn));
  await cerrarDlg(p); await nuevo(p); await p.waitForTimeout(1500);
  await p.selectOption('[name=CLASE]', 'SN'); await p.selectOption('[name=m1]', { index: 1 }); await elige(p, '[name=m2]', 'SUIGESUR'); await elige(p, '[name=m3]', 'BASE SUR DOS'); await p.click('#fEnviar'); await p.waitForTimeout(800);
  ok(/ya tiene el estadillo/.test(await p.textContent('#fError')), tag + 'no deja duplicar el estadillo del mismo mes');
  ok(errs.length === 0, tag + 'sin errores de página (unidad 2)', errs.join(' | '));
  await c.close();

  // 6. La SUIGE valida y cierra con propuesta de penalización; estadillo y revisiones
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  await tab(p, 'pendientes'); await abrirSol(p, 1);
  ok(await p.$eval('#vPenal', x => x.checked) && Number(await p.$eval('#vImporte', x => x.value)) > 0, tag + 'propone penalizar con el importe estimado por el contrato (€/h de retraso)');
  await p.fill('#vObsSuige', 'Reparado con 29 h; el contrato exige 24 h en avería crítica.'); correos.length = 0;
  await p.click('[data-acc=suigeCerrar]'); await p.waitForTimeout(2500);
  const ce = correos.find(m => /PARTE CERRADO/.test(m.asunto)) || { to: [], cc: [] };
  ok(/DECIDE IGE/.test(ce.asunto) && !p1().PENALDECISION, tag + 'la penalización queda propuesta y la decide IGE', ce.asunto);
  ok(p1().ESTADO === 'CERRADO' && p1().PENALIZACION === 'SI' && p1().IMPORTEPENAL > 0 && p1().VALORACIONSUIGE === 'CUMPLE CON RETRASO' && /jefex/.test(ce.to.join(' ')) && /ige1/.test(ce.to.concat(ce.cc).join(' ')), tag + 'cerrado con penalización propuesta; avisa a la unidad e IGE', JSON.stringify([p1().ESTADO, p1().IMPORTEPENAL, ce.asunto]));
  // La comunicación con la empresa se mantiene siempre: también con el parte cerrado, lo que se quiera comunicar
  ok(!!(await p.$('#vLibTxt')), tag + 'parte cerrado: se puede seguir escribiendo a la empresa');
  await p.evaluate(() => { const d = document.querySelector('#vLibTxt').closest('details'); if (d) d.open = true; });
  await p.selectOption('#vLibTipo', 'RECLAMACIÓN'); await p.fill('#vLibTxt', 'Remitan el informe técnico de la reparación.');
  await p.click('[data-acc=comLibre]'); await p.waitForTimeout(2500);
  ok(/SALIDA · RECLAMACIÓN: Remitan el informe técnico/.test(p1().COMUNICACIONES || ''), tag + 'comunicación libre a la empresa registrada en la cronología', (p1().COMUNICACIONES || '').slice(-160));
  await cerrarDlg(p); await tab(p, 'estadillo'); await p.waitForTimeout(1500);
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1300, height: 1100 }); await p.screenshot({ path: process.env.FOTOS + 'estadillo.png' }); await tab(p, 'contratos'); await p.screenshot({ path: process.env.FOTOS + 'contratos.png' }); await tab(p, 'panel'); await p.screenshot({ path: process.env.FOTOS + 'panel.png', fullPage: true }); await tab(p, 'estadillo'); await p.waitForTimeout(800); }
  const te = await texto(p);
  ok(/ACUARTELAMIENTO X/.test(te) && /BASE SUR DOS/.test(te) && /✔/.test(te) && !/meses? sin dar/.test(te) && /Revisiones preventivas vencidas/.test(te), tag + 'estadillo mensual: unidades obligadas por contrato y revisiones vencidas');
  ok(errs.length === 0, tag + 'sin errores de página (SUIGE 2)', errs.join(' | '));
  // Los dos procedimientos, separados y con su color; la primera pantalla agrupa (por mes, por unidad…) en vez de listar
  await tab(p, 'panel'); await p.waitForTimeout(500);
  const gInc = await p.$$eval('.gtabs.inc a', a => a.map(x => x.dataset.v)), gNec = await p.$$eval('.gtabs.nec a', a => a.map(x => x.dataset.v));
  { const gb = await p.$$eval('#tabs [data-gsel]', b => b.map(x => x.dataset.gsel)); ok(['inc,am,nec,com', 'inc,am,nec,eco,com', 'inc,nec,com'].includes(gb.join()), tag + 'menú: los bloques en una fila arriba (' + gb.join(', ') + ')');
  { const enInc = await p.$('#tabs .gtabs[data-g="inc"] #nuevo'), enNec = await p.$('#tabs .gtabs[data-g="nec"] .gnuevo[data-necnueva]'), enCab = await p.$('header #nuevo');
    ok(!!enInc && !!enNec && !enCab, tag + '«＋ Nuevo parte» va en la fila de Incidencias y «＋ Nueva necesidad» en la de Necesidades (no en la cabecera)'); }
    await p.click('#tabs [data-gsel="nec"]'); await p.waitForTimeout(400);
    ok(await p.$eval('#tabs [data-gsel="nec"]', x => x.classList.contains('on')) && await p.isVisible('#tabs a[data-v="necesidades"]') && !(await p.isVisible('#tabs a[data-v="panel"]')), tag + 'al pulsar un bloque, debajo solo salen sus pestañas');
    await p.click('#tabs [data-gsel="inc"]'); await p.waitForTimeout(400); }
  ok(gInc.includes('panel') && gInc.includes('estadisticas') && !gInc.includes('necesidades') && gNec.includes('necesidades') && gNec.includes('necprio') && !!(await p.$('.banda.inc')), tag + 'pestañas en dos bloques: INCIDENCIAS y NECESIDADES', JSON.stringify([gInc, gNec]));
  ok((await p.$$('details.grp')).length > 0 && !!(await p.$('#panAgr')), tag + 'la primera pantalla agrupa los partes (por mes)');
  await p.selectOption('#panAgr', 'unidad'); await p.waitForTimeout(400);
  const gUni = await p.$$eval('details.grp > summary > b', b => b.map(x => x.textContent));
  ok(gUni.includes('ACUARTELAMIENTO X'), tag + 'y por unidad (BAE)', gUni.join(','));
  await p.selectOption('#panAgr', 'mes'); await p.waitForTimeout(300);
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1300, height: 1500 }); await p.screenshot({ path: process.env.FOTOS + 'panel-agrupado.png' }); }
  await c.close();

  // 6a. IGE decide la penalización propuesta por la SUIGE
  ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  await tab(p, 'pendientes'); ok(/penalizaciones propuestas por decidir/.test(await texto(p)), tag + 'IGE ve en Pendientes las penalizaciones por decidir');
  await abrirSol(p, 1); await p.selectOption('#vPenDec', 'SE PENALIZA CON OTRO IMPORTE'); await p.fill('#vPenImp', ''); await p.click('[data-acc=penalIge]'); await p.waitForTimeout(500);
  ok(/Escribe el importe/.test(await p.textContent('#accMsg')), tag + 'otro importe exige escribirlo');
  await p.fill('#vPenImp', '500'); await p.fill('#vPenObs', 'Retraso parcialmente justificado'); correos.length = 0; await p.click('[data-acc=penalIge]'); await p.waitForTimeout(2500);
  { const pd = correos.find(m => /IGE DECIDE LA PENALIZACIÓN/.test(m.asunto)) || { to: [] };
    ok(p1().PENALDECISION === 'SE PENALIZA CON OTRO IMPORTE' && p1().IMPORTEPENALFIN === 500 && !!p1().FECHAPENALDEC && /rsur|sur/i.test(pd.to.join(' ')), tag + 'IGE decide la penalización (500 €) y avisa a la SUIGE', JSON.stringify(pd.to)); }
  ok(errs.length === 0, tag + 'sin errores de página (penalización)', errs.join(' | '));
  await c.close();

  // 6b. NECESIDADES: la unidad pide (sin datos clasificados, con la referencia del mensaje confidencial)
  const nec = () => lista('MESEINS NECESIDADES').items;
  const pedir = async (tit) => {
    await tab(p, 'necesidades'); await p.click('[data-necnueva]'); await p.waitForTimeout(1500);
    await p.selectOption('#fNec [name=m1]', { index: 1 }); await elige(p, '#fNec [name=m2]', 'SUIGESUR'); await elige(p, '#fNec [name=m3]', 'ACUARTELAMIENTO X');
    await p.fill('#fNec [name=TITULONEC]', tit); await p.selectOption('#fNec [name=MEDIO]', 'CCTV / VIDEOVIGILANCIA'); await p.fill('#fNec [name=UBICACION]', 'ZAR · local de transmisiones');
    await p.selectOption('#fNec [name=PRIORIDADUNIDAD]', '2 · ALTA'); await p.fill('#fNec [name=JUSTIFICACION]', 'Ver mensaje remitido por vía confidencial');
    await p.fill('#fNec [name=FECHASALIDA]', new Date(Date.now() - 864e5).toISOString().slice(0, 10)); await p.selectOption('#fNec [name=CANAL]', 'MENSAJERÍA CLASIFICADA');
  };
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  await pedir('Medios MESEINS para el ZAR'); await p.click('#nEnviar'); await p.waitForTimeout(600);
  ok(/referencia del mensaje por vía confidencial/.test(await p.textContent('#nError')) && nec().length === 0, tag + 'necesidad: sin la referencia del mensaje confidencial no deja enviar');
  ok(/No escriba información clasificada/.test(await p.textContent('#dlg')), tag + 'el formulario avisa de no escribir información clasificada');
  await p.fill('#fNec [name=REFCONFIDENCIAL]', 'SAL-123/26'); correos.length = 0; await p.click('#nEnviar'); await p.waitForTimeout(3000);
  ok(nec()[0] && nec()[0].ESTADO === 'SOLICITADA' && nec()[0].REFCONFIDENCIAL === 'SAL-123/26' && nec()[0].SUIGES === 'SUIGESUR' && correos.some(m => /NECESIDAD SOLICITADA/.test(m.asunto) && /sur1/.test(m.to.join(' '))), tag + 'necesidad SOLICITADA a la SUIGE con su referencia confidencial y aviso', JSON.stringify(correos.map(m => m.asunto)));
  await cerrarDlg(p); await pedir('Ampliación de CCTV perimetral'); await p.fill('#fNec [name=REFCONFIDENCIAL]', 'SAL-124/26'); await p.click('#nEnviar'); await p.waitForTimeout(3000);
  ok(nec().length === 2, tag + 'segunda necesidad enviada');
  // Necesidades ya pedidas: las de antes de 2026 se piden de nuevo; las de 2026 no desarrolladas, con la fecha real de la petición
  const hace40 = new Date(Date.now() - 40 * 864e5).toISOString().slice(0, 10);
  await cerrarDlg(p); await pedir('Cerramiento del polvorín'); await p.fill('#fNec [name=REFCONFIDENCIAL]', 'SAL-9/26');
  ok(/aún no se ha desarrollado/.test(await p.textContent('#dlg')), tag + 'el formulario explica cómo dar de alta las necesidades ya pedidas');
  await p.fill('#fNec [name=FECHASALIDA]', '2025-11-10'); await p.click('#nEnviar'); await p.waitForTimeout(600);
  ok(/antes de 2026 se piden de nuevo/.test(await p.textContent('#nError')) && nec().length === 2, tag + 'una necesidad pedida en 2025 no se admite con su fecha: se pide de nuevo');
  await p.fill('#fNec [name=FECHASALIDA]', hace40); await p.click('#nEnviar'); await p.waitForTimeout(3000);
  const n3 = () => nec()[2];
  ok(n3() && n3().ESTADO === 'SOLICITADA' && String(n3().FECHASALIDA).slice(0, 10) === hace40 && n3().ANIO === Number(hace40.slice(0, 4)), tag + 'alta de una necesidad ya pedida en 2026 con la fecha real de la petición (año de la petición)', JSON.stringify(n3() && [n3().FECHASALIDA, n3().ANIO]));
  const tf3 = await p.textContent('#dlg');
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1400, height: 1000 }); await (await p.$('#dlg')).screenshot({ path: process.env.FOTOS + 'necesidad-plazos.png' }); }
  ok(/40 días desde la petición/.test(tf3) && /días de incumplimiento: 25/.test(tf3) && /Respuesta de la SUIGE/.test(tf3), tag + 'la ficha cuenta los días desde la petición y el incumplimiento del plazo de la SUIGE (25 días)', tf3.slice(0, 500));
  await cerrarDlg(p); await tab(p, 'necesidades');
  ok(/Plazo incumplido: 25 días/.test(await texto(p)) && /pedida el/.test(await texto(p)), tag + 'la lista marca la necesidad con el plazo incumplido');
  await p.selectOption('#nAgr', ''); await p.selectOption('#nFase', 'incumple'); await p.waitForTimeout(300);
  ok((await p.$$('[data-nid]')).length === 1, tag + 'filtro «Con plazo incumplido»');
  await p.selectOption('#nFase', ''); await p.waitForTimeout(300);
  ok(errs.length === 0, tag + 'sin errores de página (necesidades, unidad)', errs.join(' | '));
  await c.close();
  // La SUIGE responde a una (no autorizada por créditos, con motivo) y eleva la otra a IGE
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  await tab(p, 'pendientes'); ok(/Necesidades: valorar y responder/.test(await texto(p)), tag + 'la SUIGE ve las necesidades por responder en Pendientes');
  await tab(p, 'necesidades'); await p.click('[data-nid="' + nec()[0].Id + '"]'); await p.waitForTimeout(1200);
  await p.selectOption('#nvRes', 'NO AUTORIZADA POR CRÉDITOS'); await p.click('[data-nacc=responder]'); await p.waitForTimeout(500);
  ok(/Elige el motivo/.test(await p.textContent('#nAccMsg')), tag + 'no autorizar exige un motivo del catálogo');
  await p.selectOption('#nvMot', 'Sin crédito en el ejercicio'); await p.selectOption('#nvPrio', '3 · MEDIA'); await p.fill('#nvRefResp', 'SAL-SUR-77/26'); correos.length = 0;
  await p.click('[data-nacc=responder]'); await p.waitForTimeout(2500);
  ok(nec()[0].ESTADO === 'CERRADA' && nec()[0].RESOLUCION === 'NO AUTORIZADA POR CRÉDITOS' && nec()[0].MOTIVORES === 'Sin crédito en el ejercicio' && nec()[0].PRIORIDADSUIGE === '3 · MEDIA' && correos.some(m => /RESPUESTA A LA NECESIDAD/.test(m.asunto) && m.to.includes('i:0#.w|et\\jefex')), tag + 'la SUIGE responde: no autorizada por créditos (motivo, prioridad y referencia de respuesta); avisa a la unidad');
  await cerrarDlg(p); await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  ok(!(await p.$('[data-nacc=elevar]')), tag + 'necesidades: ya no se elevan a IGE');
  await p.evaluate(() => document.querySelectorAll('#dlg details').forEach(d => d.open = true)); await p.fill('#nvInfIge', 'Supera lo previsto para el año'); correos.length = 0;
  await p.click('[data-nacc=informarIge]'); await p.waitForTimeout(2500);
  const ne = correos.find(m => /INFORMACIÓN A IGE · NECESIDAD/.test(m.asunto)) || { to: [], cc: [] };
  ok(nec()[1].ESTADO === 'SOLICITADA' && !!nec()[1].FECHAELEVADO && /ige1/.test(ne.to.join(' ')) && /diacu1/.test(ne.to.concat(ne.cc).join(' ')), tag + 'la SUIGE informa a IGE y DIACU; la necesidad sigue en la SUIGE', JSON.stringify(ne));
  // Rechazar por no corresponder
  await cerrarDlg(p); await tab(p, 'necesidades'); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300); await p.click('[data-nid="' + nec()[2].Id + '"]'); await p.waitForTimeout(1200);
  await p.click('[data-nacc=nocorresponde]'); await p.waitForTimeout(500);
  ok(/elige el motivo o escribe/.test(await p.textContent('#nAccMsg')) && nec()[2].ESTADO === 'SOLICITADA', tag + 'rechazar por no corresponder exige el motivo');
  await p.selectOption('#nvMot', 'Duplicada con otra petición'); correos.length = 0; await p.click('[data-nacc=nocorresponde]'); await p.waitForTimeout(2500);
  ok(nec()[2].ESTADO === 'CERRADA' && nec()[2].RESOLUCION === 'NO CORRESPONDE' && nec()[2].MOTIVORES === 'Duplicada con otra petición' && !!nec()[2].FECHAPRIMRESP && correos.some(m => /RESPUESTA A LA NECESIDAD: NO CORRESPONDE/.test(m.asunto)), tag + 'la SUIGE la rechaza: no corresponde (cerrada y aviso a la unidad)');
  ok(/fuera de plazo/.test(await p.textContent('#dlg')) && /días de incumplimiento: 25/.test(await p.textContent('#dlg')), tag + 'cerrada, sigue constando que se respondió fuera de plazo');
  ok(errs.length === 0, tag + 'sin errores de página (necesidades, SUIGE)', errs.join(' | '));
  await c.close();
  // La SUIGE autoriza (parcialmente) y la ejecuta; la unidad informa de la ejecución; la SUIGE da la conformidad
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  await tab(p, 'necesidades'); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300); await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10), en30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  await p.selectOption('#nvRes', 'AUTORIZADA PARCIALMENTE / CON CONDICIONES'); await p.selectOption('#nvMot', { index: 1 }); await p.fill('#nvImp', '12000'); await p.fill('#nvIniPrev', ayer); await p.fill('#nvFinPrev', en30);
  await p.click('[data-nacc=responder]'); await p.waitForTimeout(500);
  ok(/qué parte del proyecto se autoriza/.test(await p.textContent('#nAccMsg')), tag + 'autorizar parcialmente exige decir qué parte se autoriza');
  await p.fill('#nvParte', 'Se autorizan las cámaras del perímetro norte; el resto, el año próximo.'); await p.click('[data-nacc=responder]'); await p.waitForTimeout(2500);
  ok(nec()[1].ESTADO === 'AUTORIZADA' && /PARCIAL/.test(nec()[1].RESOLUCION) && /perímetro norte/.test(nec()[1].PARTEAUT || '') && nec()[1].IMPORTEAUT === 12000, tag + 'la SUIGE autoriza parcialmente (qué parte e importe autorizado)');
  ok(String(nec()[1].FECHAINIPREV).slice(0, 10) === ayer && String(nec()[1].FECHAPREVISTA).slice(0, 10) === en30 && /\(planificado\)/.test(await p.textContent('#dlg')) && /Inicio de la ejecución/.test(await p.textContent('#dlg')), tag + 'planificación al autorizar (inicio y fin previstos) y sale en los plazos');
  // Priorización propia (independiente de la que pide la unidad) y autorización en PDF para la empresa
  await p.click('[data-necprio="' + nec()[1].Id + '"]'); await p.waitForTimeout(600);
  const fila = '#tPrio tr[data-pid="' + nec()[1].Id + '"]';
  await p.fill(fila + ' .pOrd', '1'); await p.selectOption(fila + ' .pPrio', { index: 1 });
  const prioElegida = await p.$eval(fila + ' .pPrio', x => x.value);
  await p.click('[data-prioguardar]'); await p.waitForTimeout(2500);
  ok(nec()[1].ORDENPRIO === 1 && nec()[1].PRIORIDADSUIGE === prioElegida && /PRIORIZADA: prioridad/.test(nec()[1].ObservacionesDelExpediente || ''), tag + 'la SUIGE prioriza la necesidad (prioridad ' + prioElegida + ', orden 1) y queda en el historial', JSON.stringify([nec()[1].ORDENPRIO, nec()[1].PRIORIDADSUIGE]));
  ok(await p.$eval(fila + ' .pSel', x => x.checked), tag + 'la autorizada sale marcada para comunicarla a la empresa');
  await p.selectOption('#peCont', String(contratosL()[1].Id)); await p.fill('#peRef', 'AUT-7/26');
  const pdfE = (await descarga(p, () => p.click('[data-priopdf]'))).toString('latin1');
  if (process.env.GUARDAR_PDF) require('fs').writeFileSync(process.env.GUARDAR_PDF, pdfE, 'latin1');
  ok(/^%PDF-/.test(pdfE) && pdfE.includes('AUTORIZACIÓN DE NECESIDADES MESEINS') && pdfE.includes('N-' + nec()[1].Id) && pdfE.includes('AUT-7/26') && pdfE.includes('ENTERADO: POR LA EMPRESA'), tag + 'autorización para la empresa en PDF (necesidades por orden de prioridad, referencia y firmas)');
  await p.click('[data-prioregistrar]'); await p.waitForTimeout(2500);
  ok(!!nec()[1].COMUNICADAEMP && nec()[1].REFAUTORIZACION === 'AUT-7/26' && nec()[1].CONTRATOID === contratosL()[1].Id && /COMUNICADA A LA EMPRESA/.test(nec()[1].ObservacionesDelExpediente || ''), tag + 'queda registrada la comunicación a la empresa en la necesidad');
  ok(errs.length === 0, tag + 'sin errores de página (priorización)', errs.join(' | '));
  // Comunicación libre con la empresa en la necesidad (con la cronología)
  await cerrarDlg(p); await tab(p, 'necesidades'); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300);
  await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  ok(/SALIDA · AUTORIZACIÓN AUT-7\/26/.test(await p.textContent('#dlg')), tag + 'la autorización enviada aparece en la cronología de la comunicación con la empresa');
  await p.selectOption('#ncTipo', 'CONSULTA'); await p.fill('#ncTxt', 'Indiquen la fecha prevista de inicio.'); await p.click('[data-ncom=salida]'); await p.waitForTimeout(2500);
  ok(/SALIDA · CONSULTA: Indiquen la fecha prevista/.test(nec()[1].COMUNICACIONES || ''), tag + 'necesidad: comunicación libre a la empresa registrada');
  await p.evaluate(() => { const d = document.querySelector('#ncETxt').closest('details'); if (d) d.open = true; });
  await p.selectOption('#ncETipo', 'FECHA PREVISTA DE INICIO'); await p.fill('#ncETxt', 'Empezamos el lunes'); await p.click('[data-ncom=entrada]'); await p.waitForTimeout(2500);
  ok(/ENTRADA · FECHA PREVISTA DE INICIO: Empezamos el lunes/.test(nec()[1].COMUNICACIONES || ''), tag + 'y lo que contesta la empresa');
  await cerrarDlg(p); await tab(p, 'necprio'); await p.waitForTimeout(500);
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1300, height: 1300 }); await p.screenshot({ path: process.env.FOTOS + 'priorizar.png' }); await tab(p, 'necesidades'); await p.screenshot({ path: process.env.FOTOS + 'necesidades.png' }); await tab(p, 'necprio'); }
  ok(!!(await p.$('#prioCaja #tPrio')) && !!(await p.$('.banda.nec')), tag + 'pestaña «Priorizar y empresa» en el bloque de NECESIDADES');
  { const g = await p.evaluate(() => { const a = document.querySelector('#tabs a[data-v="contratos"]'); return a && a.closest('.gtabs').dataset.g; }); ok(g === 'am' && !!(await p.$('#tabs [data-gsel="am"]')), tag + 'Contratos y Materiales van en el bloque «Gestión del AM»', g); }
  ok(/Aplicación desarrollada por el Cte\. Alfredo Sánchez Sender de SUIGESUR/.test(await p.textContent('header')), tag + 'el título dice «Aplicación desarrollada por el Cte. Alfredo Sánchez Sender de SUIGESUR»');
  ok(errs.length === 0, tag + 'sin errores de página (comunicación de necesidades)', errs.join(' | '));
  await tab(p, 'necesidades'); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300); await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  await p.selectOption('#nvEmp', 'SECURITAS'); await p.fill('#nvPrev', new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)); await p.click('[data-nacc=iniciar]'); await p.waitForTimeout(2500);
  ok(nec()[1].ESTADO === 'EN EJECUCION' && nec()[1].EMPRESA === 'SECURITAS' && !!nec()[1].FECHAPREVISTA, tag + 'la SUIGE inicia la ejecución (empresa y fin previsto)');
  ok(/Inicio de la ejecución.{0,80}1 días/.test(await p.textContent('#dlg')), tag + 'empezar un día después de lo planificado cuenta 1 día de incumplimiento', (await p.textContent('#dlg')).match(/Inicio de la ejecución.{0,120}/));
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  await tab(p, 'pendientes'); ok(/Necesidades en ejecución: informar cuando la empresa/.test(await texto(p)), tag + 'la unidad ve que debe informar de la ejecución');
  await tab(p, 'necesidades'); await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  ok(!(await p.$('#nvConf')), tag + 'la unidad ya no da la conformidad (la da la SUIGE)');
  await p.fill('#nvFin', loc(Date.now() - 36e5)); await p.setInputFiles('#nvFirmado', { name: 'parte-firmado.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }); await p.fill('#nvEjec', 'Instaladas 4 cámaras; parte de trabajo firmado.');
  correos.length = 0; await p.click('[data-nacc=finalizar]'); await p.waitForTimeout(2500);
  ok(nec()[1].ESTADO === 'EJECUTADA' && !!nec()[1].FECHAFIN && /parte-firmado\.pdf/.test(nec()[1].ObservacionesDelExpediente || '') && correos.some(m => /NECESIDAD EJECUTADA: DAR LA CONFORMIDAD/.test(m.asunto)), tag + 'la unidad informa de la ejecución con el parte firmado: pasa a la SUIGE', JSON.stringify(correos.map(m => m.asunto)));
  await cerrarDlg(p);
  const csvN = (await descarga(p, () => p.click('[data-neccsv]'))).toString('utf8');
  ok(/N-1/.test(csvN) && /SAL-123\/26/.test(csvN) && /Sin crédito en el ejercicio/.test(csvN) && /Días de incumplimiento/.test(csvN) && /respuesta de la SUIGE \(25 d\)/.test(csvN), tag + 'CSV de necesidades (con días desde la petición e incumplimientos)');
  ok(errs.length === 0, tag + 'sin errores de página (necesidades, ejecución)', errs.join(' | '));
  await c.close();

  // 6c. Materiales del anexo y presupuestos de averías (solo SUIGE)
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'materiales'); await p.waitForTimeout(800);
  await p.click('[data-matcrear=mat]'); await p.waitForTimeout(3000); await p.click('[data-matcrear=pres]'); await p.waitForTimeout(3000);
  const LMat = lista('MESEINS MATERIALES'), LPres = lista('MESEINS PRESUPUESTOS');
  ok(LMat && LPres && LMat.campos.some(f => f.InternalName === 'PRECIO') && LPres.campos.some(f => f.InternalName === 'LINEAS') && !LPres.campos.some(f => /^_x/.test(f.InternalName)), tag + 'crea las listas de materiales del anexo y de presupuestos');
  ok(LMat.propios && LPres.propios && LMat.roles.some(([g]) => g === 100) && !LMat.roles.some(([g]) => g === 103) && LMat.roles.some(([u]) => u === 1), tag + 'las dos listas quedan solo para las SUIGE (SEGURIDAD_SUIGE…), sin el grupo de unidades', JSON.stringify(LMat.roles));
  ok((await p.$$('text=🔒 solo SUIGE')).length === 2, tag + 'la pestaña muestra que están protegidas');
  await p.evaluate(() => { const d = document.querySelector('#miTxt').closest('details'); d.open = true; });
  await p.fill('#miTxt', 'Código\tMaterial\tUd\tPrecio\nA-001\tCámara domo IP\tud\t245,30\nA-002\tFuente de alimentación 12 V\tud\t80\nB-010\tCable UTP cat. 6\tm\t1,20');
  await p.click('[data-matimportar]'); await p.waitForTimeout(3000);
  ok(LMat.items.length === 3 && LMat.items.find(x => x.CODIGO === 'A-001').PRECIO === 245.3 && /Importados 3 materiales/.test(await texto(p)), tag + 'importa el anexo pegado desde Excel (código, material, unidad, precio)', JSON.stringify(LMat.items.map(x => [x.CODIGO, x.PRECIO])));
  await p.evaluate(() => { const d = document.querySelector('#miTxt').closest('details'); d.open = true; }); await p.fill('#miTxt', 'A-002\tFuente de alimentación 12 V\tud\t82'); await p.click('[data-matimportar]'); await p.waitForTimeout(2500);
  ok(LMat.items.length === 3 && LMat.items.find(x => x.CODIGO === 'A-002').PRECIO === 82, tag + 'al volver a importar un código, actualiza su precio');
  await c.close();
  // La unidad pone un precio orientativo; no ve precios ni presupuestos
  Object.assign(partes().find(x => x.Id === 1), { MATERIALORIENT: 'Cámara nueva y fuente', PRECIOORIENT: 500 });
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(!tv.includes('materiales'), tag + 'la unidad no tiene la pestaña de materiales y precios'); }
  NEGADO.length = 0;
  const leeUni = await p.evaluate(() => fetch(location.origin + '/et/jige/colaborativo/_api/web/lists/getbytitle(\'MESEINS%20MATERIALES\')/items', { credentials: 'same-origin', headers: { Accept: 'application/json;odata=verbose' } }).then(r => r.status));
  ok(leeUni === 403, tag + 'y SharePoint no le deja leer la lista de precios (403)', String(leeUni));
  await tab(p, 'consulta'); await abrirSol(p, 1);
  ok(!(await p.$('#detPres')) && /Material y precio orientativo de la unidad/.test(await p.textContent('#dlg')), tag + 'en la ficha ve su precio orientativo, pero no el presupuesto');
  await c.close();
  // La SUIGE anota el presupuesto de la empresa y ve la diferencia con el anexo
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(tv.includes('materiales'), tag + 'la SUIGE tiene «Materiales y precios»'); }
  await tab(p, 'consulta'); await abrirSol(p, 1); await p.waitForSelector('#prTabla', { timeout: 8000 });
  ok(/orientativo/.test(await p.textContent('#detPres')) && /500,00/.test(await p.textContent('#detPres')), tag + 'la SUIGE ve lo que estima la unidad (500 €)');
  const idM = cod => String(LMat.items.find(x => x.CODIGO === cod).Id);
  await p.selectOption('#prTabla tr.prl >> nth=0 >> .prM', idM('A-001')); await p.fill('#prTabla tr.prl >> nth=0 >> .prQ', '2'); await p.fill('#prTabla tr.prl >> nth=0 >> .prPE', '260');
  await p.click('[data-pranadir]'); await p.selectOption('#prTabla tr.prl >> nth=1 >> .prM', idM('A-002')); await p.fill('#prTabla tr.prl >> nth=1 >> .prPE', '75');
  await p.click('[data-pranadir]'); await p.fill('#prTabla tr.prl >> nth=2 >> .prN', 'Desplazamiento urgente'); await p.fill('#prTabla tr.prl >> nth=2 >> .prPE', '40');
  const tot = await p.textContent('#prTot');
  ok(/635,00/.test(tot) && /572,60/.test(tot) && /\+22,40/.test(tot) && /fuera del anexo[^0-9]*40,00/.test(tot) && /\+135,00/.test(tot), tag + 'calcula el presupuesto (635 €), el anexo (572,60 €), la diferencia (+22,40 €), lo de fuera del anexo y la diferencia con el orientativo', tot);
  ok(/\+29,40/.test(await p.textContent('#prTabla')) && /-7,00/.test(await p.textContent('#prTabla')), tag + 'y la diferencia de cada línea (+29,40 € y −7,00 €)');
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1400, height: 1000 }); await p.evaluate(() => document.querySelector('#detPres').scrollIntoView()); await (await p.$('#detPres')).screenshot({ path: process.env.FOTOS + 'presupuesto.png' }); }
  await p.selectOption('#prDec', 'NO SE ASUME'); await p.click('[data-prguardar]'); await p.waitForTimeout(800);
  ok(/motivo de la decisión/.test(await p.textContent('#detPres')) && LPres.items.length === 0, tag + 'no asumir exige el motivo');
  await p.fill('#prRef', 'PRES-778/26'); await p.fill('#prMot', 'El precio de la cámara supera el del anexo'); await p.click('[data-prguardar]'); await p.waitForTimeout(2500);
  const pr1 = LPres.items[0] || {};
  ok(pr1.PARTEID === 1 && pr1.TOTALEMP === 635 && pr1.TOTALANEXO === 572.6 && pr1.DIFERENCIA === 22.4 && pr1.FUERAANEXO === 40 && pr1.DECISION === 'NO SE ASUME' && pr1.SUIGES === 'SUIGESUR' && JSON.parse(pr1.LINEAS).length === 3, tag + 'guarda el presupuesto con sus líneas, totales y decisión', JSON.stringify(pr1).slice(0, 300));
  ok(!('DIFERENCIA' in partes().find(x => x.Id === 1)) && !/635,00|TOTALEMP|LINEAS/.test(JSON.stringify(partes().find(x => x.Id === 1))), tag + 'en el parte (que ve la unidad) no queda ningún precio');
  await cerrarDlg(p); await abrirSol(p, 1); await p.waitForSelector('#prTabla', { timeout: 8000 });
  ok((await p.$$('#prTabla tr.prl')).length === 3 && await p.$eval('#prRef', x => x.value) === 'PRES-778/26', tag + 'al volver a abrir el parte, el presupuesto sigue ahí');
  await cerrarDlg(p); await tab(p, 'materiales'); await p.waitForTimeout(500);
  const tm = await texto(p);
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1400, height: 1000 }); await p.screenshot({ path: process.env.FOTOS + 'materiales.png', fullPage: true }); }
  ok(/Presupuestos y variación de precios \(1\)/.test(tm) && /SECURITAS/.test(tm) && /No asumidos/.test(tm) && /260,00 € \+6 %/.test(tm), tag + 'análisis: desviación por empresa y precio presupuestado medio de cada material frente al anexo', tm.slice(tm.indexOf('Relación de materiales'), tm.indexOf('Relación de materiales') + 400));
  ok(errs.length === 0, tag + 'sin errores de página (materiales y presupuestos)', errs.join(' | '));
  await c.close();

  // 6d. Instalada por la empresa · supervisión de la SUIGE
  ok(nec()[1].ESTADO === 'EJECUTADA' && /EJECUTADA POR LA EMPRESA/.test(nec()[1].ObservacionesDelExpediente || ''), tag + 'la necesidad queda ejecutada, pendiente de la conformidad de la SUIGE', String(nec()[1].ObservacionesDelExpediente || ''));
  const pRep = partes().find(x => x.Id === 1); Object.assign(pRep, { FECHASOLUCION: new Date(Date.now() - 864e5).toISOString(), ACCION: 'REPARADA', CONFORMIDAD: 'CONFORME', CRITICIDAD: 'GRAVE' });
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  await tab(p, 'pendientes');
  { const tp = await texto(p); ok(/necesidades ejecutadas, dar la conformidad/.test(tp) && /averías reparadas pendientes de supervisar/.test(tp), tag + 'Pendientes de la SUIGE: necesidades ejecutadas por dar la conformidad y averías reparadas por supervisar'); }
  await tab(p, 'necesidades'); await p.selectOption('#nAgr', ''); await p.selectOption('#nFase', '6'); await p.waitForTimeout(300);
  ok((await p.$$('[data-nid]')).length === 1, tag + 'filtro «Ejecutada: la SUIGE da la conformidad»');
  await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  await p.click('[data-nacc=conformidad]'); await p.waitForTimeout(400);
  ok(/Elige la conformidad y cómo se ha comprobado/.test(await p.textContent('#nAccMsg')), tag + 'la conformidad exige elegir cómo se ha comprobado');
  await p.selectOption('#nvConfS', 'CONFORME'); await p.selectOption('#nvMedio', 'SUPERVISADA IN SITU'); await p.fill('#nvObsConf', 'Comprobado el funcionamiento de las cámaras'); correos.length = 0; await p.click('[data-nacc=conformidad]'); await p.waitForTimeout(2500);
  ok(nec()[1].ESTADO === 'CERRADA' && nec()[1].CONFORMIDAD === 'CONFORME' && correos.some(m => /EJECUTADA Y CERRADA \(CONFORMIDAD DE LA SUIGE\)/.test(m.asunto)), tag + 'la SUIGE da la conformidad y se cierra (aviso a la unidad)');
  ok(nec()[1].SUPERVISION === 'SUPERVISADA IN SITU' && nec()[1].SUPERVISOR === 'NEGOCIADO SUR' && !!nec()[1].FECHASUPERV && /CONFORMIDAD DE SUIGESUR: CONFORME · SUPERVISADA IN SITU/.test(nec()[1].ObservacionesDelExpediente || ''), tag + 'la SUIGE registra la supervisión in situ de la necesidad instalada', JSON.stringify([nec()[1].SUPERVISION, nec()[1].SUPERVISOR]));
  await cerrarDlg(p); await tab(p, 'consulta'); await abrirSol(p, 1);
  ok(/Supervisión de la SUIGE · pendiente/.test(await p.textContent('#dlg')), tag + 'la avería grave reparada sale pendiente de supervisar', JSON.stringify([pRep.ESTADO, pRep.TIPOPARTE]));
  await p.selectOption('#supTipo', 'SUPERVISADA DOCUMENTALMENTE'); await p.click('[data-supparte="1"]'); await p.waitForTimeout(2500);
  ok(partes().find(x => x.Id === 1).SUPERVISION === 'SUPERVISADA DOCUMENTALMENTE' && /SUPERVISIÓN DE LA SUIGE/.test(partes().find(x => x.Id === 1).ObservacionesDelExpediente || ''), tag + 'y su supervisión (documental) queda en el parte');
  ok(errs.length === 0, tag + 'sin errores de página (supervisión)', errs.join(' | '));
  await c.close();

  // 6e0. El administrador puede mandar una necesidad a la papelera (queda anotado en su historial)
  { const LN = lista('MESEINS NECESIDADES'), base = LN.items[0], nb = { ...base, Id: 99, ESTADO: 'CERRADA', TITULONEC: 'Necesidad de prueba para borrar', ObservacionesDelExpediente: 'alta' }; LN.items.push(nb);
    ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
    await tab(p, 'necesidades'); await p.waitForTimeout(800); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300);
    await p.click('[data-nid="99"]'); await p.waitForTimeout(1200);
    await p.click('[data-nborrar="99"]'); await p.waitForTimeout(1200); await p.click('[data-nborrarok="99"]'); await p.waitForTimeout(2500);
    ok(!LN.items.some(x => x.Id === 99) && /ENVIADA A LA PAPELERA DE RECICLAJE POR ADMINISTRADOR/.test(String(nb.ObservacionesDelExpediente || '')), tag + 'el administrador manda una necesidad a la papelera (anotado en su historial)', String(nb.ObservacionesDelExpediente));
    ok(errs.length === 0, tag + 'sin errores de página (borrar necesidad)', errs.join(' | '));
    await c.close(); }
  // 6e. Unidades con MESEINS y la hucha: partidas, reparto, gastos automáticos y a mano, factura y OK
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'ajustes'); await p.waitForTimeout(800);
  await p.click('[data-umescrear]'); await p.waitForTimeout(2500);
  const LUM = lista('MESEINS UNIDADES');
  ok(LUM && !LUM.propios && LUM.campos.some(f => f.InternalName === 'MANDO3N'), tag + 'crea la lista de unidades con MESEINS (la leen todos)');
  await p.click('[data-umesedit]'); await p.waitForTimeout(1500);
  for (const uid of ['1', '3']) await p.check('.umesChk[data-uid="' + uid + '"]');
  await p.click('[data-umesguardar]'); await p.waitForTimeout(2500);
  ok(LUM.items.length === 2 && LUM.items.some(x => x.MANDO3N === 1 && x.SUIGES === 'SUIGESUR') && LUM.items.some(x => x.MANDO3N === 3 && x.SUIGES === 'SUIGENOR'), tag + 'marca las unidades con MESEINS (con su SUIGE)', JSON.stringify(LUM.items));
  await tab(p, 'economico'); await p.waitForTimeout(800);
  await p.click('[data-credcrear]'); await p.waitForTimeout(3000);
  const LE = lista('MESEINS ECONOMICO');
  ok(LE && LE.propios && LE.roles.some(([g]) => g === 100) && LE.roles.some(([g]) => g === 102) && !LE.roles.some(([g]) => g === 103), tag + 'crea la hucha solo para SUIGE e IGE', LE && JSON.stringify(LE.roles));
  await c.close();
  // La avería nº 1: la SUIGE asume 600 € de su presupuesto
  Object.assign(lista('MESEINS PRESUPUESTOS').items[0], { DECISION: 'SE ASUME', IMPORTEASUMIDO: 600 });
  ({ b: c, p, errs } = await abrir(b, 20, { verbose }));
  await tab(p, 'economico'); await p.waitForTimeout(1200);
  const mov = async (tipo, campos) => {
    await p.click('[data-crednuevo]'); await p.waitForTimeout(300);
    await p.selectOption('#mvTipo', tipo); await p.waitForTimeout(300); await p.selectOption('#mvSuige', 'SUIGESUR'); await p.waitForTimeout(300);
    for (const [k, v] of campos) { if (/^(mvDest|mvOrig|mvCG|mvVinc|mvCP)$/.test(k)) await p.selectOption('#' + k, v); else await p.fill('#' + k, v); }
    await p.click('[data-credguardar]'); await p.waitForTimeout(2000);
  };
  await mov('PARTIDA', [['mvImp', '20000'], ['mvConc', '1.ª partida'], ['mvRef', 'P-1/26']]);
  await mov('REPARTO', [['mvDest', '1'], ['mvImp', '15000']]);
  await mov('TRASPASO', [['mvOrig', '1'], ['mvDest', ''], ['mvImp', '500'], ['mvConc', 'Para cursos']]);
  await mov('GASTO', [['mvOrig', '1'], ['mvCG', 'CURSOS'], ['mvConc', 'Curso de operadores'], ['mvImp', '800'], ['mvFact', 'F-CUR-1'], ['mvRefOk', 'OK-55']]);
  ok(LE.items.length === 4 && LE.items.map(x => x.TIPOMOV).join() === 'PARTIDA,REPARTO,TRASPASO,GASTO' && LE.items[1].DESTINO3N === 1 && LE.items[1].DESTINONOMBRE === 'ACUARTELAMIENTO X', tag + 'anota la partida, el reparto a la unidad, un traspaso y un gasto a mano', JSON.stringify(LE.items.map(x => [x.TIPOMOV, x.IMPORTE, x.ORIGEN3N, x.DESTINO3N])));
  let th = await texto(p);
  ok(/Partidas \d{4} \(1\)/.test(th) && /20\.000,00 €/.test(th), tag + 'partidas del año (20.000 €)');
  // Bolsa de ACUARTELAMIENTO X: 15.000 − 500 = 14.500 asignado; gastos: necesidad 12.000 + avería 600 (comprometidos) + curso 800 (pagado)
  const filaB = async (nom) => (await p.locator('tr', { hasText: nom }).first().textContent()).replace(/\s+/g, ' ');
  const fAc = await filaB('ACUARTELAMIENTO X');
  ok(/14\.500,00/.test(fAc) && /12\.600,00/.test(fAc) && /800,00/.test(fAc) && /1\.100,00/.test(fAc), tag + 'bolsa de la unidad: asignado 14.500, comprometido 12.600 (necesidad y avería), pagado 800, disponible 1.100', fAc);
  const fSu = await filaB('Bolsa de la SUIGESUR');
  ok(/5\.500,00/.test(fSu), tag + 'bolsa de la SUIGE sin repartir: 5.500 (20.000 − 15.000 + 500)', fSu);
  ok(/6\.600,00 €/.test(th) && /🟡 COMPROMETIDO \(RC\)/.test(th) && /🟢 PAGADO \(OK\)/.test(th), tag + 'disponible total 6.600 € y gastos con su situación');
  // Factura real de la avería (650 €) y OK
  await p.click('[data-ecofact="averia|1"]'); await p.waitForTimeout(500);
  ok(await p.$eval('#mvTipo', x => x.value) === 'FACTURA' && await p.$eval('#mvVinc', x => x.value) === 'p1', tag + '«＋ Factura» desde el gasto de la avería');
  await p.fill('#mvImp', '650'); await p.fill('#mvFact', 'F-778'); await p.click('[data-credguardar]'); await p.waitForTimeout(2000);
  ok(LE.items.some(x => x.TIPOMOV === 'FACTURA' && x.PARTEID === 1 && x.IMPORTE === 650 && x.NUMFACTURA === 'F-778' && !x.FECHAOK), tag + 'factura de la avería anotada (650 €, sin OK)');
  th = await texto(p);
  ok(/🔵 FACTURADO/.test(th) && /\+50,00/.test(th), tag + 'la avería pasa a facturada, con la diferencia con lo asumido (+50 €)');
  const idF = LE.items.find(x => x.NUMFACTURA === 'F-778').Id;
  await p.click('[data-movok="' + idF + '"]'); await p.waitForTimeout(2000);
  ok(!!LE.items.find(x => x.Id === idF).FECHAOK, tag + '«✔ OK»: la factura queda pagada');
  const fAc2 = await filaB('ACUARTELAMIENTO X');
  ok(/1\.050,00/.test(fAc2) && /1\.450,00/.test(fAc2), tag + 'la bolsa cuenta la factura real: pagado 1.450, disponible 1.050', fAc2);
  await p.selectOption('#eEstado', '3'); await p.waitForTimeout(400);
  ok((await p.$$('[data-movedit], [data-ecofact]')).length >= 1 && !/COMPROMETIDO \(RC\)<\/span>/.test(await p.innerHTML('table.t >> nth=1')), tag + 'filtro por situación del gasto');
  await p.selectOption('#eEstado', ''); await p.waitForTimeout(300);
  const csvH = (await descarga(p, () => p.click('[data-credcsv]'))).toString('utf8');
  ok(/Bolsas/.test(csvH) && /F-778/.test(csvH) && /PARTIDA/.test(csvH), tag + 'CSV de la hucha (bolsas, gastos y movimientos)');
  await mov('SOLICITUD', [['mvDest', '1'], ['mvImp', '3000'], ['mvConc', 'Sustitución del CCTV']]);
  ok(/indica la unidad, el concepto \(650 o 660\) y la motivación/.test(await p.textContent('#credMsg')), tag + 'la solicitud de crédito exige el concepto y la motivación');
  await p.selectOption('#mvCP', '650'); await p.fill('#mvObs', 'Cámaras obsoletas sin repuesto'); await p.click('[data-credguardar]'); await p.waitForTimeout(2000);
  const solC = LE.items.find(x => x.TIPOMOV === 'SOLICITUD');
  ok(solC && solC.ESTADOSOL === 'PENDIENTE' && solC.CONCEPTOPRES === '650' && solC.DESTINO3N === 1 && /1\.050,00/.test(await filaB('ACUARTELAMIENTO X')), tag + 'la SUIGE solicita crédito del concepto 650 para la unidad (pendiente de IGE, aún no cuenta)', JSON.stringify([solC && solC.ESTADOSOL, solC && solC.CONCEPTOPRES, solC && solC.DESTINO3N, await filaB('ACUARTELAMIENTO X')]));
  ok(!(await p.$('[data-solacep]')), tag + 'la SUIGE no puede aceptar su propia solicitud');
  // Asignar bolsas desde la tabla y previsión frente a realidad
  ok(!!(await p.$('[data-crednuevo="PARTIDA"]')) && !!(await p.$('[data-crednuevo="REPARTO"]')), tag + 'la tabla de bolsas tiene «＋ Partida recibida» y «＋ Repartir a una unidad»');
  await p.click('[data-crednuevo^="REPARTO|1|"]'); await p.waitForTimeout(600);
  ok(await p.$eval('#mvTipo', x => x.value) === 'REPARTO' && await p.$eval('#mvDest', x => x.value) === '1', tag + '«＋ Asignar» en la fila de la unidad abre el reparto a esa unidad');
  await p.click('[data-credcancelar]'); await p.waitForTimeout(400);
  await p.evaluate(() => { const d = document.querySelector('#pvB').closest('details'); if (d) d.open = true; });
  await p.selectOption('#pvB', 'SUIGESUR|1'); await p.selectOption('#pvC', 'MANTENIMIENTO CORRECTIVO (AVERÍAS)'); await p.selectOption('#pvT', 'todo'); await p.fill('#pvI', '4000');
  await p.click('[data-pvguardar]'); await p.waitForTimeout(3000);
  { const pvs = LE.items.filter(x => x.TIPOMOV === 'PREVISION'); const fr = (await p.locator('tr', { hasText: 'Mantenimiento correctivo (averías)' }).first().textContent()).replace(/\s+/g, ' ');
    ok(pvs.length === 4 && pvs.every(x => x.IMPORTE === 1000 && x.ORIGEN3N === 1) && /4\.000,00/.test(fr) && /650,00/.test(fr), tag + 'previsión de 4.000 € en correctivo repartida en 4 trimestres frente a lo real (650 € de la avería)', fr);
    ok(/1\.050,00/.test(await filaB('ACUARTELAMIENTO X')), tag + 'la previsión no mueve dinero de las bolsas'); }
  if (process.env.FOTOS && !verbose) { await p.setViewportSize({ width: 1400, height: 1000 }); await p.screenshot({ path: process.env.FOTOS + 'economico.png', fullPage: true }); }
  ok(errs.length === 0, tag + 'sin errores de página (hucha)', errs.join(' | '));
  await c.close();
  // La unidad: no ve la hucha y solo da partes en las unidades con MESEINS
  ({ b: c, p, errs } = await abrir(b, 10, { verbose }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(!tv.includes('economico'), tag + 'la unidad no ve el módulo económico'); }
  await nuevo(p); await p.waitForTimeout(1500); await p.selectOption('[name=m1]', { index: 1 }); await elige(p, '[name=m2]', 'SUIGESUR'); await p.waitForTimeout(300);
  { const m3o = await p.$$eval('[name=m3] option', o => o.map(x => x.textContent).filter(x => !/Seleccionar|Elegir/.test(x))); ok(m3o.join() === 'ACUARTELAMIENTO X', tag + 'el parte solo ofrece las unidades con MESEINS', m3o.join(',')); }
  await cerrarDlg(p); await c.close();
  ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  { const tv = await p.$$eval('#tabs a', a => a.map(x => x.dataset.v)); ok(tv.includes('economico'), tag + 'IGE ve la hucha'); }
  await tab(p, 'economico'); await p.waitForTimeout(1200);
  { const solI = LE.items.find(x => x.TIPOMOV === 'SOLICITUD'); await p.fill('#solR' + solI.Id, 'Concedido con cargo al 650'); await p.click('[data-solacep="' + solI.Id + '"]'); await p.waitForTimeout(2000);
    ok(solI.ESTADOSOL === 'ACEPTADA' && /Concedido/.test(solI.RESPSOL || '') && /17\.500,00/.test(await (async () => (await p.locator('tr', { hasText: 'ACUARTELAMIENTO X' }).first().textContent()))()), tag + 'IGE acepta la solicitud: el crédito entra en la bolsa de la unidad (asignado 14.500 + 3.000)', JSON.stringify([solI.ESTADOSOL, solI.RESPSOL, (await p.locator('tr', { hasText: 'ACUARTELAMIENTO X' }).first().textContent()), await p.textContent('#credMsg')])); }
  await tab(p, 'necesidades'); await p.waitForTimeout(800); await p.selectOption('#nAgr', ''); await p.waitForTimeout(300); await p.click('[data-nid="' + nec()[1].Id + '"]'); await p.waitForTimeout(1200);
  ok(/💰 En la hucha/.test(await p.textContent('#dlg')) && /COMPROMETIDO \(RC\)/.test(await p.textContent('#dlg')) && /12\.000,00/.test(await p.textContent('#dlg')), tag + 'la ficha de la necesidad autorizada dice lo comprometido en la hucha');
  await c.close();

  // 7. Estadísticas, informe detallado y CSV (IGE)
  ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  await tab(p, 'estadisticas'); const tst = await texto(p);
  ok(/Por empresa/.test(tst) && /SECURITAS/.test(tst) && /Penalización estimada/.test(tst) && /Respuesta en plazo/.test(tst), tag + 'estadísticas de cumplimiento por empresa, contrato y SUIGE');
  await tab(p, 'informe'); const ti = await texto(p);
  ok(/Valoración, conclusiones y recomendaciones/.test(ti) && /(SATISFACTORIO|ACEPTABLE|MEJORABLE|DEFICIENTE)/.test(ti) && /Recomendaciones/.test(ti), tag + 'informe: valoración de la empresa con nota, conclusiones y recomendaciones');
  ok(/Comparativa por empresa/.test(ti) && /Incumplimientos/.test(ti) && /Reclamaciones, elevaciones y penalizaciones/.test(ti), tag + 'informe detallado por empresa con incumplimientos y reclamaciones');
  ok(/Supervisión de la SUIGE/.test(ti) && /Ya supervisadas: 1/.test(ti), tag + 'el informe detallado da la supervisión de la SUIGE (pendientes y hechas)');
  const csvI = (await descarga(p, () => p.click('[data-icsv]'))).toString('utf8');
  ok(/INFORME DE MESEINS/.test(csvI) && /SEC-778/.test(csvI) && /RECLAMACIÓN/.test(csvI), tag + 'Excel (CSV) del informe con los partes y sus reclamaciones');
  ok(errs.length === 0, tag + 'sin errores de página (informe)', errs.join(' | '));
  await c.close();

  // 7b. Unidad de cada usuario (lista común): el compañero ve todo lo de su unidad; sin unidad no da de alta
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'accesos'); await p.waitForTimeout(1500);
  await p.click('[data-uucrear]'); await p.waitForTimeout(2500);
  for (const id of [10, 12]) { await p.click('[data-uuedit="' + id + '"]'); await p.waitForTimeout(500); await p.selectOption('.uuSel', ['1']); await p.click('[data-uuguardar="' + id + '"]'); await p.waitForTimeout(1200); }
  ok(lista('USUARIOS UNIDADES').items.length === 2, tag + 'unidades asignadas en la lista común');
  await c.close();
  const deX = partes().filter(x => x.MANDO3N === 1).length, necX = lista('MESEINS NECESIDADES').items.filter(x => x.MANDO3N === 1).length;
  ({ b: c, p, errs } = await abrir(b, 12, { verbose }));
  ok(new RegExp('^' + deX + ' partes').test((await p.textContent('#estadoCarga')).trim()), tag + 'el compañero ve los partes de su unidad (' + deX + ')', await p.textContent('#estadoCarga'));
  await tab(p, 'necesidades'); ok((await p.$$('[data-nid]')).length === necX, tag + 'y las necesidades de su unidad (' + necX + ')');
  await nuevo(p); await p.waitForTimeout(1500);
  const m3o = await p.$$eval('[name=m3] option', o => o.map(x => x.textContent).filter(x => !/Seleccionar|Elegir/.test(x)));
  ok(m3o.length === 1 && m3o[0] === 'ACUARTELAMIENTO X', tag + 'el parte solo se puede dar en su unidad', m3o.join(','));
  await cerrarDlg(p); ok(!(await p.$('#tabs a[data-v="contratos"]')), tag + 'la unidad no ve los contratos si no es su responsable');
  await c.close();
  // Responsables del contrato (campo de personas): edita el marco y sus basados aunque sea de unidad
  const LCo = lista('MESEINS CONTRATOS'), mco = LCo.items.find(x => x.TIPOCONTRATO === 'ACUERDO MARCO'); mco.RESPCONTRATOId = { results: [12] };
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'contratos'); await p.waitForTimeout(800); await p.click('[data-contpermisos]'); await p.waitForTimeout(2000);
  const rC = (LCo.roles || []).map(x => x[0]);
  { const LPx = lista('MESEINS PARTES'), antes = [LPx.unica, LPx.propios, LPx.roles]; LPx.unica = true; LPx.roles = [[100, 1073741827], [30, 1073741827], [1, 1073741829]];
    await tab(p, 'accesos'); await p.waitForTimeout(1500); await p.click('[data-quitarborrar]'); await p.waitForTimeout(3000);
    ok(JSON.stringify(LPx.roles.slice().sort()) === JSON.stringify([[1, 1073741829], [100, 1073741930], [30, 1073741930]]), tag + 'Accesos: «Que nadie pueda borrar» cambia Colaborar por «Colaborar sin eliminar» (el Control total no cambia)', JSON.stringify(LPx.roles));
    await p.waitForTimeout(2500); { const tx = (await texto(p)).match(/Permiso para guardar[^.]*/); ok(tx && /✔ SEGURIDAD_SUIGESUR/.test(tx[0]), tag + 'Accesos reconoce «Colaborar sin eliminar» como permiso para guardar (✔ en el grupo)', tx && tx[0]); }
    [LPx.unica, LPx.propios, LPx.roles] = antes; }
  ok(ROLSB.creado && ROLSB.creado.Low === '1011030631' && (LCo.roles || []).every(x => x[1] === 1073741930), tag + 'crea el nivel «Colaborar sin eliminar» (sin borrar elementos ni versiones) y lo usa al dar permiso', JSON.stringify(ROLSB.creado));
  ok(LCo.unica && !LCo.propios && rC.includes(12) && rC.includes(100) && rC.includes(102), tag + 'Contratos: da «Colaborar sin eliminar» a las SUIGE, IGE y a los responsables (manteniendo los permisos del sitio)', JSON.stringify(LCo.roles));
  // Permisos de todas las listas: necesidades, contratos y las de lectura (y una hucha que se quedó solo con quien la creó)
  const LEc = lista('MESEINS ECONOMICO'), rolesEco = LEc && LEc.roles; if (LEc) LEc.roles = [[1, 1073741829]];
  await p.click('[data-permrevisar]'); await p.waitForTimeout(2500);
  { const tp = await texto(p); ok(/Permisos de las listas de MESEINS/.test(tp) && /MESEINS NECESIDADES/.test(tp) && /✕ SEGURIDAD_SUIGESUR \(escribir\)/.test(tp) && /✕ MESEINS_UNIDADES \(leer\)/.test(tp), tag + 'Accesos revisa los permisos de todas las listas (necesidades sin los grupos, contratos sin lectura para las unidades)'); }
  await p.click('[data-permarreglar]'); await p.waitForFunction(() => /Todos los grupos tienen lo que necesitan|No se pudo/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
  { const LNx = lista('MESEINS NECESIDADES'), LCx = lista('MESEINS CONTRATOS'), LUx = lista('MESEINS UNIDADES');
    ok(LNx.unica && (LNx.roles || []).some(([g, r]) => g === 100 && r === 1073741930) && (LNx.roles || []).some(([g, r]) => g === 103 && r === 1073741930) && (LCx.roles || []).some(([g]) => g === 103) && (LUx.roles || []).some(([g]) => g === 101),
      tag + '«🔧 Arreglar los permisos»: «Colaborar sin eliminar» en necesidades para SUIGE y unidades, y lectura en contratos y unidades con MESEINS', JSON.stringify([LNx.roles, LCx.roles])); }
  if (LEc) ok(LEc.roles.some(([g, r]) => g === 100 && r === 1073741930) && LEc.roles.some(([g, r]) => g === 102 && r === 1073741930) && !LEc.roles.some(([g]) => g === 103), tag + 'la hucha que solo tenía a su creador recupera a las SUIGE e IGE (y no a las unidades)', JSON.stringify(LEc.roles));
  ok(/Todos los grupos tienen lo que necesitan/.test(await texto(p)), tag + 'tras arreglarlos, todos los grupos en ✔', ((await texto(p)).match(/Permisos de las listas de MESEINS[\s\S]{0,1500}/) || [''])[0].replace(/\s+/g, ' ').match(/[^✔]{0,60}✕[^✔]{0,80}/g));
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 12, { verbose }));
  await tab(p, 'contratos'); await p.waitForTimeout(800);
  ok(/Contratos de mantenimiento/.test(await texto(p)) && (await p.$$('[data-conteditar]')).length === 2, tag + 'el responsable del acuerdo marco ve los contratos y edita el marco y su basado', (await p.$$('[data-conteditar]')).length);
  await p.click('[data-conteditar="' + mco.Id + '"]'); await p.waitForTimeout(400); await p.fill('#fCont [name=EMPRESA]', 'ADJUDICATARIA NUEVA SL'); await p.click('[data-contguardar]'); await p.waitForTimeout(1500);
  ok(mco.EMPRESA === 'ADJUDICATARIA NUEVA SL', tag + 'el responsable cambia la empresa adjudicataria escribiéndola a mano', mco.EMPRESA);
  ok(errs.length === 0, tag + 'sin errores de página (responsable del contrato)', errs.join(' | '));
  await c.close(); delete mco.RESPCONTRATOId; mco.EMPRESA = 'SECURITAS';
  // Una SUIGE cualquiera puede dar de alta y mantener el acuerdo marco (no el basado de otra SUIGE)
  ({ b: c, p, errs } = await abrir(b, 21, { verbose }));
  await tab(p, 'contratos'); await p.waitForTimeout(800);
  const edN = await p.$$eval('[data-conteditar]', x => x.map(e => +e.dataset.conteditar));
  ok(edN.length === 1 && edN[0] === mco.Id, tag + 'SUIGENOR edita el acuerdo marco y no el basado de SUIGESUR', JSON.stringify(edN));
  await p.click('[data-contnuevo]'); await p.waitForTimeout(400);
  const tiposN = await p.$$eval('#fCont [name=TIPOCONTRATO] option', o => o.map(x => x.value).filter(Boolean)), dlN = await p.$$eval('#dlEmp option', o => o.map(x => x.value));
  ok(tiposN.includes('ACUERDO MARCO') && tiposN.includes('CONTRATO BASADO') && dlN.includes('SECURITAS'), tag + 'la SUIGE puede dar de alta un acuerdo marco; la empresa se escribe o se elige de la lista', tiposN.join(',') + ' · ' + dlN.join(','));
  ok(errs.length === 0, tag + 'sin errores de página (SUIGE y acuerdo marco)', errs.join(' | '));
  await c.close();
  ({ b: c, p, errs } = await abrir(b, 13, { verbose }));
  await nuevo(p); await p.waitForTimeout(1500);
  ok(/No tienes unidad asignada/.test(await p.textContent('#fError')) && await p.$eval('#fEnviar', x => x.disabled), tag + 'sin unidad asignada no puede dar el parte');
  await cerrarDlg(p); await tab(p, 'necesidades'); await p.click('[data-necnueva]'); await p.waitForTimeout(1500);
  ok(/No tienes unidad asignada/.test(await p.textContent('#nError')), tag + 'ni pedir necesidades');
  ok(errs.length === 0, tag + 'sin errores de página (unidades)', errs.join(' | '));
  await c.close();
  L['USUARIOS UNIDADES'] = undefined;

  // 8. Pasar a histórico (administrador)
  ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true }));
  await tab(p, 'ajustes'); await p.waitForTimeout(800);
  ok(/Pasar a histórico/.test(await texto(p)), tag + 'Ajustes: «Pasar a histórico»');
  ok(/Configuración de MESEINS/.test(await texto(p)) && await p.$eval('#cComputo', x => x.value) === 'naturales', tag + 'Ajustes: configuración de MESEINS (por defecto, horas naturales)');
  await p.selectOption('#cComputo', 'laborables'); await p.selectOption('#cPenal', 'mayor'); await p.fill('#cFestivos', '08/12/2026'); await p.fill('#cRepN', '4'); await p.fill('#cEmpresas', 'EULEN\nSECURITAS\nEMPRESA ADJUDICATARIA 2027');
  await p.click('[data-cfgguardar]'); await p.waitForTimeout(1500);
  const desc = LP.info.Description || '', cj = JSON.parse((desc.match(/\[CONFIG MESEINS\](\{.*?\})\[\/CONFIG\]/) || [0, '{}'])[1]);
  ok(cj.computo === 'laborables' && cj.penal === 'mayor' && cj.repN === 4 && /08\/12\/2026/.test(cj.festivos) && /ADJUDICATARIA 2027/.test(cj.empresas), tag + 'guarda la configuración (y la lista de empresas) para todos en Colabora (descripción de la lista)', desc);
  await c.close(); ({ b: c, p, errs } = await abrir(b, 30, { verbose }));
  ok(/horas de días laborables/.test(await (async () => { await tab(p, 'estadisticas'); return texto(p); })()), tag + 'los demás usuarios la aplican al cargar (estadísticas en horas de días laborables)');
  await c.close(); ({ b: c, p, errs } = await abrir(b, 1, { verbose, admin: true })); await tab(p, 'ajustes'); await p.waitForTimeout(800);
  await p.click('[data-histver]'); await p.waitForTimeout(2000);
  ok(/Entran 2 registros/.test(await texto(p)), tag + 'por defecto entran los cerrados y los estadillos (2)', (await p.textContent('#histCaja')).slice(0, 200));
  ok(/Motivos de no autorizar/.test(await texto(p)) && /Sin crédito en el ejercicio/.test(await p.$eval('#cMotNec', x => x.value)), tag + 'Ajustes: catálogos de motivos y prioridades de las necesidades');
  await p.selectOption('#hLista', 'nec'); await p.waitForTimeout(300); await p.click('[data-histver]'); await p.waitForTimeout(2000);
  ok(/Entran 3 registros/.test(await texto(p)), tag + 'histórico: también se pueden pasar las necesidades cerradas (3)', (await p.textContent('#histCaja')).slice(0, 200));
  ok(errs.length === 0, tag + 'sin errores de página (histórico)', errs.join(' | '));
  await c.close();
  // El administrador puede mandar una necesidad a la papelera (queda anotado en su historial)

  // 9. Ningún correo lleva el nombre de otra aplicación
  ok(!todosCorreos.some(m => /CESI[OÓ]N|INCIDENTE DE SEGURIDAD|SINTSEG/i.test(m.asunto + ' ' + m.cuerpo)), tag + 'ningún correo lleva el nombre de otra aplicación', todosCorreos.map(m => m.asunto).join(' | '));
  await b.close();
}
await escenario(false);
if (!process.env.SOLO_LIGERO) await escenario(true);   // SOLO_LIGERO=1 para una prueba rápida
console.log(fallos ? '\nHAY FALLOS (' + fallos + ')' : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
