/* ==========================================================================
   main.js
   Funciones COMUNES a todas las páginas:
     1. Utilidades (formato de soles, guardar datos, aviso flotante)
     2. Menú móvil (hamburguesa)
     3. Cambio de tema claro / oscuro
     4. Carrito de compras (cálculo en tiempo real + prompt, confirm, alert)
     5. Acordeón de preguntas frecuentes
     6. Estado de atención "Abierto / Cerrado"
     7. Animación al hacer scroll
   ========================================================================== */


/* ---------- 1. UTILIDADES ---------- */

// Convierte un número en texto con formato de soles: 12.5 -> "S/ 12.50"
function formatearSoles(monto) {
    return "S/ " + monto.toFixed(2);
}

// Crea una etiqueta HTML con su clase y su texto.
function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) {
        elemento.className = clase;
    }
    if (texto !== undefined) {
        elemento.textContent = texto;
    }
    return elemento;
}

// Lee un dato guardado en el navegador (localStorage).
function leerGuardado(clave, valorPorDefecto) {
    try {
        const texto = localStorage.getItem(clave);
        return texto === null ? valorPorDefecto : JSON.parse(texto);
    } catch (error) {
        return valorPorDefecto;
    }
}

// Guarda un dato en el navegador para que no se pierda al cambiar de página.
function guardarDato(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        console.warn("No se pudo guardar en localStorage:", error.message);
    }
}

// Muestra un mensaje flotante (toast) durante 2.5 segundos.
let temporizadorAviso;
function mostrarAviso(texto) {
    const aviso = document.getElementById("aviso");
    aviso.textContent = texto;
    aviso.classList.add("visible");

    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2500);
}


/* ---------- 2. MENÚ MÓVIL ---------- */
function iniciarMenuMovil() {
    const botonMenu = document.getElementById("btn-menu");
    const menu = document.getElementById("menu-principal");

    botonMenu.addEventListener("click", () => {
        // toggle agrega la clase si no está y la quita si ya está
        const estaAbierto = menu.classList.toggle("abierto");
        botonMenu.setAttribute("aria-expanded", estaAbierto);
        botonMenu.textContent = estaAbierto ? "✕" : "☰";
    });

    // Al elegir una opción del menú, este se cierra
    const enlaces = menu.querySelectorAll("a");
    enlaces.forEach((enlace) => {
        enlace.addEventListener("click", () => {
            menu.classList.remove("abierto");
            botonMenu.setAttribute("aria-expanded", "false");
            botonMenu.textContent = "☰";
        });
    });
}


/* ---------- 3. TEMA CLARO / OSCURO ---------- */
function iniciarTema() {
    const botonTema = document.getElementById("btn-tema");
    const raiz = document.documentElement; // la etiqueta <html>

    // Si el usuario eligió oscuro antes, lo aplicamos al cargar
    if (leerGuardado("tema", "claro") === "oscuro") {
        raiz.classList.add("tema-oscuro");
    }
    actualizarIconoTema();

    botonTema.addEventListener("click", () => {
        raiz.classList.toggle("tema-oscuro");
        const esOscuro = raiz.classList.contains("tema-oscuro");
        guardarDato("tema", esOscuro ? "oscuro" : "claro");
        actualizarIconoTema();
    });

    function actualizarIconoTema() {
        const esOscuro = raiz.classList.contains("tema-oscuro");
        botonTema.textContent = esOscuro ? "☀️" : "🌙";
        botonTema.setAttribute("title", esOscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
    }
}


/* ---------- 4. CARRITO DE COMPRAS ---------- */

// Estado del carrito: se recupera de localStorage para mantenerlo entre páginas
let carrito = leerGuardado("carrito", []);        
let descuentoCupon = leerGuardado("descuento", 0); 

// Agrega un producto. Si ya estaba en el carrito, solo suma 1 a la cantidad.
// La usan catalogo.js y cotizador.js
function agregarAlCarrito(producto) {
    const existente = carrito.find((item) => item.id === producto.id);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1
        });
    }

    actualizarCarrito();
    mostrarAviso("✔ " + producto.nombre + " agregado al carrito");

    // Pequeña animación en el contador
    const contador = document.getElementById("contador-carrito");
    contador.classList.remove("rebote");
    void contador.offsetWidth; // reinicia la animación
    contador.classList.add("rebote");
}

// Suma o resta unidades. Si llega a 0, el producto se elimina.
function cambiarCantidad(id, cambio) {
    const item = carrito.find((producto) => producto.id === id);
    if (!item) {
        return;
    }

    item.cantidad += cambio;
    if (item.cantidad <= 0) {
        carrito = carrito.filter((producto) => producto.id !== id);
    }
    actualizarCarrito();
}

