//Objeto que almacena las zonas horarias de cada ciudad
const ciudades = {
    ny: "America/New_York",
    londres: "Europe/London",
    madrid: "Europe/Madrid",
    tokio: "Asia/Tokyo",
    sidney: "Australia/Sydney",
    local: undefined
};

function actualizar(){
    //Obtiene la fecha y hora actual del sistema
    let ahora = new Date();
    //Recorre cada ciudad dentro del objeto ciudades
    for (let idCiudad in ciudades){
        //Crea un formateador internacional para cada ciudad
        let formateador = new Intl.DateTimeFormat("es-ES", {
            //Zona horaria correspondiente
            timeZone: ciudades[idCiudad],
            //Formato de hora
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            //Formato 24 horas
            hour12: false,
            //Mostrar nombre del día
            weekday: "long",
            //Ciclo horario de 24 horas
            hourCycle: "h23"
        });

        //Divide la fecha en partes individuales
        let partes = formateador.formatToParts(ahora);
        //Obtiene el nombre del día
        let diaTexto = partes.find(parte => parte.type === 'weekday').value;
        //Obtiene la hora
        let hora = partes.find(parte => parte.type === 'hour').value;
        //Obtiene los minutos
        let minuto = partes.find(parte => parte.type === 'minute').value;
        //Obtiene los segundos
        let segundo = partes.find(parte => parte.type === 'second').value;
        //Construye el texto completo de la hora
        let horaTexto = `${hora}:${minuto}:${segundo}`;
        //Convierte la hora a número entero
        let horaInt = parseInt(hora, 10);
        //Variable que indica si es fin de semana
        let esFinDeSemana = false;
        //Si el día es sábado o domingo
        if (
            diaTexto.toLowerCase() === "sábado" ||
            diaTexto.toLowerCase() === "domingo"
        ){
            esFinDeSemana = true;
        }
        //Variable para mostrar estado visual
        let indicadorVisual = "";
        if (esFinDeSemana) {
            indicadorVisual = "Fin de semana";

        }
        else if (horaInt >= 6 && horaInt < 22) {
            indicadorVisual = "Día laboral";

        }
        else {

            indicadorVisual = "Noche laboral";
        }

        //Actualiza la hora en pantalla
        document.getElementById("hora-" + idCiudad).textContent = horaTexto;
        //Actualiza el estado visual
        document.getElementById("estado-" + idCiudad).textContent = indicadorVisual;
        //Actualiza el día de la semana
        document.getElementById("dia-" + idCiudad).textContent = diaTexto;
        //Tokio no usa horario de verano
        if (idCiudad === "tokio") {
            document.getElementById("dst-" + idCiudad).textContent = "Sin DST";

        } else {
            //Fecha de enero del año actual
            const enero = new Date(ahora.getFullYear(), 0, 1);
            //Opciones para mostrar sigla horaria
            const opciones = { timeZoneName: "short" };
            //Si la ciudad tiene zona horaria
            if (ciudades[idCiudad]) {
                //Se agrega la zona horaria
                opciones.timeZone = ciudades[idCiudad];
            }
            //Obtiene formato de enero
            const formatoEnero = enero.toLocaleString("en-US", opciones);
            //Obtiene la sigla horaria de enero
            const siglaEnero = formatoEnero.split(" ").pop();
            //Obtiene formato actual
            const formatoAhora = ahora.toLocaleString("en-US", opciones);
            //Obtiene sigla horaria actual
            const siglaAhora = formatoAhora.split(" ").pop();
            //Si la sigla cambió, DST está activo
            if (siglaAhora !== siglaEnero) {
                document.getElementById("dst-" + idCiudad).textContent ="DST Activo";
            } else {
                //Horario estándar
                document.getElementById("dst-" + idCiudad).textContent =
                    "Estándar";
            }
        }
    }

    // Verifica si la función comparar existe
    if (typeof comparar === "function") {
        //Ejecuta comparación automática
        comparar();
    }
}

function comparar() {
    //Obtiene el primer selector
    const selector1 = document.getElementById("ciudad1");
    //Obtiene el segundo selector
    const selector2 = document.getElementById("ciudad2");
    //Si alguno no existe, detiene la función
    if (!selector1 || !selector2){
        return;
    } 

    //Obtiene el ID de la primera ciudad directamente del valor del selector ("ny", "londres", etc.)
    const id1 = selector1.value;
    //Obtiene el ID de la segunda ciudad directamente del valor del selector
    const id2 = selector2.value;
    //Obtiene el nombre visible de la primera ciudad
    const nombre1 =
        selector1.options[selector1.selectedIndex].text;
    //Obtiene el nombre visible de la segunda ciudad
    const nombre2 =
        selector2.options[selector2.selectedIndex].text;
    //Fecha actual
    const ahora = new Date();
    //Tiempo absoluto de la primera ciudad
    const tiempo1 = new Date(ahora.toLocaleString("en-US", {timeZone: ciudades[id1]})).getTime();
    //Tiempo absoluto de la segunda ciudad
    const tiempo2 = new Date(ahora.toLocaleString("en-US", {timeZone: ciudades[id2]})).getTime();
    //Diferencia en horas calculada y redondeada
    const diferencia = Math.round((tiempo2 - tiempo1) / (1000 * 60 * 60));
    //Día abreviado de la ciudad 1
    const dia1 = ahora.toLocaleDateString("es-ES", {timeZone: ciudades[id1],weekday: "short"});
    //Día abreviado de la ciudad 2
    const dia2 = ahora.toLocaleDateString("es-ES", {timeZone: ciudades[id2],weekday: "short"});

    //Variable para almacenar el mensaje de la diferencia horaria
    let mensajeDiferencia = "";
    //Si ambas tienen la misma hora
    if (diferencia === 0) {
        mensajeDiferencia =`${nombre1} y ${nombre2} están en la misma hora.`;
    } else if (diferencia > 0) {//Si ciudad 2 está adelantada
        mensajeDiferencia =`${nombre2} está ${diferencia} horas por delante de ${nombre1}.`;
    }else {//Si ciudad 1 está adelantada
        mensajeDiferencia =`${nombre1} está ${Math.abs(diferencia)} horas por delante de ${nombre2}.`;
    }
    //Muestra el resultado en pantalla
    document.getElementById("res-diferencia").textContent =mensajeDiferencia;
    //Si ambas ciudades están en el mismo día
    if (dia1 === dia2) {
        document.getElementById("res-calendario").textContent = "Ambas ciudades comparten el mismo día calendario.";
    } else {
        //Si están en días diferentes
        document.getElementById("res-calendario").textContent = "No están en el mismo día (una ciudad ya cruzó la medianoche).";
    }
    //Si tienen la misma hora
    if (diferencia === 0) {
        //Indica que celebran al mismo tiempo
        document.getElementById("res-anonuevo").textContent = "Reciben el Año Nuevo al mismo tiempo.";
    } else {
        //Variable para almacenar la ciudad que va adelantada
        let primero;
        //Si la diferencia es mayor a cero, la ciudad 2 va primero
        if (diferencia > 0) {
            primero = nombre2;
        } else {
            //De lo contrario, la ciudad 1 va primero
            primero = nombre1;
        }
        //Muestra qué ciudad festeja primero en pantalla
        document.getElementById("res-anonuevo").textContent = `${primero} celebrará primero el Año Nuevo.`;
    }
}
//Ejecuta la función inmediatamente
actualizar();
//Actualiza cada segundo
setInterval(actualizar, 1000);       

