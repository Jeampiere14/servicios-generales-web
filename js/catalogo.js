/* ==========================================================================
   catalogo.js
   Catálogo de productos con FILTRO por categoría y BUSCADOR.
   Se usa en: ferreteria.html, cerrajeria.html y limpieza-internet.html.
   La misma función sirve para las tres tiendas gracias al atributo
   data-tienda del contenedor (#catalogo).
   ========================================================================== */

function iniciarCatalogo() {
    const contenedor = document.getElementById("catalogo");
    const zonaFiltros = document.getElementById("filtros");
    const buscador = document.getElementById("buscador");
    const resultado = document.getElementById("resultado-catalogo");

    // 1. Leemos qué tienda es (atributo data-tienda del HTML)
    const tienda = contenedor.dataset.tienda;

    // 2. Nos quedamos solo con los productos de esta tienda
    const productosTienda = PRODUCTOS.filter((producto) => producto.tienda === tienda);

    // Estado actual del filtro
    let categoriaActual = "Todos";
    let textoBuscado = "";

    // 3. Armamos la lista de categorías SIN repetir, recorriendo el arreglo
    const categorias = ["Todos"];
    for (const producto of productosTienda) {
        if (!categorias.includes(producto.categoria)) {
            categorias.push(producto.categoria);
        }
    }

    // 4. Creamos un botón (chip) por cada categoría.
    //    Si solo hay una categoría, no tiene sentido mostrar filtros.
    if (categorias.length > 2) {
        categorias.forEach((categoria) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "chip";
            chip.textContent = categoria;
            chip.dataset.categoria = categoria;
            if (categoria === categoriaActual) {
                chip.classList.add("activo");
            }
            zonaFiltros.appendChild(chip);
        });
    }

    // 5. Dibuja las tarjetas que cumplen el filtro y la búsqueda
    function pintarProductos() {
        const visibles = productosTienda.filter((producto) => {
            const coincideCategoria = categoriaActual === "Todos" || producto.categoria === categoriaActual;
            const coincideTexto = producto.nombre.toLowerCase().includes(textoBuscado);
            return coincideCategoria && coincideTexto;
        });

        contenedor.replaceChildren(); // vacía el contenedor

        // Si no hay resultados, el texto buscado se muestra con textContent (nunca como HTML)
        if (visibles.length === 0) {
            contenedor.appendChild(crearElemento("p", "mensaje-vacio",
                "😕 No encontramos productos con \"" + textoBuscado + "\". Prueba con otra palabra."));
        }

        // Bucle: una tarjeta por cada producto visible
        visibles.forEach((producto) => {
            const tarjeta = crearElemento("article", "tarjeta-producto");

            if (producto.destacado) {
                tarjeta.appendChild(crearElemento("span", "insignia", "⭐ Destacado"));
            }

            const imagen = crearElemento("img");
            imagen.setAttribute("src", producto.imagen);
            imagen.setAttribute("alt", producto.nombre);
            imagen.setAttribute("width", "200");
            imagen.setAttribute("height", "200");
            imagen.setAttribute("loading", "lazy");

            const boton = crearElemento("button", "btn btn-primario btn-agregar", "+ Agregar");
            boton.type = "button";
            boton.dataset.id = producto.id;

            const pie = crearElemento("div", "producto-pie");
            pie.append(crearElemento("span", "precio", formatearSoles(producto.precio)), boton);

            tarjeta.append(imagen,
                crearElemento("span", "producto-categoria", producto.categoria),
                crearElemento("h3", "", producto.nombre),
                pie);
            contenedor.appendChild(tarjeta);
        });

        resultado.textContent = "Mostrando " + visibles.length + " de " + productosTienda.length + " productos";
    }

    // 6. EVENTO click en los chips de categoría (delegación de eventos)
    zonaFiltros.addEventListener("click", (evento) => {
        const chip = evento.target.closest(".chip");
        if (!chip) {
            return;
        }
        categoriaActual = chip.dataset.categoria;

        // Solo el chip elegido queda con la clase "activo"
        zonaFiltros.querySelectorAll(".chip").forEach((boton) => boton.classList.remove("activo"));
        chip.classList.add("activo");

        pintarProductos();
    });

    // 7. EVENTO input: filtra mientras el usuario escribe
    buscador.addEventListener("input", () => {
        textoBuscado = buscador.value.trim().toLowerCase();
        pintarProductos();
    });

    // 8. EVENTO click en "+ Agregar": busca el producto por su id y lo manda al carrito
    contenedor.addEventListener("click", (evento) => {
        const boton = evento.target.closest(".btn-agregar");
        if (boton) {
            const producto = PRODUCTOS.find((p) => p.id === boton.dataset.id);
            agregarAlCarrito(producto); // función de main.js
        }
    });

    pintarProductos();
}

iniciarCatalogo();
