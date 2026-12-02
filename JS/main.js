// =====================================================================
// VibeStream - lógica de negocio centralizada (frontend)
//   1. Usuarios, sesión (sessionStorage) y control de acceso por rol
//   2. Helpers de persistencia (localStorage)
//   3. Landing, Dashboard, Explorador, Playlist y Panel Admin
// Nota: es un proyecto solo frontend. Las credenciales y los roles viven
// en el navegador y la "exportación a Spotify" es una simulación.
// =====================================================================

// ===== 1. Usuarios y roles =====
// rol 'Oyente'        -> dashboard.html (y index, explorador, playlist)
// rol 'Administrador' -> admin.html
const base = [
    { user: 'jonathan', pass: '123', nombre: 'Jonathan', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'belen', pass: '123', nombre: 'Belén', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'oyente', pass: '123', nombre: 'Usuario Spotify', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'admin', pass: '123', nombre: 'Administrador API', rol: 'Administrador', url: 'admin.html' }
];

function obtenerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem('sesionActiva'));
    } catch (e) {
        return null;
    }
}

function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim().toLowerCase();
    const inputPass = document.getElementById('inputPass').value.trim();
    const errorMsg = document.getElementById('errorLogin');
    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.pass === inputPass
    );

    if (usuarioAutenticado) {
        // No guardamos la contraseña en la sesión
        const { pass, ...sesion } = usuarioAutenticado;
        sessionStorage.setItem('sesionActiva', JSON.stringify(sesion));
        window.location.href = sesion.url;
    } else {
        errorMsg.classList.remove('d-none');
    }
}

// Login: si ya hay sesión activa, lo manda directo a su página según el rol
function redirigirSiHaySesion() {
    const sesion = obtenerSesion();
    if (sesion) {
        window.location.replace(sesion.url);
    }
}

// Candado de cada página: rolRequerido = 'Oyente' o 'Administrador'.
// Devuelve true solo si el acceso es válido (así cada página inicia su lógica
// únicamente cuando el usuario puede estar ahí).
function verificarAcceso(rolRequerido) {
    const sesion = obtenerSesion();

    if (!sesion) {
        window.location.replace('login.html');
        return false;
    }
    if (sesion.rol !== rolRequerido) {
        // Rol incorrecto: lo regresamos a la página que le corresponde
        window.location.replace(sesion.url);
        return false;
    }

    // Se guarda el rol que exige la página para revalidar con el botón "Atrás"
    document.body.dataset.rolRequerido = rolRequerido;

    const navUser = document.getElementById('nombreUsuarioNav');
    if (navUser) {
        navUser.textContent = `🎧 ${sesion.nombre} (${sesion.rol})`;
    }

    const saludo = document.getElementById('saludoUsuario');
    if (saludo) {
        saludo.textContent = `¡Hola de nuevo, ${sesion.nombre}!`;
    }
    return true;
}

// Si el navegador restaura la página desde su caché (botón "Atrás"), el candado
// no se vuelve a ejecutar; aquí lo revalidamos para no mostrar vistas privadas
// después de cerrar sesión.
window.addEventListener('pageshow', (e) => {
    const rol = document.body && document.body.dataset.rolRequerido;
    if (e.persisted && rol) {
        const sesion = obtenerSesion();
        if (!sesion) {
            window.location.replace('login.html');
        } else if (sesion.rol !== rol) {
            window.location.replace(sesion.url);
        }
    }
});

function cerrarSesion() {
    const confirmar = confirm('¿Estás seguro de que quieres cerrar sesión?');
    if (confirmar) {
        sessionStorage.removeItem('sesionActiva');
        window.location.href = 'login.html';
    }
}

// Botones "Cerrar sesión" que no tienen onclick en el HTML
document.addEventListener('DOMContentLoaded', () => {
    const btnSalir = document.getElementById('btnSalir');
    if (btnSalir && !btnSalir.getAttribute('onclick')) {
        btnSalir.addEventListener('click', cerrarSesion);
    }
});

