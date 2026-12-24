// Prueba del visor (copia de pruebas) leyendo las bandejas de las células con el servicio de MENSADEF (mensadefapi), con
// datos simulados: usuario → células → bandejas tipoES 1 y 2 paginadas. VERBOSE=1 para SharePoint 2013 (odata=verbose).
// SINCORREO=1: SharePoint no tiene el correo del usuario; se toma de las consultas que ya hizo la aplicación en la página.
// (Playwright no aplica CORS a las respuestas simuladas: el «primero sin cookies, luego con la sesión» no se puede comprobar aquí.)
import { createRequire } from 'module';
import { simularColabora, nuevoEstado, listasPreparadas } from './colabora-simulada.mjs';
const trazasPedidas = [];
const red = { crear: [], guardar: [], mover: [], salida: [], sp: [], responder: [], borrar: [], remitir: [], copiar: [] }; let simBorrador = false, simPasado = false;   // simBorrador: la salida 2 de SECRETARIA pasa a ser un borrador (prueba de «Modificar»)   // 10/12/2026: lo que «Redactar oficio» escribe en el MENSADEF simulado   // 10/12/2026: consultas de trazabilidad pedidas al MENSADEF simulado
const require = createRequire(import.meta.url);
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const O = 'https://mensadef.mdef.es', API = 'https://mensadefapi.mdef.es', WEB = '/ambito/2SUIGE';
const verbose = !!process.env.VERBOSE;
const G4 = '44444444-4444-4444-4444-444444444444', G1 = '8d714e44-b2b5-41a8-9780-2228204861b5', G2 = '11111111-2222-3333-4444-555555555555', G3 = '99999999-8888-7777-6666-555555555555';
let nClaves = 0, marcadoLeido = 0; let sesion = !process.env.PORTAL || !!process.env.SESION; /* PORTAL=1: se empieza en la portada sin sesión en el ámbito */ const distribuciones = [], comentarios = [], banderasPuestas = [], rubricas = [], leidos = [];
const PASS = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6', UID = 'abcdef01-2345-6789-abcd-ef0123456789';
// Consulta que hace la aplicación de MENSADEF al cambiar de célula (de ahí el favorito toma las cabeceras)
const consultaApp = pg => pg.evaluate(([P, U]) => fetch('https://mensadefapi.mdef.es/api/usuariovista/UsuarioVistaObtener?emailUsuario=persona%40pruebas.invalid', { headers: { 'Content-Type': 'application/json', passcode: P, user: U } }).catch(() => 0), [PASS, UID]);
const hoy = new Date(); const hace = h => { const d = new Date(hoy.getTime() - h * 3600e3); return d.toISOString().slice(0, 19); };
// Bandeja simulada: SEGURIDAD tiene 130 mensajes de entrada (2 páginas) en las últimas horas y otros antiguos; SECRETARIA 3
// PRESENTA: datos ficticios pero verosímiles para las capturas de presentación (no son mensajes reales)
const ASUNTOS = ['Revista anual de seguridad de instalaciones · calendario', 'Solicitud de visita a acuartelamiento durante festivos', 'Actualización del plan de seguridad de la base',
  'Informe de incidencias del mes de octubre', 'Instrucciones para el control de accesos de personal civil', 'Remisión de normativa de protección de la información',
  'Convocatoria de reunión de coordinación de seguridad', 'Petición de datos para el informe trimestral', 'Ejercicio de evacuación · resultados y lecciones aprendidas',
  'Mantenimiento de sistemas de videovigilancia', 'Designación de responsables de seguridad por unidad', 'Comunicación de obras en el perímetro'];
