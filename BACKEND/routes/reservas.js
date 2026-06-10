const express = require('express');
const reserva = require('../models/reserva');
const authMiddleware = require('../middleware/authMiddleware');
const usuario = require('../models/usuario');

const router = express.Router();

// Proteger todas las rutas con autenticacion 
router.use(authMiddleware);

// Crear una nueva reserva
router.post('/', async (req, res) => {
    const { fecha, sala, hora } = req.body;

    // crear nueva reserva
    const nueva = new reserva({
        usuario: req.userId,
        fecha,
        sala,
        hora
    });

    if(!['A', 'B', 'C', 'D'].includes(sala) || !sala) {
        return res.status(400).json({ msg: 'Sala inválida' });
    }

    await nueva.save();
    res.status(201).json(nueva);
});

// Listar toda las reservas del usuarioa autenticado
router.get('/', async (req, res) => {
    const reservas = await reserva.find({ usuario: req.userId });
    res.json(reservas);
});

//Eliminar una reserva (solo si pertenece a ese usuario)
router.delete('/:id', async (req, res) => {
    const resultado = await reserva.deleteOne({ _id: req.params.id, usuario: req.userId });
    
    if(resultado.deletedCount === 0) {
        return res.status(404).json({ msg: 'Reserva no encontrada o no autorizada' });
    }

    res.status(200).json({ msg: 'Reserva cancelada' });

});

// Implementacion de la ruta PUT para editar reservas
router.put('/:id', async (req, res) => {
    const { fecha, sala, hora } = req.body;
    if(!['A', 'B', 'C', 'D'].includes(sala) || !sala) {
        return res.status(400).json({ msg: 'Sala inválida' });
    }
    const reservaExistente = await reserva.findOne({ _id: req.params.id, usuario: req.userId }); // valida que la reserva le pertenezca
    if (!reservaExistente) {
        return res.status(404).json({ msg: 'Reserva no encontrada o no autorizada' });
    }
    reservaExistente.fecha = fecha || reservaExistente.fecha;
    reservaExistente.sala = sala || reservaExistente.sala;
    reservaExistente.hora = hora || reservaExistente.hora;
    await reservaExistente.save();
    res.json(reservaExistente);
});

module.exports = router;