// Recorre el arreglo del carrito y calcula los totales
function calcularTotales() {
    let subtotal = 0;
    let unidades = 0;

    for (const item of carrito) {
        subtotal += item.precio * item.cantidad;
        unidades += item.cantidad;
    }

    const descuento = subtotal * (descuentoCupon / 100);
    const total = subtotal - descuento;

    return { subtotal, descuento, total, unidades };
}

// Guarda el carrito y vuelve a dibujarlo en pantalla
function actualizarCarrito() {
    guardarDato("carrito", carrito);
    guardarDato("descuento", descuentoCupon);
    pintarCarrito();
}

// Dibuja la lista de productos y los totales dentro del panel lateral
function pintarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const totales = calcularTotales();

    // Contador del ícono 🛒
    document.getElementById("contador-carrito").textContent = totales.unidades;

    // Lista de productos: primero se vacía y luego se crea una fila por producto
    lista.replaceChildren();
    if (carrito.length === 0) {
        const vacio = crearElemento("li", "carrito-vacio", "Tu carrito está vacío. ¡Agrega productos o cotizaciones!");
        vacio.prepend(crearElemento("span", "", "🛒"));
        lista.appendChild(vacio);
    } else {
        carrito.forEach((item) => {
            const fila = crearElemento("li", "item-carrito");

            const imagen = crearElemento("img");
            imagen.setAttribute("src", item.imagen);
            imagen.setAttribute("alt", item.nombre);

            const info = crearElemento("div");
            info.appendChild(crearElemento("h3", "", item.nombre));
            info.appendChild(crearElemento("p", "",
                formatearSoles(item.precio) + " x " + item.cantidad + " = " + formatearSoles(item.precio * item.cantidad)));

            const cantidad = crearElemento("div", "cantidad");
            cantidad.appendChild(crearBotonCantidad(item.id, -1, "−"));
            cantidad.appendChild(crearElemento("span", "", item.cantidad));
            cantidad.appendChild(crearBotonCantidad(item.id, 1, "+"));

            fila.append(imagen, info, cantidad);
            lista.appendChild(fila);
        });
    }

    // Totales
    document.getElementById("carrito-subtotal").textContent = formatearSoles(totales.subtotal);
    document.getElementById("carrito-descuento").textContent = "- " + formatearSoles(totales.descuento);
    document.getElementById("carrito-total").textContent = formatearSoles(totales.total);
    document.getElementById("carrito-texto-descuento").textContent =
        descuentoCupon > 0 ? "Descuento cupón (" + descuentoCupon + " %)" : "Descuento";

    // Si el carrito está vacío, se desactivan los botones
    const vacio = carrito.length === 0;
    document.getElementById("btn-vaciar").disabled = vacio;
    document.getElementById("btn-finalizar").disabled = vacio;
    document.getElementById("btn-cupon").disabled = vacio;
}

// Botón + o − de cada fila del carrito
function crearBotonCantidad(id, cambio, simbolo) {
    const boton = crearElemento("button", "", simbolo);
    boton.type = "button";
    boton.dataset.id = id;
    boton.dataset.cambio = cambio;
    boton.setAttribute("aria-label", cambio > 0 ? "Agregar uno" : "Quitar uno");
    return boton;
}

function abrirCarrito() {
    document.getElementById("carrito").classList.add("abierto");
    document.getElementById("fondo-oscuro").classList.add("visible");
    document.body.classList.add("sin-scroll");
}

function cerrarCarrito() {
    document.getElementById("carrito").classList.remove("abierto");
    document.getElementById("fondo-oscuro").classList.remove("visible");
    document.body.classList.remove("sin-scroll");
}

// PROMPT: pide el código del cupón al usuario
function aplicarCupon() {
    const respuesta = prompt("Ingresa tu código de descuento (por ejemplo: UTP22):");

    if (respuesta === null || respuesta.trim() === "") {
        return; // el usuario canceló o no escribió nada
    }

    const codigo = respuesta.trim().toUpperCase();
    const cupon = CUPONES.find((c) => c.codigo === codigo);

    if (cupon) {
        descuentoCupon = cupon.descuento;
        actualizarCarrito();
        mostrarAviso("🏷️ Cupón " + codigo + " aplicado: " + cupon.descuento + " % de descuento");
    } else {
        alert("El cupón \"" + codigo + "\" no es válido. Prueba con UTP22.");
    }
}

// CONFIRM: pregunta antes de borrar todo el carrito
function vaciarCarrito() {
    const seguro = confirm("¿Seguro que deseas vaciar el carrito? Se eliminarán todos los productos.");
    if (seguro) {
        carrito = [];
        descuentoCupon = 0;
        actualizarCarrito();
        mostrarAviso("🗑️ Carrito vaciado");
    }
}