const bandeja = (cel, es, pag, tam) => {
  const total = cel === G1 && es === '1' ? 230 : cel === G2 ? 3 : cel === G4 ? 500 : 0;
  const els = [];
  for (let i = (pag - 1) * tam; i < Math.min(total, pag * tam); i++) els.push({ IdMensaje: '0000' + cel.slice(0, 4) + '-' + es + '000-0000-0000-' + String(i).padStart(12, '0'), IdBuzonCelula: G3, Asunto: process.env.PRESENTA ? ASUNTOS[i % ASUNTOS.length] : 'Mensaje ' + i + ' de ' + cel.slice(0, 4),
    Cuerpo: process.env.PRESENTA ? '<p>Se remite para su conocimiento y efectos la documentación adjunta. Se ruega acuse de recibo y, en su caso, la designación de un punto de contacto antes del próximo viernes.</p>' : '<p>Texto del mensaje ' + i + '</p><script>alert(1)</script>', Fecha: hace(i < 130 ? i * 0.3 : 24 * 40 + i), FechaRegistroEntrada: hace(i), IdEstadoMensaje: 3,
    NombreEstadoUltimaDistribucionSalida: es === '2' && i === 0 ? 'Pendiente de Validar' : '', EstadoMensaje: es === '2' && i === 0 ? 'Borrador' : es === '2' && i === 2 ? 'Enviado' : es === '2' && i === 1 ? 'Pendiente de firma' : i === 7 ? 'Pendiente de firma' : i % 3 ? 'Pendiente' : 'Leído', EstadoParaUsuario: i % 2 ? 'No leído' : 'Leído', TipoES: es === '1' ? 'E' : 'S', TipoMensaje: i % 4 ? 'Informe' : 'Orden', CodigoPrioridad: i % 9 ? 'R' : 'U',
    CelulaRemitente: i % 2 ? 'ET 2SUIGE JEFATURA' : 'ET 2SUIGE REGISTRO', CelulaDestinataria: 'ET 2SUIGE SETEC SEGURIDAD', NumeroRegistroEntrada: 'RE-' + i, Sref: i === 3 ? 'Su escrito n.º RE-1 de 12/11/2026' : i === 4 ? 'S/Ref.: RS-ANTIGUO-9 (correo)' : 'SREF-' + i,
    ContieneAnexos: i % 5 === 0 ? 'Sí' : 'No', Leido: !!(i % 3), Actuacion: i % 3 === 0 ? 'ACCIÓN' : i % 3 === 1 ? 'INFORMACIÓN' : '', UltimoComentario: comExtra && cel === G1 && es === '1' && i === 2 ? 'Revisado, falta el informe — OTRA PERSONA' : comExtra && cel === G1 && es === '1' && i === 6 ? 'Añadido al Punto de Situación por OTRA PERSONA el 18/11/2026 · SENDERO' : i % 10 === 5 ? 'Añadido como tarea en META (META) por OTRA PERSONA el 12/11/2026, 10:00:00 · SENDERO' : i % 4 === 0 ? 'Comentario ficticio ' + i : '', Firma: i % 2 ? (process.env.PRESENTA ? 'GENERAL JEFE DE LA SUIGE' : 'GENERAL JEFE <b>A</b>') : '', MotivoDistribucion: i % 3 ? 'Para conocimiento' : 'Para actuación', EnviableARubrica: es === '2' ? 'true' : 'false', BuzonPersonal: false, IdEtiqueta: i % 6 === 0 ? 1 : i % 6 === 1 ? 4 : i % 11 === 2 ? 9 : 0, IdCelulaRM: G3 });
  // 25/11/2026: un registro con el formato real (RE-001-S-26-…) en la salida de REGISTRO (célula que no se carga), citado con su
  // fecha en «Su referencia» del mensaje 6 de SETEC SEGURIDAD (el buscador de MENSADEF no encuentra por registro)
  els.forEach(e => { if (cel === G4 && es === '2' && /0{9}100$/.test(e.IdMensaje)) e.NumeroRegistroSalida = 'RE-001-S-26-04675075';
    if (cel === G1 && es === '1' && /0{11}8$/.test(e.IdMensaje)) e.Sref = 'S/REF RE-001-S-26-07777777 de 01/10/2026';
    if (cel === G1 && es === '1' && /0{11}9$/.test(e.IdMensaje)) e.Sref = '07777777';   // registro recortado
    // «N.º referencia» (caso real del usuario): el 10 es RE-001-E-26-05320937; el 2 lo cita de verdad; el 12 solo lleva «RE-001-E-26»
    if (cel === G1 && es === '1' && /0{10}10$/.test(e.IdMensaje)) e.NumeroRegistroEntrada = 'RE-001-E-26-05320937';
    if (cel === G1 && es === '1' && /0{11}2$/.test(e.IdMensaje)) e.Sref = 'Contestación a su escrito RE-001-E-26-05320937';   // (una ENTRADA que la cita: con la lógica de 25/11 no cuenta)
    if (cel === G2 && es === '2' && /0{11}1$/.test(e.IdMensaje)) e.Sref = 'Contestación a su escrito RE-001-E-26-05320937';   // nuestra contestación (salida)
    if (cel === G2 && es === '2' && /0{11}2$/.test(e.IdMensaje)) e.Sref = 'Su escrito RE-1';   // salida que contesta a RE-1
    // 30/11/2026: estados «Entregado» y «Registrado» (en el diseño nuevo, el desplegable los llama «Entradas» y «Salidas»)
    if (cel === G1 && es === '1' && /0{10}(20|21)$/.test(e.IdMensaje)) e.EstadoMensaje = 'Entregado';
    if (cel === G1 && es === '1' && /0{10}22$/.test(e.IdMensaje)) e.EstadoMensaje = 'Registrado';
    if (cel === G2 && es === '2' && /0{11}0$/.test(e.IdMensaje)) { e.Sref = 'Su escrito RE-001-E-26-05320937'; e.NumeroRegistroSalida = 'RE-001-S-26-09990000'; e.Asunto = 'Salida que contesta'; }   // salida: su «Su referencia» es una ENTRADA nuestra
    if (cel === G1 && es === '1' && /0{10}12$/.test(e.IdMensaje)) e.Sref = 'S/REF RE-001-E-26 ESTADILLO MENSUAL';
    // 03/12/2026 (caso real del usuario): nuestro registro de salida citado tras «Nuestra referencia» con barras; el mensaje
    // no está en las salidas sino en una ENTRADA de REGISTRO → «busca en todo» (entradas y salidas)
    if (cel === G1 && es === '1' && /0{10}13$/.test(e.IdMensaje)) e.Sref = 'NG-SVsACTO\\01\\L20\\261125 -RE-001-S-26-04743469 de ' + new Date(hoy.getTime() - 30 * 3600e3).toLocaleDateString('es-ES');
    if (cel === G4 && es === '1' && /0{9}101$/.test(e.IdMensaje)) e.NumeroRegistroSalida = 'RE-001-S-26-04743469';
    if (simBorrador && cel === G2 && es === '2' && /0{11}2$/.test(e.IdMensaje)) { e.EstadoMensaje = 'Borrador'; e.NombreEstadoUltimaDistribucionSalida = ''; delete e.NumeroRegistroSalida; e.Asunto = 'Borrador simulado'; if (simPasado) e.NombreEstadoUltimaDistribucionSalida = 'Pendiente de Validar'; }
    if (cel === G1 && es === '1' && /0{11}6$/.test(e.IdMensaje)) e.Sref = '550/PC/OS-RE-001-S-26-04675075 de ' + new Date(hoy.getTime() - 30 * 3600e3).toLocaleDateString('es-ES'); });
  return { ListaElementos: els, ListaAgrupaciones: [], IndicePagina: pag, TamanoPagina: tam, TotalRegistros: total };
};
const b = await chromium.launch();
const mp = await b.newPage();
// FINAL=1: prueba el favorito definitivo (marcador-visor-mensadef.html) en lugar del de pruebas
const FINAL = !!process.env.FINAL, MEM = FINAL ? 'visorMensadef.' : 'visorMensadefPruebas.';
await mp.goto(new URL(FINAL ? '../marcador-visor-mensadef.html' : '../marcador-visor-mensadef-pruebas.html', import.meta.url).href);
const codigo = decodeURIComponent((await mp.getAttribute('#marcador', 'href')).slice(11));
const ctx = await b.newContext({ acceptDownloads: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const llamadas = [], buscadosRef = []; let comExtra = false;   // comExtra: en la siguiente lectura llegan comentarios nuevos
await ctx.route(API + '/**', r => {
  const u = new URL(r.request().url()), q = Object.fromEntries(u.searchParams), ruta = u.pathname.replace('/api/', '');
  llamadas.push(ruta + (q.idCelula ? ' ' + q.idCelula.slice(0, 4) + ' es' + q.tipoES + ' p' + q.indicePagina : ''));
  const H = { 'Access-Control-Allow-Origin': O, 'Access-Control-Allow-Credentials': 'true' };
  // ACCEPT406=1: el servicio contesta 406 si no se pide JSON en la cabecera Accept
  if (process.env.ACCEPT406 && !/application\/json/.test(r.request().headers().accept || '')) return r.fulfill({ status: 406, headers: H, body: '' });
  // Como el real: sin las cabeceras de la aplicación (passcode y user) contesta 406
  const hd = r.request().headers();
  if (r.request().method() === 'OPTIONS') return r.fulfill({ headers: Object.assign({ 'Access-Control-Allow-Headers': 'content-type, passcode, user', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS' }, H), body: '' });
  // Como el real: lo del ámbito con la colección raíz (la de la portada) contesta 500
  if (process.env.PORTAL && /^(etiqueta\/EtiquetasObtener|ambito\/UsuarioCelulas|buzon\/ObtenerBuzonCelula)$/.test(ruta) && !/\/ambito\//i.test(q.urlColeccionSitio || '')) return r.fulfill({ status: 500, headers: H, body: '' });
  if (ruta === 'usuariovista/UsuarioVistaObtener') return r.fulfill({ headers: H, json: {} });
  // Como el real: la consulta sin clave devuelve la clave en las cabeceras de la respuesta (IdUsuario = passcode, User)
  // (como en el real, MensadefActivo responde pero sin clave; la da ValidateUser con la cuenta del usuario)
  if (ruta === 'ambitocomun/MensadefActivo') return r.fulfill({ headers: H, json: true });
  if (ruta === 'usuario/ValidateUser') { nClaves++; const ok = !process.env.NOCLAVE && q.idUsuario === 'persona'; return r.fulfill({ headers: Object.assign({ 'Access-Control-Expose-Headers': 'IdUsuario, User' }, H, ok ? { IdUsuario: PASS, User: UID } : {}), json: true }); }
  if (hd.passcode !== PASS || hd.user !== UID) return r.fulfill({ status: 406, headers: H, body: '' });
  if (q.emailUsuario !== 'persona@pruebas.invalid' || q.urlColeccionSitio !== O + WEB) return r.fulfill({ status: 400, headers: H, json: { error: 'parámetros' } });
  if (ruta === 'usuario/ConsultaUsuarioDicodefPorCorreo' && process.env.PORTAL) return r.fulfill({ headers: H, json: { Datos: { IdUsuario: 999, Nombre: 'PERSONA', Correo: q.emailUsuario } } });
  if (ruta === 'usuario/ConsultaUsuarioDicodefPorCorreo') return r.fulfill({ headers: H, json: { Datos: { IdUsuario: 77, Nombre: 'PERSONA', Correo: q.emailUsuario } } });
  // Como el real: con un número de usuario que no es el suyo contesta 500
  if (ruta === 'ambito/UsuarioCelulas' && process.env.PORTAL && q.idUsuario !== '77') return r.fulfill({ status: 500, headers: H, body: '' });
  if (ruta === 'ambito/UsuarioCelulas') return r.fulfill({ headers: H, json: q.idUsuario !== '77' ? [] : q.tipoCelula === '4' ? [{ IdCelula: G1, NombreCelula: 'SETEC SEGURIDAD', TipoCelula: 4 }, { IdCelula: G2, NombreCelula: 'SETEC SECRETARIA', TipoCelula: 4 }]
    : [{ IdCelula: G1, NombreCelula: 'SETEC SEGURIDAD', TipoCelula: 4 }, { IdCelula: G2, NombreCelula: 'SETEC SECRETARIA', TipoCelula: 4 }, { IdCelula: G4, NombreCelula: 'ET 2SUIGE REGISTRO', TipoCelula: 1 }, { IdCelula: G3, NombreCelula: 'ET 2SUIGE JEFATURA PORTAFIRMAS', TipoCelula: 2 }] });
  // Catálogo de banderas, como el real: [{IdEtiqueta, Nombre, Color}] (la 9 no está: se ve como «Bandera 9»)
  // 25/11/2026: distribuir (como la escucha v8): datos del asistente, células del ámbito y Crear
  if (ruta === 'ambito/DatosEstaticosDistribucionInternaEntrada') return r.fulfill({ headers: H, json: { TiposMotivoDistribucionAsistenteBasico: [{ ID: 1, Nombre: 'Para conocimiento' }, { ID: 2, Nombre: 'Para acción' }, { ID: 3, Nombre: 'Otro' }],
    TiposVisibilidadDistribucionInternaAsistenteBasico: [{ ID: 1, Nombre: 'Solo la célula' }, { ID: 3, Nombre: 'Célula y superiores' }], FavoritosDelUsuario: [{ IdCelula: G2, ID: 'f1', Nombre: 'SETEC SECRETARIA', ResponsableCelula: 'X', OtrosResponsables: [] }, { IdCelula: G1, ID: 'f2', Nombre: 'SETEC SEGURIDAD' }] } });
  if (ruta === 'ambito/Celula') return r.fulfill({ headers: H, json: [{ IdCelula: G2, Nombre: 'SETEC SECRETARIA' }, { IdCelula: G1, Nombre: 'SETEC SEGURIDAD' }, { IdCelula: G3, Nombre: 'PROCOR <b>X</b>' }, { IdCelula: 'dddddddd-0000-0000-0000-000000000000', Nombre: 'DESHABILITADA', Deshabilitada: true }] });
  if (ruta === 'mensajeDistribucionInternaEntrada/Crear') { distribuciones.push({ metodo: r.request().method(), q: [...u.searchParams.keys()].join(','), cuerpo: JSON.parse(r.request().postData() || '{}'), passcode: hd.passcode === PASS }); return r.fulfill({ headers: H, json: true }); }
  if (ruta === 'etiqueta/EtiquetasObtener') return r.fulfill({ headers: H, json: [{ IdEtiqueta: 1, Nombre: 'Urgente', Color: '#FF0000' }, { IdEtiqueta: 4, Nombre: 'Finalizado', Color: 'verde' }, { IdEtiqueta: 5, Nombre: 'Seguimiento', Color: 'x;}<b>' }] });
  // Cuerpo del mensaje con sus anexos (como el real: solo responde con el modoVer que usa la aplicación)
  // 10/12/2026: «✍ Redactar oficio», como el real (escucha v9)
  { const met = r.request().method(), cuerpo = () => { try { return JSON.parse(r.request().postData() || '{}'); } catch (e) { return {}; } };
    const TA = 'tipo-autoridad-guid', BORR = '0000' + G2.slice(0, 4) + '-2000-0000-0000-000000000002';
    if (ruta === 'ambito/DatosEstaticosMensaje') return r.fulfill({ headers: H, json: { Prioridades: [{ ID: 1, Nombre: 'Ordinaria' }, { ID: 2, Nombre: 'Urgente' }], TiposUso: [{ ID: 1, Nombre: 'Oficial' }, { ID: 2, Nombre: 'Personal' }],
      TiposMensaje: [{ ID: 1, Nombre: 'Oficio' }, { ID: 2, Nombre: 'Nota interior' }], TiposMensajesCampos: [{ Nombre: 'Oficio', Campos: [{ Nombre: 'Asunto', Obligatorio: true }, { Nombre: 'NREF', Obligatorio: true }] }],
      AutoridadesFirma: [{ ID: 'aut-titular', NombreCompleto: 'JEFE SIMULADO', IdUsuario: 77 }, { ID: 'aut-deleg', NombreCompleto: 'GENERAL SIMULADO', IdUsuario: 5 }],
      Celulas: [{ IdCelula: G1, Nombre: 'SETEC SEGURIDAD' }, { IdCelula: G2, Nombre: 'SETEC SECRETARIA' }], IdCelulaReferenciaSalida: G2 } });
    if (ruta === 'ambito/UsuarioFavoritos') return r.fulfill({ headers: H, json: { Modelo: { UsuariosFavoritos: [{ ID: 'fav1', Nombre: 'DIGEREM', TipoDestinatario: 'Autoridad', IdTipoDestinatario: TA, IDValor: 'val-digerem' }, { ID: 'fav2', Nombre: 'CÉLULA <b>X</b>', TipoDestinatario: 'Célula', IdTipoDestinatario: 'tipo-celula', IDValor: 'val-x' }], OrganismosPublicos: [] }, Correcto: true } });
    if (ruta === 'listadestinatarios/ListasDestinatariosObtener') return r.fulfill({ headers: H, json: { ListaElementos: [{ IdListaPedefinida: 'l1', Nombre: 'Mandos', DestinatariosLista: [{ Nombre: 'MANDO 1', TipoDestinatario: 'Autoridad', IdTipoDestinatario: TA, IDValor: 'v-m1' }, { Nombre: 'MANDO 2', TipoDestinatario: 'Autoridad', IdTipoDestinatario: TA, IDValor: 'v-m2' }] }], TotalRegistros: 1 } });
    if (ruta === 'estructuraorganica/BuscarAutoridad') return r.fulfill({ headers: H, json: /jefe/i.test(q.nombreAutoridadBuscar) ? [{ Nombre: 'JEFE DE <b>PRUEBAS</b>', Abreviatura: 'JP', IdAmbito: 'amb-1', Email: 'jp@pruebas.invalid', NombrePersona: 'PERSONA X', IdAutoridad: 'ldap-1', deshabilitado: false, habilitadaComoDestinatario: true }] : [] });
    if (ruta === 'delegado/DelegadosPorIdAutoridad') return r.fulfill({ headers: H, json: [{ IdAutoridad: q.idAutoridad, ListaUsuariosDelegados: q.idAutoridad === 'aut-deleg' ? [{ IdDelegado: 'del-1', IdUsuario: 77, EmailUsuario: 'persona@pruebas.invalid', ListaMotivos: [{ IdMotivo: 2, Nombre: 'Por ausencia' }] }] : [], ListaAutoridadesDelegadas: [] }] });
    if (ruta === 'mensaje/Crear' && met === 'POST') { red.crear.push(cuerpo()); return r.fulfill({ headers: H, json: { IdMensajeRegistroManual: null, ID: 'int-1', IdMensaje: 'cccccccc-0000-0000-0000-000000000001', CarpetaTemporalUrl: 'http://servidor-interno' + WEB.toUpperCase() + '/SMDMDDocumentosTemporales/int-1/' } }); }
    if (ruta === 'mensaje/ObtenerCuerpo' && q.modoVer === 'false' && q.id === 'cccccccc-0000-0000-0000-000000000001') return r.fulfill({ headers: H, json: { ID: 'int-1', CodigoPrioridad: 1, ListaSP: 'SMDMDMensajes', IdElementoSP: 55, AnexosFisicos: [], Seguimiento: false } });
    if (ruta === 'mensaje/ObtenerCuerpo' && q.modoVer === 'false' && q.id === BORR) return r.fulfill({ headers: H, json: { ID: 'int-b', Asunto: 'Borrador simulado', Cuerpo: '<p>Texto <b>viejo</b></p><script>window.malo=1</script><img src=x onerror="window.malo=2">', CodigoPrioridad: 1, CodigoTipoMensaje: 1, CodigoTipoUso: 1,
      Destinatarios: [{ IdTipoDestinatario: TA, IDValor: 'v9', Nombre: 'DEST VIEJO' }], DestinatariosCopia: [], IdAutoridad: 'aut-titular', IdCelulaOrigen: G1, SREF: '', NREF: 'N/1', ListaSP: 'L', IdElementoSP: 7, Seguimiento: false, AnexosFisicos: [], AnexosDigitales: [{ Id: 'an-1', Titulo: 'Anexo viejo', Nombre: 'viejo.pdf' }] } });
    // 14/12/2026: «Responder», como el real (escucha v9): la respuesta rellena y el borrador enlazado al original
    if (ruta === 'mensaje/MensajeCrearRespuestaObtener') return r.fulfill({ headers: H, json: { SREF: 'RE-001-E-26-0000005', NREF: '', Asunto: 'RE: Mensaje 5 de <b>prueba</b>', IdAutoridad: 'aut-remitente', Autoridad: 'JEFE QUE LO MANDÓ', IdTipoDestinatario: TA } });
    if (ruta === 'mensaje/Responder' && met === 'POST') { red.responder.push({ q: Object.assign({}, q), c: cuerpo() }); if (q.idPlantilla === 'null') return r.fulfill({ status: 400, headers: H, json: { Message: 'idPlantilla no válido' } });
      return r.fulfill({ headers: H, json: { IdMensajeRegistroManual: null, ID: 'int-r', IdMensaje: 'cccccccc-0000-0000-0000-000000000002', CarpetaTemporalUrl: O + WEB + '/SMDMDDocumentosTemporales/int-r' } }); }
    if (ruta === 'mensaje/ObtenerCuerpo' && q.modoVer === 'false' && q.id === 'cccccccc-0000-0000-0000-000000000002') return r.fulfill({ headers: H, json: { ID: 'int-r', CodigoPrioridad: 1, ListaSP: 'SMDMDMensajes', IdElementoSP: 56, AnexosFisicos: [], Seguimiento: false } });
    // 16/12/2026: «Remitir», como el real (escucha v9): la remisión rellena con los anexos del original, el borrador enlazado y CopiarAnexosATemporal
    if (ruta === 'mensaje/MensajeCrearRemisionObtener') return r.fulfill({ headers: H, json: { Asunto: 'Mensaje 5 de <b>prueba</b>', SREF: 'RE-001-E-26-0000005', NREF: 'N/ORIG', MensajeAnexosDigitalesList: [{ Titulo: 'Anexo <i>uno</i>', Nombre: 'uno.pdf', Id: 'guid-an-1', Firma: false }, { Titulo: 'Anexo dos', Nombre: 'dos.pdf', Id: 'guid-an-2', Firma: false }], MensajeAnexosFisicosList: [] } });
    if (ruta === 'mensaje/Remitir' && met === 'POST') { red.remitir.push({ q: Object.assign({}, q), c: cuerpo() }); return r.fulfill({ headers: H, json: { IdMensajeRegistroManual: null, ID: 'int-m', IdMensaje: 'cccccccc-0000-0000-0000-000000000003', CarpetaTemporalUrl: O + WEB + '/SMDMDDocumentosTemporales/int-m' } }); }
    if (ruta === 'mensaje/ObtenerCuerpo' && q.modoVer === 'false' && q.id === 'cccccccc-0000-0000-0000-000000000003') return r.fulfill({ headers: H, json: { ID: 'int-m', CodigoPrioridad: 1, ListaSP: 'SMDMDMensajes', IdElementoSP: 57, AnexosFisicos: [], Seguimiento: false } });
    if (ruta === 'mensaje/CopiarAnexosATemporal' && met === 'PUT') { red.copiar.push({ q: Object.assign({}, q), c: cuerpo() }); return r.fulfill({ headers: H, json: {} }); }
    if (ruta === 'mensaje/Borrar' && met === 'DELETE') { red.borrar.push(Object.assign({}, q)); return r.fulfill({ headers: Object.assign({ 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE' }, H), json: { Correcto: true, MensajeInformativo: '', ListaRespuestas: [] } }); }
    if (ruta === 'mensaje/Guardar' && met === 'PUT') { red.guardar.push(cuerpo()); return r.fulfill({ headers: H, json: { Correcto: true, MensajeInformativo: '', ListaRespuestas: [] } }); }
    if (ruta === 'mensaje/MoverAnexos' && met === 'PUT') { red.mover.push(q.id); return r.fulfill({ headers: H, json: {} }); }
    if (ruta === 'ambito/DatosEstaticosDistribucionInternaSalida') return r.fulfill({ headers: H, json: { TiposMotivoDistribucion: [{ ID: 1, Nombre: 'Para validar' }, { ID: 2, Nombre: 'Para informe' }], TiposVisibilidadDistribucionInterna: [{ ID: 1, Nombre: 'Personal' }, { ID: 3, Nombre: 'Célula' }], FavoritosDelUsuario: [{ IdCelula: G2, ID: 'favsal-1', Nombre: 'SETEC SECRETARIA', ResponsableCelula: 'JEFE SECRETARIA' }] } });
    if (ruta === 'mensajeDistribucionInternaSalida/Crear' && met === 'POST') { red.salida.push(cuerpo()); return r.fulfill({ headers: H, json: { Correcto: true, MensajeInformativo: '', ListaRespuestas: [] } }); }
  }
  // 10/12/2026: trazabilidad, como el real (escucha v7): paginado (aquí como mucho 5 por página, para probar que se leen todas)
  const pagina = (l) => { const n = Number(q.indicePagina) || 1, t = Math.min(Number(q.tamanoPagina) || 5, 5); return l.slice((n - 1) * t, n * t); };
  if (/^(mensajeDistribucionInternaEntrada\/DistribucionesMensaje|mensaje\/MensajeHistoricoRegistroObtener|mensajevisibilidad\/Obtener|geiser\/HistorialTrazasGeiser)$/.test(ruta)) {
    trazasPedidas.push(ruta + ' p' + q.indicePagina + ' ' + (q.idMensaje || '').slice(-4));
    const con = /0{11}5$/.test(q.idMensaje || ''), dia = k => new Date(Date.UTC(2026, 6, 24, 10 + k, 5)).toISOString();
    if (ruta.startsWith('mensajeDistribucion')) { const l = con ? Array.from({ length: 7 }, (_, k) => ({ IdDistribucionInternaEntrada: 'd' + k, IdMensaje: q.idMensaje, IdTipoMotivoDistribucion: 1, NombreMotivoDistribucion: 'Para conocimiento', NombreVisibilidad: 'Célula', NombreCelulaRemitente: k ? 'ET 2SUIGE JEFATURA' : 'ET 2SUIGE REGISTRO', NombreCelulaDestinataria: 'CÉLULA DESTINO ' + (6 - k), NombreUsuarioRemitente: 'DECRETA ' + (6 - k), NombreEstado: k % 2 ? 'Leído' : 'Pendiente', FechaAsignacion: dia(6 - k), FechaTope: k === 2 ? dia(30) : null, Comentario: k === 0 ? 'Ver <b>urgente</b>' : '', DesHecha: k === 3, MotivoDeshacer: k === 3 ? 'Error de célula' : null })) : [];
      return r.fulfill({ headers: H, json: { Trazas: pagina(l), TotalRegistros: l.length } }); }
    if (ruta.startsWith('mensaje/')) { const l = con ? [{ IdAmbito: 'a', NombreAmbito: '2SUIGE', FechaRegistro: dia(0), IdRegistro: 'RE-001-E-26-03263891' }, { IdAmbito: 'b', NombreAmbito: 'DIGEREM', FechaRegistro: dia(-2), IdRegistro: 'RE-099-S-26-00000001' }] : [];
      return r.fulfill({ headers: H, json: { Registros: pagina(l), TotalRegistros: l.length } }); }
    if (ruta.startsWith('mensajevisibilidad')) { const l = con ? [{ ID: 'v1', TipoVisibilidad: 'Célula', Nombre: 'ET 2SUIGE SETEC SEGURIDAD', Asignador: 'DECRETA 0', CreadoEn: dia(1) }] : [];
      return r.fulfill({ headers: H, json: { Visibilidades: pagina(l), TotalRegistros: l.length } }); }
    return r.fulfill({ headers: H, json: { Mensajes: [], TotalRegistros: 0 } });
  }
  if (ruta === 'mensaje/ObtenerCuerpo') return q.modoVer !== 'true' ? r.fulfill({ status: 400, headers: H, body: '' }) : r.fulfill({ headers: H, json: { ID: q.id, ...(/0{11}5$/.test(q.id) ? { ListaSP: 'SMDMDMensajes_20261214', IdElementoSP: 905, ValorTipoUso: 'Oficial', ValorTipoMensaje: 'Oficio', CreadoEn: '2026-07-24T10:00:00', Seguimiento: false, IdCelulaOrigen: '11111111-2222-3333-4444-555555555555', Autoridad: { NombreCompleto: 'JEFE <i>SIMULADO</i>', CabeceraNivel_1: 'EJÉRCITO DE TIERRA' } } : {}), UrlCarpeta: '/SMDMDMensajesDocumentos_20261105/' + q.id, Cuerpo: 'Texto completo', Destinatarios: Array.from({ length: 9 }, (_, k) => ({ ID: k, Nombre: (process.env.PRESENTA ? ['GENERAL JEFE DE LA SUIGESUR', 'JEFE DE LA SECCIÓN DE SEGURIDAD', 'JEFE DEL NEGOCIADO DE INSTALACIONES'][k % 3] + ' ' + (k + 1) : 'DESTINATARIO <b>' + k + '</b>'), TipoDestinatario: 'Autoridad' })), DestinatariosCopia: [{ Nombre: 'COPIA UNO' }], UrlCarpeta: WEB + '/SMDMDMensajesDocumentos_20261105/' + q.id, AnexosFisicos: [{}],
    AnexosDigitales: [{ Titulo: process.env.PRESENTA ? 'Calendario de revistas 2027' : 'Informe <b>anexo</b>', Nombre: process.env.PRESENTA ? 'calendario revistas 2027.pdf' : 'informe anexo.pdf', UrlFichero: WEB + '/SMDMDMensajesDocumentos_20261105/' + q.id + '/informe anexo.pdf', TipoDocumento: 'Informe', TamanoMB: '0,2', Firma: 'Firmado' },
      { Titulo: process.env.PRESENTA ? 'Relación de instalaciones' : 'Datos', Nombre: process.env.PRESENTA ? 'relacion instalaciones.7z.cif' : 'datos.7z.cif', UrlFichero: WEB + '/SMDMDMensajesDocumentos_20261105/' + q.id + '/datos.7z.cif', TamanoMB: '0,1' }].concat(/0{11}5$/.test(q.id) ? [{ Titulo: 'Oficio', Nombre: 'oficio.docx', UrlFichero: WEB + '/SMDMDMensajesDocumentos_20261105/' + q.id + '/oficio.docx', TamanoMB: '0,1' }] : []) } });   // 04/12/2026: un Word en el mensaje 5
  if (ruta === 'mensaje/EnvioAPortafirmas' && process.env.RUB500) return r.fulfill({ status: 500, headers: H, json: { Message: 'No se ha informado la firma.' } });
  if (ruta === 'mensaje/EnvioAPortafirmas') { rubricas.push({ metodo: r.request().method(), q: [...u.searchParams.keys()].join(','), id: q.idMensaje, personal: q.buzonPersonal, cuerpo: r.request().postData() || '', passcode: hd.passcode === PASS }); return r.fulfill({ headers: H, json: rubricas.length === 1 ? { Correcto: false, MensajeInformativo: 'El mensaje no está en <b>validación</b>', ListaRespuestas: [] } : { Correcto: true, MensajeInformativo: 'Enviado al portafirmas', ListaRespuestas: [] } }); }
  if (ruta === 'etiqueta/EtiquetaMensajeGuardar') { banderasPuestas.push({ metodo: r.request().method(), q: [...u.searchParams.keys()].join(','), idBuzon: q.idBuzonCelula, idEtiqueta: q.idEtiqueta, cuerpo: r.request().postData() || '', passcode: hd.passcode === PASS }); return r.fulfill({ headers: H, body: '' }); }
  if (ruta === 'mensaje/ComentarioCrear') { comentarios.push({ metodo: r.request().method(), params: [...u.searchParams.keys()].join(','), cuerpo: JSON.parse(r.request().postData() || '{}'), passcode: hd.passcode === PASS }); return r.fulfill({ headers: H, json: true }); }
  if (ruta === 'buzon/BuzonCelulaMensajeLeido') { marcadoLeido++; leidos.push({ metodo: r.request().method(), q: [...u.searchParams.keys()].join(','), estado: q.estado, buzon: !!q.idBuzonCelula, cuerpo: r.request().postData() || '', passcode: hd.passcode === PASS }); return r.fulfill({ headers: H, json: {} }); }
  // 18/11/2026: el buscador de MENSADEF (criterioBusqueda): solo encuentra el mensaje antiguo RS-ANTIGUO-9 (salida de SEGURIDAD)
  // 25/11/2026: como el real, el buscador encuentra un registro dado entero y solo (RE-001-S-26-07777777, de la salida de REGISTRO)
  if (ruta === 'buzon/ObtenerBuzonCelula' && q.criterioBusqueda === 'RE-001-S-26-07777777') { buscadosRef.push(q.criterioBusqueda);
    const el = Object.assign({}, bandeja(G4, '2', 1, 1).ListaElementos[0], { IdMensaje: '0000bbbb-2000-0000-0000-777777777777', Asunto: 'Mensaje del buscador', NumeroRegistroSalida: 'RE-001-S-26-07777777' });
    return r.fulfill({ headers: H, json: { ListaElementos: q.idCelula === G4 && q.tipoES === '2' ? [el] : [], TotalRegistros: 1 } }); }
  if (ruta === 'buzon/ObtenerBuzonCelula' && q.criterioBusqueda) {
    const hay = (q.criterioBusqueda === 'RS-ANTIGUO-9' || /antiguo/i.test(q.criterioBusqueda)) && q.idCelula === G1 && q.tipoES === '2';
    const el = Object.assign({}, bandeja(G1, '2', 1, 1).ListaElementos[0], { IdMensaje: '0000aaaa-2000-0000-0000-999999999999', Asunto: 'Mensaje antiguo referenciado', NumeroRegistroSalida: 'RS-ANTIGUO-9', NumeroRegistroEntrada: '', FechaRegistroEntrada: hace(24 * 60), FechaRegistroSalida: hace(24 * 60) });
    buscadosRef.push(q.criterioBusqueda);
    return r.fulfill({ headers: H, json: { ListaElementos: hay ? [el] : [], TotalRegistros: hay ? 1 : 0 } });
  }
  if (ruta === 'buzon/ObtenerBuzonCelula') return r.fulfill({ headers: H, json: bandeja(q.idCelula, q.tipoES, +q.indicePagina, +q.tamanoPagina) });
  r.fulfill({ status: 404, headers: H, body: '' });
});
await ctx.route(O + '/**', r => {
  if (r.request().url().includes('SMDMDMensajesDocumentos')) return r.fulfill({ contentType: /\.cif$/.test(r.request().url()) ? 'application/octet-stream' : 'application/pdf', body: '%PDF-1.4 simulado' });
  const u = decodeURIComponent(r.request().url()), acc = r.request().headers().accept || '';
  if (verbose && acc.includes('nometadata') && u.includes('/_api/')) return r.fulfill({ status: 406, body: '' });
  const J = o => r.fulfill({ contentType: 'application/json', body: JSON.stringify(verbose ? { d: o } : o) });
  // Página de MENSADEF simulada: al entrar en la ruta de una célula, la aplicación consulta su servicio con sus cabeceras
  // Bandeja pintada por la «aplicación» (para «Abrir en MENSADEF»): 5 filas tras 1,5 s y un buscador que deja la fila pedida
  // Inicio de sesión de MENSADEF simulado: un botón que abre la sesión y lleva al ámbito
  if (u.includes('/_layouts/15/Defensa/Default.aspx')) return r.fulfill({ contentType: 'text/html', body: '<html><body><h1>Inicio de sesión</h1><button id="entrar">Iniciar sesión</button><script>entrar.onclick=function(){fetch("/login-ok").then(function(){location.href=new URLSearchParams(location.search).get("Source")+"/SitePages/ambito.aspx";});};</script></body></html>' });
  if (u.endsWith('/login-ok')) { sesion = true; return r.fulfill({ body: 'ok' }); }
  if (!sesion && u.includes(WEB + '/_api/')) return r.fulfill({ status: 403, contentType: 'text/html', body: 'sin sesión' });
  // 10/12/2026: «Redactar oficio» sube los anexos al SharePoint del ámbito (como MENSADEF, escucha v9)
  { const met = r.request().method(), VJ = o => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ d: o }) });
    if (met === 'POST' && u.endsWith(WEB + '/_api/contextinfo')) return VJ({ GetContextWebInformation: { FormDigestValue: '0xSIMULADA', FormDigestTimeoutSeconds: 1800 } });
    if (/\/_api\/web\/folders\/addUsingPath\(DecodedUrl='([^']+)'/.test(u) && met === 'POST') { red.sp.push('carpeta ' + /DecodedUrl='([^']+)'/.exec(u)[1] + (r.request().headers()['x-requestdigest'] ? ' (con clave)' : '')); return VJ({ Exists: true }); }
    if (/\/files\/add\(url='([^']+)'/.test(u) && met === 'POST' && !/getFolderByServerRelativeUrl\('([^']+)'\)/.exec(u)[1].startsWith(WEB + '/')) return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { message: { value: 'Server relative urls must start with SPWeb.ServerRelativeUrl' } } }) });
    if (/\/files\/add\(url='([^']+)'/.test(u) && met === 'POST') { red.sp.push('archivo ' + /files\/add\(url='([^']+)'/.exec(u)[1] + ' ' + (r.request().postDataBuffer() || []).length + ' bytes en ' + /getFolderByServerRelativeUrl\('([^']+)'\)/.exec(u)[1]); return VJ({ Name: 'x' }); }
    if (/getFileByServerRelativeUrl\('([^']+)'\)\/ListItemAllFields$/.test(u) && met === 'GET') return VJ({ __metadata: { uri: O + WEB + "/_api/Web/Lists(guid'6428ac6c-7029-494d-85b4-b7294eae9af3')/Items(87384)", type: 'SP.Data.SMDMDDocumentosTemporalesItem' }, Id: 87384 });
    if (/\/_api\/Web\/Lists\(guid'6428ac6c-7029-494d-85b4-b7294eae9af3'\)\/Items\(87384\)$/.test(u) && met === 'POST') { red.sp.push('metadatos ' + (r.request().headers()['x-http-method'] || '') + ' ' + r.request().postData()); return r.fulfill({ status: 204, body: '' }); }
  }
  if (!u.includes('/_api/') && u.includes('?app=1')) return r.fulfill({ contentType: 'text/html', body: '<html><body><h1>MENSADEF</h1><div id="bar"></div><input placeholder="Buscar mensajes"><table id="t"></table><script>' +
    'function fila(i){return "<tr class=\\"ms-Row\\" onclick=\\"window.abierto=\\x27RE-"+i+"\\x27;setTimeout(function(){bar.innerHTML=\\x27<button onclick=window.respondido=1>Responder</button><button onclick=window.respondidoTodos=1>Responder a todos</button>\\x27;},700)\\"><td>RE-"+i+"</td><td><span>Mensaje "+i+" de 8d71</span></td></tr>";}' +
    'setTimeout(function(){t.innerHTML=[0,1,2,3,4].map(fila).join("");},1500);' +
    'document.querySelector("input").addEventListener("keyup",function(e){if(e.key!=="Enter")return;var n=/RE-(\\d+)/.exec(this.value);window.buscado=this.value;setTimeout(function(){t.innerHTML=n?fila(n[1]):"";},600);});' +
    '</script></body></html>' });
  if (!u.includes('/_api/')) return r.fulfill({ contentType: 'text/html', body: '<html><body>MENSADEF<script>if (/Landing\\.aspx/i.test(location.pathname)) { fetch("' + API + '/api/usuario/ValidateUser?idUsuario=persona&useUid=false"); fetch("' + API + '/api/ambitocomun/AmbitoRegistral?emailUsuario=persona%40pruebas.invalid&urlColeccionSitio=https%3A%2F%2Fmensadef.mdef.es"); fetch("' + API + '/api/ambito/UsuarioCelulas?idUsuario=77&tipoCelula=-1&emailUsuario=persona%40pruebas.invalid&urlColeccionSitio=https%3A%2F%2Fmensadef.mdef.es"); }if (/SitePages\\/ambito\\.aspx/i.test(location.pathname)) setTimeout(function () { fetch("' + API + '/api/usuario/ValidateUser?idUsuario=persona&useUid=false"); fetch("' + API + '/api/ambito/UsuarioCelulas?idUsuario=77&tipoCelula=-1&emailUsuario=persona%40pruebas.invalid&urlColeccionSitio=https%3A%2F%2Fmensadef.mdef.es%2Fambito%2F2SUIGE", { headers: { "Content-Type": "application/json", passcode: "' + PASS + '", user: "' + UID + '" } }); }, ' + (process.env.LENTO ? 18000 : 300) + ');addEventListener("hashchange", function () { if (/^#\\/celula\\//.test(location.hash)) fetch("' + API + '/api/usuariovista/UsuarioVistaObtener?x=1", { headers: { "Content-Type": "application/json", passcode: "' + PASS + '", user: "' + UID + '" } }); });</script></body></html>' });
  if (u.startsWith(O + WEB + '/_api/web?')) return J({ Url: O + WEB, Title: 'Segunda SUIGE' });
  if (u.includes('/_api/web?')) return r.fulfill({ status: 404, body: '' });
  if (u.includes('currentuser')) return J(process.env.SINCORREO || process.env.RECORDADO ? { Title: 'PERSONA', Email: '', UserPrincipalName: '', LoginName: 'i:0#.w|et\\persona' } : { Title: 'PERSONA', Email: 'persona@pruebas.invalid', LoginName: 'i:0#.w|et\\persona' });
  if (u.includes('GetMyProperties')) return J({ Email: '', UserProfileProperties: [] });
  if (u.includes('/_api/site?')) return J({ Url: O + WEB });
  r.fulfill({ status: 404, body: '' });
});
// Se pulsa desde una tercera célula que no viene en la lista (se añade por la dirección)
await p.goto(process.env.PORTAL ? O + '/SitePages/Landing.aspx' : O + WEB + '/SitePages/ambito.aspx');
// Lo que la aplicación de MENSADEF ya consultó en la página (en la realidad lo vuelve a hacer al recargar)
const consultasApp = pg => !process.env.SINCORREO ? null : pg.evaluate(() => { const o = performance.getEntriesByType.bind(performance); performance.getEntriesByType = t => t !== 'resource' ? o(t) : [
  { name: 'https://mensadefapi.mdef.es/api/usuario/ValidateUser?idUsuario=persona&useUid=true' },
  { name: 'https://mensadefapi.mdef.es/api/ambito/UsuarioCelulas?idUsuario=77&tipoCelula=-1&emailUsuario=persona%40pruebas.invalid&urlColeccionSitio=https%3A%2F%2Fmensadef.mdef.es%2Fambito%2F2SUIGE' }]; });
await consultasApp(p);
if (process.env.VENTANA) await p.evaluate(M => localStorage.setItem(M + 'sinAutoentrada', 'true'), MEM);
// 15/11/2026: control de acceso en Colabora (lista «SENDERO Autorizados», simulada) y caducidad. Por defecto el ámbito
// 2SUIGE está autorizado. NOAUT=1: sin reglas (pantalla «no autorizado» y «Solicitar acceso»); XFO=1: Colabora no deja
// abrir su página en un marco (se comprueba con la ventana pequeña); NUEVA=1: hay una versión vigente más nueva;
// DIAS=n adelanta el reloj n días (31 → caducada; 27 → aviso)
const estC = nuevoEstado({ xfo: !!process.env.XFO }); estC.admin = !!process.env.ADMIN;  /* ADMIN=1: administra SENDERO (sección «Administración») */ estC.usuario = { Id: 21, Title: 'PERSONA', Email: 'persona@pruebas.invalid' };
// SINORG=1: el ámbito no tiene dadas de alta las direcciones de META y del PSIT (y la lista es antigua, sin esas columnas)
estC.sinColumnasUrl = !!process.env.SINORG;
estC.sinPreferencias = !!process.env.SINPREF;   // 03/12/2026: SINPREF=1: aún no se ha creado la lista «SENDERO Preferencias»
const ORG_META = 'https://colabora.mdef.es/et/ORG/aplicaciones/META.html', ORG_PSIT = 'https://colabora.mdef.es/et/ORG/aplicaciones/puntos-situacion.html';
listasPreparadas(estC, (process.env.NOAUT ? [] : [Object.assign({ Title: '2SUIGE', Tipo: 'Ámbito' }, process.env.SINORG ? {} : { UrlMeta: ORG_META, UrlPsit: ORG_PSIT })])
  .concat(process.env.CADUCIDAD ? [{ Title: 'Caducidad', Tipo: 'Versión', Nota: process.env.CADUCIDAD }] : [])
  .concat(process.env.MINIMA ? [{ Title: '2099-01-01 · 1', Tipo: 'Versión', Nota: 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/SENDERO.html' }, { Title: 'Mínima', Tipo: 'Versión', Nota: '2099-01-01 · 1' }] : []).concat(process.env.NUEVA ? [{ Title: '2099-01-01 · 1', Tipo: 'Versión', Nota: 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/SENDERO.html' }] : []));
await simularColabora(ctx, estC, new URL('../acceso/subir/SENDERO-acceso.html', import.meta.url).pathname);
if (process.env.DIAS) await p.evaluate(n => { const D = Date, d = n * 864e5; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [D.now() + d])); } static now() { return D.now() + d; } }; }, Number(process.env.DIAS));
// 17/11/2026: CARGA_LENTA=1: la bandeja de SETEC SECRETARIA tarda 4 s; la lista tiene que salir antes, con lo que ya ha llegado
if (process.env.CARGA_LENTA) await ctx.route(API + '/**', async r => { const u = new URL(r.request().url()); if (/ObtenerBuzonCelula/.test(u.pathname) && u.searchParams.get('idCelula') === G2) await new Promise(ok => setTimeout(ok, 4000)); return r.fallback(); });
// 17/11/2026: un periodo antiguo guardado (30 días, «Hasta» de otro día) ya no se usa al abrir: carga hoy (INICIO=2: 3 días)
// Las pruebas cargan 3 días (con «hoy» los mensajes simulados dependen de la hora del día); INICIO=sin: sin ajuste → solo hoy
const INICIO = process.env.INICIO || '2';
await p.evaluate(([M, ini]) => { localStorage.setItem(M + 'desde', JSON.stringify('2026-10-01')); localStorage.setItem(M + 'hasta', JSON.stringify('2026-10-02')); if (ini !== 'sin') localStorage.setItem(M + 'periodoInicio', ini); }, [MEM, INICIO]);
// 27/11/2026: las pasadas de siempre, con el diseño clásico; DISENO=nuevo prueba el diseño nuevo (barra lateral y secciones)
await p.evaluate(([M, d]) => localStorage.setItem(M + 'diseno', JSON.stringify(d || 'clasico')), [MEM, process.env.DISENO || '']);
// 25/11/2026: RECORDADO=1: MENSADEF ha vaciado su registro (telemetría) y SharePoint no tiene el correo: se usa el de la última
// vez, guardado con la cuenta; RECORDADO=otra: lo guardado es de otra cuenta (equipo compartido) → no se usa
if (process.env.RECORDADO) await p.evaluate(([M, otra]) => localStorage.setItem(M + 'correoUsuario', JSON.stringify({ email: 'persona@pruebas.invalid', login: otra ? 'i:0#.w|et\\otra' : 'i:0#.w|et\\persona' })), [MEM, process.env.RECORDADO === 'otra']);
const llamadasAntes = llamadas.length;
await p.evaluate(codigo); await p.waitForTimeout(2500);
const leeBandejas = () => llamadas.slice(llamadasAntes).filter(x => /ObtenerBuzonCelula|ConsultaUsuarioDicodef|EtiquetasObtener/.test(x)).length;
const cargadas = async () => { await p.waitForFunction(() => /mensajes del/.test(document.getElementById('estado').textContent), null, { timeout: 90000 }).catch(() => 0); return /mensajes del/.test(await p.textContent('#estado')) && llamadas.slice(llamadasAntes).some(x => /ObtenerBuzonCelula/.test(x)); };
const fin = async () => { console.log('errores:', JSON.stringify(errs)); await b.close(); process.exit(0); };
if (process.env.DISENO === 'nuevo') {
  // 27/11/2026 (tarde): una sola pantalla principal («Bandejas»), la de siempre: lista y ficha al lado, filtros a la vista,
  // «Filtrando por» con lo activo, repaso rápido; Firma, Consultas, Informes y Administración en la barra lateral
  const ok = await cargadas(); await p.waitForTimeout(500);
  if (process.env.CAPTURA_DN) { await p.setViewportSize({ width: 1400, height: 860 }); await p.screenshot({ path: process.env.CAPTURA_DN + '-bandejas.png' }); }
  const nav = await p.$$eval('#dnNav a', l => l.map(a => a.dataset.dn));
  // 30/11/2026: su cabecera de siempre, entera (escudo, SENDERO, usuario, autoría y versión)
  const autoria = await p.$eval('body > header', h => h.offsetParent !== undefined && getComputedStyle(h.querySelector('.tit').parentNode).display !== 'none' ? h.textContent : ''), usuario = await p.textContent('body > header'), sinSaludo = await p.$eval('#hero', e => !e.offsetParent);
  const aLaVista = await p.evaluate(() => ['lista', 'filtros', 'desde'].every(id => !!document.getElementById(id).offsetParent));
  const sinFiltros = await p.textContent('#dnFiltrando');
  const opcEstado = await p.$$eval('#fEstado option', l => l.map(o => o.textContent));
  await p.selectOption('#fEstado', { label: opcEstado.find(t => /^Entradas/.test(t)) || '' }).catch(() => 0); await p.waitForTimeout(300);
  const filasEntradas = await p.$$eval('#lista tbody tr[data-i]', l => l.length), chipEstado = await p.textContent('#dnFiltrando'); await p.selectOption('#fEstado', ''); await p.waitForTimeout(300);
  console.log('estado: desplegable', JSON.stringify(opcEstado.filter(t => /Entrad|Salid|Entreg|Registr/.test(t))), '| «Entradas» filtra', filasEntradas, '| línea:', /Estado: Entradas/.test(chipEstado));
  if (!opcEstado.some(t => /^Entradas/.test(t)) || !opcEstado.some(t => /^Salidas/.test(t)) || opcEstado.some(t => /Entregad|Registrad/.test(t)) || filasEntradas !== 2 || !/Estado: Entradas/.test(chipEstado)) console.log('Error: nombres del estado');
  // Pulsar un mensaje: la ficha se abre al lado, sin cambiar de sección
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(600);
  const sigue = await p.$eval('#dnNav a.on', a => a.dataset.dn), fichaAlLado = await p.evaluate(() => !!document.getElementById('detalle').offsetParent && !!document.getElementById('lista').offsetParent);
  const fichaSiempre = !(await p.$('#detalle .dnGrupos')) && !!(await p.$('#detalle .grandes #aColabora'));
  const franja = await p.$eval('body > header .franja', e => !!e.offsetParent && /MINISTERIO DE DEFENSA/.test(e.textContent)), tramitar = await p.$$eval('#detalle .grandes button', l => l.filter(b => !!b.offsetParent).map(b => b.id));   // visibles de verdad
  if (process.env.CAPTURA_DN) await p.screenshot({ path: process.env.CAPTURA_DN + '-ficha.png' });
  // El menú de arriba, en una línea a 1280 px de ancho (pantallas de portátil habituales) y también a 1920
  const altoMenu = await p.$eval('#dnLat', e => e.offsetHeight), anchoPrueba = p.viewportSize().width;
  if (altoMenu > 60) console.log('Error: el menú de arriba no cabe en una línea a ' + anchoPrueba + ' px (' + altoMenu + ' px de alto)');
  console.log('diseño nuevo: franja del Ministerio', franja, '| botones de gestión en la ficha', tramitar.join(','));
  if (!franja || !tramitar.includes('aColabora') || !tramitar.includes('aPunto')) console.log('Error: franja o gestión en la ficha');
  // «Filtrando por»: búsqueda + tarjeta «No leídos» + célula; se quita uno con su ✕ y el resto con «Quitar todos»
  await p.fill('#buscar', 'Mensaje 1'); await p.waitForTimeout(400); await p.click('#kpis [data-kpi="noleidos"]'); await p.waitForTimeout(300);
  await p.selectOption('#fSitio', { index: 1 }); await p.waitForTimeout(300);
  const chips = await p.$$eval('#dnFiltrando .chip', l => l.map(x => x.textContent.replace('✕', '').trim())), ves = await p.textContent('#dnFiltrando');
  const filas = await p.$$eval('#lista tbody tr[data-i]', l => l.length);
  await p.click('#dnFiltrando [data-dnq="buscar"]'); await p.waitForTimeout(400); const trasUno = await p.$$eval('#dnFiltrando .chip', l => l.length), buscaVacia = await p.inputValue('#buscar') === '';
  await p.click('#dnQuitarTodos'); await p.waitForTimeout(400); const trasTodos = await p.textContent('#dnFiltrando');
  console.log('diseño nuevo: carga', ok, '| secciones', nav.join(','), '| autoría', /Cte\. Alfredo Sánchez Sender/.test(autoria), '| usuario', usuario.trim().slice(0, 30), '| sin saludo', sinSaludo, '| lista, filtros y periodo a la vista', aLaVista);
  console.log('diseño nuevo: pulsar un mensaje → sigue en', sigue, '| ficha al lado', fichaAlLado, '| ficha de siempre', fichaSiempre);
  console.log('diseño nuevo: «' + sinFiltros.trim().slice(0, 60) + '» → filtrando:', JSON.stringify(chips), '| «ves ' + filas + ' de»:', new RegExp('ves ' + filas + ' de').test(ves), '| quitar uno deja', trasUno, '(búsqueda vacía', buscaVacia + ') | quitar todos →', trasTodos.trim().slice(0, 50));
  if (!ok || nav.join() !== (process.env.ADMIN ? 'bandejas,firma,consultas,informes,admin' : 'bandejas,firma,consultas,informes') || !/Cte\. Alfredo Sánchez Sender/.test(autoria) || !/PERSONA/.test(usuario) || !sinSaludo || !aLaVista ||
    !/^Sin filtros/.test(sinFiltros.trim()) || sigue !== 'bandejas' || !fichaAlLado || !fichaSiempre || chips.length < 3 || !chips.some(c => /Buscar «Mensaje 1»/.test(c)) || !chips.some(c => /No leídos/.test(c)) || !chips.some(c => /^Célula:/.test(c)) ||
    !new RegExp('ves ' + filas + ' de').test(ves) || trasUno !== chips.length - 1 || !buscaVacia || !/Sin filtros/.test(trasTodos)) console.log('Error: pantalla principal del diseño nuevo');
  // Repaso rápido: «No leídos» → «Marcar leídos en MENSADEF»; luego «Marcar vistos los de la lista»
  await p.click('#kpis [data-kpi="noleidos"]'); await p.waitForTimeout(300); const sinLeer = await p.$$eval('#lista tbody tr[data-i]', l => l.length), leidosAntes = leidos.length;
  p.once('dialog', d => d.accept()); await p.click('#dnLeidosTodos'); await p.waitForFunction(() => /✔/.test(document.getElementById('dnRepasoMsg').textContent), null, { timeout: 30000 }).catch(() => 0);
  const marcados = leidos.length - leidosAntes; await p.click('#dnQuitarTodos').catch(() => 0); await p.waitForTimeout(300);
  p.once('dialog', d => d.accept()); await p.click('#dnVistosTodos'); await p.waitForTimeout(300); const vistosTodos = await p.$$eval('#lista tbody input[data-visto]', l => l.every(x => x.checked));
  await p.evaluate(M => localStorage.removeItem(M + 'vistos'), MEM);
  console.log('diseño nuevo, repaso: sin leer', sinLeer, '→ marcados leídos', marcados, '| vistos todos', vistosTodos);
  if (!sinLeer || marcados !== sinLeer || !vistosTodos) console.log('Error: repaso rápido');
  // Secciones de la barra lateral
  await p.click('#dnNav a[data-dn="consultas"]'); await p.fill('#dnBuscar', 'antiguo'); await p.click('#dnBuscarBtn'); await p.waitForSelector('#dnRes [data-dnres]', { timeout: 15000 }).catch(() => 0);
  const res = await p.$$eval('#dnRes [data-dnres]', l => l.length), listaOcultaEnConsultas = await p.$eval('#lista', e => !e.offsetParent);
  await p.click('#dnNav a[data-dn="informes"]'); const barras = await p.$$eval('.dnBar', l => l.length);
  // 30/11/2026: «Firma» es su propia bandeja: lista con solo lo que hay para firma y la ficha al lado, sin salir de Firma
  await p.click('#dnNav a[data-dn="firma"]'); await p.waitForTimeout(400);
  const enFirma = await p.$$eval('#lista tbody tr[data-i]', l => l.length), lineaFirma = await p.textContent('#dnFiltrando');
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(600);
  const sigueFirma = await p.$eval('#dnNav a.on', a => a.dataset.dn), fichaFirma = await p.evaluate(() => !!document.getElementById('detalle').offsetParent);
  const sinFiltrosEnFirma = await p.evaluate(() => !document.getElementById('filtros').offsetParent);
  console.log('firma como bandeja:', enFirma, 'mensajes | «' + lineaFirma.trim().slice(0, 45) + '» | al pulsar sigue en', sigueFirma, '| ficha al lado', fichaFirma);
  if (enFirma !== 3 || !/Para firma/.test(lineaFirma) || sigueFirma !== 'firma' || !fichaFirma || !sinFiltrosEnFirma) console.log('Error: Firma como bandeja');
  const casillas = await p.$$eval('#dnFirmarMarcados', l => l.length);
  const admin = await p.$('#dnNav a[data-dn="admin"]'); let adminTxt = ''; if (admin) { await admin.click(); await p.waitForTimeout(200); adminTxt = await p.textContent('#dnVistas'); }
  // Volver a Bandejas: está donde lo dejó (la ficha sigue abierta)
  await p.click('#dnNav a[data-dn="bandejas"]'); await p.waitForTimeout(300); const vuelve = await p.evaluate(() => !!document.getElementById('detalle').offsetParent && !!document.getElementById('lista').offsetParent);
  console.log('diseño nuevo, secciones: consultas', res, 'resultados (lista oculta', listaOcultaEnConsultas + ') | informes', barras, 'barras | firma', casillas, 'casillas | admin', !!admin, '| al volver a Bandejas, como estaba:', vuelve);
  if (!res || !listaOcultaEnConsultas || !barras || !casillas || !!admin !== !!process.env.ADMIN || (process.env.ADMIN && !/Abrir el control de acceso/.test(adminTxt)) || !vuelve) console.log('Error: secciones del diseño nuevo');
  // 27/11/2026: INVENTARIO de lo consolidado. Todo lo que se ve en el diseño clásico (botones, filtros, casillas y campos de la
  // pantalla principal y de la ficha abierta) tiene que verse también en el nuevo. Si falta algo, la prueba lo dice por su nombre.
  const inventario = () => p.evaluate(() => {
    const vis = e => !!e.offsetParent && getComputedStyle(e).visibility !== 'hidden';
    const sel = 'main button[id], main input[id], main select[id], main a[id], main [data-kpi], main [data-dias], #detalle button, #detalle select, #detalle dt';
    return [...new Set([...document.querySelectorAll(sel)].filter(vis).map(e => e.id || (e.dataset.kpi && 'kpi:' + e.dataset.kpi) || (e.dataset.dias && 'dias:' + e.dataset.dias) || (e.tagName === 'DT' ? 'campo:' + e.textContent.trim() : e.textContent.trim().slice(0, 30))))].filter(Boolean).sort();
  });
  await p.click('#dnNav a[data-dn="bandejas"]'); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800); const invNuevo = await inventario();
  await p.click('#dnClasico'); await p.waitForTimeout(300); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800); const invClasico = await inventario();
  // Lo único que puede faltar: «✨ Diseño nuevo» (solo en el clásico) y lo quitado a petición del usuario el 30/11/2026
  // (el filtro «Enviable a rúbrica» y los botones «Informe» y «Exportar CSV», que están en la pestaña «Informes»)
  const QUITADOS = ['dnProbar', 'informe', 'csv', 'fx_EnviableARubrica'];
  const faltan = invClasico.filter(x => !invNuevo.includes(x) && !QUITADOS.includes(x));
  const quitadosNoEstan = ['informe', 'csv', 'fx_EnviableARubrica'].filter(x => invClasico.includes(x)).every(x => !invNuevo.includes(x));
  if (!quitadosNoEstan) console.log('Error: siguen a la vista los filtros o botones quitados');
  console.log('inventario: el clásico enseña', invClasico.length, 'cosas; en el nuevo faltan', faltan.length ? JSON.stringify(faltan) : 'ninguna');
  if (faltan.length) console.log('Error: al diseño nuevo le falta lo consolidado: ' + faltan.join(', '));
  // Menú lateral (la otra versión): «⇆ Menú lateral» y vuelta; se recuerda
  await p.click('#dnProbar'); await p.waitForTimeout(300); await p.click('#dnMenuCambio'); await p.waitForTimeout(300);
  const lateral = await p.evaluate(() => { const m = document.getElementById('dnLat'), r = m.getBoundingClientRect(); return { clase: document.documentElement.classList.contains('dnLateral'), ancho: Math.round(r.width), izq: Math.round(r.left), lista: Math.round(document.getElementById('lista').getBoundingClientRect().left) }; });
  if (process.env.CAPTURA_DN) await p.screenshot({ path: process.env.CAPTURA_DN + '-lateral.png' });
  const invLateral = await inventario(), faltanLat = invClasico.filter(x => !invLateral.includes(x) && !QUITADOS.includes(x)), memLat = await p.evaluate(M => localStorage.getItem(M + 'dnMenu'), MEM);
  await p.click('#dnMenuCambio'); await p.waitForTimeout(300); const arriba = await p.evaluate(() => !document.documentElement.classList.contains('dnLateral'));
  console.log('menú lateral:', JSON.stringify(lateral), '| inventario', faltanLat.length ? 'faltan ' + faltanLat.join(',') : 'completo', '| se recuerda', memLat, '| vuelve arriba', arriba);
  if (!lateral.clase || lateral.ancho !== 200 || lateral.izq !== 0 || lateral.lista < 200 || faltanLat.length || memLat !== '"lateral"' || !arriba) console.log('Error: menú lateral');
  await p.click('#dnClasico'); await p.waitForTimeout(300);
  // «Diseño clásico» y vuelta (ya estamos en el clásico)
  const clasico = !(await p.$('#dnLat')) && await p.$eval('body > header .tit', h => getComputedStyle(h.parentNode).display !== 'none'), boton = !!(await p.$('#dnProbar'));
  const recordado = await p.evaluate(M => localStorage.getItem(M + 'diseno'), MEM);
  await p.click('#dnProbar'); await p.waitForTimeout(300); const otraVez = !!(await p.$('#dnLat'));
  console.log('diseño nuevo: «Diseño clásico» →', clasico, '| botón para volver', boton, '| se recuerda', recordado, '| vuelve al nuevo', otraVez);
  if (!clasico || !boton || recordado !== '"clasico"' || !otraVez) console.log('Error: diseño clásico');
  await fin();
}
// 14/12/2026: diseño «Profesional» (tercer diseño, fase 1): barra lateral con autoría, barra superior (búsqueda, periodo, filtros,
// actualizar), filtros plegables, ficha en pestañas; INVENTARIO: todo lo del clásico sigue a mano; cambio entre los tres diseños
if (process.env.DISENO === 'pro') {
  const ok = await cargadas(); await p.waitForTimeout(500);
  const cap = n => process.env.CAPTURA_PRO ? p.screenshot({ path: process.env.CAPTURA_PRO + '-' + n + '.png' }) : null;
  if (process.env.CAPTURA_PRO) await p.setViewportSize({ width: 1440, height: 900 });
  // 14/12/2026 (fase 2): empieza en el Panel: avisos, indicadores, gráficas y urgentes; pulsar lleva a Bandejas ya filtrado
  await p.waitForSelector('#dnVistas .pAten', { timeout: 10000 }).catch(() => 0); await p.waitForTimeout(300); await cap('panel');
  const panel = await p.evaluate(() => { const v = document.getElementById('dnVistas'), t = s => [...v.querySelectorAll(s)];
    return { en: (document.querySelector('#dnNav a.on') || {}).dataset ? document.querySelector('#dnNav a.on').dataset.dn : '', tit: document.getElementById('proTit').textContent, avisos: t('.pAviso').map(a => a.textContent.replace(/\s+/g, ' ').trim()),
      kpis: t('.pKpi').map(a => a.textContent.replace(/\s+/g, ' ').trim()), barrasDia: t('.pDias i').length, cel: t('[data-procel]').length, est: t('[data-proest]').length, urg: t('.pTabla tr[data-dnm]').length, lista: !!document.getElementById('lista').offsetParent }; });
  await p.click('#dnVistas [data-prokpi="noleidos"]'); await p.waitForTimeout(400);
  const trasKpi = await p.evaluate(() => ({ en: document.querySelector('#dnNav a.on').dataset.dn, kpi: (document.querySelector('#kpis .kpi.on') || {}).dataset ? document.querySelector('#kpis .kpi.on').dataset.kpi : '', filas: document.querySelectorAll('#lista tbody tr[data-i]').length, noLeidos: document.querySelectorAll('#lista tbody tr.noleido').length }));
  await p.click('#kpis [data-kpi="noleidos"]'); await p.waitForTimeout(300);
  await p.click('#dnNav a[data-dn="panel"]'); await p.waitForTimeout(300); const cel1 = await p.getAttribute('#dnVistas [data-procel]', 'data-procel'); await p.click('#dnVistas [data-procel]'); await p.waitForTimeout(400);
  const trasCel = await p.evaluate(() => ({ en: document.querySelector('#dnNav a.on').dataset.dn, sitio: document.getElementById('fSitio').value }));
  await p.evaluate(() => { const f = document.getElementById('fSitio'); f.value = ''; f.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(300);
  await p.click('#dnNav a[data-dn="panel"]'); await p.waitForTimeout(300); await p.click('#dnVistas .pAviso[data-dnir="firma"]'); await p.waitForTimeout(400);
  const trasFirma = await p.evaluate(() => document.querySelector('#dnNav a.on').dataset.dn);
  // «urgentes» = prioridad en rojo en la lista: al pulsar, la lista tiene justo esos
  await p.click('#dnNav a[data-dn="panel"]'); await p.waitForTimeout(300); const nUrg = Number((await p.textContent('#dnVistas [data-prourg] b')).trim()); await p.click('#dnVistas [data-prourg]'); await p.waitForTimeout(400);
  const trasUrg = await p.evaluate(() => ({ en: document.querySelector('#dnNav a.on').dataset.dn, filas: document.querySelectorAll('#lista tbody tr[data-i]').length }));
  console.log('◆ panel: urgentes', nUrg, '→', JSON.stringify(trasUrg)); if (trasUrg.en !== 'bandejas' || !nUrg) console.log('Error: urgentes del panel');
  await p.click('#dnNav a[data-dn="bandejas"]'); await p.waitForTimeout(400);
  console.log('◆ panel: en', panel.en, '(' + panel.tit + ') | avisos', JSON.stringify(panel.avisos), '| indicadores', panel.kpis.length, '| barras por día', panel.barrasDia, '| células', panel.cel, '| estados', panel.est, '| urgentes', panel.urg, '| lista oculta', !panel.lista);
  console.log('◆ panel: «No leídos» →', JSON.stringify(trasKpi), '| célula', cel1, '→', JSON.stringify(trasCel), '| aviso de firma →', trasFirma);
  if (panel.en !== 'panel' || panel.tit !== 'Panel' || panel.avisos.length !== 3 || !/pendientes? de firma/.test(panel.avisos[0]) || !/urgentes?/.test(panel.avisos[1]) || !/sin leer/.test(panel.avisos[2]) || panel.kpis.length !== 6 || !/^Mensajes\s*\d+/.test(panel.kpis[0]) || !/^⚠[1-9]/.test(panel.avisos[1]) ||
    panel.barrasDia < 2 || !panel.cel || !panel.est || panel.lista || trasKpi.en !== 'bandejas' || trasKpi.kpi !== 'noleidos' || trasKpi.filas !== trasKpi.noLeidos || !trasKpi.filas || trasCel.en !== 'bandejas' || trasCel.sitio !== cel1 || trasFirma !== 'firma') console.log('Error: panel del diseño profesional');
  const base = await p.evaluate(() => { const h = document.documentElement, vis = e => !!(e && e.offsetParent); return { pro: h.classList.contains('pro'), top: vis(document.getElementById('proTop')), autor: (document.querySelector('.proAutor') || {}).textContent || '',
    cabGrande: vis(document.querySelector('body > header .tit')), franja: vis(document.querySelector('body > header .franja')), filtros: vis(document.getElementById('filtros')), lat: Math.round(document.getElementById('dnLat').getBoundingClientRect().width), redactar: vis(document.getElementById('proRedactar')) }; });
  await cap('bandejas');
  // Búsqueda de la barra superior = la de siempre
  const n0 = await p.$$eval('#lista tbody tr[data-i]', l => l.length); await p.fill('#proBuscar', 'Mensaje 1'); await p.waitForTimeout(450);
  const bus = await p.inputValue('#buscar'), n1 = await p.$$eval('#lista tbody tr[data-i]', l => l.length); await p.fill('#proBuscar', ''); await p.waitForTimeout(450);
  // La tecla «/» lleva a la búsqueda
  await p.click('body', { position: { x: 600, y: 300 } }).catch(() => 0); await p.keyboard.press('/'); const foco = await p.evaluate(() => document.activeElement && document.activeElement.id);
  await p.keyboard.press('Escape'); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  // Periodo: «7 d» = el «7 días» de siempre
  const desde0 = await p.inputValue('#desde'); await p.click('[data-prodias="6"]'); await p.waitForTimeout(1200); const desde1 = await p.inputValue('#desde');
  await p.click('[data-prodias="2"]'); await p.waitForTimeout(1200);
  // Filtros plegables (se recuerda)
  await p.click('#proFiltros'); await p.waitForTimeout(200); const filtrosAbiertos = await p.evaluate(() => !!document.getElementById('filtros').offsetParent), memF = await p.evaluate(M => localStorage.getItem(M + 'proFiltros'), MEM);
  // Ficha en pestañas: cada una enseña su parte
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(900);
  const pest = await p.$$eval('#detalle .proPes button', l => l.map(b => b.textContent)), visiblePor = {};
  for (const k of ['resumen', 'texto', 'anexos', 'traza', 'gestion']) {
    await p.click('#detalle .proPes [data-pes="' + k + '"]'); await p.waitForTimeout(250);
    visiblePor[k] = await p.evaluate(() => { const v = s => { const e = document.querySelector('#detalle ' + s); return !!(e && e.offsetParent); }; return ['.ficha-campos', '#cuerpo', '#adjuntos', '#cajaTraza', '#colabora', '#cajaComentario', '.grandes', '.cab-msg h2'].filter(v).join(','); });
    if (k === 'traza') await cap('traza');
  }
  await p.click('#detalle .proPes [data-pes="resumen"]'); await p.waitForTimeout(200); await cap('ficha');
  // 14/12/2026 (usuario: «no lo veo así»): con la ficha ampliada y al bajar (barra fija), los botones de gestión siguen en fila y con su color
  { await p.click('#ampliar').catch(() => 0); await p.waitForTimeout(500); await cap('ampliada'); await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(500); await cap('ampliada-bajando');
    const fila = await p.evaluate(() => { const bs = [...document.querySelectorAll('#detalle .grandes .gr')].filter(b => b.offsetParent), tops = [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))];
      return { n: bs.length, filas: tops.length, colores: [...new Set(bs.map(b => getComputedStyle(b).backgroundColor))].filter(c => !/255, 255, 255|rgba\(0, 0, 0, 0\)/.test(c)).length, fija: !!document.querySelector('#detalle .barra-ficha.fija') }; });
    console.log('◆ ficha ampliada al bajar: barra fija', fila.fija, '| botones', fila.n, 'en', fila.filas, 'fila(s) con', fila.colores, 'colores');
    if (fila.filas > 2 || fila.colores < 3) console.log('Error: botones de gestión con la ficha ampliada');
    await p.click('#ampliar').catch(() => 0); await p.waitForTimeout(400); await p.evaluate(() => scrollTo(0, 0)); }
  // 14/12/2026: botones de gestión identificables (cada uno su color) y «Incluir en PSIT»; «Diseño» después de Informes
  const gest = await p.evaluate(() => { const bs = [...document.querySelectorAll('#detalle .grandes .gr')].filter(b => b.offsetParent);
    const nav = document.getElementById('dnNav').getBoundingClientRect(), pie = document.querySelector('#dnLat .pie').getBoundingClientRect(), red = document.getElementById('proRedactar').getBoundingClientRect();
    return { colores: [...new Set(bs.map(b => getComputedStyle(b).backgroundColor))].filter(c => !/255, 255, 255|rgba\(0, 0, 0, 0\)/.test(c)).length, n: bs.length, psit: (document.querySelector('#aPunto') || {}).textContent || '', disenoTrasInformes: pie.top >= nav.bottom - 1 && pie.top - nav.bottom < 30 && pie.bottom <= red.top + 1 }; });
  if (process.env.DEPURA) console.log('colores:', JSON.stringify(await p.$$eval('#detalle .grandes .gr', l => l.map(b => b.id + ' ' + getComputedStyle(b).backgroundColor + ' ' + getComputedStyle(b).getPropertyValue('--c')))));
  // 14/12/2026: la bandera con su color (el selector y cada opción)
  { const sb = await p.evaluate(() => { const s = document.getElementById('selBandera'); if (!s) return null; return { con: s.classList.contains('con'), fondo: getComputedStyle(s).backgroundColor, ops: [...s.options].filter(o => o.value).map(o => o.style.background).filter(Boolean).length, total: [...s.options].filter(o => o.value).length }; });
    console.log('◆ bandera:', JSON.stringify(sb)); if (sb && ((sb.con && /255, 255, 255/.test(sb.fondo)) || sb.ops !== sb.total)) console.log('Error: banderas sin color'); }
  console.log('◆ gestión: botones', gest.n, 'con', gest.colores, 'colores | PSIT:', gest.psit.trim(), '| «Diseño» después de Informes', gest.disenoTrasInformes);
  if (gest.colores < 3 || !/^.?\s*Incluir en PSIT/.test(gest.psit.trim().replace(/^★/, '')) || !gest.disenoTrasInformes) console.log('Error: botones de gestión o diseño en el menú');
  const pesRec = await p.evaluate(M => localStorage.getItem(M + 'proPes'), MEM);
  console.log('◆ profesional: carga', ok, '| clase', base.pro, '| barra superior', base.top, '| barra lateral', base.lat, 'px | autoría', /Desarrollado por el\s*Cte\. Alfredo Sánchez Sender/.test(base.autor), '| cabecera grande oculta', !base.cabGrande, '| franja', base.franja, '| filtros plegados', !base.filtros, '| redactar', base.redactar);
  console.log('◆ barra superior: buscar «Mensaje 1» →', JSON.stringify(bus), n0, '→', n1, '| tecla / →', foco, '| 7 d:', desde0, '→', desde1, '| filtros al pulsar', filtrosAbiertos, memF);
  console.log('◆ ficha: pestañas', pest.join(','), '|', JSON.stringify(visiblePor), '| recordada', pesRec);
  if (!ok || !base.pro || !base.top || base.lat !== 236 || !/Desarrollado por el\s*Cte\. Alfredo Sánchez Sender/.test(base.autor) || base.cabGrande || !base.franja || base.filtros || bus !== 'Mensaje 1' || !(n1 < n0) || foco !== 'proBuscar' || desde0 === desde1 || !filtrosAbiertos || memF !== 'true') console.log('Error: diseño profesional (pantalla)');
  if (pest.join() !== 'Resumen,Texto,Anexos,Trazabilidad,Gestión' || visiblePor.resumen !== '.ficha-campos,.grandes,.cab-msg h2' || visiblePor.texto !== '#cuerpo,.grandes,.cab-msg h2' || visiblePor.anexos !== '#adjuntos,.grandes,.cab-msg h2' ||
    visiblePor.traza !== '#cajaTraza,.grandes,.cab-msg h2' || !/#colabora/.test(visiblePor.gestion) || !/#cajaComentario/.test(visiblePor.gestion) || /#cuerpo|\.ficha-campos/.test(visiblePor.gestion) || pesRec !== '"resumen"') console.log('Error: ficha en pestañas');
  // INVENTARIO: lo visible en el clásico (pantalla y ficha) tiene que estar en el profesional (sumando las pestañas)
  const inventario = () => p.evaluate(() => {
    const vis = e => !!e.offsetParent && getComputedStyle(e).visibility !== 'hidden';
    const sel = 'main button[id], main input[id], main select[id], main a[id], main [data-kpi], main [data-dias], #detalle button, #detalle select, #detalle dt';
    return [...new Set([...document.querySelectorAll(sel)].filter(vis).map(e => e.id || (e.dataset.kpi && 'kpi:' + e.dataset.kpi) || (e.dataset.dias && 'dias:' + e.dataset.dias) || (e.tagName === 'DT' ? 'campo:' + e.textContent.trim() : e.textContent.trim().slice(0, 25))))];
  });
  const invPro = new Set();
  for (const k of ['resumen', 'texto', 'anexos', 'traza', 'gestion']) { await p.click('#detalle .proPes [data-pes="' + k + '"]'); await p.waitForTimeout(150); (await inventario()).forEach(x => invPro.add(x)); }
  await p.click('#detalle .proPes [data-pes="resumen"]');
  // «Diseño actual» y vuelta
  await p.click('#proActual'); await p.waitForTimeout(400); const actual = await p.evaluate(() => !document.documentElement.classList.contains('pro') && !!document.getElementById('dnLat') && !document.getElementById('proTop') && !document.querySelector('#detalle .proPes'));
  const memA = await p.evaluate(M => localStorage.getItem(M + 'diseno'), MEM);
  await p.click('#dnPro'); await p.waitForTimeout(400); const otraVez = await p.evaluate(() => document.documentElement.classList.contains('pro') && !!document.getElementById('proTop') && !!document.querySelector('#detalle .proPes'));
  // «Clásico» desde el profesional: el de siempre, intacto
  await p.click('#dnClasico'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  const clasico = await p.evaluate(() => !document.documentElement.classList.contains('pro') && !document.getElementById('dnLat') && !document.getElementById('proTop') && !document.querySelector('.proAutor') && !!document.querySelector('body > header .tit').offsetParent);
  const invClasico = await inventario();
  // En el profesional la búsqueda y «En todo MENSADEF» están en la barra superior (proBuscar y proTodo)
  const QUITADOS = ['dnProbar', 'informe', 'csv', 'fx_EnviableARubrica'], MOVIDOS = { buscar: 'proBuscar', buscarTodo: 'proTodo' };
  const faltan = invClasico.filter(x => !invPro.has(x) && !QUITADOS.includes(x) && !(MOVIDOS[x] && invPro.has(MOVIDOS[x])));
  console.log('◆ cambio de diseño: «Diseño actual»', actual, memA, '| vuelve al profesional', otraVez, '| «Clásico» intacto', clasico, '| inventario: el clásico enseña', invClasico.length, 'cosas; en el profesional faltan', faltan.length ? JSON.stringify(faltan) : 'ninguna');
  if (!actual || memA !== '"nuevo"' || !otraVez || !clasico || faltan.length) console.log('Error: cambio de diseño o inventario del profesional');
  await fin();
}
if (process.env.RECORDADO) {
  const ok = await cargadas(), txt = await p.textContent('body');
  if (process.env.VERDOM) console.log('estado:', await p.textContent('#estado').catch(() => '-'), '| cuerpo:', (await p.textContent('body')).slice(0, 400));
  const avisoC = /no encuentro tu correo/.test(txt + ' ' + (await p.evaluate(() => [...document.querySelectorAll('[title]')].map(e => e.title).join(' ') + ' ' + document.documentElement.innerHTML)));
  console.log('correo recordado (' + process.env.RECORDADO + '): carga', ok, '| aviso de correo:', avisoC);
  if (process.env.RECORDADO === 'otra' ? ok : !ok) console.log('Error: correo recordado');
  await fin();
}
// Al entrar bien se guarda el correo con la cuenta de SharePoint
setTimeout(() => {}, 0);
const accesoPortal = !!process.env.PORTAL && !process.env.SESION;
// CADUCIDAD=60|90|indefinida: la elegida en Colabora (sin ella, 30). Con DIAS, ¿caducada o a punto de caducar?
const CAD = process.env.CADUCIDAD ? (/indefinid/.test(process.env.CADUCIDAD) ? 0 : Number(process.env.CADUCIDAD)) : 30;
const caducada = !!process.env.DIAS && CAD > 0 && Number(process.env.DIAS) > CAD, aPunto = !!process.env.DIAS && CAD > 0 && !caducada && CAD - Number(process.env.DIAS) <= 5;   // desde la portada se comprueba al entrar en el ámbito
if (process.env.NOAUT || caducada) {
  await p.waitForSelector('#bloqueo', { timeout: 60000 }).catch(() => 0);
  const r = await p.evaluate(() => ({ t: (document.querySelector('#bloqueo h2') || {}).textContent || '', txt: (document.getElementById('bloqueo') || {}).textContent || '', solicitar: !!document.getElementById('accSolicitar'), mail: (document.querySelector('#bloqueo a[href^="mailto:"]') || {}).href || '', lista: !!document.querySelector('#lista tbody tr[data-i]') }));
  console.log('acceso: ' + (process.env.NOAUT ? 'no autorizado' : 'caducada') + ' → «' + r.t.trim() + '» | solicitar:', r.solicitar, '| correo:', /^mailto:asansen@et\.mde\.es\?subject=/.test(r.mail), '| bandejas leídas:', leeBandejas(), '| lista:', r.lista);
  const ok = process.env.NOAUT ? /no está autorizado/.test(r.t) && r.solicitar && /persona@pruebas\.invalid/.test(r.txt) && /2SUIGE/.test(r.txt) : /caducado/.test(r.t) && r.mail;
  if (!ok || leeBandejas() || r.lista) console.log('Error: bloqueo de acceso');
  if (process.env.CAPTURA_BLOQUEO) { await p.setViewportSize({ width: 1100, height: 620 }); await p.screenshot({ path: process.env.CAPTURA_BLOQUEO }); }
  if (process.env.NOAUT) {
    // Solicitar acceso: se abre la página de Colabora con el ámbito puesto
    const [w] = await Promise.all([ctx.waitForEvent('page'), p.click('#accSolicitar')]); await w.waitForSelector('#solMotivo', { timeout: 20000 });
    console.log('acceso: solicitar → ámbito propuesto', await w.inputValue('#solAmbito')); await w.fill('#solMotivo', 'Para la sección'); await w.click('#solEnviar'); await w.waitForTimeout(800);
    const sol = estC.listas['SENDERO Solicitudes'].items[0] || {};
    console.log('acceso: solicitud guardada:', sol.Correo, sol.Ambito, sol.Estado, sol.VersionSendero ? 'con versión' : 'sin versión'); await w.close();
    if (sol.Correo !== 'persona@pruebas.invalid' || sol.Ambito !== '2SUIGE' || sol.Estado !== 'Pendiente') console.log('Error: solicitud');
    // Se autoriza en Colabora y «Volver a comprobar» deja entrar sin recargar
    estC.listas['SENDERO Autorizados'].items.push({ Id: 900, Title: 'persona@pruebas.invalid', Tipo: 'Persona', Activo: true, Hasta: null });
    await p.click('#accVentana'); const entra = await cargadas();
    console.log('acceso: tras autorizarle, «Volver a comprobar» entra:', entra, '| bloqueo quitado:', !(await p.$('#bloqueo')));
    if (!entra || await p.$('#bloqueo')) console.log('Error: volver a comprobar');
  }
  await fin();
}
// MINIMA=1: hay una versión obligatoria más nueva que esta: no entra y ofrece instalar la nueva
if (process.env.MINIMA) {
  await p.waitForSelector('#bloqueo', { timeout: 60000 }).catch(() => 0);
  const r = await p.evaluate(() => ({ t: (document.querySelector('#bloqueo h2') || {}).textContent || '', a: (document.querySelector('#instalarNueva') || {}).href || '' }));
  console.log('acceso: versión obligatoria más nueva → «' + r.t.trim() + '» | botón a', r.a.replace(/^https:\/\/[^/]+/, ''), '| bandejas leídas:', leeBandejas());
  if (!/ya no se puede usar/.test(r.t) || !/\/JSUIGE\/aplicaciones\/SENDERO\.html$/.test(r.a) || leeBandejas()) console.log('Error: versión obligatoria');
  await fin();
}
if (process.env.XFO) {
  await p.waitForSelector('#accVentana', { timeout: 60000 }).catch(() => 0);
  const t = await p.textContent('#bloqueo h2').catch(() => '');
  console.log('acceso: marco bloqueado → «' + t.trim() + '» | bandejas leídas:', leeBandejas());
  const [w] = await Promise.all([ctx.waitForEvent('page'), p.click('#accVentana')]);
  const entra = await cargadas(); await p.waitForTimeout(2000);
  console.log('acceso: con la ventana pequeña entra:', entra, '| ventana cerrada sola:', w.isClosed());
  // 17/11/2026: si no deja entrar (aquí, versión obligatoria más nueva), la ventana pequeña se queda abierta con el motivo
  { const pv = await ctx.newPage(); await pv.goto(O + WEB + '/SitePages/ambito.aspx');
    estC.listas['SENDERO Autorizados'].items.push({ Id: 991, Title: 'Mínima', Tipo: 'Versión', Activo: true, Nota: '2099-01-01 · 1' });
    await pv.evaluate(codigo); await pv.waitForSelector('#accVentana', { timeout: 20000 }).catch(() => 0);
    const [wv] = await Promise.all([ctx.waitForEvent('page'), pv.click('#accVentana')]); await pv.waitForTimeout(3500);
    const sigue = !wv.isClosed(), titulo = sigue ? (await wv.textContent('#app h2')).trim() : '', boton = sigue && !!(await wv.$('#cerrarVentana'));
    const principal = await pv.textContent('#bloqueo h2').catch(() => '');
    console.log('acceso: versión vieja en la ventana pequeña: sigue abierta', sigue, '«' + titulo + '» | botón Cerrar', boton, '| en SENDERO: «' + principal.trim() + '»');
    if (!sigue || !/ya no se puede usar/.test(titulo) || !boton || !/ya no se puede usar/.test(principal)) console.log('Error: ventana pequeña con versión vieja');
    if (sigue) await wv.close(); await pv.close(); estC.listas['SENDERO Autorizados'].items = estC.listas['SENDERO Autorizados'].items.filter(x => x.Id !== 991); }
  if (!/Comprueba tu autorización/.test(t) || !entra || !w.isClosed()) console.log('Error: comprobar en ventana');
  // Segunda vez en este equipo: el botón sale al momento (sin esperar al marco) y no entra sin pulsarlo
  { const p2 = await ctx.newPage(); await p2.goto(O + WEB + '/SitePages/ambito.aspx'); const t0 = Date.now(); await p2.evaluate(codigo);
    const ya = await p2.waitForSelector('#accVentana', { timeout: 5000 }).then(() => Date.now() - t0 < 4000, () => false);
    const det = await p2.textContent('#bloqueo').catch(() => ''); await p2.waitForTimeout(11000);
    const sigue = !!(await p2.$('#bloqueo')) && !(await p2.$('#lista tbody tr[data-i]'));
    console.log('acceso: segunda vez, botón al momento:', ya, '| explica que solo va la ventana:', /solo contesta en la ventana/.test(det), '| sin pulsar no entra:', sigue);
    if (!ya || !sigue) console.log('Error: segunda vez con ventana'); await p2.close(); }
  // Sin respuesta de Colabora no se entra con lo recordado
  { const p3 = await ctx.newPage(); await p3.goto(O + WEB + '/SitePages/ambito.aspx'); await p3.evaluate(codigo); await p3.waitForTimeout(3000);
    console.log('acceso: Colabora sin responder → no entra:', !!(await p3.$('#bloqueo'))); if (!(await p3.$('#bloqueo'))) console.log('Error: entra sin comprobar'); await p3.close(); }
  await fin();
}
{ if (!accesoPortal) await p.waitForFunction(() => !/Comprobando tu autorización/.test(document.getElementById('estado').textContent), null, { timeout: 30000 }).catch(() => 0);
  const r = await p.evaluate(() => ({ bloqueo: !!document.getElementById('bloqueo'), aviso: (document.getElementById('avisoCaduca') || {}).textContent || '', version: (document.getElementById('avisoVersion') || {}).textContent || '', marco: !!document.querySelector('iframe[title="Comprobación de acceso"]') }));
  console.log('acceso: autorizado por ámbito, sin bloqueo:', !r.bloqueo, '| aviso de caducidad:', r.aviso ? r.aviso.replace(/\d+/g, 'N') : 'no', '| versión nueva:', r.version ? r.version.replace(/\d/g, 'N') : 'no', '| marco quitado:', !r.marco);
  if (r.bloqueo || aPunto !== !!r.aviso || !!process.env.NUEVA !== !!r.version || (r.marco && !accesoPortal)) console.log('Error: acceso autorizado');
  if (process.env.CADUCIDAD) console.log('acceso: caducidad elegida en Colabora', process.env.CADUCIDAD, 'y', process.env.DIAS, 'días después → entra:', !r.bloqueo);
  if (process.env.DIAS || process.env.NUEVA) { // avisa pero carga las bandejas
    const n = await cargadas(); console.log('acceso: con aviso, carga las bandejas:', n);
    if (process.env.NUEVA) console.log('acceso: enlace de la versión nueva:', await p.$eval('#avisoVersion a', a => a.href.replace(/^https:\/\/[^/]+/, '')).catch(() => 'ninguno'));
    if (!n) console.log('Error: no carga con el aviso');
    // Segunda vez: vuelve a preguntar a Colabora (no entra con lo recordado) y entra
    const p2 = await ctx.newPage(); await p2.goto(O + WEB + '/SitePages/ambito.aspx'); const t0 = Date.now(); await p2.evaluate(codigo);
    await p2.waitForFunction(() => /Buscando tus células|Leyendo|mensajes del/.test(document.getElementById('estado').textContent), null, { timeout: 30000 }).catch(() => 0);
    await p2.waitForTimeout(500);
    console.log('acceso: segunda vez pregunta a Colabora y entra:', Date.now() - t0 < 6000 && !(await p2.$('#bloqueo'))); await p2.close();
    // Se le quita la autorización en Colabora: la siguiente vez entra con lo recordado, pero se bloquea en cuanto Colabora contesta
    estC.listas['SENDERO Autorizados'].items.forEach(x => { if (x.Tipo === 'Ámbito') x.Activo = false; });
    const p3 = await ctx.newPage(); await p3.goto(O + WEB + '/SitePages/ambito.aspx'); await p3.evaluate(codigo);
    const bloq = await p3.waitForSelector('#bloqueo', { timeout: 20000 }).then(() => true, () => false);
    console.log('acceso: retirada en Colabora → bloqueado en esa misma apertura:', bloq, '|', bloq ? (await p3.textContent('#bloqueo h2')).trim() : '-', '| SENDERO oculto:', await p3.$eval('main', m => m.style.display === 'none'));
    if (!bloq || !(await p3.$eval('main', m => m.style.display === 'none'))) console.log('Error: retirar autorización'); await p3.close();
    await fin(); } }
{ const f = await p.evaluate(() => ({ d: document.getElementById('desde').value, h: document.getElementById('hasta').value, sel: document.getElementById('periodoInicio').value }));
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const hoyN = new Date(), dEsp = iso(new Date(hoyN.getFullYear(), hoyN.getMonth(), hoyN.getDate() - (INICIO === 'sin' ? 0 : Number(INICIO))));
  console.log('al abrir: periodo', f.d, '→', f.h, '| «Al abrir»:', f.sel, '| esperado', dEsp, '→', iso(hoyN));
  if (f.d !== dEsp || f.h !== iso(hoyN)) console.log('Error: periodo al abrir');
  if (INICIO === 'sin') await fin(); }
if (process.env.CARGA_LENTA) {
  const antes = await p.waitForFunction(() => document.querySelectorAll('#lista tbody tr[data-i]').length > 0 && /Leyendo/.test(document.getElementById('estado').textContent), null, { timeout: 30000 }).then(() => true, () => false);
  await p.waitForFunction(() => /mensajes del/.test(document.getElementById('estado').textContent), null, { timeout: 60000 }).catch(() => 0);
  const t = await p.getAttribute('#estado', 'title') || '', estado = await p.textContent('#estado');
  console.log('carga progresiva: filas antes de terminar:', antes, '| tiempo en el estado:', /\(\d+\.\d s\)/.test(estado), '| la más lenta:', (t.split('\n')[1] || '').replace(/[\d.]+ s/, 'N s'));
  if (!antes || !/\(\d+\.\d s\)/.test(estado) || !/SETEC SECRETARIA/.test(t.split('\n')[1] || '') || !/6 a la vez/.test(t)) console.log('Error: carga progresiva');
  await fin();
}
if (process.env.PORTAL && !process.env.SESION && !process.env.VENTANA) {
  // Entrada automática (pruebas): sin ventana y sin pulsar nada
  let ventanas = 0; ctx.on('page', () => ventanas++);
  await p.waitForFunction(() => /mensajes del/.test(document.getElementById('estado').textContent), null, { timeout: 90000 }).catch(() => 0);
  console.log('aviso:', (await p.textContent('#aviso')).slice(0, 200), '| msg:', await p.textContent('#msgPortal').catch(() => '-'));
  console.log('entrada automática: ventanas abiertas:', ventanas, '| marco quitado:', !(await p.$('iframe')), '| estado:', await p.textContent('#estado'));
}
if (process.env.PORTAL && !process.env.SESION && process.env.VENTANA) {
  console.log('portal:', (await p.textContent('#aviso')).replace(/\s+/g, ' ').slice(0, 160), '| ámbito propuesto:', await p.inputValue('#codAmbito'));
  await p.setViewportSize({ width: 1366, height: 900 }); await p.screenshot({ path: new URL('portal.png', import.meta.url).pathname }); await p.setViewportSize({ width: 390, height: 844 }); await p.screenshot({ path: new URL('portal-movil.png', import.meta.url).pathname }); await p.setViewportSize({ width: 1280, height: 720 });
  const [w] = await Promise.all([ctx.waitForEvent('page'), p.click('#entrarAmbito')]); await w.waitForLoadState();
  console.log('ventana de inicio de sesión:', decodeURIComponent(w.url().replace(O, '')));
  await w.click('#entrar'); await p.waitForFunction(() => /mensajes del/.test(document.getElementById('estado').textContent), null, { timeout: 90000 }).catch(() => 0);
  console.log('tras iniciar sesión: ventana cerrada:', w.isClosed(), '| portal oculto:', await p.isHidden('#aviso'), '| estado:', await p.textContent('#estado'));
}
if (true) {
  // Uso real: «Ocultar vistos» marcado; abrir uno no leído y marcarlo visto enseguida (el leído aún en camino)
  await p.check('#fVistos'); await p.waitForTimeout(300);
  const n = () => p.$$eval('#lista tbody tr[data-i]', x => x.length);
  const sel = 'tr.noleido >> nth=0';
  let n0 = await n(); await p.click('#lista tbody ' + sel + ' >> td.asunto'); await p.click('#verDet'); await p.waitForTimeout(1200);
  console.log('VISTO ficha nada más abrir: filas', n0, '→', await n());
  n0 = await n(); await p.click('#lista tbody tr[data-i] >> nth=2 >> td.asunto'); await p.waitForTimeout(800); await p.click('#verDet'); await p.waitForTimeout(800);
  console.log('VISTO ficha tras abrir: filas', n0, '→', await n());
  n0 = await n(); await p.click('#lista tbody tr[data-i] >> nth=3 >> [data-visto]'); await p.waitForTimeout(800);
  console.log('VISTO casilla de la tabla: filas', n0, '→', await n());
  await p.click('#kpis [data-kpi="noleidos"]'); await p.waitForTimeout(300); n0 = await n(); await p.click('#lista tbody tr[data-i] >> nth=0 >> [data-visto]'); await p.waitForTimeout(800);
  console.log('VISTO con la tarjeta «No leídos»: filas', n0, '→', await n()); await p.click('#kpis [data-kpi="noleidos"]');
  await p.uncheck('#fVistos'); await p.click('#kpis [data-kpi="sinver"]'); await p.waitForTimeout(300); n0 = await n(); await p.click('#lista tbody tr[data-i] >> nth=0 >> [data-visto]'); await p.waitForTimeout(800);
  console.log('VISTO en la tarjeta «Sin revisar» (sin «Ocultar vistos»): filas', n0, '→', await n()); await p.click('#kpis [data-kpi="sinver"]');
}
console.log('clave pedida al servicio:', nClaves, 'vez/veces');
if (process.env.NOCLAVE) { console.log('sin clave del servicio:', (await p.textContent('#aviso')).replace(/\s+/g, ' ').slice(0, 260)); await b.close(); process.exit(); }
const filas = () => p.$$eval('#lista tbody tr[data-i]', t => t.length);
console.log('estado:', await p.textContent('#estado'), '| células:', await p.textContent('#resumenCelulas'));
console.log('llamadas:', llamadas.join(' | '));
console.log('filas (130 recientes + 3, sin borradores):', await filas(), '| chips:', await p.textContent('#chips'));
console.log('filtros extra:', await p.$$eval('#masFiltros label', l => l.map(x => x.firstChild.textContent)), '| célula:', await p.$$eval('#fSitio option', o => o.map(x => x.textContent)), '| etiqueta del filtro:', await p.$eval('#fSitio', s => s.previousSibling.textContent));
await p.selectOption('#fSitio', 'SETEC SECRETARIA'); console.log('solo SECRETARIA:', await filas()); await p.selectOption('#fSitio', '');
console.log('tarjetas:', await p.$$eval('#kpis .kpi', l => l.map(k => k.textContent)), '| píldoras:', await p.$$eval('#pildoras .pildora', l => l.map(k => k.textContent)));
await p.click('#pildoras .pildora:has-text("SECRETARIA")'); console.log('píldora SECRETARIA:', await filas()); await p.click('#pildoras .pildora >> nth=0');
// 03/12/2026: «★ mi célula»: la estrella la marca, al volver a abrir sale elegida y se puede cambiar; otra vez la estrella la quita
{ const nTodas = await filas();
  await p.click('#pildoras .pildora:has-text("SECRETARIA") .pilEst'); await p.waitForTimeout(300);
  const marcada = await p.$eval('#pildoras .pildora:has-text("SECRETARIA") .pilEst', e => e.textContent + (e.classList.contains('mia') ? ' mia' : '')), sel1 = await p.inputValue('#fSitio');
  await p.reload(); await consultasApp(p); await p.evaluate(codigo); await p.waitForSelector('#pildoras .pildora.on', { timeout: 45000 }); await p.waitForTimeout(500);
  const sel2 = await p.inputValue('#fSitio'), on = await p.$eval('#pildoras .pildora.on', e => e.textContent), n2 = await filas();
  await p.click('#pildoras .pildora >> nth=0'); await p.waitForTimeout(300); const sel3 = await p.inputValue('#fSitio'), n3 = await filas();
  await p.click('#pildoras .pildora:has-text("SECRETARIA") .pilEst'); await p.waitForTimeout(300);
  const quitada = await p.$eval('#pildoras .pildora:has-text("SECRETARIA") .pilEst', e => e.textContent), guardada = await p.evaluate(M => localStorage.getItem(M + 'miCelula'), MEM);
  await p.selectOption('#fSitio', ''); await p.waitForTimeout(300);
  console.log('★ mi célula: marcada', marcada, '→ elegida', sel1, '| al abrir otra vez:', sel2, '(' + on.trim() + ', filas ' + n2 + ' de ' + nTodas + ') | cambiar a Todas:', JSON.stringify(sel3), n3, '| quitarla:', quitada, guardada);
  if (!/★ mia/.test(marcada) || sel1 !== 'SETEC SECRETARIA' || sel2 !== 'SETEC SECRETARIA' || !/★/.test(on) || !(n2 < nTodas) || sel3 !== '' || n3 !== nTodas || quitada !== '☆' || guardada !== '""') console.log('Error: mi célula'); }
await p.click('#kpis [data-kpi="noleidos"]'); console.log('tarjeta No leídos:', await filas()); await p.click('#kpis [data-kpi="todos"]');
await p.click('#lista tbody tr[data-i] >> nth=0 >> [data-visto]'); await p.click('#lista tbody tr[data-i] >> nth=1 >> [data-visto]');
console.log('2 vistos → Sin revisar:', await p.textContent('#kpis [data-kpi="sinver"] b'), '| detalle abierto al marcar?', !(await p.isHidden('#detalle')));
await p.check('#fVistos'); console.log('ocultar vistos:', await filas()); await p.uncheck('#fVistos');
{ const op = await p.$$eval('[data-x="Firma"] option', o => o.map(x => x.value).filter(Boolean)); if (op[0]) { await p.selectOption('[data-x="Firma"]', op[0]); console.log('filtro Firma:', await filas()); await p.selectOption('[data-x="Firma"]', ''); } else console.log('Error: sin filtro Firma'); }
await p.selectOption('#fx_CodigoPrioridad', 'U'); console.log('prioridad U:', await filas()); await p.selectOption('#fx_CodigoPrioridad', '');
await p.click('#kpis [data-kpi="salida"]'); console.log('tarjeta Salida:', await filas()); await p.click('#kpis [data-kpi="todos"]');
console.log('cabeceras de día:', await p.$$eval('#lista tr.dia-cab', l => l.map(x => x.textContent)));
// Elegir solo SECRETARIA y recargar; se recuerda
await p.click('#elegirCelulas'); console.log('selector:', (await p.textContent('#cajaCelulas')).replace(/\s+/g, ' ').slice(0, 220));
await p.click('[data-cel="ninguna"]'); await p.check('#cajaCelulas label:has-text("SETEC SECRETARIA") input'); await p.click('#aplicarCelulas'); await p.waitForTimeout(800);
console.log('solo SECRETARIA elegida:', await p.textContent('#resumenCelulas'), '|', await p.textContent('#estado'));
await p.reload(); await consultasApp(p); await p.evaluate(codigo); await p.waitForTimeout(1500); console.log('recordado:', await p.textContent('#resumenCelulas'));
// 03/12/2026 (aviso del usuario: «cierro el navegador y no guarda la célula que quiero»): la elección se guarda en Colabora y
// vuelve al comprobar el acceso aunque el navegador lo haya borrado todo
if (process.env.SINPREF) { await p.click('#elegirCelulas'); await p.click('#aplicarCelulas'); await p.waitForTimeout(800); const msgP = await p.textContent('#msgPref'); console.log('sin la lista de preferencias:', msgP.trim().slice(0, 120));
  if (!/falta que el administrador cree la lista/.test(msgP)) console.log('Error: aviso sin lista de preferencias'); }
else { const pref = (estC.listas['SENDERO Preferencias'] || { items: [] }).items.find(x => x.Title === 'persona@pruebas.invalid') || {};
  const msgP = await p.textContent('#msgPref');
  // (se borra lo que ahora va a Colabora y la autorización recordada; lo demás, como el periodo «Al abrir» o el diseño, se deja
  // para que el resto de la prueba siga igual: si no, a primera hora «Hoy» trae pocos mensajes)
  await p.evaluate(M => { try { ['celulasElegidas', 'miCelula', 'acceso'].forEach(k => localStorage.removeItem(M + k)); sessionStorage.clear(); } catch (e) {} }, MEM);
  await p.reload(); await consultasApp(p); await p.evaluate(codigo); await p.waitForFunction(() => /Cargadas/.test(document.getElementById('resumenCelulas').textContent), null, { timeout: 45000 }).catch(() => 0);
  const tras = await p.textContent('#resumenCelulas');
  console.log('preferencias en Colabora:', pref.Celulas, '| aviso:', msgP.trim().slice(0, 60), '| con el navegador borrado:', tras.trim().slice(0, 80));
  if (!/1111/.test(pref.Celulas || '') || /8d714e44/.test(pref.Celulas || '') || !/Cargadas 1 de tus \d+ células: (ET 2SUIGE )?SETEC SECRETARIA/.test(tras)) console.log('Error: preferencias en Colabora'); }
// ☆ mi célula en el selector: marca su casilla y se guarda en Colabora al cargar
if (!process.env.SINPREF) { await p.click('#elegirCelulas'); await p.click('#cajaCelulas label:has-text("SETEC SEGURIDAD") .selEst'); const marcadaSel = await p.isChecked('#cajaCelulas label:has-text("SETEC SEGURIDAD") input');
  await p.click('#aplicarCelulas'); await p.waitForFunction(() => /Guardado en Colabora/.test(document.getElementById('msgPref').textContent), null, { timeout: 15000 }).catch(() => 0);
  const pref = estC.listas['SENDERO Preferencias'].items.find(x => x.Title === 'persona@pruebas.invalid') || {};
  console.log('★ en el selector: casilla marcada', marcadaSel, '| en Colabora:', pref.MiCelula, pref.Celulas, '|', (await p.textContent('#msgPref')).trim().slice(0, 50));
  if (!marcadaSel || !/^(ET 2SUIGE )?SETEC SEGURIDAD$/.test(pref.MiCelula || '') || !/8d714e44/.test(pref.Celulas || '')) console.log('Error: mi célula en el selector');
  // se deja como estaba: sin «mi célula» y SECRETARIA
  await p.click('#elegirCelulas'); await p.click('#cajaCelulas label:has-text("SETEC SEGURIDAD") .selEst'); await p.uncheck('#cajaCelulas label:has-text("SETEC SEGURIDAD") input');
  await p.click('#aplicarCelulas'); await p.waitForTimeout(1500); }
await p.click('#elegirCelulas'); console.log('grupos:', await p.$$eval('#cajaCelulas p b, #cajaCelulas [data-cel]', l => l.map(x => x.textContent)));
await p.click('[data-cel="g:registro"]'); console.log('solo Registro marca:', await p.$$eval('#cajaCelulas input:checked', l => l.length));
// 14/11/2026: sin ninguna marcada lo dice (sin ventana) y no carga; luego se vuelve a la elección por defecto
await p.click('[data-cel="ninguna"]'); await p.click('#aplicarCelulas'); await p.waitForTimeout(300);
{ const m = await p.textContent('#msgCelulas'); console.log('sin células marcadas:', m.trim().slice(0, 60), '| sin estrella:', !(await p.$('[data-cel="t4"]')) && !/★/.test(await p.textContent('#cajaCelulas')), '| botón:', (await p.textContent('#elegirCelulas')).trim());
  if (!/ninguna célula/.test(m) || /★/.test(await p.textContent('#cajaCelulas'))) console.log('Error: selector de células'); }
await p.evaluate(M => { try { localStorage.removeItem(M + 'celulasElegidas'); } catch (e) {} }, MEM); if (estC.listas['SENDERO Preferencias']) estC.listas['SENDERO Preferencias'].items = [];
await p.reload(); await consultasApp(p); await p.evaluate(codigo); await p.waitForTimeout(1500);
// Desde la página de una célula (sin elección guardada) se carga esa
if (process.env.DEPURA) console.log('preferencias antes de entrar desde la célula:', JSON.stringify((estC.listas['SENDERO Preferencias'] || {}).items), await p.evaluate(M => localStorage.getItem(M + 'celulasElegidas'), MEM));
const p2 = await ctx.newPage(); await p2.goto(O + WEB + '/SitePages/ambito.aspx#/celula/SETEC%20SECRETARIA/' + G2);
await p2.evaluate(M => { try { localStorage.removeItem(M + 'celulasElegidas'); } catch (e) {} }, MEM);
await consultasApp(p2); await p2.evaluate(codigo); await p2.waitForTimeout(1500); console.log('desde la célula SECRETARIA:', await p2.textContent('#resumenCelulas')); await p2.close();
await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(300);
console.log('detalle:', (await p.textContent('#detalle')).replace(/\s+/g, ' ').slice(0, 420));
console.log('abrir en MENSADEF: botón', !!(await p.$('#abrirMensadef')));
console.log('gestor por defecto:', await p.$$eval('#gestorSel option', o => o.map(x => x.textContent + (x.selected ? ' (elegido)' : '')).join(' | ')), '| texto del botón PSIT:', await p.textContent('#aPunto').catch(() => '(no está)'));
await p.click('#cambiarColabora'); await p.fill('#nomGestor', 'Mi gestor de pruebas'); await p.fill('#urlColabora', 'https://colabora.mdef.es/x/tareas-nlt-colabora-pruebas.html');
await ctx.route('https://colabora.mdef.es/**', r => r.fulfill({ contentType: 'text/html', body: 'ok' }));
await p.click('#guardarColabora'); await p.waitForTimeout(200);
const [nueva] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await nueva.waitForLoadState();
console.log('a Colabora:', decodeURIComponent(nueva.url().split('#importar=')[1]).slice(0, 400));
await p.bringToFront();
// Segundo gestor (el común) y elegir a cuál va: en la versión definitiva se admite cualquier dirección de Colabora
if (FINAL) {
  await nueva.close(); await p.click('#cambiarColabora'); await p.fill('#nomGestor', 'Gestor común SUIGESUR'); await p.fill('#urlColabora', 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/Documentos/tareas-nlt-colabora.html');
  await p.click('#guardarColabora'); await p.waitForTimeout(200);
  console.log('gestores:', await p.$$eval('#gestorSel option', o => o.map(x => x.textContent + (x.selected ? ' (elegido)' : '')).join(' | ')));
  const [n2] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await n2.waitForLoadState();
  console.log('va al común:', n2.url().split('#')[0]); await n2.close();
  await p.selectOption('#gestorSel', '1'); const [n3] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await n3.waitForLoadState();
  console.log('va al mío:', n3.url().split('#')[0], '| aviso:', (await p.textContent('#colabora p.muted')).trim()); await n3.close(); await p.bringToFront();
}
// Departamento para META: la célula de MENSADEF del mensaje; el responsable lo pone META (quien crea la tarea)
{ console.log('META aviso:', (await p.textContent('#colabora')).match(/Departamento en META:[^·]*/)?.[0]);
  const [n6] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await n6.waitForLoadState();
  const d6 = JSON.parse(decodeURIComponent(n6.url().split('#importar=')[1])); await n6.close(); await p.bringToFront();
  // «★ Al Punto de Situación»: pasa por META (el de la organización) con la marca punto, como antes
  // En la copia de pruebas (16/11/2026) va directo al PSIT de pruebas: la primera vez pide su dirección
  if (!FINAL) {
    await p.click('#aPunto'); await p.waitForTimeout(300);
    const pide = !!(await p.$('#urlPsit')); await p.fill('#urlPsit', 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/puntos-situacion.html'); await p.click('#guardarPsit'); await p.waitForTimeout(200);
    const rechaza = /pruebas/.test(await p.textContent('#errPsit'));
    await p.fill('#urlPsit', 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/puntos-situacion-pruebas.html');
    const [n8] = await Promise.all([ctx.waitForEvent('page'), p.click('#guardarPsit')]); await n8.waitForLoadState();
    const d8 = JSON.parse(decodeURIComponent(n8.url().split('#importar=')[1])), u8 = n8.url().split('#')[0]; await n8.close(); await p.bringToFront();
    const [n9] = await Promise.all([ctx.waitForEvent('page'), p.click('#aPunto')]); await n9.waitForLoadState(); const u9 = n9.url().split('#')[0]; await n9.close(); await p.bringToFront();
    console.log('PUNTO (pruebas, directo): pide la dirección:', pide, '| rechaza la buena:', rechaza, '| va a', u8.replace(/^https:\/\/[^/]+/, ''), '| origen', d8.origen, d8.destino, '| célula', d8.departamento, '| la segunda vez sin preguntar:', u9 === u8);
    if (!pide || !rechaza || !/pruebas\.html$/.test(u8) || d8.origen !== 'SENDERO' || d8.destino !== 'psit' || !d8.departamento || u9 !== u8) console.log('Error: PSIT directo en pruebas');
  }
  // 16/11/2026: también el definitivo va directo: al PSIT de la organización o, si no tiene, al de SUIGESUR por defecto
  if (FINAL) {
    const [n7] = await Promise.all([ctx.waitForEvent('page'), p.click('#aPunto')]); await n7.waitForLoadState();
    const d7 = JSON.parse(decodeURIComponent(n7.url().split('#importar=')[1])), u7 = n7.url().split('#')[0]; await n7.close(); await p.bringToFront();
    const esperado = process.env.SINORG ? 'https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/puntos-situacion.html' : ORG_PSIT;
    console.log('PUNTO: directo a', u7.replace(/^https:\/\/[^/]+/, ''), '(' + (process.env.SINORG ? 'por defecto' : 'de la organización') + ') | origen', d7.origen, d7.destino, '| célula', d7.departamento);
    if (u7 !== esperado || d7.origen !== 'SENDERO' || d7.destino !== 'psit' || !d7.departamento) console.log('Error: PSIT directo');
    // 16/11/2026: «No lo he guardado» no marca; «Sí, está guardado» marca y comenta
    { await p.waitForTimeout(300); const pregunta = (await p.textContent('#confirmarPaso-psit b').catch(() => '')).trim(), c0 = comentarios.length;
      // Queda pendiente aunque se cambie de mensaje y se vuelva (antes se perdía al repintar la ficha)
      const fila = await p.$eval('#lista tbody tr[data-i].sel, #lista tbody tr[data-i].activo', t => t.getAttribute('data-i')).catch(() => null);
      const pend = await p.$$eval('#lista tbody tr[data-i] .tag.t-pend', l => l.map(x => x.textContent));
      await p.click('#lista tbody tr[data-i]:not(.sel):not(.activo) >> nth=3'); await p.waitForTimeout(500);
      const otroSin = !(await p.$('#confirmarPaso-psit'));
      await p.click('#lista tbody tr[data-i]:has(.t-pend) >> nth=0'); await p.waitForTimeout(600);
      const vuelve = !!(await p.$('#confirmarPaso-psit'));
      console.log('PUNTO: pendiente en la lista:', pend.join(','), '| otro mensaje sin la pregunta:', otroSin, '| al volver sigue la pregunta:', vuelve);
      if (!pend.includes('⏳ ¿PSIT?') || !otroSin || !vuelve) console.log('Error: pendiente del PSIT');
      await p.click('#pasoNo-psit'); await p.waitForTimeout(400);
      const tras = await p.$$eval('#lista tbody tr[data-i] .tag.t-psit', l => l.length);
      console.log('PUNTO: pregunta «' + pregunta + '» | con «No»: etiquetas', tras, '· comentarios', comentarios.length - c0);
      if (!/guardado en el Punto de Situación/.test(pregunta) || tras || comentarios.length !== c0 || (await p.$$eval('.tag.t-pend', l => l.some(x => /PSIT/.test(x.textContent))))) console.log('Error: «No lo he guardado»');
      const [n7b] = await Promise.all([ctx.waitForEvent('page'), p.click('#aPunto')]); await n7b.close(); await p.bringToFront();
      await p.click('#pasoSi-psit'); await p.waitForTimeout(600);
      console.log('PUNTO: con «Sí»: comentario', ((comentarios[comentarios.length - 1] || {}).cuerpo || {}).Comentario?.replace(/ por .*/, ' por …')); }
    // Constancia: etiqueta «★ PSIT» en la fila y filtro «Tarea / PSIT»
    await p.waitForTimeout(300);
    const conPsit = await p.$$eval('#lista tbody tr[data-i] .tag.t-psit', l => l.length);
    const cuenta = async v => { await p.selectOption('#fPasado', v); await p.waitForTimeout(300); return p.$$eval('#lista tbody tr[data-i]', l => l.length); };
    const nPsit = await cuenta('psit'), nTarea = await cuenta('tarea'), nNinguno = await cuenta('ninguno'), nTodos = await cuenta('');
    const etiquetaEnPsit = (await cuenta('psit')) && await p.$$eval('#lista tbody tr[data-i]', l => l.every(t => t.querySelector('.t-psit'))); await cuenta('');
    console.log('PUNTO: filas con «★ PSIT»:', conPsit, '| filtro: PSIT', nPsit, '· tareas', nTarea, '· ninguno', nNinguno, '· todos', nTodos, '| todas las del filtro llevan la etiqueta:', etiquetaEnPsit);
    if (!conPsit || !nPsit || !nTarea || !nNinguno || nPsit >= nTodos || !etiquetaEnPsit) console.log('Error: etiqueta o filtro PSIT');
    // 16/11/2026: «✕ Quitar del PSIT»: segundo clic para confirmar, quita la etiqueta, deja comentario y ofrece abrir el PSIT
    { const hay = !!(await p.$('#quitarPsit')); await p.click('#quitarPsit'); const pide = /Seguro/.test(await p.textContent('#quitarPsit'));
      const c0 = comentarios.length; await p.click('#quitarPsit'); await p.waitForTimeout(800);
      const sinEtiqueta = await p.$$eval('#lista tbody tr[data-i] .tag.t-psit', l => l.length), nota = ((comentarios[comentarios.length - 1] || {}).cuerpo || {}).Comentario || '';
      const nPsit2 = await cuenta('psit'); await cuenta('');
      const [nq] = await Promise.all([ctx.waitForEvent('page'), p.click('#abrirParaQuitar-psit')]); await nq.waitForLoadState();
      const q = JSON.parse(decodeURIComponent(nq.url().split('#quitar=')[1])), uq = nq.url().split('#')[0]; await nq.close(); await p.bringToFront();
      console.log('PUNTO: quitar del PSIT: botón', hay, '| pide confirmar', pide, '| etiquetas', sinEtiqueta, '| filtro PSIT', nPsit2, '| comentario:', nota.replace(/ por .*/, ' por …'), '| abre', uq.replace(/^https:\/\/[^/]+/, ''), 'con #quitar', q.origen, !!q.id, '| botón ya no está:', !(await p.$('#quitarPsit')));
      if (!hay || !pide || sinEtiqueta || nPsit2 || comentarios.length <= c0 || !/^Quitado del Punto de Situación por /.test(nota) || uq !== esperado || q.origen !== 'SENDERO' || await p.$('#quitarPsit')) console.log('Error: quitar del PSIT'); }
    { const r = await p.$eval('#aPunto', b => { const x = b.getBoundingClientRect(), y = document.querySelector('#aColabora').getBoundingClientRect(); return { alto: Math.round(x.height), altoMeta: Math.round(y.height), unaLinea: b.scrollWidth <= b.clientWidth + 1 }; });
      console.log('PUNTO: botón entero en una línea:', r.unaLinea, '| alto', r.alto, 'como META', r.altoMeta); }
    console.log('PUNTO: botón', !!(await p.$('#aPunto'))); }
  console.log('META recibe todas las células:', (d6.departamentos || []).join(', '));
  console.log('META recibe: departamento', d6.departamento, '| responsable', d6.responsable === undefined ? '(no se manda)' : d6.responsable, '| negociado', d6.negociado === undefined ? '(no se manda)' : d6.negociado); }
// Anexos: lista, abrir (pestaña nueva) y descargar con la sesión; el visor no marca el mensaje como leído
await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(1200);
console.log('anexos:', (await p.textContent('#adjuntos').catch(() => '-')).replace(/\s+/g, ' ').slice(0, 220), '| ¿HTML del servidor?', !!(await p.$('#adjuntos b b')));
// 30/11/2026: el PDF se abre en el visor del navegador (SENDERO lo lee y lo abre como PDF, aunque el servidor lo mande «para descargar»)
// (el navegador de las pruebas no tiene visor de PDF: se comprueba que SENDERO lo lee y se lo da al visor como PDF)
{ await p.evaluate(() => { const o = URL.createObjectURL; window.__blobs = []; URL.createObjectURL = function (b) { window.__blobs.push(b && b.type); return o.apply(this, arguments); }; });
  const [pop] = await Promise.all([ctx.waitForEvent('page'), p.click('#adjuntos [data-anexo="0"][data-modo="abrir"]')]);
  await p.waitForFunction(() => window.__blobs.length, null, { timeout: 8000 }).catch(() => 0); const tipos = await p.evaluate(() => window.__blobs);
  console.log('abrir anexo PDF → se entrega al visor como', JSON.stringify(tipos)); if (!tipos.includes('application/pdf')) console.log('Error: abrir el PDF en el visor'); await pop.close().catch(() => {}); }
{ const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#adjuntos [data-anexo="1"][data-modo="bajar"]')]); console.log('descargar cifrado →', dl.suggestedFilename(), '| botón abrir en el cifrado:', !!(await p.$('#adjuntos [data-anexo="1"][data-modo="abrir"]'))); }
// 04/12/2026: «Abrir» en un Word lo manda a Word (ms-word:ofv|u|…), como siempre. (Al jefe del usuario, Word se lo bloquea por
// la configuración de Office de su equipo: el usuario decide dejarlo así; en ese equipo se usa «⬇ Descargar», que vale siempre.)
{ const nav = []; const oir = req => { if (/^ms-word:ofv\|u\|/.test(req.url())) nav.push(req.url()); }; p.on('request', oir); ctx.on('request', oir);
  await p.evaluate(() => { window.__officeUrl = ''; }).catch(() => {});
  const hay = !!(await p.$('#adjuntos [data-anexo="2"][data-modo="abrir"]')), hayDesc = !!(await p.$('#adjuntos [data-anexo="2"][data-modo="bajar"]'));
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click('#adjuntos [data-anexo="2"][data-modo="bajar"]')]);
  console.log('anexo Word: botón Abrir', hay, '| ⬇ Descargar', hayDesc, '→', dl && dl.suggestedFilename());
  if (!hay || !dl || dl.suggestedFilename() !== 'oficio.docx') console.log('Error: anexo Word'); p.off('request', oir); ctx.off('request', oir); }
// 10/12/2026: 🧭 Trazabilidad plegada bajo «Añadir comentario»: al abrirla lee distribuciones (todas las páginas), registros y
// quién puede verlo; las deshechas, tachadas; lo de MENSADEF se escapa; se recuerda abierta y entonces carga sola en el siguiente
{ const caja = '#cajaTraza details.traza';
  const plegada = await p.$eval(caja, d => !d.open).catch(() => null), antes = trazasPedidas.length;
  await p.click(caja + ' > summary'); await p.waitForFunction(() => !/Leyendo/.test(document.querySelector('#cajaTraza .trazaCont').textContent), null, { timeout: 15000 }).catch(() => 0);
  const t = (await p.textContent('#cajaTraza')).replace(/\s+/g, ' '), html = await p.innerHTML('#cajaTraza');
  const nDist = await p.$$eval('#cajaTraza .trzSec:first-child .trz', l => l.length), des = await p.$$eval('#cajaTraza .trzDes', l => l.length);
  const paginas = trazasPedidas.slice(antes).filter(x => /DistribucionesMensaje/.test(x)).length;
  const orden = await p.$$eval('#cajaTraza .trzSec:first-child .trz', l => l.map(x => x.querySelectorAll('b')[1].textContent).slice(0, 2).join(' / '));
  console.log('🧭 trazabilidad: plegada al principio', plegada, '| distribuciones', nDist, '(páginas pedidas ' + paginas + ') | deshechas', des, '| orden', orden, '| escapado', /&lt;b&gt;urgente/.test(html), '|', t.slice(0, 160));
  if (process.env.DEPURA) console.log('traza:', JSON.stringify({ d6: /Decretado por: DECRETA 6/.test(t), tope: /Fecha tope/.test(t), reg: /Registros \(2\)/.test(t), r99: /RE-099-S-26-00000001/.test(t), vis: /Quién puede verlo \(1\)/.test(t), asig: /asignado por DECRETA 0/.test(t), mas: /Más datos de MENSADEF/.test(t) }));
  if (plegada !== true || nDist !== 7 || paginas < 2 || des !== 1 || !/Decretado por: DECRETA 6/.test(t) || !/Fecha tope/.test(t) || !/Registros \(2\)/.test(t) || !/RE-099-S-26-00000001/.test(t) ||
    !/Quién puede verlo \(1\)/.test(t) || !/asignado por DECRETA 0/.test(t) || !/Más datos de MENSADEF/.test(t) || !/Tipo Uso/.test(t) || !/Autoridad · Nombre Completo/.test(t) || /11111111-2222/.test(t) || !/&lt;i&gt;SIMULADO/.test(html) || !/&lt;b&gt;urgente/.test(html) || orden !== 'CÉLULA DESTINO 0 / CÉLULA DESTINO 1') console.log('Error: trazabilidad');
  // se recuerda abierta: en otro mensaje carga sola
  await p.fill('#buscar', 'RE-6'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(1500);
  const abierta = await p.$eval(caja, d => d.open).catch(() => null), t2 = (await p.textContent('#cajaTraza').catch(() => '')).replace(/\s+/g, ' ');
  console.log('🧭 en el siguiente: abierta', abierta, '|', t2.slice(0, 120));
  if (!abierta || !/No ha tenido distribuciones|todavía no sabe leer/.test(t2)) console.log('Error: trazabilidad recordada');
  await p.click(caja + ' > summary'); await p.waitForTimeout(200);
  if (await p.evaluate(M => localStorage.getItem(M + 'trazaAbierta'), MEM) !== 'false') console.log('Error: trazabilidad cerrada no se recuerda');
  await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800); }
// 10/12/2026: ✍ Redactar oficio: crear el borrador (con destinatario del buscador, con copia de favoritos, lista, firma por
// delegación, prioridad, texto con formato limpio y un anexo), constancia, pasarlo a la célula y a firma; y modificar un borrador
{ const comentAntes = comentarios.length, rubAntes = rubricas.length;
  const hay = await p.isVisible('#redactarOficio'); await p.click('#redactarOficio'); await p.waitForSelector('#redForm', { timeout: 10000 }).catch(() => 0);
  const cels = await p.$$eval('#redCel option', l => l.map(o => o.textContent)), auts = await p.$$eval('#redAut option', l => l.map(o => o.textContent));
  await p.selectOption('#redAut', 'aut-deleg'); await p.waitForFunction(() => /delegación/.test(document.getElementById('redDel').textContent), null, { timeout: 5000 }).catch(() => 0);
  const delTxt = await p.textContent('#redDel');
  await p.selectOption('#redPrio', '2');
  const dest = '.redDest[data-k="dest"]', copia = '.redDest[data-k="copia"]';
  await p.fill(dest + ' .redBusca', 'jefe'); await p.click(dest + ' .redBuscar'); await p.waitForSelector(dest + ' [data-a]', { timeout: 5000 }).catch(() => 0);
  const resHtml = await p.innerHTML(dest + ' .redRes'); await p.click(dest + ' [data-a]');
  await p.selectOption(copia + ' .redFav', '0'); await p.selectOption(dest + ' .redLista', '0');
  const chips = await p.textContent('#redChips_dest'), chipsC = await p.textContent('#redChips_copia');
  await p.fill('#redAsunto', 'PRUEBA <b>SENDERO</b>');
  // Sin N/REF (obligatorio en «Oficio») no deja seguir
  await p.click('#redRevisar'); const faltaNref = await p.textContent('#redMsg');
  await p.fill('#redNref', 'N/REF-1'); await p.fill('#redSref', 'S/REF-1');
  await p.evaluate(() => { document.getElementById('redTexto').innerHTML = '<p>Hola <b>negrita</b> <span style="color:red">rojo</span></p><script>window.malo=3<\/script><ul><li>uno</li></ul>'; });
  // 11/12/2026: pegar desde Word: se queda negrita y alineación; fuera comentarios, clases, estilos de Word y <o:p>
  await p.evaluate(() => { const ed = document.getElementById('redTexto'); ed.insertAdjacentHTML('beforeend', '<p id="aqui"><br></p>'); ed.focus(); const sel = getSelection(); const rg = document.createRange(); rg.setStart(document.getElementById('aqui'), 0); rg.collapse(true); sel.removeAllRanges(); sel.addRange(rg); const dt = new DataTransfer();
    dt.setData('text/html', '<!--[if gte mso 9]><xml>x</xml><![endif]--><p class="MsoNormal" style="text-align:center;font-family:Arial;mso-fareast-font-family:Calibri">Pegado <b>de Word</b><o:p></o:p></p>'); dt.setData('text/plain', 'Pegado de Word');
    ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
  // 11/12/2026: tamaño de letra en «Hola», tabla 2×2 → ＋ col. → 2×3 con «celda» escrito, y una tabla pegada de Word
  await p.evaluate(() => { const t = document.querySelector('#redTexto p').firstChild, rg = document.createRange(); rg.setStart(t, 0); rg.setEnd(t, 4); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); });
  await p.selectOption('#redTam', '16');
  await p.evaluate(() => { const ed = document.getElementById('redTexto'); ed.insertAdjacentHTML('beforeend', '<p id="aqui2"><br></p>'); ed.focus(); const rg = document.createRange(); rg.setStart(document.getElementById('aqui2'), 0); rg.collapse(true); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); ed.blur(); });
  await p.click('#redTabla'); await p.fill('#redFil', '2'); await p.fill('#redCol', '2'); await p.click('#redTablaOk');
  await p.evaluate(() => { const td = document.querySelector('#redTexto table td'); td.textContent = 'celda'; const rg = document.createRange(); rg.setStart(td.firstChild, 2); rg.collapse(true); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); });
  await p.dispatchEvent('[data-tab="col+"]', 'mousedown');
  await p.evaluate(() => { const ed = document.getElementById('redTexto'); ed.insertAdjacentHTML('beforeend', '<p id="aqui3"><br></p>'); ed.focus(); const rg = document.createRange(); rg.setStart(document.getElementById('aqui3'), 0); rg.collapse(true); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); const dt = new DataTransfer();
    dt.setData('text/html', '<table class="MsoTableGrid" style="mso-yfti-tbllook:1184;border:none"><tr><td colspan="2" style="text-align:center;background:yellow" width="300"><p class="MsoNormal"><span style="font-size:14.0pt;color:red;font-family:Arial">Word</span><o:p></o:p></p></td></tr></table>'); dt.setData('text/plain', 'Word');
    ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
  const anchoVentana = await p.$eval('#redModal .card', e => [e.offsetWidth, innerWidth]), botonesEditor = await p.$$eval('.redBarra [data-cmd]', l => l.map(b => b.getAttribute('data-cmd')));
  await p.setInputFiles('#redArch', { name: 'anexo prueba.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 prueba de anexo') });
  await p.click('#redRevisar'); await p.waitForSelector('#redGuardar', { timeout: 5000 }).catch(() => 0);
  const resumen = (await p.textContent('#redResumen')).replace(/\s+/g, ' ');
  await p.click('#redGuardar'); await p.waitForFunction(() => /Borrador creado|✕/.test((document.getElementById('redResumen') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => 0);
  const fin = (await p.textContent('#redResumen')).replace(/\s+/g, ' ');
  const c = red.crear[0] || {}, g = red.guardar[0] || {}, com = comentarios.slice(comentAntes).map(x => (x.cuerpo || {}).Comentario || '').join(' | ');
  console.log('✍ redactar: botón', hay, '| células', cels.join(','), '| firma', auts.join(','), '| como', delTxt, '| N/REF obligatorio:', /N\/REF/.test(faltaNref));
  console.log('✍ redactar: destinatarios', chips.replace(/\s+/g, ' '), '| copia', chipsC.replace(/\s+/g, ' '), '| buscador escapado', /&lt;b&gt;PRUEBAS/.test(resHtml));
  console.log('✍ editor: ventana', anchoVentana.join(' de '), '| botones', botonesEditor.join(','));
  console.log('✍ texto enviado:', (c.Cuerpo || '').slice(0, 700));
  console.log('✍ crear:', JSON.stringify({ dest: c.Destinatarios, copia: c.DestinatariosCopia, est: c.CodigoTipoEstadoMensaje, es: c.CodigoTipoMensajeES, del: c.IdDelegado, mot: c.IdMotivo, cel: c.IdCelulaOrigen, aut: c.IdAutoridad, por: c.CreadoPor, cuerpo: c.Cuerpo, nref: c.NREF }).slice(0, 900));
  console.log('✍ prioridad con Guardar:', g.ID, g.CodigoPrioridad, '| SharePoint:', red.sp.join(' · '), '| MoverAnexos', red.mover.join(','), '| comentario:', com.slice(0, 120), '| fin:', fin.slice(0, 120), '| malo', await p.evaluate(() => window.malo || 0));
  if (!hay || cels.length !== 2 || !/delegación · Por ausencia/.test(delTxt) || !/N\/REF/.test(faltaNref) || !/&lt;b&gt;PRUEBAS/.test(resHtml) || !/JEFE DE <b>PRUEBAS<\/b>|JEFE DE PRUEBAS/.test(chips) || !/MANDO 1/.test(chips) || !/MANDO 2/.test(chips) || !/DIGEREM/.test(chipsC)) console.log('Error: formulario de redactar');
  if (!c.Destinatarios || c.Destinatarios.length !== 3 || c.Destinatarios[0].IDTipoDestinatario !== 'tipo-autoridad-guid' || c.Destinatarios[0].IdAutoridadLdap !== 'ldap-1' || c.Destinatarios[0].Email !== 'jp@pruebas.invalid' || c.Destinatarios[1].IDValor !== 'v-m1' ||
    (c.DestinatariosCopia || [])[0]?.IDValor !== 'val-digerem' || c.CodigoTipoEstadoMensaje !== 1 || c.CodigoTipoMensajeES !== 2 || c.IdDelegado !== 'del-1' || c.IdMotivo !== 2 || c.IdAutoridad !== 'aut-deleg' || String(c.CreadoPor) !== '77' ||
    /script|img|onerror|color|mso|font-family|o:p|class=|background|width="/i.test(c.Cuerpo || '') || !/<span style="font-size:16pt;">Hola<\/span>/.test(c.Cuerpo || '') ||
    ((c.Cuerpo || '').match(/<table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse;width:100%;">/g) || []).length !== 2 || !/<td>celda<\/td><td><br><\/td><td><br><\/td><\/tr><tr><td><br><\/td><td><br><\/td><td><br><\/td>/.test(c.Cuerpo || '') ||
    !/<td style="text-align:center;" colspan="2"><p><span style="font-size:14pt;">Word<\/span><\/p><\/td>/.test(c.Cuerpo || '') || !/<p style="text-align:center;">Pegado <b>de Word<\/b><\/p>/.test(c.Cuerpo || '') ||
    anchoVentana[0] < Math.min(1300, anchoVentana[1] * 0.9) || !['justifyFull', 'indent', 'undo', 'removeFormat'].every(x => botonesEditor.includes(x)) || !/<b>negrita<\/b>/.test(c.Cuerpo || '') || !/<li>uno<\/li>/.test(c.Cuerpo || '') || c.NREF !== 'N/REF-1' || c.Asunto !== 'PRUEBA <b>SENDERO</b>') console.log('Error: lo que se manda a mensaje/Crear');
  if (g.ID !== 'int-1' || g.CodigoPrioridad !== '2' || !red.sp.some(x => /^carpeta \/ambito\/2SUIGE\/SMDMDDocumentosTemporales\/int-1 \(con clave\)/.test(x)) || !red.sp.some(x => /^archivo anexo prueba\.pdf 24 bytes en \/ambito\/2SUIGE\/SMDMDDocumentosTemporales\/int-1/.test(x)) ||
    !red.sp.some(x => /^metadatos MERGE .*"AnexoDigitalFirma":false.*"Title":"anexo prueba"/.test(x)) || red.mover[0] !== 'cccccccc-0000-0000-0000-000000000001' || !/✍ Redactado con SENDERO por PERSONA/.test(com) || !/Borrador creado .*1 anexo/.test(fin) || await p.evaluate(() => window.malo || 0)) console.log('Error: guardar el borrador');
  // ➡ Pasar a la célula y ✍ Pasar a firma desde el mismo formulario
  await p.click('#redPasar'); await p.waitForSelector('#pcHacer', { timeout: 5000 }).catch(() => 0); await p.click('#pcHacer');
  await p.waitForFunction(() => /Pasado a|✕/.test((document.getElementById('pcMsg') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => 0);
  const sal = red.salida[0] || {}, pcMsg = await p.textContent('#pcMsg');
  await p.click('#redFirma'); await p.waitForFunction(() => /firma/i.test((document.getElementById('redSig') || {}).textContent || '') && !/Cargando/.test(document.getElementById('redSig').textContent), null, { timeout: 8000 }).catch(() => 0);
  const rub = rubricas.slice(rubAntes)[0] || {};
  console.log('➡ a la célula:', JSON.stringify(sal), '|', pcMsg.slice(0, 60), '| ✍ a firma: id', rub.id, 'personal', rub.personal, '|', (await p.textContent('#redSig')).slice(0, 80));
  if (sal.IdMensaje !== 'cccccccc-0000-0000-0000-000000000001' || sal.IdUsuarioFavoritoSeleccionado !== 'favsal-1' || sal.IdTipoVisibilidad !== 3 || sal.BuzonPersonal !== true || String(sal.IdUsuarioRemitente) !== '77' || sal.IdEstado !== null || !/Pasado a SETEC SECRETARIA/.test(pcMsg) ||
    !comentarios.slice(comentAntes).some(x => /➡ Pasado a SETEC SECRETARIA con SENDERO por PERSONA/.test((x.cuerpo || {}).Comentario || '')) || (process.env.RUB500 ? !/No se ha pasado a firma: .*No se ha informado la firma/.test(await p.textContent('#redSig')) : (rub.id !== 'cccccccc-0000-0000-0000-000000000001' || rub.personal !== 'true'))) console.log('Error: pasar a la célula o a firma');
  await p.click('#redFin'); await p.waitForTimeout(300);
  // ✏ Modificar un borrador de salida de la bandeja: se carga lo que tiene (texto limpio), se cambia y se quita un anexo
  simBorrador = true; await p.click('#actualizar'); await p.waitForTimeout(1500);
  await p.uncheck('#fBorrador'); await p.fill('#buscar', 'Borrador simulado'); await p.waitForTimeout(400);
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  const conBotones = !!(await p.$('#aModificar')) && !!(await p.$('#aPasarCel'));
  if (conBotones) { await p.click('#aModificar'); await p.waitForSelector('#redForm', { timeout: 10000 }).catch(() => 0); }
  const asuntoIni = conBotones ? await p.inputValue('#redAsunto') : '', textoIni = conBotones ? await p.innerHTML('#redTexto') : '', destIni = conBotones ? await p.textContent('#redChips_dest') : '';
  if (conBotones) { await p.fill('#redAsunto', 'Borrador cambiado'); await p.check('#redAnexos [data-quitar="0"]'); await p.click('#redRevisar'); await p.waitForSelector('#redGuardar', { timeout: 5000 }).catch(() => 0); await p.click('#redGuardar');
    await p.waitForFunction(() => /Cambios guardados/.test((document.getElementById('redResumen') || {}).textContent || '') || /✕/.test((document.getElementById('redEstado') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => 0); }
  const g2 = red.guardar[1] || {}, fin2 = conBotones ? (await p.textContent('#redResumen')).replace(/\s+/g, ' ') : '';
  console.log('✏ modificar: botones', conBotones, '| cargado', asuntoIni, '|', textoIni.slice(0, 60), '|', destIni.replace(/\s+/g, ' '), '| guardar', JSON.stringify({ ID: g2.ID, Asunto: g2.Asunto, quitados: (g2.AnexosEliminados || []).length, dest: g2.Destinatarios, por: g2.ModificadoPor }), '|', fin2.slice(0, 60));
  if (!conBotones || asuntoIni !== 'Borrador simulado' || /script|img/i.test(textoIni) || !/DEST VIEJO/.test(destIni) || g2.ID !== 'int-b' || g2.Asunto !== 'Borrador cambiado' || (g2.AnexosEliminados || []).length !== 1 || (g2.Destinatarios || [])[0]?.IDValor !== 'v9' || String(g2.ModificadoPor) !== '77' ||
    !comentarios.slice(comentAntes).some(x => /✏ Modificado con SENDERO por PERSONA/.test((x.cuerpo || {}).Comentario || '')) || !/Cambios guardados/.test(fin2)) console.log('Error: modificar el borrador');
  if (await p.$('#redFin')) await p.click('#redFin'); await p.waitForTimeout(300);
  // 11/12/2026: ya pasado a una célula (Pendiente de Validar): «Modificar» sí, «Pasar a la célula» no
  simPasado = true; await p.click('#actualizar'); await p.waitForTimeout(1500); await p.fill('#buscar', 'Borrador simulado'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(600);
  { const mod = !!(await p.$('#aModificar')), pas = !!(await p.$('#aPasarCel')); console.log('✏ ya pasado a la célula: Modificar', mod, '| Pasar a la célula', pas); if (!mod || pas) console.log('Error: botones de un borrador ya pasado'); }
  // 14/12/2026: 🗑 Eliminar borrador: solo en borradores de salida, con confirmación («No» no hace nada; «Sí» lo elimina en MENSADEF)
  { const hay = !!(await p.$('#aBorrar')); if (hay) { await p.click('#aBorrar'); await p.click('#borNo'); }
    const tras = red.borrar.length; if (hay) { await p.click('#aBorrar'); await p.click('#borSi'); await p.waitForTimeout(800); }
    const q = red.borrar[0] || {}, sigue = await p.$$eval('#lista tbody tr[data-i]', l => l.filter(t => /Borrador simulado/.test(t.textContent)).length), est = await p.textContent('#estado');
    console.log('🗑 eliminar borrador: botón', hay, '| «No» no borra', tras === 0, '| petición', JSON.stringify({ id: (q.id || '').slice(-4), cel: (q.idCelula || '').slice(0, 4), email: !!q.emailUsuario }), '| quitado de la lista', sigue === 0, '|', est.slice(0, 60));
    if (!hay || tras !== 0 || red.borrar.length !== 1 || !/0{11}2$/.test(q.id || '') || q.idCelula !== G2 || !q.emailUsuario || sigue !== 0 || !/eliminado en MENSADEF/.test(est)) console.log('Error: eliminar borrador'); }
  simPasado = false;
  simBorrador = false; await p.click('#actualizar'); await p.waitForTimeout(1500);
  // En uno de entrada no salen «Modificar» ni «Pasar a la célula»
  await p.check('#fBorrador'); await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(600);
  if (await p.$('#aModificar')) console.log('Error: «Modificar» en un mensaje de entrada');
  rubricas.splice(rubAntes); }   // (la prueba de «Pasar a rúbrica» de más abajo cuenta con ser la primera petición a firma)
console.log('¿lo ha marcado como leído en MENSADEF?', marcadoLeido > 0, '(sí: al abrir los no leídos)');
// Leído en MENSADEF: abrir uno no leído lo marca (PUT estado=true) y quita la negrita; «Marcar no leído» lo deshace
{
  await p.fill('#buscar', 'RE-6'); await p.waitForTimeout(400);
  const fila = '#lista tbody tr[data-i] >> nth=0'; const neg = () => p.$eval('#lista tbody tr[data-i]', t => t.classList.contains('noleido'));
  const n0 = leidos.length, antes = await neg(); await p.click(fila); await p.waitForTimeout(600);
  const l = leidos[leidos.length - 1] || {};
  console.log('leído al abrir: negrita antes', antes, '→ después', await neg(), '| llamada:', l.metodo, l.q, 'estado=' + l.estado, '| buzón:', l.buzon, '| sin cuerpo:', l.cuerpo === '', '| passcode:', l.passcode, '| nuevas:', leidos.length - n0, '| botón:', (await p.textContent('#leidoBtn')).trim());
  await p.click('#leidoBtn'); await p.waitForTimeout(500);
  console.log('marcar no leído: estado=' + (leidos[leidos.length - 1] || {}).estado, '| negrita:', await neg(), '| botón:', (await p.textContent('#leidoBtn')).trim());
  await p.click('#leidoBtn'); await p.waitForTimeout(500); await p.fill('#buscar', ''); await p.waitForTimeout(300);
}
// Actualizar: vuelve a leer, deja la ficha abierta y muestra la hora
{ const h0 = await p.textContent('#detalle .cab-msg h2'), n0 = llamadas.filter(x => /ObtenerBuzonCelula/.test(x)).length, t0 = await p.textContent('#ultimaAct');
  await p.click('#actualizar'); await p.waitForFunction(() => !document.getElementById('actualizar').disabled, null, { timeout: 30000 }); await p.waitForTimeout(300);
  console.log('actualizar: hora antes', JSON.stringify(t0), '→', (await p.textContent('#ultimaAct')).replace(/\d\d:\d\d:\d\d/, 'HH:MM:SS'), '| relee MENSADEF:', llamadas.filter(x => /ObtenerBuzonCelula/.test(x)).length > n0, '| misma ficha abierta:', !(await p.isHidden('#detalle')) && (await p.textContent('#detalle .cab-msg h2')) === h0, '| botón:', (await p.textContent('#actualizar')).trim()); }
// Comentario en MENSADEF (solo en la copia de pruebas): caja con confirmación y comentario automático al añadir a META
{ console.log('selector de bandera presente:', !!(await p.$('#selBandera'))); console.log('caja de comentario:', !!(await p.$('#txtComentario')), '| casilla anotar en META:', !!(await p.$('#anotarMeta')), '| comentarios automáticos hasta aquí:', comentarios.length);
  {
    await p.fill('#txtComentario', 'Revisado por la sección'); await p.click('#guardarComentario'); await p.waitForTimeout(200);
    console.log('primer clic: pide confirmar:', (await p.textContent('#guardarComentario')).trim(), '| enviados:', comentarios.length);
    await p.click('#guardarComentario'); await p.waitForTimeout(500);
    const c = comentarios[comentarios.length - 1] || {};
    console.log('comentario:', c.metodo, c.params, JSON.stringify(c.cuerpo), '| passcode:', c.passcode, '|', (await p.textContent('#msgComentario')).trim(),
      '| último comentario en la ficha:', await p.$$eval('#detalle .ficha-campos dt', l => (l.find(d => d.textContent === 'Último comentario') || {}).nextElementSibling?.textContent));
    if (!/— PERSONA"$/.test(JSON.stringify(c.cuerpo.Comentario || ''))) console.log('Error: el comentario no va firmado con el nombre');
    const n0 = comentarios.length; const [n4] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await n4.close(); await p.waitForTimeout(500); await p.bringToFront();
    // 16/11/2026: no se marca ni se comenta hasta confirmar «Sí, está guardado»
    { const pregunta = (await p.textContent('#confirmarPaso-tarea b').catch(() => '')).trim(), antes = comentarios.length - n0;
      console.log('al añadir a META: pregunta «' + pregunta + '» | comentarios antes de confirmar:', antes); if (!/creado la tarea en META/.test(pregunta) || antes) console.log('Error: confirmar antes de marcar');
      await p.click('#pasoSi-tarea'); await p.waitForTimeout(600); }
    console.log('al añadir a META:', comentarios.length - n0, '→', (comentarios[comentarios.length - 1] || {}).cuerpo?.Comentario?.replace(/el .* ·/, 'el (fecha) ·'), '|', (await p.textContent('#colabora')).includes('Comentario añadido en MENSADEF'));
    { const subs = await p.$$eval('td.asunto .sub', n => n.map(x => x.innerHTML));
      const ok2 = subs.some(h => /act accion/.test(h)) && subs.some(h => /act info/.test(h)) && subs.some(h => /class="com"/.test(h)) && !subs.some(h => /Motivo:|GENERAL JEFE/.test(h));
      const fila = await p.$eval('tr.sel td.asunto', e => e.textContent).catch(() => '');
      const ancho = await p.evaluate(() => Math.round(document.querySelector('main').getBoundingClientRect().width / window.innerWidth * 100));
      console.log('bajo el asunto: acción/info y último comentario:', ok2, '| la fila muestra el comentario de META:', / por PERSONA el /.test(fila), '| ancho de la zona de trabajo:', ancho + '%');
      if (!ok2 || !/ por PERSONA el /.test(fila) || ancho < 95) console.log('Error: línea bajo el asunto o ancho');
      const tareaJunto = await p.$$eval('td.asunto .t-tarea', n => n.length);
      console.log('«➜ Tarea» junto al asunto:', tareaJunto, '| última columna sin etiquetas:', !(await p.$('td.nowrap .t-tarea')));
      if (!tareaJunto || await p.$('td.nowrap .t-tarea')) console.log('Error: etiqueta Tarea');
      const deOtro = await p.$$eval('td.asunto', n => n.filter(x => /por OTRA PERSONA/.test(x.textContent)).map(x => !!x.querySelector('.t-tarea')));
      console.log('pasado a tarea por otra persona (por el comentario):', deOtro.length, 'filas, todas con «➜ Tarea»:', deOtro.every(Boolean));
      if (!deOtro.length || !deOtro.every(Boolean)) console.log('Error: tarea por comentario');
      const cabs = await p.$$eval('#lista thead th, table thead th', n => n.map(x => x.textContent.replace(/[▾▴]/g, '').trim()));
      const firmas = await p.$$eval('td.firma', n => n.map(x => x.textContent.trim()).filter(t => t.startsWith('✍')).length);
      console.log('columna Firma en lugar de Tipo:', cabs.includes('Firma') && !cabs.includes('Tipo'), '| filas con firma:', firmas, '| sin HTML del servidor:', !(await p.$('td.firma b')));
      if (!cabs.includes('Firma') || cabs.includes('Tipo') || !firmas || await p.$('td.firma b')) console.log('Error: columna Firma');
      const opSin = await p.$$eval('#fx_Bandera option', o => o.map(x => x.textContent));
      if (opSin.length) {
        await p.selectOption('#fx_Bandera', { label: '— Sin bandera —' }); await p.waitForTimeout(300);
        const conBandera = await p.$$eval('tbody tr[data-i] td.asunto', n => n.filter(x => /⚑/.test(x.textContent)).length), filas = await p.$$eval('tbody tr[data-i]', n => n.length);
        console.log('filtro «Sin bandera»:', opSin.includes('— Sin bandera —'), '| filas:', filas, '| con bandera entre ellas:', conBandera);
        if (!opSin.includes('— Sin bandera —') || !filas || conBandera) console.log('Error: filtro sin bandera');
        await p.selectOption('#fx_Bandera', ''); await p.waitForTimeout(300);
       } else console.log('Error: no hay filtro de bandera');
      if (process.env.CAPTURA_FILTROS) { const v = p.viewportSize(); await p.setViewportSize({ width: 1366, height: 800 }); const f = await p.$('#fAgrupar'); await f.scrollIntoViewIfNeeded(); await (await f.evaluateHandle(e => e.closest('.card') || e.parentNode.parentNode)).asElement().screenshot({ path: process.env.CAPTURA_FILTROS }); console.log('Agrupar visible:', await f.isVisible()); await p.setViewportSize(v); }
      // 14/11/2026: plegar y desplegar un grupo pulsando su cabecera; plegar y desplegar todo
      { const filas0 = await p.$$eval('#lista tbody tr[data-i]', n => n.length);
        const g0 = await p.$eval('tr.dia-cab[data-grupo]', e => ({ k: e.dataset.grupo, n: Number(e.querySelector('.ngrupo').textContent) }));
        await p.click('tr.dia-cab[data-grupo] >> nth=0'); await p.waitForTimeout(250);
        const filas1 = await p.$$eval('#lista tbody tr[data-i]', n => n.length), pleg = await p.$eval('tr.dia-cab[data-grupo]', e => e.classList.contains('plegado') && /▶/.test(e.textContent));
        await p.click('tr.dia-cab[data-grupo] >> nth=0'); await p.waitForTimeout(250);
        const filas2 = await p.$$eval('#lista tbody tr[data-i]', n => n.length);
        await p.click('#plegarTodo'); await p.waitForTimeout(250);
        const todoPleg = await p.$$eval('#lista tbody tr[data-i]', n => n.length), cabsPleg = await p.$$eval('tr.dia-cab.plegado', n => n.length);
        await p.click('#desplegarTodo'); await p.waitForTimeout(250);
        const filas3 = await p.$$eval('#lista tbody tr[data-i]', n => n.length);
        console.log('plegar grupos: «' + g0.k.replace(/\d/g, 'N') + '» (' + g0.n + ') plegado:', pleg, '| filas', filas0, '→', filas1, '→', filas2, '| plegar todo:', todoPleg, 'filas,', cabsPleg, 'cabeceras | desplegar todo:', filas3);
        if (!pleg || filas1 !== filas0 - Math.min(g0.n, filas0) || filas2 !== filas0 || todoPleg !== 0 || !cabsPleg || filas3 !== filas0) console.log('Error: plegar grupos'); }
      // 14/11/2026: filtros: sin Tipo ni Remitente; con Firma; «Enviable a rúbrica» en Sí/No
      { const vis = async id => p.$eval('#' + id, e => e.parentNode.style.display !== 'none').catch(() => false);
        const fir = await p.$$eval('[data-x="Firma"] option', o => o.map(x => x.textContent)).catch(() => []);
        const env = await p.$$eval('[data-x="EnviableARubrica"] option', o => o.map(x => x.textContent)).catch(() => []);
        console.log('filtros: Tipo visible', await vis('fTipo'), '| Remitente visible', await vis('fAutoridad'), '| Firma:', fir.length, 'opciones | Enviable a rúbrica:', env.join(', '));
        if (await vis('fTipo') || await vis('fAutoridad') || fir.length < 2 || env.some(t => /true|false/.test(t)) || !env.some(t => /^Sí/.test(t))) console.log('Error: filtros'); }
      const cabs0 = await p.$$eval('tr.dia-cab', n => n.length);
      await p.selectOption('#fAgrupar', 'mes'); await p.waitForTimeout(300);
      const meses = await p.$$eval('tr.dia-cab td', n => n.map(x => x.textContent.trim()));
      await p.selectOption('#fAgrupar', 'no'); await p.waitForTimeout(300);
      const sinCab = await p.$$eval('tr.dia-cab', n => n.length);
      await p.selectOption('#fAgrupar', 'dia'); await p.waitForTimeout(300);
      console.log('agrupar: por días', cabs0, 'grupos | por meses:', meses.join(' / '), '| sin agrupar:', sinCab, 'grupos');
      if (!cabs0 || !meses.length || !meses.every(t => /\d{4}/.test(t)) || sinCab) console.log('Error: agrupar'); }
    if (process.env.CAPTURA_ANCHA) { const v = p.viewportSize(); await p.setViewportSize({ width: 1920, height: 1000 }); await p.evaluate(() => { const l = document.querySelector('#layout'); scrollTo(0, l.getBoundingClientRect().top + scrollY - 80); }); await p.waitForTimeout(400); await p.screenshot({ path: process.env.CAPTURA_ANCHA }); await p.setViewportSize(v); }
    if (!/ por PERSONA el /.test((comentarios[comentarios.length - 1] || {}).cuerpo?.Comentario || '')) console.log('Error: el comentario de META no lleva el nombre de quien lo añade');
    await p.uncheck('#anotarMeta'); const n1 = comentarios.length; const [n5] = await Promise.all([ctx.waitForEvent('page'), p.click('#aColabora')]); await n5.close(); await p.waitForTimeout(400); await p.click('#pasoSi-tarea').catch(() => 0); await p.waitForTimeout(300); await p.bringToFront();
    console.log('casilla desmarcada → sin comentario:', comentarios.length === n1); await p.check('#anotarMeta');
    // Bandera: poner «Seguimiento» y quitarla
    console.log('selector de bandera:', await p.$$eval('#selBandera option', o => o.map(x => x.textContent).join(' | ')));
    await p.selectOption('#selBandera', '5'); await p.waitForTimeout(500);
    const bp = banderasPuestas[banderasPuestas.length - 1] || {};
    console.log('bandera puesta:', bp.metodo, bp.q, 'idEtiqueta=' + bp.idEtiqueta, '| buzón:', !!bp.idBuzon, '| sin cuerpo:', bp.cuerpo === '', '| passcode:', bp.passcode, '| ficha:', (await p.textContent('#detalle .cab-msg .bandera').catch(() => '-')), '| aviso:', (await p.textContent('#colabora p').catch(() => '-')), '| selector:', await p.$eval('#selBandera', x => x.options[x.selectedIndex].textContent));
    await p.selectOption('#selBandera', ''); await p.waitForTimeout(500);
    console.log('bandera quitada: idEtiqueta=' + (banderasPuestas[banderasPuestas.length - 1] || {}).idEtiqueta, '| en la ficha:', !!(await p.$('#detalle .cab-msg .bandera')), '| selector:', await p.$eval('#selBandera', x => x.options[x.selectedIndex].textContent));
    // Pasar a rúbrica: solo en los «Enviable a rúbrica»; dos pulsaciones; si MENSADEF dice que no, se ve su motivo
    console.log('rúbrica en uno de entrada:', !!(await p.$('#aRubrica')));
    console.log('rúbrica: o pasar o firmar (nunca los dos) en uno de entrada:', !((await p.$('#irRubrica')) && (await p.$('#aRubrica'))));
    { const orden = await p.$$eval('#detalle .grandes .gr', n => n.map(b => b.textContent.trim().slice(0, 8))); console.log('orden de los botones grandes:', orden.join(' | ')); }
    {
    await p.fill('#buscar', ''); await p.selectOption('#fSitio', ''); await p.selectOption('[data-x="EnviableARubrica"]', 'Sí'); await p.waitForTimeout(300);
    const conR = await p.$$eval('#lista tbody tr[data-i]', l => l.length); let k = 0;
    for (; k < conR; k++) { await p.click('#lista tbody tr[data-i] >> nth=' + k); await p.waitForTimeout(250); if (await p.$('#aRubrica')) break; }
    { const con = []; for (let k2 = 0; k2 < conR; k2++) { await p.click('#lista tbody tr[data-i] >> nth=' + k2); await p.waitForTimeout(250); { const t = await p.textContent('#detalle .cab-msg'); con.push((/Pendiente de firma/.test(t) ? 'pendiente de firma' : /Enviado/.test(t) ? 'enviado' : 'en validación') + '→' + (await p.$('#aRubrica') ? 'botón' : 'sin botón')); } }
      console.log('enviables (estado Enviado:botón):', con.join(' ')); await p.click('#lista tbody tr[data-i] >> nth=' + k); await p.waitForTimeout(250); }
    console.log('estado en la tabla del que está en validación:', await p.$$eval('#lista tbody tr[data-i]', l => l.map(t => t.textContent).filter(x => /Pendiente de Validar/.test(x)).length), '| ocultos como borrador:', /borradores ocultos/.test(await p.textContent('#chips')));
    if (process.env.CAPTURA_RUBRICA) { await p.setViewportSize({ width: 1500, height: 900 }); await p.evaluate(() => scrollTo(0, 0)); const dt = await p.$('#detalle'); await dt.evaluate(e => e.scrollTop = 0); await (await p.$('#detalle .barra-ficha')).screenshot({ path: process.env.CAPTURA_RUBRICA + '-pasar.png' }); }
    console.log('salida:', conR, '| con botón rúbrica en la fila', k, '| filtro «Enviable a rúbrica»:', await p.$$eval('[data-x="EnviableARubrica"] option', o => o.map(x => x.textContent).join(', ')).catch(() => 'no hay'));
    await p.click('#aRubrica'); await p.waitForTimeout(200); console.log('1.ª pulsación:', (await p.textContent('#aRubrica')).trim(), '| enviados:', rubricas.length);
    await p.click('#aRubrica'); await p.waitForTimeout(500); console.log('MENSADEF dice que no:', (await p.textContent('#colabora p')).trim(), '| ¿HTML?', !!(await p.$('#colabora p b')), '| botón vuelve:', (await p.textContent('#aRubrica')).trim());
    if (process.env.RUB500) { const t = (await p.textContent('#colabora p')).trim(); console.log('rúbrica sin firma: explica que falta la firma:', /no tiene puesto quién lo firma/.test(t));
      if (!/no tiene puesto quién lo firma/.test(t)) console.log('Error: rúbrica sin firma'); }
    await p.click('#aRubrica'); await p.click('#aRubrica'); await p.waitForTimeout(500);
    const rr = rubricas[rubricas.length - 1] || {};
    console.log('rúbrica:', rr.metodo, rr.q, '| id:', !!rr.id, '| buzonPersonal=' + rr.personal, '| sin cuerpo:', rr.cuerpo === '', '| passcode:', rr.passcode, '|', (await p.textContent('#colabora p')).trim(), '| botón tras enviar:', !!(await p.$('#aRubrica')), '| marca en la tabla:', await p.$$eval('#lista tr[data-i] .tag', l => l.some(x => /Rúbrica/.test(x.textContent))));
    console.log('pestaña del Portafirmas con el asunto:', /^SENDEROFIRMA_/.test(await p.getAttribute('#irRubrica', 'target').catch(() => '')));
    if (!process.env.RUB500 && !/^SENDEROFIRMA_/.test(await p.getAttribute('#irRubrica', 'target').catch(() => ''))) console.log('Error: pestaña de Firmar en Rúbrica');
    console.log('enlace a Rúbrica:', await p.getAttribute('#irRubrica', 'href').catch(() => 'no hay'), '| nueva pestaña:', await p.getAttribute('#irRubrica', 'target').catch(() => '-'));
    await p.selectOption('[data-x="EnviableARubrica"]', ''); await p.fill('#buscar', 'RE-7'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(300);
    if (process.env.CAPTURA_RUBRICA) await (await p.$('#detalle .barra-ficha')).screenshot({ path: process.env.CAPTURA_RUBRICA + '-ir.png' });
    console.log('pendiente de firma → enlace a Rúbrica:', !!(await p.$('#irRubrica')), '| pasar a rúbrica:', !!(await p.$('#aRubrica'))); if (!(await p.$('#irRubrica')) || (await p.$('#aRubrica'))) console.log('Error: pendiente de firma sin «Ir a Rúbrica» o con «Pasar»'); await p.fill('#buscar', '');
    }
    await p.selectOption('[data-x="EnviableARubrica"]', ''); await p.waitForTimeout(300);
  }
}
// PRESENTA=carpeta: capturas para presentar SENDERO (datos simulados)
if (process.env.PRESENTA) {
  const dir = process.env.PRESENTA; await p.setViewportSize({ width: 1400, height: 900 });
  await p.fill('#buscar', ''); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=2'); await p.waitForTimeout(1500);
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: dir + '/p1.png' });
  await p.evaluate(() => { const l = document.querySelector('#layout'); scrollTo(0, l.getBoundingClientRect().top + scrollY - 70); }); await p.waitForTimeout(300); await p.screenshot({ path: dir + '/p2.png' });
}
// Correo (mailto) con la información del mensaje, botón naranja
await p.evaluate(() => { document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (a) { window.__mailto = a.href; e.preventDefault(); } }, true); });
// 23/11/2026: «✉ Correo» lo envía Colabora: ventana de la página de acceso (#correo=), destinatarios del directorio, vista previa y
// envío robusto (una dirección sin buzón no tumba el envío). Con formato, texto completo, datos y enlaces de MENSADEF.
{ estC.directorio = [{ Title: 'JEFE NEGOCIADO PRUEBAS', Email: 'jefe.negociado@pruebas.invalid' }, { Title: 'OTRA PERSONA PRUEBAS', Email: 'otra@pruebas.invalid' }];
  estC.buzonMal = ['malo@pruebas.invalid']; const antes = estC.correos.length;
  await simularColabora(ctx, estC, new URL('../acceso/subir/SENDERO-acceso.html', import.meta.url).pathname);   // más arriba se tapó Colabora con «ok»
  const [w] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }), p.click('#porCorreo')]);
  w.on('pageerror', e => errs.push('correo: ' + e.message));
  await w.waitForSelector('#cPara input', { timeout: 15000 }).catch(async () => console.log('ventana del correo:', (await w.content()).slice(0, 300)));
  const url = w.url(), vistaTxt = await (async () => { await w.waitForFunction(() => { const f = document.getElementById('cVista'); return f && f.contentDocument && /DATOS DEL MENSAJE/i.test(f.contentDocument.body.innerText); }, null, { timeout: 8000 }).catch(() => 0);
    return w.$eval('#cVista', f => f.contentDocument.body.innerText); })();
  await w.fill('#cPara input', 'negociado'); await w.waitForSelector('#cPara [data-sug]', { timeout: 5000 }).catch(() => 0); await w.click('#cPara [data-sug] >> nth=0').catch(() => 0);
  await w.fill('#cPara input', 'malo@pruebas.invalid'); await w.press('#cPara input', 'Enter');
  await w.fill('#cCc input', 'otra'); await w.waitForSelector('#cCc [data-sug]', { timeout: 5000 }).catch(() => 0); await w.click('#cCc [data-sug] >> nth=0').catch(() => 0);
  await w.fill('#cNota', 'Para tu conocimiento <b>urgente</b>'); await w.waitForTimeout(600);
  const listo = await w.textContent('#cMsg');
  if (process.env.CAPTURA_CORREO) { await w.setViewportSize({ width: 1000, height: 900 }); await w.waitForTimeout(500); await w.screenshot({ path: process.env.CAPTURA_CORREO, fullPage: true }); }
  await w.click('#cEnviar'); await w.waitForSelector('#cCerrar', { timeout: 15000 }).catch(() => 0);
  const fin = await w.textContent('#app'); await p.waitForTimeout(500);
  const enviados = estC.correos.slice(antes), cu = enviados.map(c => c.cuerpo).join(''), para = enviados.flatMap(c => c.to), cc = enviados.flatMap(c => c.cc || []);
  const aviso = await p.textContent('#avisoCorreo').catch(() => '');
  const faltan = ['DATOS DEL MENSAJE', 'TEXTO DEL MENSAJE', 'Documentos (2)', 'Abrir en MENSADEF', 'Texto del mensaje 7', 'Prioridad R · Rutina', 'te envía este mensaje de MENSADEF', 'informe%20anexo.pdf', 'datos.7z.cif', '#/celula/']
    .filter(t => !cu.toUpperCase().includes(t.toUpperCase()));
  console.log('correo por Colabora: ventana', /SENDERO-acceso\.html#correo=/.test(url), '| vista previa:', /DATOS DEL MENSAJE/i.test(vistaTxt), '|', listo.trim(), '| envíos:', enviados.length, '| para:', JSON.stringify(para), '| cc:', JSON.stringify(cc),
    '| falta en el correo:', JSON.stringify(faltan), '| nota escapada:', /Para tu conocimiento &lt;b&gt;urgente/.test(cu), '| no llegó a malo:', /malo@pruebas\.invalid/.test(fin) && /NO les ha llegado/.test(fin), '| aviso en SENDERO:', aviso.trim().slice(0, 90));
  // Con una dirección rechazada se reintenta uno a uno (cada uno recibe el suyo): llegan el de «Para», el de CC y la copia propia
  const llegan = para.concat(cc);
  if (!/#correo=/.test(url) || !llegan.includes('jefe.negociado@pruebas.invalid') || llegan.includes('malo@pruebas.invalid') || !llegan.includes('otra@pruebas.invalid') || !llegan.includes(estC.usuario.Email.toLowerCase()) ||
    !enviados.some(c => /^Copia · /.test(c.asunto) && c.to.includes(estC.usuario.Email.toLowerCase()) && /Tu copia\. Enviado a: [^<]*jefe\.negociado/.test(c.cuerpo)) || !/Tu copia te ha llegado/.test(fin) ||
    faltan.length || /<b>urgente/.test(cu) || /<b>A<\/b>/.test(cu) || !/✔ Correo enviado/.test(fin) || !/Correo enviado por Colabora a \d+ destinatario/.test(aviso)) console.log('Error: correo por Colabora');
  if (await p.$('#enviarPdf')) console.log('Error: sigue el botón «Enviar con el PDF»');
  await w.close(); await p.bringToFront(); }
// Visto: con «Ocultar vistos» desaparece al momento y el botón se pone verde
await p.fill('#buscar', ''); await p.waitForTimeout(300); await p.check('#fVistos'); await p.waitForTimeout(200);
{ const n0 = await p.$$eval('#lista tr[data-i]', x => x.length); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(500);
  await p.click('#verDet'); await p.waitForTimeout(300); const n1 = await p.$$eval('#lista tr[data-i]', x => x.length);
  console.log('visto con filtro: filas', n0, '→', n1, '| botón verde:', await p.$eval('#verDet', b => b.classList.contains('visto-on')), '|', (await p.textContent('#verDet')).trim());
  await p.click('#lista tbody tr[data-i] >> nth=3'); await p.waitForTimeout(400); await p.click('#ampliar'); await p.waitForTimeout(200); const pos0 = await p.textContent('.navmax .muted'), t0 = await p.textContent('#detalle .cab-msg h2');
  await p.keyboard.press('v'); await p.waitForTimeout(500);
  console.log('ampliada + tecla V: pasa al siguiente:', (await p.textContent('#detalle .cab-msg h2')) !== t0 || pos0 !== (await p.textContent('.navmax .muted')), '|', pos0, '→', await p.textContent('.navmax .muted'), '| botón META:', (await p.textContent('#aColabora')).trim());
  await p.click('#ampliar'); await p.uncheck('#fVistos'); await p.waitForTimeout(300); }
// Con la tabla larga y bajando, la barra de la ficha sigue a la vista
await p.setViewportSize({ width: 1400, height: 800 }); await p.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.7)); await p.waitForTimeout(200);
console.log('barra visible al bajar:', await p.evaluate(() => { const r = document.querySelector('#detalle .barra-ficha').getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect(); return r.top >= h.bottom - 2 && r.bottom <= innerHeight; }));
await p.screenshot({ path: new URL('bajando.png', import.meta.url).pathname });
console.log('botón derecho bloqueado:', await p.evaluate(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); document.querySelector('#lista').dispatchEvent(e); return e.defaultPrevented; }),
  '| en un campo de texto se permite:', await p.evaluate(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); document.querySelector('#buscar').dispatchEvent(e); return !e.defaultPrevented; }),
  '| Ctrl+U bloqueado:', await p.evaluate(() => { const e = new KeyboardEvent('keydown', { key: 'u', ctrlKey: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }));
await p.fill('#buscar', ''); await p.waitForTimeout(300); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(300);
// Ficha con los campos pedidos y ampliar
console.log('destinatarios:', (await p.textContent('#fDest').catch(() => 'sin campo')).replace(/\s+/g, ' ').slice(0, 200));
console.log('ficha:', await p.$$eval('#detalle dl.ficha-campos dt', l => l.map(x => x.textContent).join(', ')), '| otros plegados:', await p.textContent('#detalle details.otros summary').catch(() => '-'));
await p.click('#ampliar'); console.log('ampliada: tabla oculta', await p.isHidden('#lista'), '|', await p.textContent('#ampliar')); await p.setViewportSize({ width: 1300, height: 900 }); await p.evaluate(() => scrollTo(0, document.querySelector('#detalle').getBoundingClientRect().top + scrollY + 120)); await p.waitForTimeout(200); await p.screenshot({ path: new URL('ficha-ampliada.png', import.meta.url).pathname });
{ const tit = () => p.textContent('#detalle .cab-msg h2'), pos = () => p.textContent('.navmax .muted');
  const t0 = await tit(), p0 = await pos(); await p.click('#msgSig'); await p.waitForTimeout(300); const t1 = await tit(), p1 = await pos();
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); const p2 = await pos(); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300); await p.click('#msgAnt'); await p.waitForTimeout(300);
  console.log('navegar ampliado:', p0, '→', p1, '→ (tecla →)', p2, '→ (← y ◀)', await pos(), '| cambia el mensaje:', t0 !== t1, '| vuelve al primero:', (await tit()) === t0, '| sigue ampliada:', await p.isHidden('#lista')); }
