//Saldo inicial del usuario en el cajero
let saldo = 2000;
//Arreglo donde se almacenan las últimas transacciones
let historial = [];
//Referencia al elemento HTML donde se muestran mensajes de error o advertencia
let mensaje = document.getElementById("mensaje-alerta");

function depositar() {
    //Captura el valor ingresado en el input "monto"
    let monto = parseFloat(document.getElementById("monto").value);
    //Validación: si no es un número válido o está vacío
    if (isNaN(monto)) {
        mensaje.textContent = "Por favor, ingrese un monto válido.";
        return; // Detiene la ejecución si hay error
    }
    //Validación de reglas de negocio
    if (monto <= 0) {
        mensaje.textContent = "El valor debe ser positivo.";
        return;
    }
    //Si pasa las validaciones, se realiza el depósito
    saldo += monto;
    //Mostrar mensaje de éxito
    mensaje.textContent = `Deposito exitoso: +${monto}`;
    //Actualizar saldo en pantalla
    document.getElementById("saldo").textContent = saldo;
    //Limpiar el input
    document.getElementById("monto").value = "";
    //Ocultar mensaje después de 3 segundos
    setTimeout(function () {
        mensaje.textContent = "";
    }, 3000);
    //Registrar la transacción en el historial
    agregarHistorial("DEPÓSITO", monto);
}

function retirar() {
    //Captura el valor ingresado
    let monto = parseFloat(document.getElementById("monto").value);
    //Validación de número válido
    if (isNaN(monto)) {
        mensaje.textContent = "Por favor, ingrese un monto válido.";
        return;
    }
    //Validación de monto positivo
    if (monto <= 0) {
        mensaje.textContent = "El valor debe ser positivo.";
        return;
    }
    //Validación de saldo suficiente
    if (monto > saldo) {
        mensaje.textContent = `Saldo insuficiente. Tu saldo actual es: $${saldo}`;
        return;
    }
    //Realizar retiro
    saldo -= monto;
    //Mostrar mensaje de éxito
    mensaje.textContent = `Retiro exitoso: -${monto}`;
    //Actualizar saldo en pantalla
    document.getElementById("saldo").textContent = saldo;
    //Limpiar input
    document.getElementById("monto").value = "";
    //Ocultar mensaje después de 3 segundos
    setTimeout(function () {
       mensaje.textContent = "";
    }, 3000);
    //Registrar en historial
    agregarHistorial("RETIRO", monto);
}
function agregarHistorial(tipo, monto) {
    //Obtener fecha y hora actual del sistema
    let ahora = new Date();
    //Extraer solo la hora en formato HH:MM:SS
    let horaFormateada = ahora.toTimeString().split(' ')[0];
    //Definir signo según el tipo de operación
    let signo = (tipo === "DEPÓSITO") ? "+" : "-";
    //Crear el registro con formato de salida
    let registro = `[${horaFormateada}] ${tipo}: ${signo}$${monto} → Saldo: $${saldo}`;
    //Insertar la nueva transacción al inicio del arreglo
    historial.unshift(registro);
    //Limitar historial a solo 5 transacciones
    if (historial.length > 5) {
        historial.pop();
    }
    //Obtener el contenedor HTML del historial
    let cajaHistorial = document.getElementById("lista-transacciones");
    //Limpiar contenido anterior
    cajaHistorial.innerHTML = "";
    //Recorrer el historial y renderizar cada registro
    historial.forEach(function (transaccion) {
        cajaHistorial.innerHTML += `<div>${transaccion}</div>`;
    });
}

