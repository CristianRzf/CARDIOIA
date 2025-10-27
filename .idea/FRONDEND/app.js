/**
 * app.js
 * Script principal para CardioIA
 *
 * Este script se ejecuta en todas las páginas, pero solo activa
 * la lógica correspondiente a la página actual.
 */

// Espera a que todo el contenido HTML esté cargado antes de ejecutar el script.
document.addEventListener('DOMContentLoaded', () => {

    /**
     * LÓGICA PARA: evaluacion.html
     * Maneja el consentimiento y el envío del formulario.
     */
    const consentScreen = document.getElementById('consent-screen');
    const formScreen = document.getElementById('form-screen');
    
    // Si estamos en la página de evaluación...
    if (consentScreen && formScreen) {
        
        // 1. Lógica del Consentimiento
        const acceptButton = document.getElementById('btn-acepto');
        const declineButton = document.getElementById('btn-no-acepto');

        acceptButton.addEventListener('click', () => {
            // Oculta el consentimiento
            consentScreen.style.display = 'none';
            // Muestra el formulario
            formScreen.style.display = 'block';
        });

        declineButton.addEventListener('click', () => {
            // Si no acepta, lo enviamos de vuelta al inicio.
            window.location.href = 'index.html';
        });

        // 2. Lógica del Formulario
        const riskForm = document.getElementById('risk-form');
        riskForm.addEventListener('submit', (event) => {
            // Previene que el formulario se envíe de la forma tradicional (reargando la página)
            event.preventDefault();

            // Deshabilitamos el botón para evitar envíos múltiples
            const submitButton = riskForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'CALCULANDO...';

            // Obtenemos todos los datos del formulario
            const formData = new FormData(riskForm);
            const data = Object.fromEntries(formData.entries());
            
            // --- SIMULACIÓN DE API (BACKEND) ---
            // En un proyecto real, aquí harías: fetch('/api/v1/predict', { ... })
            // Por ahora, simulamos una respuesta.
            console.log("Datos enviados a la API (simulada):", data);
            
            mockApiCall(data)
                .then(resultado => {
                    // Guardamos el resultado en 'sessionStorage' para pasarlo a la otra página.
                    sessionStorage.setItem('cardioResult', JSON.stringify(resultado));
                    
                    // Redirigimos al usuario a la página de resultados.
                    window.location.href = 'resultado.html';
                })
                .catch(error => {
                    console.error("Error en la simulación:", error);
                    alert("Hubo un error al procesar la solicitud. Intente de nuevo.");
                    submitButton.disabled = false;
                    submitButton.textContent = 'CALCULAR RIESGO';
                });
        });
    }


    /**
     * LÓGICA PARA: resultado.html
     * Muestra los datos guardados de la evaluación.
     */
    const factorsList = document.getElementById('factors-list');

    // Si estamos en la página de resultados...
    if (factorsList) {
        // Obtenemos los datos que guardamos en 'sessionStorage'
        const resultDataString = sessionStorage.getItem('cardioResult');
        
        // Si no hay datos (ej: el usuario entró a la URL directo), lo mandamos a la página de evaluación.
        if (!resultDataString) {
            window.location.href = 'evaluacion.html';
            return;
        }

        const results = JSON.parse(resultDataString);

        // 1. Obtenemos los "ganchos" (elementos HTML)
        const resultLevelEl = document.getElementById('result-level');
        const progressBarEl = document.getElementById('progress-bar');
        const percentageEl = document.getElementById('percentage');

        // 2. Llenamos los datos
        resultLevelEl.textContent = results.nivel; // "Alto"
        percentageEl.textContent = results.probabilidad + '%'; // "80%"
        
        // Forzamos un pequeño retraso para que la animación de la barra se vea
        setTimeout(() => {
            progressBarEl.style.width = results.probabilidad + '%';
        }, 100);

        // 3. Creamos la lista de factores dinámicamente
        results.factores.forEach(factor => {
            const li = document.createElement('li');
            li.textContent = factor;
            factorsList.appendChild(li);
        });

        // (Opcional) Limpiamos los datos para que no queden guardados
        // sessionStorage.removeItem('cardioResult');
    }
});


/**
 * ==========================================================
 * FUNCIÓN DE SIMULACIÓN (MOCK API)
 * ==========================================================
 * Finge ser el Backend (FastAPI) y devuelve un resultado
 * basado en los bocetos después de 2 segundos.
 */
function mockApiCall(formData) {
    console.log("Iniciando llamada simulada...");

    return new Promise((resolve) => {
        // Simulamos un retraso de red de 2 segundos
        setTimeout(() => {
            
            // Esta es la respuesta simulada que coincide con tu boceto de resultados
            const mockResponse = {
                probabilidad: 80,
                nivel: "Alto",
                factores: [
                    "Angina inducida por ejercicio",
                    "Depresión del segmento ST inducida por ejercicio",
                    "Pendiente del segmento ST",
                    "Número de vasos principales coloreados por fluoroscopia",
                    "Talasemia",
                    "Diagnóstico de enfermedad cardíaca" // Este parece un factor extraño, pero lo incluyo del boceto
                ]
            };
            
            console.log("Respuesta simulada:", mockResponse);
            resolve(mockResponse);
            
        }, 2000);
    });
}