// CONFIRM + ALERT: confirma el pedido y muestra el número de pedido
function finalizarPedido() {
    const totales = calcularTotales();
    const mensaje = "Vas a confirmar un pedido de " + totales.unidades + " producto(s) por " +
                    formatearSoles(totales.total) + ".\n\n¿Deseas continuar?";

    if (confirm(mensaje)) {
        const numeroPedido = "G22-" + String(Date.now()).slice(-5);
        console.table(carrito); // depuración: muestra el pedido en la consola
        alert("¡Gracias por tu compra! 🎉\nTu número de pedido es " + numeroPedido +
              ".\nTe llamaremos para coordinar el pago y la entrega.");
        carrito = [];
        descuentoCupon = 0;
        actualizarCarrito();
        cerrarCarrito();
    }
}

function iniciarCarrito() {
    document.getElementById("btn-carrito").addEventListener("click", abrirCarrito);
    document.getElementById("btn-cerrar-carrito").addEventListener("click", cerrarCarrito);
    document.getElementById("fondo-oscuro").addEventListener("click", cerrarCarrito);
    document.getElementById("btn-cupon").addEventListener("click", aplicarCupon);
    document.getElementById("btn-vaciar").addEventListener("click", vaciarCarrito);
    document.getElementById("btn-finalizar").addEventListener("click", finalizarPedido);

    // Delegación de eventos: un solo "click" para todos los botones + y −
    document.getElementById("lista-carrito").addEventListener("click", (evento) => {
        const boton = evento.target.closest("button[data-id]");
        if (boton) {
            cambiarCantidad(boton.dataset.id, Number(boton.dataset.cambio));
        }
    });

    // Tecla Esc cierra el carrito
    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            cerrarCarrito();
        }
    });

    pintarCarrito();
}


/* ---------- 5. ACORDEÓN DE PREGUNTAS FRECUENTES ---------- */
function iniciarAcordeon() {
    const botones = document.querySelectorAll(".acordeon-boton");

    botones.forEach((boton) => {
        boton.addEventListener("click", () => {
            const item = boton.closest(".acordeon-item");
            const estaAbierto = item.classList.toggle("abierto");
            boton.setAttribute("aria-expanded", estaAbierto);
        });
    });
}


/* ---------- 6. ESTADO DE ATENCIÓN (ABIERTO / CERRADO) ---------- */
function iniciarEstadoAtencion() {
    const estado = document.getElementById("estado-atencion");
    if (!estado) {
        return; // esta página no muestra el estado
    }

    const ahora = new Date();
    const dia = ahora.getDay();     // 0 = domingo, 1 = lunes ... 6 = sábado
    const hora = ahora.getHours() + ahora.getMinutes() / 60;
    let abierto = false;

    // Estructura condicional según el horario de la tienda
    if (dia >= 1 && dia <= 5) {
        abierto = hora >= 8 && hora < 20;        // lunes a viernes 8:00 - 20:00
    } else if (dia === 6) {
        abierto = hora >= 9 && hora < 18;        // sábado 9:00 - 18:00
    } else {
        abierto = false;                         // domingo cerrado
    }

    estado.textContent = abierto ? "Abierto ahora" : "Cerrado en este momento";
    estado.classList.add(abierto ? "abierto" : "cerrado");

    // Resalta en la tabla la fila que corresponde al día de hoy
    const filas = document.querySelectorAll("#tabla-horarios tbody tr");
    filas.forEach((fila) => {
        const rango = fila.dataset.dia.split("-").map(Number); // "1-5" -> [1, 5]
        const desde = rango[0];
        const hasta = rango.length > 1 ? rango[1] : rango[0];
        if (dia >= desde && dia <= hasta) {
            fila.classList.add("hoy");
        }
    });
}


/* ---------- 7. ANIMACIÓN AL HACER SCROLL ---------- */
function iniciarAnimacionScroll() {
    const elementos = document.querySelectorAll(".revelar");

    function revisarElementos() {
        const altoPantalla = window.innerHeight;
        elementos.forEach((elemento) => {
            const posicion = elemento.getBoundingClientRect().top;
            if (posicion < altoPantalla - 60) {
                elemento.classList.add("visible");
            }
        });
    }

    window.addEventListener("scroll", revisarElementos);
    revisarElementos(); // revisa también al cargar la página
}


/* ---------- INICIO: se ejecuta en todas las páginas ---------- */
iniciarMenuMovil();
iniciarTema();
iniciarCarrito();
iniciarAcordeon();
iniciarEstadoAtencion();
iniciarAnimacionScroll();
document.getElementById("anio").textContent = new Date().getFullYear();

console.info("✔ Servicios Generales G22: sitio cargado correctamente.");