// ===== 2. Helpers de persistencia (localStorage) =====
// Lee y parsea un valor; si no existe, está corrupto o localStorage no está
// disponible, devuelve el valor por defecto (por ejemplo []).
function leerLS(clave, porDefecto) {
    try {
        const crudo = localStorage.getItem(clave);
        if (crudo === null) return porDefecto;
        const valor = JSON.parse(crudo);
        return valor === null || valor === undefined ? porDefecto : valor;
    } catch (e) {
        return porDefecto;
    }
}

function guardarLS(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
    } catch (e) {
        return false;
    }
}

// Cada usuario tiene sus propios datos: vibestream_<tipo>_<usuario>
function claveUsuario(tipo) {
    const sesion = obtenerSesion();
    return `vibestream_${tipo}_${sesion ? sesion.user : 'anonimo'}`;
}

// Crea un elemento con clases y texto (textContent evita inyectar HTML)
function el(etiqueta, clases, texto) {
    const nodo = document.createElement(etiqueta);
    if (clases) nodo.className = clases;
    if (texto !== undefined && texto !== null) nodo.textContent = texto;
    return nodo;
}

function normalizar(texto) {
    return (texto || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function mostrarAviso(contenedor, tipo, mensaje) {
    // tipo: success | info | warning | danger
    contenedor.className = `alert alert-${tipo} py-2 small`;
    contenedor.textContent = mensaje;
}

// ===== 3a. Landing (index.html): pública, cambia según la sesión =====
function prepararLanding() {
    const sesion = obtenerSesion();
    const bloqueSesion = document.getElementById('bloqueSesion');
    const btnLogin = document.getElementById('btnLogin');
    const btnAceptar = document.getElementById('btnAceptarAuth');

    if (sesion && sesion.rol === 'Administrador') {
        window.location.replace(sesion.url);
        return;
    }

    if (sesion) {
        document.body.dataset.rolRequerido = 'Oyente';
        document.getElementById('nombreUsuarioNav').textContent = `🎧 ${sesion.nombre} (${sesion.rol})`;
        bloqueSesion.classList.remove('d-none');
        btnAceptar.href = sesion.url;
    } else {
        btnLogin.classList.remove('d-none');
        btnAceptar.href = 'login.html';
    }
}

// ===== 3b. Dashboard: artistas favoritos =====
function resaltarArtistas() {
    const tarjetas = document.querySelectorAll('.tarjeta-artista');
    tarjetas.forEach((tarjeta) => {
        tarjeta.classList.toggle('resaltado');
    });
}

function iniciarFavoritos() {
    const clave = claveUsuario('favoritos');
    const favoritos = leerLS(clave, []);
    const tarjetas = document.querySelectorAll('.tarjeta-artista');

    const nombreDe = (tarjeta) => {
        const titulo = tarjeta.querySelector('.card-title');
        return titulo ? titulo.textContent.replace(/^#\d+\s*/, '').trim() : '';
    };

    const pintar = () => {
        tarjetas.forEach((tarjeta) => {
            const esFavorito = favoritos.includes(nombreDe(tarjeta));
            tarjeta.classList.toggle('favorito', esFavorito);
            tarjeta.setAttribute('aria-pressed', String(esFavorito));
        });
        const contador = document.getElementById('contadorFavoritos');
        if (contador) {
            contador.textContent = favoritos.length === 1 ? '1 favorito' : `${favoritos.length} favoritos`;
        }
    };

    const alternar = (tarjeta) => {
        const nombre = nombreDe(tarjeta);
        const i = favoritos.indexOf(nombre);
        if (i === -1) favoritos.push(nombre); else favoritos.splice(i, 1);
        guardarLS(clave, favoritos);
        pintar();
    };

    tarjetas.forEach((tarjeta) => {
        tarjeta.setAttribute('role', 'button');
        tarjeta.setAttribute('tabindex', '0');
        tarjeta.addEventListener('click', () => alternar(tarjeta));
        tarjeta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                alternar(tarjeta);
            }
        });
    });

    const btnResaltar = document.getElementById('btnResaltar');
    if (btnResaltar) btnResaltar.addEventListener('click', resaltarArtistas);

    pintar();
}