// Barra fija con la ficha ampliada, también si el «sticky» no actúa (se simula con overflow:hidden en el contenedor)
for (const roto of [false, true]) {
  if (roto) await p.addStyleTag({ content: '#layout { overflow: hidden; }' });
  await p.setViewportSize({ width: 1300, height: 420 }); await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  console.log('ampliada y abajo' + (roto ? ' (sticky roto)' : '') + ': barra a la vista:', await p.evaluate(() => { const r = document.querySelector('#detalle .barra-ficha').getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect(); return (r.top >= h.bottom - 2 && r.top < h.bottom + 30 && r.bottom <= innerHeight) + ' (' + Math.round(r.top) + '/' + Math.round(h.bottom) + '/' + Math.round(r.bottom) + '/' + innerHeight + ')'; }), '| scroll:', await p.evaluate(() => scrollY));
  if (roto) { await p.screenshot({ path: new URL('barra-fija.png', import.meta.url).pathname }); await p.evaluate(() => document.querySelectorAll('style').forEach(x => x.textContent === '#layout { overflow: hidden; }' && x.remove())); }
}
await p.evaluate(() => scrollTo(0, 0)); await p.setViewportSize({ width: 1300, height: 900 });
await p.click('#ampliar'); console.log('reducida: botones ocultos', !(await p.isVisible('#msgSig')));
console.log('firma y motivo en la ficha:', (await p.textContent('#detalle .firmamot')).replace(/\s+/g, ' '), '| en la tabla:', await p.$$eval('#lista .sub', l => l.some(x => /✍ GENERAL JEFE <b>A<\/b> · Motivo: Para/.test(x.textContent))));
// Banderas: en la tabla con su color, en la ficha y con filtro
console.log('banderas en la tabla:', await p.$$eval('#lista .bandera', l => [...new Set(l.map(x => x.textContent + ' ' + x.style.getPropertyValue('--cb')))].join(', ')),
  '| filtro:', await p.$$eval('[data-x="Bandera"] option', l => l.map(x => x.textContent).join(', ')).catch(() => 'no hay'));
