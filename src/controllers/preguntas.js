// src/controllers/preguntas.js


const pool = require('../config/db');
const cloudinary = require('../config/cloudinary');

// =============================
// GUARDAR PREGUNTA
// =============================

const guardarPregunta = async (req, res) => {

    try {

        const imagen = req.file;

        if (!imagen) {

            return res.status(400).json({
                error: 'Debe subir una imagen'
            });

        }

        const {
            opciones,
            respuesta_correcta
        } = req.body;

        const opcionesParseadas =
            JSON.parse(opciones);


        // ====================================
        // SUBIR A CLOUDINARY
        // ====================================

        const resultado =
            await cloudinary.uploader.upload(
                imagen.path,
                {
                    folder: 'simulador-estudio'
                }
            );


        // URL CLOUDINARY
        const imageUrl =
            resultado.secure_url;


        // ====================================
        // GUARDAR EN POSTGRESQL
        // ====================================

        const nuevaPregunta =
            await pool.query(

                `
                INSERT INTO preguntas
                (ruta_imagen, opciones, respuesta_correcta)
                VALUES ($1, $2, $3)
                RETURNING *
                `,

                [
                    imageUrl,
                    opcionesParseadas,
                    respuesta_correcta
                ]

            );


        res.status(201).json({

            mensaje: 'Pregunta guardada correctamente',

            pregunta: nuevaPregunta.rows[0]

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al guardar pregunta'
        });

    }

};
// =============================
// OBTENER TODAS LAS PREGUNTAS
// =============================
const obtenerPreguntas = async (req, res) => {

    try {

        const preguntas = await pool.query(
            'SELECT * FROM preguntas ORDER BY id ASC'
        );

        res.json(preguntas.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al obtener preguntas'
        });

    }

};


module.exports = {
    guardarPregunta,
    obtenerPreguntas
};