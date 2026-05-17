require('dotenv').config();

const express = require('express');
const path = require('path');
const multer = require('multer');

const {
    guardarPregunta,
    obtenerPreguntas
} = require('./controllers/preguntas');

const pool = require('./config/db');

const app = express();


// ======================================
// MIDDLEWARES
// ======================================

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// ======================================
// SERVIR FRONTEND
// ======================================

app.use(express.static(
    path.join(__dirname, '../public')
));


// ======================================
// MULTER
// ======================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, 'temp/');

    },

    filename: (req, file, cb) => {

        cb(
            null,
            Date.now() + '-' + file.originalname
        );

    }

});


// VALIDAR IMAGEN
const fileFilter = (req, file, cb) => {

    if (
        file.mimetype === 'image/png' ||
        file.mimetype === 'image/jpeg' ||
        file.mimetype === 'image/jpg' ||
        file.mimetype === 'image/webp'
    ) {

        cb(null, true);

    } else {

        cb(
            new Error(
                'Solo se permiten imágenes'
            ),
            false
        );

    }

};


const upload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024
    }

});


// ======================================
// RUTAS API
// ======================================

// Obtener preguntas
app.get(
    '/api/preguntas',
    obtenerPreguntas
);


// Guardar pregunta
app.post(
    '/api/preguntas',
    upload.single('imagen'),
    guardarPregunta
);


// ======================================
// TEST DB
// ======================================

app.get('/test-db', async (req, res) => {

    try {

        const result =
            await pool.query(
                'SELECT NOW()'
            );

        res.json({

            mensaje:
                '✅ Conectado a PostgreSQL',

            fecha:
                result.rows[0]

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            error:
                '❌ Error conectando a PostgreSQL'

        });

    }

});


// ======================================
// PUERTO
// ======================================

const PORT =
    process.env.PORT || 3000;


app.listen(PORT, () => {

    console.log(
        `🚀 Servidor corriendo en puerto ${PORT}`
    );

});