const base = [
    { user: 'jonathan', pass: '123', nombre: 'Jonathan', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'belen', pass: '123', nombre: 'Belén', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'oyente', pass: '123', nombre: 'Usuario Spotify', rol: 'Oyente', url: 'dashboard.html' },
    { user: 'admin', pass: '123', nombre: 'Administrador API', rol: 'Administrador', url: 'admin.html' }
];

function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim().toLowerCase();
    const inputPass = document.getElementById('inputPass').value.trim();
    const errorMsg = document.getElementById('errorLogin');
    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.pass === inputPass
    );

    if (usuarioAutenticado) {
        sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
        window.location.href = usuarioAutenticado.url;
    } else {
        errorMsg.classList.remove('d-none');
    }
}

function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));

    if (!sesion) {
        window.location.href = 'index.html';
    } else if (sesion.rol !== rolRequerido) {
        window.location.href = sesion.url;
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

function resaltarArtistas() {
    const tarjetas = document.querySelectorAll('.tarjeta-artista');
    tarjetas.forEach((tarjeta) => {
        tarjeta.classList.toggle('resaltado');
    });
}


const catalogoMusica = [
            { id: 1, titulo: 'Monaco', artista: 'Bad Bunny', genero: 'Urbano', duracion: '4:27', img: 'https://placehold.co/300x300/191414/1DB954?text=Monaco' },
            { id: 2, titulo: 'Cruel Summer', artista: 'Taylor Swift', genero: 'Pop', duracion: '2:58', img: 'https://placehold.co/300x300/191414/1DB954?text=Cruel+Summer' },
            { id: 3, titulo: 'Du Hast', artista: 'Rammstein', genero: 'Rock', duracion: '3:54', img: 'https://placehold.co/300x300/191414/1DB954?text=Du+Hast' },
            { id: 4, titulo: 'God’s Plan', artista: 'Drake', genero: 'Hip-Hop', duracion: '3:18', img: 'https://placehold.co/300x300/191414/1DB954?text=Gods+Plan' },
            { id: 5, titulo: 'Blinding Lights', artista: 'The Weeknd', genero: 'Pop', duracion: '3:20', img: 'https://placehold.co/300x300/191414/1DB954?text=Blinding+Lights' },
            { id: 6, titulo: 'Titi Me Preguntó', artista: 'Bad Bunny', genero: 'Urbano', duracion: '4:03', img: 'https://placehold.co/300x300/191414/1DB954?text=Titi+Me+Pregunto' }
        ];

        document.addEventListener('DOMContentLoaded', () => {
            verificarAcceso('Oyente');
            renderizarCanciones(catalogoMusica);
        });

        function renderizarCanciones(lista) {
            const contenedor = document.getElementById('contenedorCanciones');
            let html = '';
            lista.forEach(c => {
                html += `
                    <div class="col-12 col-sm-6 col-lg-4">
                        <div class="card bg-black text-white border-secondary h-100">
                            <img src="${c.img}" class="card-img-top" alt="${c.titulo}" style="height: 180px; object-fit: cover;">
                            <div class="card-body d-flex flex-column justify-content-between">
                                <div>
                                    <span class="badge bg-success text-dark mb-2">${c.genero}</span>
                                    <h5 class="card-title fw-bold mb-1">${c.titulo}</h5>
                                    <p class="card-text text-secondary small">${c.artista} • ${c.duracion}</p>
                                </div>
                                <div class="d-flex gap-2 mt-3">
                                    <button class="btn btn-outline-success btn-sm w-50" onclick="abrirPreview('${c.titulo}', '${c.artista}')">▶ Preview 30s</button>
                                    <button class="btn btn-success btn-sm w-50 fw-bold" onclick="agregarAPlaylist(${c.id})">+ Playlist</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            contenedor.innerHTML = html || '<p class="text-secondary">No se encontraron canciones con ese filtro.</p>';
        }

        function filtrarMusica() {
            const texto = document.getElementById('inputBuscar').value.toLowerCase();
            const genero = document.getElementById('selectGenero').value;

            const filtradas = catalogoMusica.filter(c => {
                const coincideTexto = c.titulo.toLowerCase().includes(texto) || c.artista.toLowerCase().includes(texto);
                const coincideGenero = (genero === 'Todos') || (c.genero === genero);
                return coincideTexto && coincideGenero;
            });
            renderizarCanciones(filtradas);
        }

        function abrirPreview(titulo, artista) {
            document.getElementById('previewTitulo').textContent = titulo;
            document.getElementById('previewArtista').textContent = artista;
            const modal = new bootstrap.Modal(document.getElementById('modalPreview'));
            modal.show();
        }

        function agregarAPlaylist(id) {
            const cancion = catalogoMusica.find(c => c.id === id);
            let guardadas = JSON.parse(localStorage.getItem('playlistVibe')) || [];
            if (!guardadas.find(item => item.id === id)) {
                guardadas.push(cancion);
                localStorage.setItem('playlistVibe', JSON.stringify(guardadas));
            }
            alert(`"${cancion.titulo}" agregada a tu creador de Playlists.`);
        }