// ===== 3c. Catálogo JSON (consumo con fetch) =====
async function cargarCatalogo() {
    const respuesta = await fetch('data/catalogo.json');
    if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) throw new Error('Formato de catálogo inválido');
    return datos;
}

const ICONOS_TIPO = { artista: '🎤', cancion: '🎵', album: '💿' };
const ETIQUETA_TIPO = { artista: 'Artista', cancion: 'Canción', album: 'Álbum' };
const CLASE_GENERO = { 'Rock': 'g-rock', 'Pop': 'g-pop', 'Electrónica': 'g-elec', 'Latino': 'g-latino' };

// ===== 3d. Playlist en localStorage (la usan Explorador y Playlist) =====
const PLAYLIST_INICIAL = [
    { id: 'p01', titulo: 'La Durango', artista: '', album: 'Mala Fama, Buena Vidha', duracion: '4:11', seleccionada: true },
    { id: 'p02', titulo: 'Y Te Vi Con Él', artista: '', album: 'Julián Mercado', duracion: '3:44', seleccionada: true },
    { id: 'p03', titulo: 'Vas A Llorar Por Mí', artista: '', album: 'Vas A Llorar Por Mí', duracion: '3:31', seleccionada: true }
];

function leerPlaylist() {
    const guardada = leerLS(claveUsuario('playlist'), null);
    if (Array.isArray(guardada)) return guardada;
    guardarLS(claveUsuario('playlist'), PLAYLIST_INICIAL);
    return PLAYLIST_INICIAL.map(p => ({ ...p }));
}

// Devuelve 'agregada' o 'duplicada'
function agregarCancionAPlaylist(cancion) {
    const lista = leerPlaylist();
    if (lista.some(p => p.id === cancion.id)) return 'duplicada';
    lista.push({
        id: cancion.id,
        titulo: cancion.titulo,
        artista: cancion.artista || '',
        album: cancion.album || '',
        duracion: cancion.duracion || '',
        seleccionada: true
    });
    guardarLS(claveUsuario('playlist'), lista);
    return 'agregada';
}

// ===== 3e. Explorador: búsqueda y filtros en tiempo real =====
function filtrarCatalogo(catalogo, estado) {
    const texto = normalizar(estado.texto);
    return catalogo.filter((item) => {
        if (estado.tipo !== 'todo' && item.tipo !== estado.tipo) return false;
        if (estado.genero && item.genero !== estado.genero) return false;
        if (!texto) return true;
        const pajar = normalizar(`${item.titulo} ${item.artista} ${item.album} ${item.genero}`);
        return pajar.includes(texto);
    });
}

function crearTarjetaResultado(item, alAbrir) {
    const col = el('div', 'col-12 col-sm-6 col-lg-3');
    const tarjeta = el('div', 'card tarjeta h-100 p-3');

    const marco = el('div', 'ratio ratio-16x9 mb-3');
    if (item.imagen) {
        const img = document.createElement('img');
        img.src = item.imagen;
        img.alt = `Imagen de ${item.titulo}`;
        img.loading = 'lazy';
        img.className = 'rounded object-fit-cover';
        img.addEventListener('error', () => img.remove());
        marco.append(img);
    } else {
        const relleno = el('div', `rounded d-flex align-items-center justify-content-center fs-1 ${CLASE_GENERO[item.genero] || 'bg-secondary'}`, ICONOS_TIPO[item.tipo] || '🎵');
        relleno.setAttribute('aria-hidden', 'true');
        marco.append(relleno);
    }

    const insignia = el('span', 'badge text-bg-secondary align-self-start mb-2', ETIQUETA_TIPO[item.tipo] || item.tipo);
    const titulo = el('h3', 'card-title', item.titulo);
    const partes = item.tipo === 'artista' ? [item.genero] : [item.artista, item.album];
    const detalle = el('p', 'small text-secondary mb-2', partes.filter(Boolean).join(' · '));
    const boton = el('button', 'btn btn-outline-light btn-sm mt-auto align-self-start', 'Pre-escucha');
    boton.type = 'button';
    boton.addEventListener('click', () => alAbrir(item));

    tarjeta.append(marco, insignia, titulo, detalle, boton);
    col.append(tarjeta);
    return col;
}

