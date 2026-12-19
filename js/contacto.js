/* ==========================================================================
   contacto.js
   VALIDACIÓN PERSONALIZADA del formulario de contacto (contacto.html).
   - Los errores se muestran debajo de cada campo (no solo con alert).
   - Se valida al salir del campo (blur), mientras se corrige (input)
     y al enviar (submit).
   - Antes de enviar se pide confirmación con confirm().
   ========================================================================== */


function iniciarFormularioContacto() {
    // Arreglo de reglas: cada campo tiene su id, una función que lo valida y su mensaje
    const REGLAS = [
        {
            id: "nombre",
            validar: (valor) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{3,60}$/.test(valor),
            mensaje: "Escribe tu nombre completo (solo letras, mínimo 3)."
        },
        {
            id: "correo",
            validar: (valor) => /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(valor),
            mensaje: "Ingresa un correo válido, por ejemplo: nombre@gmail.com"
        },
        {
            id: "telefono",
            validar: (valor) => /^9\d{8}$/.test(valor),
            mensaje: "El celular debe tener 9 dígitos y empezar con 9."
        },
        {
            id: "servicio",
            validar: (valor) => valor !== "",
            mensaje: "Selecciona el servicio que te interesa."
        },
        {
            id: "mensaje",
            validar: (valor) => valor.length >= 15,
            mensaje: "Cuéntanos un poco más (mínimo 15 caracteres)."
        }
    ];

    const formulario = document.getElementById("form-contacto");
    const alertaError = document.getElementById("alerta-error");
    const alertaExito = document.getElementById("alerta-exito");
    const campoMensaje = document.getElementById("mensaje");
    const contadorMensaje = document.getElementById("contador-mensaje");
    const checkAcepto = document.getElementById("acepto");
    const LIMITE_CARACTERES = 300;

    // Marca un campo como válido o inválido y escribe el mensaje de error
    function marcarCampo(elemento, esValido, mensaje) {
        const contenedor = elemento.closest(".campo");
        const textoError = document.getElementById("error-" + elemento.id);

        contenedor.classList.toggle("invalido", !esValido);
        contenedor.classList.toggle("valido", esValido);
        elemento.setAttribute("aria-invalid", !esValido);
        textoError.textContent = esValido ? "" : mensaje;
    }

    // Valida un campo según su regla. Devuelve true o false.
    function validarCampo(regla) {
        const elemento = document.getElementById(regla.id);
        const valor = elemento.value.trim();
        const esValido = regla.validar(valor);
        marcarCampo(elemento, esValido, regla.mensaje);
        return esValido;
    }

    function validarAcepto() {
        const esValido = checkAcepto.checked;
        marcarCampo(checkAcepto, esValido, "Debes aceptar el uso de tus datos para poder responderte.");
        return esValido;
    }

    // Quita colores y mensajes de todos los campos
    function limpiarEstados() {
        formulario.querySelectorAll(".campo").forEach((campo) => campo.classList.remove("invalido", "valido"));
        formulario.querySelectorAll(".mensaje-error").forEach((texto) => (texto.textContent = ""));
        alertaError.hidden = true;
        contadorMensaje.textContent = "0 / " + LIMITE_CARACTERES;
        contadorMensaje.classList.remove("limite");
    }

    // Recorremos las reglas para asignar eventos a cada campo
    REGLAS.forEach((regla) => {
        const elemento = document.getElementById(regla.id);

        // EVENTO blur: al salir del campo se valida
        elemento.addEventListener("blur", () => validarCampo(regla));

        // EVENTO input: si el campo ya tenía error, se revalida mientras escribe
        elemento.addEventListener("input", () => {
            if (elemento.closest(".campo").classList.contains("invalido")) {
                validarCampo(regla);
            }
        });

        // El select usa el evento change
        elemento.addEventListener("change", () => validarCampo(regla));
    });

    checkAcepto.addEventListener("change", validarAcepto);

    // Contador de caracteres del mensaje
    campoMensaje.addEventListener("input", () => {
        const cantidad = campoMensaje.value.length;
        contadorMensaje.textContent = cantidad + " / " + LIMITE_CARACTERES;
        contadorMensaje.classList.toggle("limite", cantidad > LIMITE_CARACTERES - 30);
    });

    // EVENTO submit: validación completa antes de enviar
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault(); 
        alertaExito.hidden = true;

        let errores = 0;
        for (const regla of REGLAS) {
            if (!validarCampo(regla)) {
                errores++;
            }
        }
        if (!validarAcepto()) {
            errores++;
        }

        if (errores > 0) {
            alertaError.textContent = "⚠️ Revisa " + errores + (errores === 1 ? " campo marcado" : " campos marcados") + " en rojo.";
            alertaError.hidden = false;
            formulario.querySelector(".campo.invalido input, .campo.invalido select, .campo.invalido textarea").focus();
            console.warn("Formulario con " + errores + " error(es).");
            return;
        }

        alertaError.hidden = true;

        // CONFIRM: el usuario decide si envía o revisa otra vez
        const nombre = document.getElementById("nombre").value.trim();
        if (!confirm(nombre + ", ¿deseas enviar tu mensaje a Servicios Generales?")) {
            return;
        }

        // Datos que se enviarían a un servidor (por ahora se muestran en la consola)
        const selectServicio = document.getElementById("servicio");
        const datos = {
            nombre: nombre,
            correo: document.getElementById("correo").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            servicio: selectServicio.options[selectServicio.selectedIndex].text,
            mensaje: campoMensaje.value.trim()
        };
        console.table(datos);

        // Primero limpiamos el formulario (dispara el evento "reset") y luego mostramos el éxito
        formulario.reset();

        alertaExito.textContent = "✅ ¡Gracias, " + datos.nombre + "! Recibimos tu consulta sobre " +
                                  datos.servicio + ". Te responderemos a " + datos.correo + " en menos de 24 horas.";
        alertaExito.hidden = false;
        alertaExito.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    // Botón "Limpiar": también borra los mensajes de error
    formulario.addEventListener("reset", () => {
        limpiarEstados();
        alertaExito.hidden = true;
    });
}

iniciarFormularioContacto();
