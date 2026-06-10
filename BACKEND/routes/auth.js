const express = require('express');
const Usuario = require('../models/usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

//Registro de usuario
router.post('/register', async (req, res) => {
    const { correo, contrasenia } = req.body;

    //Encriptar la contrasenia antes de guardarla
    const hashed = await bcrypt.hash(contrasenia, 10);

    const nuevo = new Usuario({ correo, contrasenia: hashed });
    await nuevo.save();

    res.status(201).json({ msg: 'Usuario creado' });
});

//Login de usuario
router.post('/login', async (req, res) => {
    const { correo, contrasenia } = req.body;
    //Buscar el usuario por correo
    const usuario = await Usuario.findOne({ correo }); 
    if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' });

    // Compara la contrasenia ingresada con la almacenada
    const valida = await bcrypt.compare(contrasenia, usuario.contrasenia);
    
    if (!valida) return res.status(401).json({ msg: 'Contraseña incorrecta' });

    // Generar un JWT con el ID del usuario
    const token = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET);
    res.json({ token });
});

// Simulacion de recuperacion de contraseña (solo genera un mensaje con un token temporal, sin enviar correo real)
router.post('/recover', async (req, res) => {
    const { correo } = req.body;
    const usuario = await Usuario.findOne({ correo }); // valida que el correo exista
    if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' });
    // Generar un token temporal para recuperación
    const tempToken = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, { expiresIn: '1000m' });
    res.json({ msg: 'Token de recuperación generado', tempToken });
});

// Simulacion de restablecimiento de contraseña (valida el token temporal y actualiza la contraseña)
router.post('/reset', async (req, res) => {
    const { tempToken, nuevaContrasenia } = req.body;
    try {
        const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        const usuario = await Usuario.findById(decoded.id);
        if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' });
        // Encriptar la nueva contraseña y actualizar el usuario
        const hashed = await bcrypt.hash(nuevaContrasenia, 10);
        usuario.contrasenia = hashed;
        await usuario.save();
        res.json({ msg: 'Contraseña restablecida' });
    } catch (err) {
        res.status(400).json({ msg: 'Token inválido o expirado' });
    }
});

module.exports = router;