async function iniciarExplorador() {
    const contenedor = document.getElementById('resultados');
    const contador = document.getElementById('contadorResultados');
    const aviso = document.getElementById('avisoExplorador');
    const campo = document.getElementById('busqueda');
    const botonesGenero = document.querySelectorAll('[data-genero]');

    let catalogo = [];
    try {
        catalogo = await cargarCatalogo();
    } catch (e) {
        mostrarAviso(aviso, 'danger', 'No se pudo cargar el catálogo (data/catalogo.json). Abre el sitio desde GitHub Pages o con un servidor local (Live Server); con file:// el navegador bloquea fetch.');
        contador.textContent = '';
        return;
    }

    const estado = { texto: '', tipo: 'todo', genero: null };

    const pintar = () => {
        const lista = filtrarCatalogo(catalogo, estado);
        contenedor.replaceChildren();
        contador.textContent = lista.length === 1 ? '1 resultado' : `${lista.length} resultados`;
        if (lista.length === 0) {
            const vacio = el('div', 'col-12');
            const mensaje = el('div', 'alert alert-secondary mb-0', 'No encontramos resultados con esos filtros. Prueba con otra palabra, tipo o género.');
            vacio.append(mensaje);
            contenedor.append(vacio);
            return;
        }
        lista.forEach(item => contenedor.append(crearTarjetaResultado(item, abrirPreescucha)));
    };

    // --- Vista de pre-escucha (modal con reproducción simulada de 30 s) ---
    const modalEl = document.getElementById('modalPreescucha');
    const barra = document.getElementById('preBarra');
    const btnPlay = document.getElementById('preReproducir');
    const btnAgregar = document.getElementById('preAgregar');
    const mensaje = document.getElementById('preMensaje');
    let actual = null;
    let reloj = null;
    let progreso = 0;

    const detenerReloj = () => {
        if (reloj) clearInterval(reloj);
        reloj = null;
        btnPlay.textContent = '▶';
        btnPlay.setAttribute('aria-label', 'Reproducir muestra');
    };

    function abrirPreescucha(item) {
        actual = item;
        progreso = 0;
        detenerReloj();
        barra.style.width = '0%';
        document.getElementById('preTitulo').textContent = item.titulo;
        document.getElementById('preArtista').textContent = item.tipo === 'artista' ? 'Artista' : [item.artista, item.album].filter(Boolean).join(' · ');
        document.getElementById('preGenero').textContent = item.genero;
        document.getElementById('preTipo').textContent = ETIQUETA_TIPO[item.tipo] || item.tipo;
        document.getElementById('preDuracion').textContent = item.duracion ? `Duración: ${item.duracion}` : '';
        mensaje.className = 'small mt-2 mb-0 d-none';
        btnAgregar.classList.toggle('d-none', item.tipo !== 'cancion');
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    btnPlay.addEventListener('click', () => {
        if (reloj) { detenerReloj(); return; }
        if (progreso >= 100) progreso = 0;
        btnPlay.textContent = '⏸';
        btnPlay.setAttribute('aria-label', 'Pausar muestra');
        reloj = setInterval(() => {
            progreso = Math.min(100, progreso + (100 / 120)); // 120 ticks de 250 ms = 30 s
            barra.style.width = `${progreso}%`;
            if (progreso >= 100) detenerReloj();
        }, 250);
    });

    btnAgregar.addEventListener('click', () => {
        if (!actual) return;
        const resultado = agregarCancionAPlaylist(actual);
        mensaje.classList.remove('d-none');
        mostrarAviso(mensaje, resultado === 'agregada' ? 'success' : 'info',
            resultado === 'agregada' ? 'Canción agregada a tu playlist.' : 'Esa canción ya estaba en tu playlist.');
    });

    modalEl.addEventListener('hidden.bs.modal', detenerReloj);

    // --- Búsqueda, tipo y género en tiempo real ---
    campo.addEventListener('input', () => { estado.texto = campo.value; pintar(); });
    document.getElementById('formBusqueda').addEventListener('submit', (e) => {
        e.preventDefault();
        estado.texto = campo.value;
        pintar();
    });
    document.querySelectorAll('input[name="tipo"]').forEach((radio) => {
        radio.addEventListener('change', () => { estado.tipo = radio.value; pintar(); });
    });
    botonesGenero.forEach((boton) => {
        boton.addEventListener('click', () => {
            const genero = boton.dataset.genero;
            estado.genero = estado.genero === genero ? null : genero;
            botonesGenero.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.genero === estado.genero)));
            pintar();
        });
    });

    pintar();
}

