const form = document.getElementById('formPregunta');

const contenedorOpciones =
    document.getElementById('contenedorOpciones');

const btnAgregarOpcion =
    document.getElementById('btnAgregarOpcion');

const imagenInput =
    document.getElementById('imagen');

const preview =
    document.getElementById('preview');

const mensaje =
    document.getElementById('mensaje');


// ====================================
// CONTADOR DE OPCIONES
// ====================================

let cantidadOpciones = 0;


// ====================================
// AGREGAR OPCIÓN
// ====================================

function agregarOpcion(valor = '') {

    const index = cantidadOpciones;

    const div = document.createElement('div');

    div.className =
        'flex items-center gap-3';

    div.innerHTML = `
  
    <input
      type="radio"
      name="respuestaCorrecta"
      value="${index}"
      required
    >

    <input
      type="text"
      class="opcion flex-1 border p-2 rounded"
      placeholder="Texto de la opción"
      value="${valor}"
      required
    >

    <button
      type="button"
      class="eliminar bg-red-500 text-white px-3 py-2 rounded"
    >
      X
    </button>

  `;

    // Botón eliminar
    div.querySelector('.eliminar')
        .addEventListener('click', () => {

            div.remove();

        });

    contenedorOpciones.appendChild(div);

    cantidadOpciones++;

}


// ====================================
// OPCIONES INICIALES
// ====================================

agregarOpcion();
agregarOpcion();


// ====================================
// BOTÓN AGREGAR OPCIÓN
// ====================================

btnAgregarOpcion.addEventListener(
    'click',
    () => {

        agregarOpcion();

    }
);


// ====================================
// PREVIEW DE IMAGEN
// ====================================

imagenInput.addEventListener(
    'change',
    (e) => {

        const file = e.target.files[0];

        if (!file) return;

        preview.src = URL.createObjectURL(file);

        preview.classList.remove('hidden');

    }
);


// ====================================
// ENVIAR FORMULARIO
// ====================================

form.addEventListener(
    'submit',
    async (e) => {

        e.preventDefault();

        try {

            // Obtener imagen
            const imagen =
                imagenInput.files[0];

            // Obtener opciones
            const opcionesInputs =
                document.querySelectorAll('.opcion');

            const opciones = [];

            opcionesInputs.forEach(input => {

                opciones.push(input.value);

            });

            // Obtener respuesta correcta
            const respuestaCorrecta =
                document.querySelector(
                    'input[name="respuestaCorrecta"]:checked'
                );

            if (!respuestaCorrecta) {

                alert('Seleccione la respuesta correcta');

                return;

            }

            // FormData
            const formData = new FormData();

            formData.append('imagen', imagen);

            formData.append(
                'opciones',
                JSON.stringify(opciones)
            );

            formData.append(
                'respuesta_correcta',
                respuestaCorrecta.value
            );


            // Enviar al backend
            const response = await fetch(
                '/api/preguntas',
                {
                    method: 'POST',
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.error);

            }

            mensaje.textContent =
                '✅ Pregunta guardada correctamente';

            mensaje.className =
                'mt-5 text-center font-semibold text-green-600';


            // Reiniciar form
            form.reset();

            preview.classList.add('hidden');

            contenedorOpciones.innerHTML = '';

            cantidadOpciones = 0;

            agregarOpcion();
            agregarOpcion();

        } catch (error) {

            console.error(error);

            mensaje.textContent =
                '❌ Error al guardar';

            mensaje.className =
                'mt-5 text-center font-semibold text-red-600';

        }

    }
);