const { Pool } = require('pg');

const pool = new Pool({

    connectionString: process.env.DATABASE_URL,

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