const fases = [
    { ns: "verde",    eo: "rojo",     duracion: 4 }, // Fase 0: Avanza Norte-Sur
    { ns: "amarillo", eo: "rojo",     duracion: 2 }, // Fase 1: Frenado Norte-Sur
    { ns: "rojo",     eo: "rojo",     duracion: 2 }, // Fase 2: Vaciado de seguridad (Todos en Rojo)
    { ns: "rojo",     eo: "verde",    duracion: 4 }, // Fase 3: Avanza Este-Oeste
    { ns: "rojo",     eo: "amarillo", duracion: 2 }, // Fase 4: Frenado Este-Oeste
    { ns: "rojo",     eo: "rojo",     duracion: 2 }  // Fase 5: Vaciado de seguridad (Todos en Rojo)
];

//Estado inicial del sistema al arrancar
let faseActual = 0;       //Apunta a la Fase 0 del arreglo
let tiempoRestante = fases[faseActual].duracion; //Carga los segundos de esa fase inicial (4s)
let modo = "AUTOMATICO";  //Modos de control: AUTOMATICO, EMERGENCIA, PRIORIDAD_NS, PRIORIDAD_EO

//Variables dedicadas a la sub-lógica de parpadeo en Emergencia
let ciclosEmergencia = 0;
let luzEncendida = false;

//El reloj ejecuta la función procesarReloj cada 1000ms (1 segundo) de forma asíncrona
setInterval(procesarReloj, 1000);

function procesarReloj() {
    // Control de seguridad por hardware simulado: si hay conflicto, interrumpe el flujo
    if (modo !== "EMERGENCIA") {
        verificarSeguridadAnticolision();
    }

    if (modo === "AUTOMATICO") {
        tiempoRestante--; //Restamos un segundo en cada ciclo
        if (tiempoRestante <= 0) {
            // CORRECCIÓN 1: Avanzamos la fase usando tu aritmética modular antes de reasignar el tiempo
            faseActual = (faseActual + 1) % fases.length;            
            tiempoRestante = fases[faseActual].duracion; //Asignamos el tiempo de la nueva fase
            registrarLog(`Cambio de fase: N-S: ${fases[faseActual].ns.toUpperCase()} | E-O: ${fases[faseActual].eo.toUpperCase()}`);
        }
        //Enviamos al front los colores que dicta el arreglo para la fase activa
        actualizarInterfaz(fases[faseActual].ns, fases[faseActual].eo);
    } else if (modo === "EMERGENCIA") {
        ciclosEmergencia++; //Cuenta 1, 2, 3, 4, 5 segundos
        luzEncendida = !luzEncendida; 
        let estadoLuz = luzEncendida ? "rojo" : "apagado";
        actualizarInterfaz(estadoLuz, estadoLuz);
        //Muestra el conteo decreciente real (5, 4, 3, 2, 1, 0)
        document.getElementById("contador").textContent = 5 - ciclosEmergencia;
        if (ciclosEmergencia >= 5) { //Se detiene exactamente a los 5 segundos
            registrarLog("Fin de emergencia. Restableciendo el cruce de forma automática.");
            modoAutomatico(); 
        }
    } else if (modo === "PRIORIDAD_NS" || modo === "PRIORIDAD_EO") {
        tiempoRestante--;
        if (tiempoRestante <= 0) {
            //Evaluamos cuál prioridad se solicitó para posicionar la fase exacta
            faseActual = (modo === "PRIORIDAD_NS") ? 0 : 3; 
            modo = "AUTOMATICO"; //Devolvemos el control al flujo de tiempo ordinario
            document.getElementById("modo-actual").textContent = "Modo: AUTOMATICO";
            tiempoRestante = fases[faseActual].duracion;
            registrarLog("Prioridad establecida exitosamente tras vaciado seguro.");
        } else {
            actualizarInterfaz("rojo", "rojo"); //Forzamos un bloqueo preventivo en el cruce mientras pasa el tiempo
        }
    }
}