// ===== 3f. Playlist: selección, alta/baja y exportación simulada =====
async function iniciarPlaylist() {
    const cuerpo = document.getElementById('cuerpoPlaylist');
    const resumen = document.getElementById('resumenPlaylist');
    const aviso = document.getElementById('alertaPlaylist');
    const campo = document.getElementById('busquedaCancion');
    const sugerencias = document.getElementById('sugerencias');
    let lista = leerPlaylist();
    let catalogo = [];

    const guardar = () => guardarLS(claveUsuario('playlist'), lista);

    const pintar = () => {
        cuerpo.replaceChildren();
        if (lista.length === 0) {
            const fila = el('tr');
            const celda = el('td', 'text-center text-secondary py-4', 'Tu playlist está vacía. Busca una canción abajo para agregarla.');
            celda.colSpan = 6;
            fila.append(celda);
            cuerpo.append(fila);
        }
        lista.forEach((pista, i) => {
            const fila = el('tr');

            const tdCheck = el('td');
            const check = el('input', 'form-check-input');
            check.type = 'checkbox';
            check.checked = !!pista.seleccionada;
            check.setAttribute('aria-label', `Seleccionar ${pista.titulo}`);
            check.addEventListener('change', () => {
                pista.seleccionada = check.checked;
                guardar();
                pintarResumen();
            });
            tdCheck.append(check);

            const tdTitulo = el('td');
            tdTitulo.append(el('div', 'fw-semibold', pista.titulo));
            if (pista.artista) tdTitulo.append(el('small', 'text-secondary', pista.artista));

            const tdQuitar = el('td', 'text-end');
            const quitar = el('button', 'btn btn-outline-light btn-sm', 'Quitar');
            quitar.type = 'button';
            quitar.setAttribute('aria-label', `Quitar ${pista.titulo} de la playlist`);
            quitar.addEventListener('click', () => {
                lista = lista.filter(p => p.id !== pista.id);
                guardar();
                pintar();
            });
            tdQuitar.append(quitar);

            fila.append(tdCheck, el('td', '', String(i + 1)), tdTitulo,
                el('td', 'text-secondary', pista.album), el('td', 'text-secondary', pista.duracion), tdQuitar);
            cuerpo.append(fila);
        });
        pintarResumen();
    };

    const pintarResumen = () => {
        const n = lista.filter(p => p.seleccionada).length;
        resumen.textContent = `${n} de ${lista.length} canciones seleccionadas`;
    };

    // Catálogo para sugerencias y alta de canciones
    try {
        catalogo = (await cargarCatalogo()).filter(c => c.tipo === 'cancion');
        catalogo.forEach((c) => {
            const opcion = document.createElement('option');
            opcion.value = c.titulo;
            sugerencias.append(opcion);
        });
    } catch (e) {
        mostrarAviso(aviso, 'warning', 'No se pudo cargar el catálogo; solo podrás administrar las canciones que ya están en tu lista.');
    }

    document.getElementById('btnAgregarCancion').addEventListener('click', () => {
        const consulta = normalizar(campo.value);
        if (!consulta) {
            mostrarAviso(aviso, 'warning', 'Escribe el nombre de una canción.');
            return;
        }
        const encontrada = catalogo.find(c => normalizar(c.titulo) === consulta)
            || catalogo.find(c => normalizar(c.titulo).includes(consulta));
        if (!encontrada) {
            mostrarAviso(aviso, 'warning', `No encontramos "${campo.value.trim()}" en el catálogo.`);
            return;
        }
        if (agregarCancionAPlaylist(encontrada) === 'duplicada') {
            mostrarAviso(aviso, 'info', `"${encontrada.titulo}" ya está en tu playlist.`);
        } else {
            lista = leerPlaylist();
            mostrarAviso(aviso, 'success', `"${encontrada.titulo}" se agregó a tu playlist.`);
            campo.value = '';
            pintar();
        }
    });

    // Exportación simulada: no se envía ninguna petición real a Spotify
    document.getElementById('btnExportar').addEventListener('click', () => {
        const elegidas = lista.filter(p => p.seleccionada);
        if (elegidas.length === 0) {
            mostrarAviso(aviso, 'warning', 'Selecciona al menos una canción para exportar.');
            return;
        }
        const sesion = obtenerSesion();
        const registro = leerLS('vibestream_exportaciones', []);
        registro.push({ usuario: sesion ? sesion.user : 'anonimo', canciones: elegidas.length, fecha: new Date().toISOString() });
        guardarLS('vibestream_exportaciones', registro.slice(-50));

        document.getElementById('exDetalle').textContent = elegidas.length === 1
            ? 'Se exportó 1 canción (simulación).'
            : `Se exportaron ${elegidas.length} canciones (simulación).`;
        aviso.className = 'd-none';
        bootstrap.Modal.getOrCreateInstance(document.getElementById('exito')).show();
    });

    pintar();
}

