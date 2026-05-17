const contenidoPregunta =
    document.getElementById('contenidoPregunta');

const btnAnterior =
    document.getElementById('btnAnterior');

const btnSiguiente =
    document.getElementById('btnSiguiente');

const resultadoFinal =
    document.getElementById('resultadoFinal');


// ======================================
// ESTADO GLOBAL
// ======================================

let preguntas = [];

let preguntaActual = 0;

// Guardaremos respuestas así:
// respuestas[0] = 2
let respuestasUsuario = [];


// ======================================
// OBTENER PREGUNTAS
// ======================================

async function cargarPreguntas() {

    try {

        const response = await fetch('/api/preguntas');

        preguntas = await response.json();

        preguntas.sort(() => Math.random() - 0.5);

        if (preguntas.length === 0) {

            contenidoPregunta.innerHTML = `
        <p class="text-center text-xl">
          No hay preguntas disponibles
        </p>
      `;

            return;

        }

        renderPregunta();

    } catch (error) {

        console.error(error);

    }

}


// ======================================
// RENDERIZAR PREGUNTA
// ======================================

function renderPregunta() {

    const pregunta = preguntas[preguntaActual];

    contenidoPregunta.innerHTML = `
  
    <div>

      <p class="text-lg font-bold mb-4">
        Pregunta ${preguntaActual + 1}
        de ${preguntas.length}
      </p>

      <img
        src="${pregunta.ruta_imagen}"
        class="w-full max-h-[500px] object-contain rounded border mb-6"
      >

      <div class="space-y-3">

        ${pregunta.opciones.map((opcion, index) => `
          
          <label
            class="block border p-4 rounded cursor-pointer hover:bg-gray-100"
          >

            <input
              type="radio"
              name="respuesta"
              value="${index}"
              class="mr-3"
              ${respuestasUsuario[preguntaActual] == index ? 'checked' : ''}
            >

            ${opcion}

          </label>

        `).join('')}

      </div>

    </div>

  `;

    actualizarBotones();

    escucharOpciones();

}


// ======================================
// ESCUCHAR OPCIONES
// ======================================

function escucharOpciones() {

    const radios =
        document.querySelectorAll(
            'input[name="respuesta"]'
        );

    radios.forEach(radio => {

        radio.addEventListener(
            'change',
            (e) => {

                respuestasUsuario[preguntaActual] =
                    Number(e.target.value);

            }
        );

    });

}


// ======================================
// BOTONES
// ======================================

function actualizarBotones() {

    btnAnterior.disabled =
        preguntaActual === 0;

    if (
        preguntaActual === preguntas.length - 1
    ) {

        btnSiguiente.textContent =
            'Finalizar';

    } else {

        btnSiguiente.textContent =
            'Siguiente';

    }

}


// ======================================
// SIGUIENTE
// ======================================

btnSiguiente.addEventListener(
    'click',
    () => {

        // Última pregunta
        if (
            preguntaActual === preguntas.length - 1
        ) {

            finalizarExamen();

            return;

        }

        preguntaActual++;

        renderPregunta();

    }
);


// ======================================
// ANTERIOR
// ======================================

btnAnterior.addEventListener(
    'click',
    () => {

        if (preguntaActual > 0) {

            preguntaActual--;

            renderPregunta();

        }

    }
);


// ======================================
// FINALIZAR EXAMEN
// ======================================

function finalizarExamen() {

    let correctas = 0;

    let erroresHTML = '';

    preguntas.forEach((pregunta, index) => {

        const respuestaUsuario =
            respuestasUsuario[index];

        const correcta =
            pregunta.respuesta_correcta;

        // Correcta
        if (respuestaUsuario === correcta) {

            correctas++;

        } else {

            erroresHTML += `
      
        <div class="bg-white p-5 rounded-xl shadow mb-8">

          <h2 class="text-xl font-bold mb-4">
            Pregunta ${index + 1}
          </h2>

          <img
            src="${pregunta.ruta_imagen}"
            class="w-full max-h-[400px] object-contain rounded border mb-4"
          >

          <p class="text-red-600 font-bold mb-2">
            ❌ Tu respuesta:
            ${respuestaUsuario !== undefined
                    ? pregunta.opciones[respuestaUsuario]
                    : 'No respondida'
                }
          </p>

          <p class="text-green-600 font-bold">
            ✅ Correcta:
            ${pregunta.opciones[correcta]}
          </p>

        </div>

      `;

        }

    });


    // Puntaje
    const porcentaje =
        Math.round(
            (correctas / preguntas.length) * 100
        );


    // Mostrar resultados
    resultadoFinal.innerHTML = `
  
    <div class="bg-white p-6 rounded-xl shadow mb-8">

      <h2 class="text-3xl font-bold mb-4 text-center">
        Resultado Final
      </h2>

      <p class="text-2xl text-center mb-2">
        ${correctas} / ${preguntas.length}
      </p>

      <p class="text-4xl font-bold text-center">
        ${porcentaje}%
      </p>

      <div class="flex justify-center mt-5">

        <button
          id="btnReintentar"
          class="bg-blue-600 text-white px-6 py-3 rounded text-lg font-bold"
        >
          🔄 Volver a intentar
        </button>

      </div>

    </div>

    <div>

      <h2 class="text-2xl font-bold mb-5">
        Preguntas incorrectas
      </h2>

      ${erroresHTML || `
        <div class="bg-green-100 p-5 rounded">
          🎉 ¡Perfecto! No tuviste errores.
        </div>
      `}

    </div>

  `;


    // Ocultar simulador
    document.querySelector('.max-w-3xl')
        .style.display = 'none';


    // BOTÓN REINTENTAR
    document.getElementById('btnReintentar')
        .addEventListener('click', () => {

            // Reiniciar variables
            preguntaActual = 0;

            respuestasUsuario = [];

            resultadoFinal.innerHTML = '';

            // Mezclar preguntas opcionalmente
            preguntas.sort(() => Math.random() - 0.5);

            // Mostrar simulador otra vez
            document.querySelector('.max-w-3xl')
                .style.display = 'block';

            // Renderizar primera pregunta
            renderPregunta();

        });

}


// ======================================
// INICIAR
// ======================================

cargarPreguntas();