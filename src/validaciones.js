// Funciones pequeñas que responden true (válido) o false (no válido)

export function nombreValido(nombre) {
    return typeof nombre === "string" && nombre.trim() !== "";
}

export function numeroValido(numero) {
    return typeof numero === "number" && numero >= 0;
}

export function emailValido(email) {
    return typeof email === "string" && email.includes("@");
}

export function claveValida(password) {
    return typeof password === "string" && password.length >= 6;
}