// ===== 3g. Panel Admin: estado persistente en localStorage =====
const ADMIN_INICIAL = { limite: 680, errores: 2 };

function leerEstadoAdmin() {
    const guardado = leerLS('vibestream_admin', null);
    if (guardado && Number.isFinite(guardado.limite) && Number.isFinite(guardado.errores)) return guardado;
    return { ...ADMIN_INICIAL };
}

function pintarAdmin(estado) {
    document.getElementById('textoLimite').textContent = `${estado.limite.toLocaleString('en-US')} / 1,000 req`;
    document.getElementById('barraLimite').style.width = `${Math.min(100, estado.limite / 10)}%`;
    const contador = document.getElementById('contadorErrores');
    contador.textContent = `${estado.errores} ${estado.errores === 1 ? 'Incidente' : 'Incidentes'}`;
    contador.className = `h3 fw-bold mt-2 ${estado.errores > 0 ? 'text-warning' : 'text-success'}`;

    const exportaciones = leerLS('vibestream_exportaciones', []).length;
    const desc = document.getElementById('descExportaciones');
    if (desc) desc.textContent = `Exportación de playlist personalizada (${exportaciones} registrada${exportaciones === 1 ? '' : 's'} en este navegador)`;
}

function avisoAdmin(texto) {
    document.getElementById('textoAlertaAdmin').textContent = texto;
    document.getElementById('alertaAdmin').classList.remove('d-none');
}

function iniciarAdmin() {
    pintarAdmin(leerEstadoAdmin());
}

function renovarToken() {
    const estado = leerEstadoAdmin();
    estado.limite = 12;
    guardarLS('vibestream_admin', estado);
    pintarAdmin(estado);
    avisoAdmin('Token OAuth 2.0 renovado y contador de Rate Limit reiniciado.');
}

function limpiarErrores() {
    const estado = leerEstadoAdmin();
    estado.errores = 0;
    guardarLS('vibestream_admin', estado);
    pintarAdmin(estado);
    avisoAdmin('Historial de errores HTTP 429 limpiado correctamente.');
}

function restablecerAdmin() {
    const estado = { ...ADMIN_INICIAL };
    guardarLS('vibestream_admin', estado);
    pintarAdmin(estado);
    avisoAdmin('Datos de demostración restablecidos.');
}
