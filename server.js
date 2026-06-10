const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./BACKEND/routes/auth');
const reservaRoutes = require('./BACKEND/routes/reservas');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

//Enrutamiento
app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservaRoutes);


//Conexion a MongoDB y levantamiento del servidor
mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('MongoDB conectando');
    app.listen(3000, () => {
        console.log('Servidor ejecutandose en el puerto 3000');
    });
}).catch((err) => console.log(err));
