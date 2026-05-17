// src/server.js

const pool = require('./config/db');
const express = require('express');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const {
    guardarPregunta,
    obtenerPreguntas
} = require('./controllers/preguntas');

const app = express();


// =====================================
// MIDDLEWARES
// =====================================

// Leer JSON
app.use(express.json());

// Leer formularios
app.use(express.urlencoded({ extended: true }));


// =====================================
// ARCHIVOS ESTÁTICOS
// =====================================

// Todo lo de public será accesible
app.use(express.static(path.join(__dirname, '../public')));


// =====================================
// CONFIGURACIÓN DE MULTER
// =====================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, path.join(__dirname, '../public/uploads'));

    },

    filename: (req, file, cb) => {

        // Nombre único
        const nombreUnico =
            Date.now() + '-' + file.originalname;

        cb(null, nombreUnico);

    }

});


// FILTRO DE IMÁGENES
const fileFilter = (req, file, cb) => {

    const tiposPermitidos = [
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/webp'
    ];

    if (tiposPermitidos.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error('Archivo no permitido'), false);

    }

};


const upload = multer({
    storage,
    fileFilter
});


// =====================================
// RUTAS API
// =====================================

// Obtener preguntas
app.get('/api/preguntas', obtenerPreguntas);


// Guardar pregunta
app.post(
    '/api/preguntas',
    upload.single('imagen'),
    guardarPregunta
);

app.get('/test-db', async (req, res) => {

    try {

        const resultado = await pool.query('SELECT NOW()');

        res.json({
            mensaje: 'Conexión exitosa',
            fecha: resultado.rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error conectando a PostgreSQL'
        });

    }

});

// =====================================
// INICIAR SERVIDOR
// =====================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});