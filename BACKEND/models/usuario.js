const mongoose = require('mongoose');

//Definir el esquema para los usuarios
const usuarioSchema = new mongoose.Schema({
    correo: { type: String, unique: true, required: true },
    contrasenia: { type: String, required: true }
});

module.exports = mongoose.model('Usuario', usuarioSchema);