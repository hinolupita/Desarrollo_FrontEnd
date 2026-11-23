// ===== Usuarios y roles =====
// rol 'Oyente'  -> dashboard.html (y index, explorador, playlist)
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

// Candado de cada página: rolRequerido = 'Oyente' o 'Administrador'
function verificarAcceso(rolRequerido) {
    const sesion = obtenerSesion();

    if (!sesion) {
        window.location.replace('login.html');
    } else if (sesion.rol !== rolRequerido) {
        // Rol incorrecto: lo regresamos a la página que le corresponde
        window.location.replace(sesion.url);
    } else {
        const navUser = document.getElementById('nombreUsuarioNav');
        if (navUser) {
            navUser.textContent = `🎧 ${sesion.nombre} (${sesion.rol})`;
        }

        const saludo = document.getElementById('saludoUsuario');
        if (saludo) {
            saludo.textContent = `¡Hola de nuevo, ${sesion.nombre}!`;
        }
    }
}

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

function resaltarArtistas() {
    const tarjetas = document.querySelectorAll('.tarjeta-artista');
    tarjetas.forEach((tarjeta) => {
        tarjeta.classList.toggle('resaltado');
    });
}
