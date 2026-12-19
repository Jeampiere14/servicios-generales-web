/* ==========================================================================
   datos.js
   "Base de datos" del sitio: arreglos de objetos con los productos,
   las sesiones de fotos y los cupones. Los demás archivos JS leen
   estos arreglos para generar tarjetas y calcular precios.
   ========================================================================== */

// Cada producto es un objeto con las mismas propiedades.
// "tienda" indica en qué página se muestra (ferreteria, cerrajeria o limpieza).
const PRODUCTOS = [
    // ---------- FERRETERÍA ----------
    { id: "F01", tienda: "ferreteria", categoria: "Herramientas", nombre: "Taladro inalámbrico Bosch", precio: 350, imagen: "img/ferreteria/taladro.webp", destacado: true },
    { id: "F02", tienda: "ferreteria", categoria: "Herramientas", nombre: "Martillo de acero", precio: 25, imagen: "img/ferreteria/martillo.webp", destacado: false },
    { id: "F03", tienda: "ferreteria", categoria: "Herramientas", nombre: "Llave ajustable Stanley", precio: 30, imagen: "img/ferreteria/llave-ajustable.webp", destacado: false },
    { id: "F04", tienda: "ferreteria", categoria: "Herramientas", nombre: "Juego de destornilladores", precio: 18, imagen: "img/ferreteria/destornillador.webp", destacado: false },
    { id: "F05", tienda: "ferreteria", categoria: "Eléctrico", nombre: "Cable eléctrico 10 m", precio: 15, imagen: "img/ferreteria/cable.webp", destacado: false },
    { id: "F06", tienda: "ferreteria", categoria: "Eléctrico", nombre: "Cinta aislante 3M", precio: 5, imagen: "img/ferreteria/cinta-aislante.webp", destacado: false },
    { id: "F07", tienda: "ferreteria", categoria: "Construcción", nombre: "Clavos de 2\" (1 kg)", precio: 8, imagen: "img/ferreteria/clavos.webp", destacado: false },
    { id: "F08", tienda: "ferreteria", categoria: "Construcción", nombre: "Pintura acrílica 1 galón", precio: 45, imagen: "img/ferreteria/pintura.webp", destacado: true },
    { id: "F09", tienda: "ferreteria", categoria: "Seguridad", nombre: "Guantes de seguridad", precio: 12, imagen: "img/ferreteria/guantes.webp", destacado: false },

    // ---------- CERRAJERÍA ----------
    { id: "C01", tienda: "cerrajeria", categoria: "Cerraduras", nombre: "Cerradura digital Yale", precio: 450, imagen: "img/cerrajeria/cerradura-digital.webp", destacado: true },
    { id: "C02", tienda: "cerrajeria", categoria: "Cerraduras", nombre: "Cerradura de sobreponer", precio: 40, imagen: "img/cerrajeria/cerradura-sobreponer.webp", destacado: false },
    { id: "C03", tienda: "cerrajeria", categoria: "Cerraduras", nombre: "Cerrojo de seguridad", precio: 28, imagen: "img/cerrajeria/cerrojo.webp", destacado: false },
    { id: "C04", tienda: "cerrajeria", categoria: "Cerraduras", nombre: "Manija para puerta", precio: 35, imagen: "img/cerrajeria/manija.webp", destacado: false },
    { id: "C05", tienda: "cerrajeria", categoria: "Candados", nombre: "Candado de combinación", precio: 35, imagen: "img/cerrajeria/candado.webp", destacado: false },
    { id: "C06", tienda: "cerrajeria", categoria: "Candados", nombre: "Pack de 4 candados", precio: 55, imagen: "img/cerrajeria/pack-candados.webp", destacado: false },
    { id: "C07", tienda: "cerrajeria", categoria: "Llaves", nombre: "Copia de llave simple", precio: 5, imagen: "img/cerrajeria/copia-llave.webp", destacado: false },
    { id: "C08", tienda: "cerrajeria", categoria: "Llaves", nombre: "Llave maestra decorativa", precio: 60, imagen: "img/cerrajeria/llave-maestra.webp", destacado: false },
    { id: "C09", tienda: "cerrajeria", categoria: "Llaves", nombre: "Llavero de cuero", precio: 12, imagen: "img/cerrajeria/llavero.webp", destacado: false },
    { id: "C10", tienda: "cerrajeria", categoria: "Servicios", nombre: "Kit de seguridad para el hogar", precio: 120, imagen: "img/cerrajeria/kit-seguridad.webp", destacado: false },
    { id: "C11", tienda: "cerrajeria", categoria: "Servicios", nombre: "Cambio de clave de cerradura", precio: 50, imagen: "img/cerrajeria/cambio-clave.webp", destacado: false },

    // ---------- LIMPIEZA ----------
    { id: "L01", tienda: "limpieza", categoria: "Limpieza", nombre: "Detergente líquido 1 L", precio: 9.9, imagen: "img/limpieza/detergente.webp", destacado: false },
    { id: "L02", tienda: "limpieza", categoria: "Limpieza", nombre: "Desinfectante multiuso", precio: 7.5, imagen: "img/limpieza/desinfectante.webp", destacado: true },
    { id: "L03", tienda: "limpieza", categoria: "Limpieza", nombre: "Lejía 1 L", precio: 4.8, imagen: "img/limpieza/lejia.webp", destacado: false }
];

// Tipos de sesión de Galaxia Fotos (precio por hora en soles)
const SESIONES_FOTO = [
    { id: "retrato", nombre: "Retrato", precioHora: 120 },
    { id: "pareja", nombre: "Sesión de pareja", precioHora: 150 },
    { id: "evento", nombre: "Evento social", precioHora: 200 },
    { id: "cosplay", nombre: "Cosplay", precioHora: 130 },
    { id: "comercial", nombre: "Fotografía comercial", precioHora: 180 }
];

// Cupones válidos para el carrito (descuento en porcentaje)
const CUPONES = [
    { codigo: "UTP22", descuento: 10 },
    { codigo: "GRUPO22", descuento: 15 }
];
