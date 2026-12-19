/* ==========================================================================
   cotizador.js
   CÁLCULOS EN TIEMPO REAL:
     A) Cotizador de sesiones de fotos  (fotografia.html)
     B) Calculadora de la cabina de internet (limpieza-internet.html)
   Cada función revisa primero si su formulario existe en la página.
   ========================================================================== */


/* ---------- A) COTIZADOR DE SESIONES DE FOTOS ---------- */
function iniciarCotizadorFoto() {
    const formulario = document.getElementById("form-foto");
    if (!formulario) {
        return; // no estamos en fotografia.html
    }

    const selectTipo = document.getElementById("tipo-sesion");
    const rangoHoras = document.getElementById("horas-sesion");
    const textoHoras = document.getElementById("valor-horas");
    const extras = document.querySelectorAll(".extra-foto");
    const detalle = document.getElementById("detalle-foto");
    const totalTexto = document.getElementById("total-foto");
    const nota = document.getElementById("nota-foto");
    const botonReservar = document.getElementById("btn-reservar-foto");

    const HORAS_PARA_DESCUENTO = 4;
    const PORCENTAJE_DESCUENTO = 10;
    let cotizacionActual = null; // se guarda para enviarla al carrito

    // Llenamos el <select> recorriendo el arreglo SESIONES_FOTO (datos.js)
    for (const sesion of SESIONES_FOTO) {
        const opcion = document.createElement("option");
        opcion.value = sesion.id;
        opcion.textContent = sesion.nombre + " - S/ " + sesion.precioHora + " por hora";
        selectTipo.appendChild(opcion);
    }

    function calcular() {
        const sesion = SESIONES_FOTO.find((s) => s.id === selectTipo.value);
        const horas = Number(rangoHoras.value);

        textoHoras.textContent = horas + (horas === 1 ? " hora" : " horas");

        // Precio base = precio por hora x horas
        let subtotal = sesion.precioHora * horas;
        detalle.replaceChildren(); // vacía el resumen antes de volver a llenarlo
        agregarLinea(detalle, sesion.nombre + " (" + horas + " h x S/ " + sesion.precioHora + ")", subtotal);
        const nombresExtras = [];

        // Sumamos los extras marcados
        extras.forEach((check) => {
            if (check.checked) {
                const precioExtra = Number(check.dataset.precio);
                subtotal += precioExtra;
                nombresExtras.push(check.value);
                agregarLinea(detalle, check.value, precioExtra);
            }
        });

        // Condicional: descuento desde 4 horas
        let descuento = 0;
        if (horas >= HORAS_PARA_DESCUENTO) {
            descuento = subtotal * PORCENTAJE_DESCUENTO / 100;
            agregarLinea(detalle, "Descuento " + PORCENTAJE_DESCUENTO + " %", -descuento, "descuento");
            nota.textContent = "🎉 ¡Genial! Tienes " + PORCENTAJE_DESCUENTO + " % de descuento por reservar " + horas + " horas.";
        } else {
            const faltan = HORAS_PARA_DESCUENTO - horas;
            nota.textContent = "Agrega " + faltan + " hora(s) más y obtén " + PORCENTAJE_DESCUENTO + " % de descuento.";
        }

        const total = subtotal - descuento;
        animarTotal(totalTexto, formatearSoles(total));

        // Guardamos la cotización con un id único según lo elegido
        const textoExtras = nombresExtras.length > 0 ? " + " + nombresExtras.join(", ") : "";
        cotizacionActual = {
            id: "FOTO-" + sesion.id + "-" + horas + "-" + nombresExtras.length + textoExtras,
            nombre: "Sesión " + sesion.nombre + " (" + horas + " h)" + textoExtras,
            precio: total,
            imagen: "img/fotografia/logo.webp"
        };
    }

    // EVENTOS: "input" para el deslizador y "change" para select y checkboxes
    formulario.addEventListener("input", calcular);
    formulario.addEventListener("change", calcular);
    formulario.addEventListener("submit", (evento) => evento.preventDefault()); // Enter no recarga la página

    botonReservar.addEventListener("click", () => agregarAlCarrito(cotizacionActual));

    calcular(); // primer cálculo al cargar la página
}


/* ---------- B) CALCULADORA DE LA CABINA DE INTERNET ---------- */
function iniciarCalculadoraCabina() {
    const formulario = document.getElementById("form-cabina");
    if (!formulario) {
        return; // no estamos en limpieza-internet.html
    }

    const campos = document.querySelectorAll(".campo-cabina");
    const detalle = document.getElementById("detalle-cabina");
    const totalTexto = document.getElementById("total-cabina");
    const nota = document.getElementById("nota-cabina");
    const botonAgregar = document.getElementById("btn-agregar-cabina");

    let cotizacionActual = null;

    function calcular() {
        let total = 0;
        const partes = [];
        detalle.replaceChildren();

        // Recorremos cada campo: cantidad x precio (el precio está en data-precio)
        campos.forEach((campo) => {
            let cantidad = Number(campo.value);

            // Validación: no se aceptan negativos, decimales ni textos
            if (campo.value === "" || cantidad < 0 || !Number.isInteger(cantidad)) {
                campo.classList.add("invalido");
                cantidad = 0;
            } else {
                campo.classList.remove("invalido");
            }

            if (cantidad > 0) {
                const precio = Number(campo.dataset.precio);
                const importe = cantidad * precio;
                total += importe;
                partes.push(cantidad + " " + campo.dataset.nombre.toLowerCase());
                agregarLinea(detalle, campo.dataset.nombre + ": " + cantidad + " x S/ " + precio.toFixed(2), importe);
            }
        });

        animarTotal(totalTexto, formatearSoles(total));

        if (total > 0) {
            botonAgregar.disabled = false;
            nota.textContent = "Puedes pagarlo al usar la cabina o agregarlo a tu pedido.";
            cotizacionActual = {
                id: "CABINA-" + partes.join("-"),
                nombre: "Cabina: " + partes.join(", "),
                precio: total,
                imagen: "img/limpieza/cabina.webp"
            };
        } else {
            botonAgregar.disabled = true;
            nota.textContent = "Ingresa al menos una cantidad.";
            cotizacionActual = null;
        }
    }

    formulario.addEventListener("input", calcular);
    formulario.addEventListener("submit", (evento) => evento.preventDefault()); // Enter no recarga la página

    botonAgregar.addEventListener("click", () => {
        if (cotizacionActual) {
            agregarAlCarrito(cotizacionActual);
            formulario.reset(); // limpia los campos
            calcular();
        }
    });

    calcular();
}


/* Agrega una fila "concepto ........ monto" al resumen de la cotización */
function agregarLinea(lista, concepto, monto, clase) {
    const fila = crearElemento("li", clase);
    const textoMonto = monto < 0 ? "- " + formatearSoles(-monto) : formatearSoles(monto);
    fila.append(crearElemento("span", "", concepto), crearElemento("span", "", textoMonto));
    lista.appendChild(fila);
}

/* Cambia el texto del total con una pequeña animación */
function animarTotal(elemento, texto) {
    if (elemento.textContent !== texto) {
        elemento.textContent = texto;
        elemento.classList.remove("cambio");
        void elemento.offsetWidth; // reinicia la animación CSS
        elemento.classList.add("cambio");
    }
}

iniciarCotizadorFoto();
iniciarCalculadoraCabina();
