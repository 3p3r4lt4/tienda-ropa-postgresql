const { Client } = require('pg');
require('dotenv').config();

async function testPostgres() {
    console.log('🧪 Probando conexión específica a PostgreSQL...');
    console.log('🔗 Host:', process.env.DB_HOST);
    console.log('📁 Database:', process.env.DB_NAME);
    console.log('👤 User:', process.env.DB_USER);
    
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: { 
            rejectUnauthorized: false 
        },
        connectionTimeoutMillis: 10000
    });

    try {
        console.log('⏳ Conectando...');
        await client.connect();
        console.log('✅ CONEXIÓN POSTGRESQL EXITOSA!');
        
        // Probar consulta simple
        const version = await client.query('SELECT version()');
        console.log('📊 Versión PostgreSQL:', version.rows[0].version.split(',')[0]);
        
        // Verificar tablas existentes
        const tables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('📋 Tablas en la base de datos:');
        tables.rows.forEach(table => {
            console.log('   -', table.table_name);
        });
        
        await client.end();
        return true;
    } catch (error) {
        console.log('❌ ERROR PostgreSQL:', error.message);
        console.log('🔍 Detalles del error:', error);
        await client.end();
        return false;
    }
}

testPostgres();