await p.selectOption('[data-x="Bandera"]', 'Urgente');
await p.waitForTimeout(200); console.log('solo urgentes:', await p.$$eval('#lista tr[data-i]', l => l.length), '| todas con bandera Urgente:', await p.$$eval('#lista tr[data-i]', l => l.every(t => /Urgente/.test(t.textContent))));
await p.selectOption('[data-x="Bandera"]', '');
// «Abrir en MENSADEF» localiza el mensaje: a la vista (RE-0) y con el buscador (uno que no está en las 5 primeras)
await p.evaluate(() => { const o = window.open; window.open = (url, n) => o.call(window, url.replace('#', '?app=1#'), n); });
for (const n of [0, 40]) {
  await p.fill('#buscar', 'RE-' + n); await p.waitForTimeout(400);
  if (process.env.DEPURA) console.log('RE-' + n + ':', await p.$$eval('#lista tbody tr[data-i]', l => l.length), '|', await p.textContent('#estado'), '|', p.url().slice(0, 80), '| páginas', ctx.pages().length);
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(200);
  const [pest] = await Promise.all([ctx.waitForEvent('page'), p.click('#abrirMensadef')]);
  await pest.waitForFunction(() => window.abierto || (document.getElementById('avisoVisor') || {}).style?.background === 'rgb(138, 28, 28)', null, { timeout: 30000 }).catch(() => 0);
  console.log('localizar RE-' + n + ':', await pest.evaluate(() => ({ abierto: window.abierto || '', buscado: window.buscado || '', aviso: (document.getElementById('avisoVisor') || {}).textContent || '', resaltada: !!document.querySelector('tr[style*="outline"]'), url: location.hash.slice(0, 20) })));
  await pest.close(); await p.bringToFront();
}
// 18/11/2026: aviso de comentarios nuevos (de momento solo en pruebas): al actualizar, RE-2 trae un comentario de otra persona
// (aviso) y RE-6 uno de SENDERO (sin aviso); sin notificación de Windows (MENSADEF no la permite)
{
  const ctl = await p.isVisible('#ctlComent'), auto = await p.isChecked('#autoAct'), sinWindows = !(await p.$('#notifCom'));
  { const et = (await p.textContent('#ctlComent')) || ''; console.log('actualizar solo: etiqueta', JSON.stringify(et.trim())); if (!/cada 5 min/.test(et)) console.log('Error: actualizar solo cada 5 min'); }
  await p.fill('#buscar', ''); await p.waitForTimeout(300);
  // Con el mensaje abierto en la ficha cuando llega el comentario: también avisa y lo resalta en la ficha
  await p.click('#lista tbody tr[data-i]:has-text("Mensaje 2 de 8d71") >> nth=0'); await p.waitForTimeout(600);
  comExtra = true; await p.click('#actualizar'); await p.waitForFunction(() => !document.getElementById('actualizar').disabled, null, { timeout: 30000 }); await p.waitForTimeout(500);
  const filas = await p.$$eval('#lista tbody tr[data-i]', l => l.filter(t => t.querySelector('.t-com')).map(t => (t.textContent.match(/Mensaje \d+ de \w+/) || [''])[0]));
  const enFicha = !!(await p.$('#comVistoFicha')) && /💬 Nuevo/.test(await p.textContent('#detalle'));
  console.log('comentarios nuevos con el mensaje abierto: resaltado en la ficha', enFicha); if (!enFicha) console.log('Error: comentario nuevo con la ficha abierta');
  const franja = (await p.textContent('#avisoComent').catch(() => '')).replace(/\s+/g, ' ');
  // Otra ventana (misma memoria del navegador) marca vistos los comentarios: en esta desaparece la etiqueta sin recargar
  const p2 = await ctx.newPage(); await p2.goto(O + WEB + '/SitePages/ambito.aspx');
  const antesOtra = await p.$$eval('#lista tbody tr[data-i] .t-com', l => l.length);
  await p2.evaluate(M => localStorage.setItem(M + 'comNuevos', '{}'), MEM); await p.waitForTimeout(600);
  const trasOtra = await p.$$eval('#lista tbody tr[data-i] .t-com', l => l.length);
  const guardado = await p2.evaluate(M => localStorage.getItem(M + 'comNuevos'), MEM);
  await p2.evaluate(([M, g]) => localStorage.setItem(M + 'comNuevos', g), [MEM, JSON.stringify({ '00008d71-1000-0000-0000-000000000002': new Date().toISOString() })]); await p.waitForTimeout(600);
  const vuelve = await p.$$eval('#lista tbody tr[data-i] .t-com', l => l.length); await p2.close();
  console.log('comentarios nuevos en dos ventanas: aquí', antesOtra, '→ vistos en la otra', trasOtra, '→ marcado en la otra', vuelve);
  if (antesOtra !== 1 || trasOtra !== 0 || vuelve !== 1) console.log('Error: aviso de comentarios en dos ventanas');
  await p.click('#verComNuevos').catch(() => 0); await p.waitForTimeout(300); const solo = await p.$$eval('#lista tbody tr[data-i]', l => l.length);
  if (solo) { await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(500); }
  const tras = await p.$$eval('#lista tbody tr[data-i] .t-com', l => l.length), franja2 = await p.isVisible('#avisoComent');
  if (await p.isVisible('#verComNuevos')) { await p.click('#verComNuevos'); await p.waitForTimeout(300); }
  console.log('comentarios nuevos: controles', ctl, '· actualizar solo', auto, '| avisa en', filas.join(','), '| franja «' + franja.slice(0, 45) + '» | sin aviso de Windows:', sinWindows, '| ver solo esos:', solo, '| al abrirlo: etiquetas', tras, '· franja', franja2);
  if (!ctl || !auto || filas.length !== 1 || !/Mensaje 2 de 8d71/.test(filas[0]) || !/1 mensaje con comentario nuevo/.test(franja) || !sinWindows || solo !== 1 || tras) console.log('Error: aviso de comentarios');
  comExtra = false;
}
// 18/11/2026: «Su referencia» pulsable con texto libre: RE-3 → «Su escrito n.º RE-1 de 12/11/2026» (cargado); RE-4 → «S/Ref.:
// RS-ANTIGUO-9 (correo)» (de otra fecha, en MENSADEF); RE-5 → «SREF-5» (no existe): caja para corregirla a mano (RE-2).
// El encontrado sale en una ventana encima; al cerrarla sigue la ficha de antes y la lista no cambia.
{ const refFicha = () => p.$$eval('#detalle .ficha-campos dt', l => { const dd = (l.find(d => d.textContent === 'N.º referencia') || {}).nextElementSibling; return dd ? ((dd.querySelector('a') || dd).textContent || '').replace(/🔗\s*/, '').trim() : ''; });
  const refVentana = () => p.$$eval('#refModal dt', l => ((l.find(d => d.textContent === 'N.º referencia') || {}).nextElementSibling || {}).textContent || '').catch(() => '');
  let listas = 0; const elegir = async (id) => { if (await p.$('#' + id + ' [data-cand]')) { listas++; await p.click('#' + id + ' [data-cand] >> nth=0'); await p.waitForTimeout(600); } };
  const cerrar = async () => { if (await p.$('#refCerrar')) { await p.click('#refCerrar'); await p.waitForTimeout(300); } };
  await p.fill('#buscar', 'RE-3'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  await p.click('.irRef[data-msg="msgRef"]'); await p.waitForTimeout(600); await elegir('msgRef');
  const a1 = await refVentana(); await cerrar(); const sigue1 = await refFicha();
  await p.fill('#buscar', 'RE-4'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  const n0 = buscadosRef.length; await p.click('.irRef[data-msg="msgRef"]'); await p.waitForFunction(() => /Mensaje antiguo referenciado/.test((document.querySelector('#refModal') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => 0);
  const antiguo = /Mensaje antiguo referenciado/.test(await p.textContent('#refModal').catch(() => '')), busco = [...new Set(buscadosRef.slice(n0))];
  await p.waitForTimeout(600); const conTexto = !/Cargando el texto/.test(await p.textContent('#refAnexos').catch(() => ''));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); const cerradaEsc = !(await p.$('#refModal')), sigue2 = await refFicha();
  const fueraLista = !(await p.$$eval('#lista tbody tr[data-i]', l => l.some(t => /Mensaje antiguo referenciado/.test(t.textContent))));
  await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  await p.click('.irRef[data-msg="msgRef"]'); await p.waitForSelector('#msgRef .refManual', { timeout: 20000 }).catch(() => 0);
  const caja = !!(await p.$('#msgRef .refManual')); if (caja) { await p.fill('#msgRef .refManual', 'RE-2'); await p.click('#msgRef .refBuscar'); await p.waitForTimeout(600); await elegir('msgRef'); }
  const a3 = await refVentana(); await cerrar();
  // 25/11/2026 (aviso del jefe): lo que da MENSADEF se enseña aunque no case exacto con la referencia (texto sin números)
  let a4 = ''; if (await p.$('#msgRef .refManual') || true) { await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForTimeout(800);
    if (await p.$('#msgRef .refManual')) { await p.fill('#msgRef .refManual', 'documento antiguo'); await p.click('#msgRef .refBuscar');
      // 25/11/2026 (tarde): lo que no lleva la referencia ya no se abre solo: se dice y se ve solo si se pide («verlos»)
      await p.waitForSelector('#msgRef .refOtros', { timeout: 15000 }).catch(() => 0); const sinAbrir = !(await p.$('#refModal'));
      await p.click('#msgRef .refOtros').catch(() => 0); await p.waitForTimeout(300); await p.waitForSelector('#refModal', { timeout: 5000 }).catch(() => 0); await elegir('msgRef'); a4 = sinAbrir ? await refVentana() : 'se abrió solo'; await cerrar(); } }
  console.log('referencia: sin coincidencia exacta, no se abre solo y «verlos» →', a4);
  if (a4 !== 'RS-ANTIGUO-9') console.log('Error: enseñar lo que encuentra MENSADEF');
  // 25/11/2026 (tarde): referencia con número de registro real y fecha → se recorren las bandejas (también de células no cargadas)
  let a5 = '', avance5 = ''; await p.fill('#buscar', 'RE-6'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForTimeout(150); avance5 = await p.textContent('#msgRef').catch(() => '');
  await p.waitForSelector('#refModal', { timeout: 20000 }).catch(() => 0); await elegir('msgRef'); a5 = await p.textContent('#refModal').catch(() => ''); await cerrar();
  if (process.env.DEPURA) console.log('llamadas:', llamadas.slice(-30).join(' | '));
  console.log('referencia: registro RE-001-S-26-… →', /RE-001-S-26-04675075/.test(a5) ? 'encontrado' : 'NO', '| aviso:', avance5.slice(0, 90));
  if (!/RE-001-S-26-04675075/.test(a5) || !/Es un mensaje de entrada: busco su «Su referencia» en nuestras salidas del .* hacia atrás|✔ Encontrado: salida de /.test(avance5)) console.log('Error: referencia por registro');
  // 03/12/2026: «busca en todo»: no está en nuestras salidas → se mira en entradas y salidas de todas las células
  { let a13 = '', av13 = ''; await p.fill('#buscar', 'RE-13'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
    await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0);
    await p.waitForSelector('#refModal', { timeout: 30000 }).catch(() => 0); av13 = await p.textContent('#msgRef').catch(() => ''); await elegir('msgRef'); a13 = await p.textContent('#refModal').catch(() => ''); await cerrar();
    console.log('referencia: «busca en todo» (NG-SVsACTO\\…-RE-001-S-26-04743469 en una entrada) →', /RE-001-S-26-04743469/.test(a13) ? 'encontrado' : 'NO', '|', av13.slice(0, 80));
    if (!/RE-001-S-26-04743469/.test(a13)) console.log('Error: buscar en todo'); }
  // 04/12/2026: «📍 Ver en SENDERO» en la ventana del mensaje referenciado: lo abre en la ficha de SENDERO (sin ir a MENSADEF).
  // (a) el de REGISTRO, que no está cargado: se trae a la lista; (b) RE-1, que ya está cargado: se abre ese mismo
  for (const [busca, quiere, traido] of [['RE-6', 'RE-001-S-26-04675075', true], ['RE-3', 'RE-1', false]]) {
    const antes = await p.evaluate(() => document.querySelectorAll('#lista tbody tr[data-i]').length);
    await p.fill('#buscar', busca); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
    await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForSelector('#refModal', { timeout: 20000 }).catch(() => 0); await elegir('msgRef');
    const boton = !!(await p.$('#refSendero')), mensadef = !!(await p.$('#refMensadef')); const paginas = ctx.pages().length;
    // 10/12/2026: la trazabilidad también en la ventana del mensaje localizado (plegada: no se pide hasta abrirla)
    const conTraza = !!(await p.$('#refModal details.traza')); if (!conTraza) console.log('Error: trazabilidad en la ventana del mensaje localizado');
    if (boton) await p.click('#refSendero'); await p.waitForTimeout(800);
    const ficha = (await p.textContent('#detalle').catch(() => '')).replace(/\s+/g, ' '), est = await p.textContent('#estado'), modal = !!(await p.$('#refModal'));
    const fila = await p.$$eval('#lista tr.sel', l => l.map(t => t.textContent)).then(l => l.join('')), enBuscar = await p.inputValue('#buscar');
    await p.fill('#buscar', ''); await p.waitForTimeout(400);
    console.log('📍 Ver en SENDERO (' + busca + '): botón', boton, '(y MENSADEF', mensadef + ') | ventana cerrada', !modal, '| ficha de', quiere, ficha.includes(quiere), '| sin abrir pestañas', ctx.pages().length === paginas, '| aviso:', est.slice(0, 70), '| fila marcada', !!fila, '| Buscar:', enBuscar);
    if (!boton || modal || !ficha.includes(quiere) || ctx.pages().length !== paginas || (traido ? !/fuera de lo cargado/.test(est) : /fuera de lo cargado/.test(est)) || !fila || enBuscar !== quiere) console.log('Error: ver en SENDERO');
  }
  // Con el registro exacto, el buscador de MENSADEF lo encuentra sin recorrer bandejas
  let a6 = ''; await p.fill('#buscar', 'RE-8'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForSelector('#refModal', { timeout: 20000 }).catch(() => 0); await elegir('msgRef'); a6 = await p.textContent('#refModal').catch(() => ''); await cerrar();
  console.log('referencia: registro exacto por el buscador →', /RE-001-S-26-07777777/.test(a6) ? 'encontrado' : 'NO', '| buscó el registro solo:', buscadosRef.includes('RE-001-S-26-07777777'));
  if (!/RE-001-S-26-07777777/.test(a6) || !buscadosRef.includes('RE-001-S-26-07777777')) console.log('Error: registro por el buscador');
  // Número recortado («07777777»): se completa como registro (RE-001-E/S-<año>-…) y el buscador lo encuentra
  const antes7 = buscadosRef.length; let a7 = ''; await p.fill('#buscar', 'RE-9'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForSelector('#refModal', { timeout: 20000 }).catch(() => 0); await elegir('msgRef'); a7 = await p.textContent('#refModal').catch(() => ''); await cerrar();
  const pedidos7 = buscadosRef.slice(antes7);
  // «N.º referencia»: solo quien lo cita de verdad (no un trozo corto como «RE-001-E-26»)
  await p.fill('#buscar', ''); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i]:has-text("Mensaje 10 de 8d71")'); await p.waitForTimeout(800);
  await p.click('#detalle .irRef[data-msg="msgRefN"]').catch(() => 0); await p.waitForTimeout(1500);
  if (process.env.DEPURA) console.log('abierto:', (await p.textContent('#detalle dl.ficha-campos')).slice(0, 200), '| candidatos:', await p.$$eval('#msgRefN [data-cand]', l => l.map(a => a.textContent)).catch(() => []));
  const candN = await p.$$eval('#msgRefN [data-cand]', l => l.map(a => a.textContent.split(' · ')[0])).catch(() => []), modalN = await refVentana(); await cerrar();
  console.log('referencia: «N.º referencia» RE-001-E-26-… → candidatos', candN.join(','), '| ventana:', modalN);
  // Solo nuestra contestación (SALIDA RE-1 de SECRETARIA); ni la entrada que también la cita ni la que solo lleva «RE-001-E-26»
  // (dos salidas nuestras la citan: RE-1 y RE-001-S-26-09990000; la entrada RE-2 y la de «RE-001-E-26» no)
  if (candN.slice().sort().join() !== 'RE-001-S-26-09990000,RE-1') console.log('Error: N.º referencia solo con quien la cita');
  // De una SALIDA: «Su referencia» busca en nuestras ENTRADAS (la de la unidad); su «N.º referencia» es nuestro registro de salida
  await p.click('#lista tbody tr[data-i]:has-text("Salida que contesta")').catch(() => 0); await p.waitForTimeout(800);
  const nSal = await p.$eval('#detalle .irRef[data-msg="msgRefN"]', a => a.textContent).catch(() => '');
  await p.click('#detalle .irRef[data-msg="msgRef"]').catch(() => 0); await p.waitForSelector('#refModal', { timeout: 20000 }).catch(() => 0); await elegir('msgRef'); const vSal = await refVentana(); await cerrar();
  console.log('referencia: de una salida, N.º referencia', nSal.trim(), '| «Su referencia» → entrada', vSal);
  if (!/RE-001-S-26-09990000/.test(nSal) || vSal !== 'RE-001-E-26-05320937') console.log('Error: referencias de una salida');
  console.log('referencia: número recortado →', /RE-001-S-26-07777777/.test(a7) ? 'encontrado' : 'NO', '| pedido al buscador:', [...new Set(pedidos7)].join(', '));
  if (!/RE-001-S-26-07777777/.test(a7) || !pedidos7.includes('RE-001-S-26-07777777')) console.log('Error: registro recortado');
  console.log('referencia: texto libre → ventana con', a1, '· al cerrar sigue', sigue1, '| la de otra fecha: buscó', busco.join(' y '), '· en la ventana:', antiguo, '· texto y anexos:', conTexto, '· Esc la cierra:', cerradaEsc, '· sigue', sigue2, '· no entra en la lista:', fueraLista, '| a mano RE-2 →', a3, '| listas:', listas);
  if (a1 !== 'RE-1' || sigue1 !== 'RE-3' || !antiguo || !busco.some(b => /RS-ANTIGUO-9/.test(b)) || !busco.some(b => / /.test(b)) || !conTexto || !cerradaEsc || sigue2 !== 'RE-4' || !fueraLista || !caja || a3 !== 'RE-2') console.log('Error: ir a la referencia');
  // «N.º referencia» pulsable: desde RE-1, los que lo citan en «Su referencia» (RE-3) y los que llevan el mismo número
  await p.fill('#buscar', 'RE-1'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  // 25/11/2026: de una ENTRADA, «N.º referencia» busca nuestras SALIDAS que la citan (la contestación: RE-2 de SECRETARIA, salida)
  await p.click('.irRef[data-msg="msgRefN"]'); await p.waitForTimeout(1500);
  const cands = await p.$$eval('#msgRefN [data-cand]', l => l.map(x => x.textContent.split(' · ')[0])), vRE1 = await refVentana(); await cerrar();
  console.log('referencia: «N.º referencia» RE-1 (entrada) → candidatos', cands.join(','), '| ventana:', vRE1);
  const lineaRE1 = await p.textContent('#msgRefN').catch(() => '');
  if (!/✔ Encontrado: salida de SETEC SECRETARIA del/.test(lineaRE1)) console.log('Error: aviso de encontrado', lineaRE1);
  // Un mensaje de entrada sin contestación: «✕ No hay contestación nuestra…»
  await p.fill('#buscar', ''); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i]:has-text("Mensaje 5 de 8d71")').catch(() => 0); await p.waitForTimeout(800);
  await p.click('#detalle .irRef[data-msg="msgRefN"]').catch(() => 0); await p.waitForFunction(() => /✕|✔/.test((document.getElementById('msgRefN') || {}).textContent || ''), null, { timeout: 30000 }).catch(() => 0);
  const sinCont = await p.textContent('#msgRefN').catch(() => '');
  console.log('referencia: sin contestación →', sinCont.slice(0, 120));
  if (!/✕ No hay contestación nuestra a este mensaje \(mirado en tus \d+ células desde el/.test(sinCont)) console.log('Error: aviso de sin contestación');
  if (cands.length || vRE1 !== 'RE-2') console.log('Error: N.º referencia');
  await p.fill('#buscar', ''); await p.waitForTimeout(300); }
// 19/11/2026: «🔎 En todo MENSADEF»: busca con el buscador de MENSADEF en todas las células (cualquier fecha), en una ventana
{ const filas0 = await p.$$eval('#lista tbody tr[data-i]', l => l.length);
  await p.fill('#buscar', 'antiguo'); await p.waitForTimeout(300); const n0 = buscadosRef.length;
  await p.click('#buscarTodo'); await p.waitForSelector('#busRes [data-bus]', { timeout: 20000 }).catch(() => 0);
  const res = await p.$$eval('#busRes [data-bus]', l => l.map(t => t.textContent)), consultas = buscadosRef.length - n0;
  if (res.length) { await p.click('#busRes [data-bus] >> nth=0'); await p.waitForTimeout(400); }
  const abierto = /Mensaje antiguo referenciado/.test(await p.textContent('#refModal').catch(() => '')), volver = !!(await p.$('#refVolver'));
  if (volver) { await p.click('#refVolver'); await p.waitForTimeout(300); }
  const otraVez = await p.$$eval('#busRes [data-bus]', l => l.length).catch(() => 0);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); const cerrada = !(await p.$('#refModal'));
  await p.fill('#buscar', ''); await p.waitForTimeout(300); const filas1 = await p.$$eval('#lista tbody tr[data-i]', l => l.length);
  console.log('buscar en todo: consultas', consultas, '| resultados', res.length, '«' + (res[0] || '').slice(0, 60) + '» | abre el mensaje:', abierto, '| ← resultados:', otraVez, '| Esc cierra:', cerrada, '| la lista no cambia:', filas1 === filas0);
  if (!consultas || res.length !== 1 || !abierto || otraVez !== 1 || !cerrada || filas1 !== filas0) console.log('Error: buscar en todo MENSADEF'); }
// 18/11/2026: «🖨 Imprimir / PDF» con el formato del oficio de MENSADEF (cabecera, USO OFICIAL, firma, registros, OFICIO)
{ await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  const [w] = await Promise.all([ctx.waitForEvent('page'), p.click('#imprimirMsg')]); await w.waitForLoadState();
  await w.waitForFunction(() => !!document.querySelector('.ofi'), null, { timeout: 20000 }).catch(() => 0);
  const r = await w.evaluate(() => ({ uso: document.querySelectorAll('.uso').length, firma: /FIRMA ELECTRÓNICA/.test((document.querySelector('.firma') || {}).textContent || ''),
    regs: [...document.querySelectorAll('table.reg')].map(t => t.rows[3].textContent), campos: [...document.querySelectorAll('table.dat td.k')].map(x => x.textContent), texto: !!document.querySelector('.texto'), csv: /SENDERO/.test((document.querySelector('.csv') || {}).textContent || '') }));
  console.log('imprimir: USO OFICIAL', r.uso, '| firma', r.firma, '| registros', r.regs.join('/'), '| oficio:', r.campos.join(','), '| texto', r.texto, '| nota de copia', r.csv);
  if (r.uso !== 2 || !r.firma || r.regs.join() !== 'SALIDA,ENTRADA' || ['S/REF.', 'N/REF.', 'FECHA', 'ASUNTO', 'ANEXOS', 'DESTINATARIO', 'COPIA'].some(k => !r.campos.includes(k)) || !r.texto || !r.csv) console.log('Error: imprimir mensaje');
  if (process.env.CAPTURA_OFICIO) await w.pdf({ path: process.env.CAPTURA_OFICIO, format: 'A4', printBackground: true });
  await w.close(); await p.bringToFront(); }
// 25/11/2026: «↪ Distribuir» a varias células con motivo y constancia de quién lo decreta
{ await p.fill('#buscar', 'RE-1'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(800);
  if (!(await p.$('#aDistribuir'))) console.log('Error: no hay botón Distribuir en un mensaje de entrada');
  else {
    await p.click('#aDistribuir'); await p.waitForSelector('#distLista [data-cel]', { timeout: 8000 }).catch(async () => console.log('ventana distribuir:', await p.textContent('#distModal').catch(() => 'no hay ventana')));
    const cels = await p.$$eval('#distLista label', l => l.map(x => x.textContent.trim()));
    // La célula del mensaje no sale: se elige la primera de la lista (una favorita, ★) y PROCOR buscándola
    const primera = await p.getAttribute('#distLista [data-cel] >> nth=0', 'data-cel'), nomPrimera = primera === G2 ? 'SETEC SECRETARIA' : 'SETEC SEGURIDAD';
    await p.check('#distLista [data-cel] >> nth=0'); await p.fill('#distBuscar', 'procor'); await p.check('#distLista [data-cel="' + G3 + '"]');
    await p.selectOption('#distMotivo', '3'); const pideOtro = await p.isVisible('#distOtro'); await p.fill('#distOtro', 'Revisión de seguridad');
    await p.fill('#distTexto', 'Preparad la respuesta'); const firma = await p.textContent('#distFirma');
    const antes = comentarios.length; p.once('dialog', dg => dg.accept()); await p.click('#distEnviar'); await p.waitForSelector('#distFin', { timeout: 8000 }).catch(() => 0);
    const d = distribuciones[0] || {}, c = d.cuerpo || {}, com = (comentarios[antes] || {}).cuerpo || {};
    console.log('distribuir: células en la lista', cels.length, '(2 de 3: sin la del mensaje)', '(sin deshabilitadas:', !cels.some(x => /DESHABILITADA/.test(x)) + ') | favoritas con ★:', cels.filter(x => x.startsWith('★')).length,
      '| pide «otro motivo»:', pideOtro, '| constancia:', firma, '| destinos:', JSON.stringify((c.CelulasSeleccionadas || []).map(x => [x.IdDestino === primera ? nomPrimera : x.IdDestino === G3 ? 'PROCOR' : x.IdDestino, x.IdTipoMotivoDistribucion, x.OtroMotivo])),
      '| campos:', Object.keys(c).join(','), '| comentario de la distribución con quién decreta:', /Preparad la respuesta\n\nDecretado por .+ el \d/.test(c.Comentario || ''), '| comentario en el mensaje:', new RegExp('^↪ Distribuido de [^·]+ a ' + nomPrimera + ', PROCOR').test(com.Comentario || '') && /De la célula .+ · A: /.test(com.Comentario || '') && /De la célula .+ · A: .*PROCOR/.test(c.Comentario || ''));
    if (distribuciones.length !== 1 || d.metodo !== 'POST' || !d.passcode || d.q !== 'emailUsuario,urlColeccionSitio' || c.IdBuzonCelulaSaliente == null || c.IdUsuarioRemitente == null || c.AsistenteAvanzado !== false || c.Enviar !== true ||
      c.IdTipoVisibilidad !== 3 || (c.CelulasSeleccionadas || []).length !== 2 || c.CelulasSeleccionadas[1].IdDestino !== G3 || c.CelulasSeleccionadas[0].IdTipoMotivoDistribucion !== 3 || c.CelulasSeleccionadas[0].OtroMotivo !== 'Revisión de seguridad' ||
      !/Decretado por .+ el \d/.test(c.Comentario || '') || !/Decretado por/.test(firma) || !new RegExp('^↪ Distribuido de [^·]+ a ' + nomPrimera + ', PROCOR').test(com.Comentario || '') && /De la célula .+ · A: /.test(com.Comentario || '') && /De la célula .+ · A: .*PROCOR/.test(c.Comentario || '') || !/Decretado por/.test(com.Comentario || '') || cels.length !== 2 || cels.some(x => /DESHABILITADA/.test(x)) || c.CelulasSeleccionadas[0].IdDestino !== primera || !pideOtro || /<b>X/.test(await p.innerHTML('#distModal'))) console.log('Error: distribuir');
    await p.click('#distFin').catch(() => 0); await p.waitForTimeout(300);
  } }
// 03/12/2026: «📦 Descargar todo»: un .zip con el oficio, los datos y todos los anexos (para archivar el expediente en local)
{ await p.fill('#buscar', ''); await p.waitForTimeout(300); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(1200);
  const [dz] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.click('#descargarTodo')]);
  let zipOk = '', nombreZip = dz ? dz.suggestedFilename() : '';
  if (dz) { const ruta = await dz.path(); zipOk = require('child_process').execSync('python3 -I -c "import zipfile,sys,json;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({\'mal\':z.testzip(),\'nombres\':z.namelist(),\'pdf\':z.read([n for n in z.namelist() if n.endswith(\'.pdf\')][0])[:8].decode(\'latin1\'),\'oficio\':\'OFICIO\' in z.read([n for n in z.namelist() if n.endswith(\'oficio.html\')][0]).decode(\'utf8\')}))" ' + JSON.stringify(ruta)).toString(); }
  const z = zipOk ? JSON.parse(zipOk) : {};
  if (!(z.nombres || []).some(n => /trazabilidad\.txt$/.test(n))) console.log('Error: trazabilidad en el .zip');
  console.log('descargar todo:', nombreZip, '| contenido', JSON.stringify(z.nombres), '| zip sano', z.mal === null, '| PDF dentro', z.pdf, '| oficio', z.oficio);
  if (!/\.zip$/.test(nombreZip) || z.mal !== null || !(z.nombres || []).some(n => /oficio\.html$/.test(n)) || !(z.nombres || []).some(n => /datos del mensaje\.txt$/.test(n)) || !(z.nombres || []).includes('anexos/informe anexo.pdf') || !(z.nombres || []).includes('anexos/datos.7z.cif') || z.pdf !== '%PDF-1.4' || !z.oficio) console.log('Error: descargar todo'); }
// «Responder» (13/11/2026): abre el mensaje en MENSADEF y pulsa su «Responder» (no «Responder a todos»)
{ await p.fill('#buscar', 'RE-0'); await p.waitForTimeout(400);
  await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(200);
  if (await p.$('#aResponder')) {
    await p.evaluate(() => { window.__urlResp = ''; const o = window.open; window.open = function (u) { window.__urlResp = u; return o.apply(this, arguments); }; });
    await p.click('#aResponder'); await p.waitForSelector('#redEnMensadef', { timeout: 10000 }).catch(() => 0);
    const [pest] = await Promise.all([ctx.waitForEvent('page'), p.click('#redEnMensadef')]);
    const u = await p.evaluate(() => window.__urlResp);
    const ok = /\/SitePages\/ambito\.aspx(\?app=1)?#\/responder_mensaje\/[0-9a-f-]{36}\?idBuzonCelula=[^&]+$/i.test(u);
    console.log('responder en MENSADEF: pantalla de respuesta directa:', ok, '|', u.replace(/[0-9a-f-]{36}/gi, 'GUID').replace(/^https:\/\/[^/]+/, ''));
    if (!ok) console.log('Error: responder');
    await pest.close(); await p.bringToFront(); if (await p.$('#redCerrar')) { p.once('dialog', d => d.accept()); await p.click('#redCerrar'); await p.waitForTimeout(200); }
  } else console.log('Error: no hay botón Responder'); }
// 14/12/2026: «↩ Responder» en SENDERO: el formulario relleno como MENSADEF (MensajeCrearRespuestaObtener) y mensaje/Responder con el original
{ await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(500);
  const comAntes = comentarios.length, nResp = red.responder.length;
  await p.click('#aResponder'); await p.waitForSelector('#redForm', { timeout: 10000 }).catch(() => 0);
  const titulo = await p.textContent('#redModal b'), asunto = await p.inputValue('#redAsunto').catch(() => ''), sref = await p.inputValue('#redSref').catch(() => ''), chips = await p.textContent('#redChips_dest').catch(() => '');
  const nrefPre = await p.inputValue('#redNref').catch(() => '?');
  console.log('↩ responder: N/REF rellena con su «Su referencia»:', JSON.stringify(nrefPre)); if (nrefPre !== 'SREF-5') console.log('Error: N/REF de la respuesta');
  await p.fill('#redNref', 'N/RESP-1'); await p.evaluate(() => { document.getElementById('redTexto').innerHTML = '<p>Contestación de prueba</p>'; });
  await p.click('#redRevisar'); await p.waitForSelector('#redGuardar', { timeout: 5000 }).catch(() => 0); await p.click('#redGuardar');
  await p.waitForFunction(() => /Respuesta guardada|✕/.test(((document.getElementById('redResumen') || {}).textContent || '') + ((document.getElementById('redEstado') || {}).textContent || '')), null, { timeout: 15000 }).catch(() => 0);
  const fin = ((await p.textContent('#redResumen').catch(() => '')) || '').replace(/\s+/g, ' '), envios = red.responder.slice(nResp), ultimo = envios[envios.length - 1] || { q: {}, c: {} };
  const com = comentarios.slice(comAntes).map(x => (x.cuerpo || {}).Comentario || '').join(' | ');
  console.log('↩ responder: ventana', JSON.stringify(titulo), '| asunto', JSON.stringify(asunto), '| S/REF', sref, '| para', chips.replace(/\s+/g, ' ').trim(), '| envíos', envios.map(e => 'idPlantilla=' + JSON.stringify(e.q.idPlantilla)).join(', '), '| origen', ultimo.q.idMensajeOrigen && ultimo.q.idMensajeOrigen.slice(-4), 'buzón', !!ultimo.q.idBuzonCelula);
  console.log('↩ responder: cuerpo', JSON.stringify({ dest: ultimo.c.Destinatarios, sref: ultimo.c.SREF, nref: ultimo.c.NREF, prio: ultimo.c.CodigoPrioridad, es: ultimo.c.CodigoTipoMensajeES, estado: ultimo.c.CodigoTipoEstadoMensaje, listaSP: ultimo.c.ListaSP, cuerpo: ultimo.c.Cuerpo }), '| constancia', com.slice(0, 80), '|', fin.slice(0, 70));
  if (!/Responder/.test(titulo) || asunto !== 'RE: Mensaje 5 de <b>prueba</b>' || sref !== 'RE-001-E-26-0000005' || !/JEFE QUE LO MANDÓ/.test(chips) || envios.length !== 2 || envios[0].q.idPlantilla !== 'null' || envios[1].q.idPlantilla !== '' ||
    !/0{11}5$/.test(ultimo.q.idMensajeOrigen || '') || !ultimo.q.idBuzonCelula || (ultimo.c.Destinatarios || [])[0]?.IDValor !== 'aut-remitente' || (ultimo.c.Destinatarios || [])[0]?.IDTipoDestinatario !== 'tipo-autoridad-guid' ||
    ultimo.c.NREF !== 'N/RESP-1' || ultimo.c.ListaSP !== 'SMDMDMensajes_20261214' || ultimo.c.IdElementoSP !== 905 || ultimo.c.CodigoTipoMensajeES !== '2' || ultimo.c.CodigoTipoEstadoMensaje !== '1' || typeof ultimo.c.CodigoPrioridad !== 'string' || !/Contestación de prueba/.test(ultimo.c.Cuerpo || '') ||
    !/↩ Respuesta preparada con SENDERO por PERSONA/.test(com) || !/Respuesta guardada como borrador/.test(fin)) console.log('Error: responder en SENDERO');
  if (await p.$('#redFin')) await p.click('#redFin'); await p.waitForTimeout(300); }
// 16/12/2026: «➦ Remitir» en SENDERO: MensajeCrearRemisionObtener, mensaje/Remitir, anexo nuevo sin MoverAnexos y CopiarAnexosATemporal con los que se quitan
{ await p.fill('#buscar', 'RE-5'); await p.waitForTimeout(400); await p.click('#lista tbody tr[data-i] >> nth=0'); await p.waitForTimeout(500);
  const comAntes = comentarios.length, nRem = red.remitir.length, nMov = red.mover.length, nSp = red.sp.length;
  const hay = !!(await p.$('#aRemitir'));
  if (hay) { await p.click('#aRemitir'); await p.waitForSelector('#redForm', { timeout: 10000 }).catch(() => 0); }
  const titulo = hay ? await p.textContent('#redModal b') : '', nrefR = await p.inputValue('#redNref').catch(() => '?'), asunto = await p.inputValue('#redAsunto').catch(() => ''), chips = await p.textContent('#redChips_dest').catch(() => '');
  const anexosTxt = (await p.textContent('#redAnexos').catch(() => '')) || '', nIncl = await p.$$eval('#redAnexos [data-incl]:checked', l => l.length).catch(() => 0);
  await p.uncheck('#redAnexos [data-incl="1"]').catch(() => 0);
  await p.setInputFiles('#redArch', { name: 'nuevo remision.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 anexo de la remision') }).catch(() => 0);
  await p.evaluate(() => { const s = document.querySelector('.redDest[data-k="dest"] .redFav'); if (s) { s.value = '0'; s.dispatchEvent(new Event('change')); } document.getElementById('redTexto').innerHTML = '<p>Se remite para su conocimiento</p>'; }); await p.fill('#redNref', 'N/REM-1');
  await p.click('#redRevisar').catch(() => 0); await p.waitForSelector('#redGuardar', { timeout: 5000 }).catch(() => 0);
  const resumen = ((await p.textContent('#redResumen').catch(() => '')) || '').replace(/\s+/g, ' ');
  await p.click('#redGuardar').catch(() => 0);
  await p.waitForFunction(() => /Remisión guardada/.test((document.getElementById('redResumen') || {}).textContent || '') || /✕/.test((document.getElementById('redEstado') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => 0);
  const fin = ((await p.textContent('#redResumen').catch(() => '')) || '').replace(/\s+/g, ' '), envios = red.remitir.slice(nRem), ultimo = envios[envios.length - 1] || { q: {}, c: {} }, cop = red.copiar[red.copiar.length - 1] || { q: {}, c: {} };
  const com = comentarios.slice(comAntes).map(x => (x.cuerpo || {}).Comentario || '').join(' | '), sp = red.sp.slice(nSp).join(' · ');
  console.log('➦ remitir: botón', hay, '| ventana', JSON.stringify(titulo), '| asunto', JSON.stringify(asunto), '| para', chips.replace(/\s+/g, ' ').trim(), '| N/REF vacía', nrefR === '', '| anexos del original incluidos', nIncl, JSON.stringify(anexosTxt.replace(/\s+/g, ' ').slice(0, 90)), '| resumen', /✕ sin Anexo dos/.test(resumen));
  console.log('➦ remitir: envío', JSON.stringify({ q: Object.keys(ultimo.q).sort(), origen: (ultimo.q.idMensajeOrigen || '').slice(-4), dest: (ultimo.c.Destinatarios || []).length, ext: ultimo.c.DestinatarioExterno, listaSP: ultimo.c.ListaSP, es: ultimo.c.CodigoTipoMensajeES }),
    '| SharePoint', sp.slice(0, 160), '| MoverAnexos', red.mover.length - nMov, '| copiar', JSON.stringify({ orig: (cop.q.idMensajeOriginal || '').slice(-4), nuevo: (cop.q.idMensajeRespuesta || '').slice(-4), c: cop.c }), '| constancia', com.slice(0, 60), '|', fin.slice(0, 80), '| estado', await p.textContent('#redEstado').catch(() => ''), '| errs', errs.slice(-3).join(' ; '));
  if (!hay || !/Remitir/.test(titulo) || nrefR !== '' || asunto !== 'Mensaje 5 de <b>prueba</b>' || nIncl !== 2 || !/Anexo <i>uno<\/i>/.test(anexosTxt) || !/✕ sin Anexo dos/.test(resumen) || envios.length !== 1 || 'idPlantilla' in ultimo.q ||
    !/0{11}5$/.test(ultimo.q.idMensajeOrigen || '') || !ultimo.q.idBuzonCelula || !(ultimo.c.Destinatarios || []).length || ultimo.c.DestinatarioExterno !== null || ultimo.c.ListaSP !== 'SMDMDMensajes_20261214' || ultimo.c.CodigoTipoMensajeES !== '2' ||
    !/archivo nuevo remision\.pdf .*SMDMDDocumentosTemporales\/int-m/.test(sp) || red.mover.length !== nMov || !/0{11}5$/.test(cop.q.idMensajeOriginal || '') || !/0{11}3$/.test(cop.q.idMensajeRespuesta || '') ||
    JSON.stringify(cop.c) !== JSON.stringify({ ListaGuid: ['guid-an-2'] }) || !/➦ Remisión preparada con SENDERO por PERSONA/.test(com) || !/Remisión guardada como borrador/.test(fin)) console.log('Error: remitir en SENDERO');
  // 18/12/2026: al cerrar tras guardar, SENDERO se actualiza solo (como «⟳ Actualizar»)
  const antesAct = await p.textContent('#ultimaAct'); await p.waitForTimeout(1100);
  if (await p.$('#redFin')) await p.click('#redFin');
  await p.waitForFunction(a => document.getElementById('ultimaAct').textContent !== a && !document.getElementById('actualizar').disabled, antesAct, { timeout: 15000 }).catch(() => 0);
  const trasAct = await p.textContent('#ultimaAct');
  console.log('➦ remitir: al cerrar se actualiza SENDERO', trasAct !== antesAct, '| ficha abierta', !!(await p.$('#detalle:not([hidden]) #aRemitir')));
  if (trasAct === antesAct) console.log('Error: no se actualiza tras guardar');
  await p.waitForTimeout(300); }
await p.fill('#buscar', ''); await p.waitForTimeout(300);
// Informe con los filtros
await p.selectOption('#fSitio', 'SETEC SEGURIDAD'); await p.click('#kpis [data-kpi="noleidos"]');
await p.click('#informe'); await p.waitForTimeout(300);
await p.setViewportSize({ width: 1300, height: 900 }); await p.screenshot({ path: new URL('informe.png', import.meta.url).pathname });
console.log('informe:', (await p.textContent('#informeDoc')).replace(/\s+/g, ' ').slice(0, 420));
// Opciones: encabezado, agrupado por célula y detalle con el texto completo
await p.fill('[data-o="unidad"]', 'Jefatura de pruebas'); await p.fill('[data-o="marca"]', 'uso oficial');
await p.selectOption('[data-o="agrupar"]', 'tipo'); await p.check('[data-o="detalle"]'); await p.waitForTimeout(200);
const doc = await p.textContent('#informeDoc');
console.log('informe con opciones: marca', doc.includes('USO OFICIAL'), '| unidad', doc.includes('Jefatura de pruebas'), '| grupos', await p.$$eval('#informeDoc tr.grupo', l => l.length),
  '| fichas', await p.$$eval('#informeDoc .msg', l => l.length), '| texto completo', await p.$$eval('#informeDoc .msg .texto', l => l.length), '| extractos', await p.$$eval('#informeDoc .extracto', l => l.length),
  '| autoría', doc.includes('Cte. Alfredo Sánchez Sender'), '| ¿escapa?', !(await p.$('#informeDoc script')));
await p.screenshot({ path: new URL('informe-detalle.png', import.meta.url).pathname, fullPage: false });
// Impresión: PDF como lo sacaría el navegador al pulsar «Imprimir»
await p.evaluate(() => document.body.classList.add('imprimiendo')); await p.emulateMedia({ media: 'print' });
await p.pdf({ path: new URL('informe.pdf', import.meta.url).pathname, preferCSSPageSize: true, printBackground: true });
await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => document.body.classList.remove('imprimiendo'));
const txtInf = await p.evaluate(() => { let t = ''; navigator.clipboard.writeText = x => { t = x; return Promise.resolve(); }; document.querySelector('[data-inf="texto"]').click(); return new Promise(r => setTimeout(() => r(t), 100)); });
console.log('texto:', txtInf.split('\n').slice(0, 9).join(' ⏎ ').slice(0, 400));
const [w] = await Promise.all([p.waitForEvent('download'), p.click('[data-inf="word"]')]); console.log('word:', w.suggestedFilename(), require('fs').readFileSync(await w.path(), 'utf8').includes('Relación de mensajes'));
await p.click('[data-inf="cerrar"]'); await p.click('#kpis [data-kpi="todos"]'); await p.selectOption('#fSitio', '');
if (await p.isHidden('#estructura')) { console.log('«Ver estructura» oculto: sí'); await p.keyboard.press('Control+Alt+KeyE'); }
await p.click('#estructura'); const est = await p.inputValue('#cajaEstructura textarea');
console.log(est.split('\n').slice(0, 12).join('\n'));
console.log('¿estructura con contenido?', /Mensaje \d|MANDO|persona@|R-\d/.test(est), '| errores:', errs);
// Clave caducada: el servicio contesta 406 a la clave guardada; el visor pide otra y sigue
const p3 = await ctx.newPage(); await p3.goto(O + WEB + '/SitePages/ambito.aspx#/celula/SETEC%20SEGURIDAD/' + G1); await consultasApp(p3);
await p3.evaluate(M => sessionStorage.setItem(M + 'cabecerasApi', JSON.stringify({ passcode: 'caducada', user: 'x', momento: Date.now() })), MEM);
const antes = nClaves; await p3.evaluate(codigo); await p3.waitForTimeout(2500);
console.log('clave caducada → pide otra:', nClaves - antes, '|', await p3.$eval('#estado', e => e.textContent).catch(() => '-'));
await p3.close();
await p.setViewportSize({ width: 1400, height: 1000 }); await p.click('#lista tbody tr[data-i] >> nth=2'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#kpis').scrollIntoView()); await p.screenshot({ path: new URL('bandejas.png', import.meta.url).pathname }); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: new URL('bandejas-arriba.png', import.meta.url).pathname });
await p.setViewportSize({ width: 390, height: 800 }); await p.screenshot({ path: new URL('bandejas-movil.png', import.meta.url).pathname });
await b.close();
