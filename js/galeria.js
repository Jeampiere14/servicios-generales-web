/* ==========================================================================
   galeria.js
   Ventana MODAL de la galería de Galaxia Fotos (fotografia.html).
   - Clic en una foto: se abre en grande.
   - Botones ‹ › o flechas del teclado: foto anterior / siguiente.
   - Botón ✕, tecla Esc o clic en el fondo: se cierra.
   ========================================================================== */

function iniciarGaleria() {
    const fotos = document.querySelectorAll("#galeria-fotos .foto");
    const modal = document.getElementById("modal-galeria");
    const imagenModal = document.getElementById("modal-imagen");
    const tituloModal = document.getElementById("modal-titulo");
    const contadorModal = document.getElementById("modal-contador");

    let indiceActual = 0;

    // Muestra en el modal la foto que está en la posición "indice"
    function mostrarFoto(indice) {
        indiceActual = indice;
        const imagen = fotos[indice].querySelector("img");

        // Copiamos los atributos src y alt de la miniatura a la imagen grande
        imagenModal.setAttribute("src", imagen.getAttribute("src"));
        imagenModal.setAttribute("alt", imagen.getAttribute("alt"));
        tituloModal.textContent = imagen.getAttribute("alt");
        contadorModal.textContent = (indice + 1) + " / " + fotos.length;
    }

    function abrirModal(indice) {
        mostrarFoto(indice);
        modal.classList.add("abierto");
        document.body.classList.add("sin-scroll");
    }

    function cerrarModal() {
        modal.classList.remove("abierto");
        document.body.classList.remove("sin-scroll");
    }

    // paso = 1 (siguiente) o -1 (anterior).
    // El operador % (módulo) hace que después de la última foto vuelva a la primera.
    function moverFoto(paso) {
        const nuevoIndice = (indiceActual + paso + fotos.length) % fotos.length;
        mostrarFoto(nuevoIndice);
    }

    // Un evento click por cada foto de la galería
    fotos.forEach((foto, indice) => {
        foto.addEventListener("click", () => abrirModal(indice));
    });

    document.getElementById("modal-cerrar").addEventListener("click", cerrarModal);
    document.getElementById("modal-siguiente").addEventListener("click", () => moverFoto(1));
    document.getElementById("modal-anterior").addEventListener("click", () => moverFoto(-1));

    // Clic en el fondo oscuro (fuera de la foto) también cierra
    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) {
            cerrarModal();
        }
    });

    // Evento de teclado: solo actúa si el modal está abierto
    document.addEventListener("keydown", (evento) => {
        if (!modal.classList.contains("abierto")) {
            return;
        }
        if (evento.key === "Escape") {
            cerrarModal();
        } else if (evento.key === "ArrowRight") {
            moverFoto(1);
        } else if (evento.key === "ArrowLeft") {
            moverFoto(-1);
        }
    });
}

iniciarGaleria();
