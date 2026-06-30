/**
 * LÓGICA INTERACTIVA AVANZADA - BOOKTOMATOES WITH EDIT & LOCALSTORAGE
 * Cumple con los requisitos de comentarios descriptivos y múltiples funciones de interactividad.
 */

document.addEventListener("DOMContentLoaded", () => {

    // 1. CAPTURA DE ELEMENTOS DEL DOM
    const inputTitulo = document.getElementById("inputTitulo");
    const inputAutor = document.getElementById("inputAutor");
    const inputDatoCurioso = document.getElementById("inputDatoCurioso");
    const selectPuntuacion = document.getElementById("selectPuntuacion");
    const inputResena = document.getElementById("inputResena");
    const inputPortada = document.getElementById("inputPortada");
    const btnAnadir = document.getElementById("btnAnadir");
    const tituloFormulario = document.getElementById("tituloFormulario");
    const contenedorGrid = document.getElementById("contenedorGrid");
    const totalGlobalSpan = document.getElementById("totalGlobal");
    const checkboxModo = document.getElementById("checkboxModo");

    // TABS DE NAVEGACIÓN
    const tabInventario = document.getElementById("tabInventario");
    const tabEstadisticas = document.getElementById("tabEstadisticas");
    const tabConfiguracion = document.getElementById("tabConfiguracion");
    const vistaInventario = document.getElementById("vistaInventario");
    const vistaEstadisticas = document.getElementById("vistaEstadisticas");
    const vistaConfiguracion = document.getElementById("vistaConfiguracion");

    // VARIABLES DE ESTADO LOGICO
    let misLibros = JSON.parse(localStorage.getItem("bd_libros")) || [];
    let indiceEdicion = null; // Guardará el índice del libro que estamos editando (null = modo creación)

    /**
     * FUNCIÓN 1: RENDERIZAR GALERÍA
     * Dibuja dinámicamente cada tarjeta inyectando el autor y los botones de edición/eliminación.
     */
    function mostrarGaleria() {
        contenedorGrid.innerHTML = "";

        misLibros.forEach((libro, indice) => {
            const estrellas = "⭐".repeat(libro.puntuacion);

            const tarjeta = document.createElement("article");
            tarjeta.classList.add("tarjeta-libro");

            tarjeta.innerHTML = `
                <img src="${libro.portada}" alt="Portada de ${libro.titulo}" class="portada-galeria">
                <div class="tarjeta-info">
                    <span class="badge-tomato">${libro.puntuacion >= 4 ? '🍅 Fresh' : '🤢 Rotten'}</span>
                    <h3>${libro.titulo}</h3>
                    <p class="autor-texto">✍️ <strong>Autor:</strong> ${libro.autor}</p>
                    <div class="estrellas-contenedor">${estrellas}</div>
                    <p class="resena-texto">"${libro.resena}"</p>
                    <p class="trivia-texto">💡 <strong>Curiosidades
                    :</strong> ${libro.datoCurioso}</p>
                    
                    <div class="tarjeta-botones">
                        <button class="btn-editar" onclick="cargarFormularioEdicion(${indice})">Editar</button>
                        <button class="btn-eliminar" onclick="eliminarLibro(${indice})">Eliminar</button>
                    </div>
                </div>
            `;
            contenedorGrid.appendChild(tarjeta);
        });

        totalGlobalSpan.textContent = misLibros.length;
    }

    /**
     * FUNCIÓN 2: PROCESAR FORMULARIO (CREAR O ACTUALIZAR)
     * Decide si guarda un nuevo registro o actualiza uno existente dependiendo de `indiceEdicion`.
     */
    function procesarFormulario() {
        const titulo = inputTitulo.value.trim();
        const autor = inputAutor.value.trim();
        const datoCurioso = inputDatoCurioso.value.trim();
        const puntuacion = parseInt(selectPuntuacion.value);
        const resena = inputResena.value.trim();
        const archivoImagen = inputPortada.files[0];

        // Validaciones generales obligatorias
        if (titulo === "" || autor === "" || resena === "" || datoCurioso === "") {
            alert("Por favor, rellene todos los campos de la crítica.");
            return;
        }

        // Si estamos creando y no subió imagen, cancelamos
        if (indiceEdicion === null && !archivoImagen) {
            alert("Por favor, suba una foto de portada desde su galería local.");
            return;
        }

        // Manejador secundario: Si se subió un nuevo archivo, se procesa con FileReader
        if (archivoImagen) {
            const lector = new FileReader();
            lector.onload = function (e) {
                guardarDatosEnBD(titulo, autor, datoCurioso, puntuacion, resena, e.target.result);
            };
            lector.readAsDataURL(archivoImagen);
        } else {
            // Si estamos editando y el usuario NO cambió la foto, conservamos la portada vieja
            const portadaExistente = misLibros[indiceEdicion].portada;
            guardarDatosEnBD(titulo, autor, datoCurioso, puntuacion, resena, portadaExistente);
        }
    }

    /**
     * FUNCIÓN AUXILIAR: PERSISTENCIA E INYECCIÓN DE DATOS
     */
    function guardarDatosEnBD(titulo, autor, datoCurioso, puntuacion, resena, portadaDataURI) {
        const libroEstructura = {
            titulo: titulo,
            autor: autor,
            datoCurioso: datoCurioso,
            puntuacion: puntuacion,
            resena: resena,
            portada: portadaDataURI
        };

        if (indiceEdicion === null) {
            // MODO CREACIÓN: Se añade un nuevo elemento al final del arreglo
            misLibros.push(libroEstructura);
        } else {
            // MODO EDICIÓN: Sobrescribimos el objeto en la posición exacta del índice
            misLibros[indiceEdicion] = libroEstructura;
            indiceEdicion = null; // Reiniciamos el estado lógico de edición

            // Reestablecemos el aspecto visual original del formulario
            btnAnadir.textContent = "Publicar Crítica";
            btnAnadir.style.backgroundColor = "var(--primary-color)";
            tituloFormulario.textContent = "Criticar un Nuevo Libro";
        }

        // Guardamos de forma persistente en LocalStorage
        localStorage.setItem("bd_libros", JSON.stringify(misLibros));

        // Sincronizamos la pantalla y limpiamos el formulario
        mostrarGaleria();
        limpiarFormulario();
    }

    /**
     * FUNCIÓN 3: CARGAR FORMULARIO PARA EDICIÓN
     * Sube los datos del libro seleccionado de vuelta a la sección de inputs.
     */
    window.cargarFormularioEdicion = (indice) => {
        const libro = misLibros[indice];

        // Seteamos el estado de edición al índice correspondiente
        indiceEdicion = indice;

        // Poblamos los campos de texto
        inputTitulo.value = libro.titulo;
        inputAutor.value = libro.autor;
        inputDatoCurioso.value = libro.datoCurioso;
        selectPuntuacion.value = libro.puntuacion;
        inputResena.value = libro.resena;

        // Cambiamos la interfaz del formulario para avisarle al usuario que está editando
        tituloFormulario.textContent = `📝 Editando: ${libro.titulo}`;
        btnAnadir.textContent = "Guardar Cambios";
        btnAnadir.style.backgroundColor = "#3498db"; // Azul Informativo para distinguir

        // Subimos el scroll suavemente para que el usuario visualice el formulario listo
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /**
     * FUNCIÓN 4: ELIMINAR REGISTRO
     */
    window.eliminarLibro = (indice) => {
        misLibros.splice(indice, 1);
        localStorage.setItem("bd_libros", JSON.stringify(misLibros));
        mostrarGaleria();
    };

    function limpiarFormulario() {
        inputTitulo.value = "";
        inputAutor.value = "";
        inputDatoCurioso.value = "";
        inputResena.value = "";
        inputPortada.value = "";
        selectPuntuacion.selectedIndex = 0;
    }

    // Modo Oscuro
    checkboxModo.addEventListener("change", () => {
        if (checkboxModo.checked) {
            document.body.classList.add("dark-mode");
        } else {
            document.body.classList.remove("dark-mode");
        }
    });

    // Control de Tabs de Navegación
    function limpiarVistas() {
        vistaInventario.classList.add("oculto"); vistaEstadisticas.classList.add("oculto"); vistaConfiguracion.classList.add("oculto");
        tabInventario.classList.remove("active"); tabEstadisticas.classList.remove("active"); tabConfiguracion.classList.remove("active");
    }
    tabInventario.addEventListener("click", (e) => { e.preventDefault(); limpiarVistas(); vistaInventario.classList.remove("oculto"); tabInventario.classList.add("active"); });
    tabEstadisticas.addEventListener("click", (e) => { e.preventDefault(); limpiarVistas(); vistaEstadisticas.classList.remove("oculto"); tabEstadisticas.classList.add("active"); });
    tabConfiguracion.addEventListener("click", (e) => { e.preventDefault(); limpiarVistas(); vistaConfiguracion.classList.remove("oculto"); tabConfiguracion.classList.add("active"); });

    // Inicio Automático
    mostrarGaleria();
    btnAnadir.addEventListener("click", procesarFormulario);
});