function actualizarInterfaz(estadoNS, estadoEO) {
    //Si no estamos en medio de una emergencia, actualizamos el segundero central
    if (modo !== "EMERGENCIA") {
        document.getElementById("contador").textContent = tiempoRestante;
    }
    //Reiniciamos los estilos de los 6 bloques a su clase gris base (bg-secondary)
    const identificadores = ["ns-rojo", "ns-amarillo", "ns-verde", "eo-rojo", "eo-amarillo", "eo-verde"];
    identificadores.forEach(id => {
        document.getElementById(id).className = "p-3 border rounded bg-secondary text-white small";
    });
    //Diccionario de equivalencias para mapear los nombres de los estados con las clases Bootstrap
    const mapeoColores = { 
        rojo: "bg-danger text-white", 
        amarillo: "bg-warning text-dark", 
        verde: "bg-success text-white" 
    };
    //Pintamos el semáforo Norte-Sur si el estado actual demanda iluminación
    if (estadoNS !== "apagado") {
        document.getElementById(`ns-${estadoNS}`).className = `p-3 border rounded ${mapeoColores[estadoNS]} small`;
        document.getElementById("txt-ns").textContent = estadoNS.toUpperCase();
    } else {
        document.getElementById("txt-ns").textContent = "ALERTA";
    }

    // Pintamos el semáforo Este-Oeste si el estado actual demanda iluminación
    if (estadoEO !== "apagado") {
        document.getElementById(`eo-${estadoEO}`).className = `p-3 border rounded ${mapeoColores[estadoEO]} small`;
        document.getElementById("txt-eo").textContent = estadoEO.toUpperCase();
    } else {
        document.getElementById("txt-eo").textContent = "ALERTA";
    }
}

function verificarSeguridadAnticolision() {
    //Leemos las clases reales aplicadas en el DOM para verificar fallas concurrentes
    let nsVerdeActivo = document.getElementById("ns-verde").classList.contains("bg-success");
    let eoVerdeActivo = document.getElementById("eo-verde").classList.contains("bg-success");
    if (nsVerdeActivo && eoVerdeActivo) {
        registrarLog("CRÍTICO: Conflicto detectado (Ambos verdes). Activando protocolo de emergencia.");
        forzarEmergencia();
    }
}
function modoAutomatico() {
    modo = "AUTOMATICO";
    faseActual = 0;
    tiempoRestante = fases[faseActual].duracion;
    document.getElementById("modo-actual").textContent = "Modo: AUTOMATICO";
    registrarLog("Modo Automático Inicializado.");
}

// CORRECCIÓN 2: Se cambió segundosEmergencia por ciclosEmergencia para que coincida con tu variable de arriba
function forzarEmergencia() {
    modo = "EMERGENCIA";
    ciclosEmergencia = 0; 
    luzEncendida = false;
    document.getElementById("modo-actual").textContent = "Modo: EMERGENCY";
    registrarLog("Alerta: Estado de emergencia forzado por el usuario.");
}

function forzarPrioridad(cruce) {
    modo = `PRIORIDAD_${cruce}`;
    tiempoRestante = 2; //Forzamos 2s de vaciado preventivo según la regla del enunciado
    document.getElementById("modo-actual").textContent = `Modo: PRIORIDAD ${cruce}`;
    registrarLog(`Solicitud de prioridad para ${cruce}. Forzando 'Todos en rojo' por seguridad.`);
}

function registrarLog(mensaje) {
    const tiempo = new Date().toTimeString().split(' ')[0]; //Extrae el formato HH:MM:SS
    const panelLog = document.getElementById("log");
    //Inyectamos el nuevo div al principio del contenedor para mantener el orden cronológico invertivo
    panelLog.innerHTML = `<div><strong>[${tiempo}]</strong> ${mensaje}</div>` + panelLog.innerHTML;
}

function limpiarLog() {
    document.getElementById("log").innerHTML = "<div>[Sistema] Historial limpio.</div>";
}

//Inicialización visual obligatoria en la primera carga
actualizarInterfaz(fases[faseActual].ns, fases[faseActual].eo);


