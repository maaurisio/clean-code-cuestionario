const { Pool } = require('pg');

const pool = new Pool({

    host: process.env.DB_HOST,

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    database: process.env.DB_NAME,

    port: process.env.DB_PORT,

    ssl: {
        rejectUnauthorized: false
    }

});


// TEST CONEXIÓN
pool.connect()
    .then(() => {

        console.log(
            '✅ Conectado a PostgreSQL'
        );

    })
    .catch((error) => {

        console.error(
            '❌ Error de conexión:',
            error
        );

    });


module.exports = pool;