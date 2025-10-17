const { Pool } = require('pg');
require('dotenv').config();

// Configuración flexible para Render PostgreSQL con SSL
const poolConfig = process.env.DATABASE_URL 
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    }
  : {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: { rejectUnauthorized: false }
    };

const pool = new Pool(poolConfig);

// Función para verificar la conexión
async function verificarConexion() {
    let client;
    try {
        client = await pool.connect();
        console.log('✅ Conexión a PostgreSQL en Render exitosa!');
        
        // Verificar si la tabla productos existe
        const tableExists = await client.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'productos'
            )
        `);
        
        if (!tableExists.rows[0].exists) {
            console.log('📋 La tabla "productos" no existe. Creándola...');
            await crearTablaProductos(client);
        }
        
        // Verificar productos
        const result = await client.query('SELECT COUNT(*) as total FROM productos');
        console.log(`📊 Productos en la base de datos: ${result.rows[0].total}`);
        
        // Mostrar los productos si existen
        if (parseInt(result.rows[0].total) > 0) {
            const productos = await client.query('SELECT id, nombre, precio FROM productos');
            console.log('🛍️  Productos disponibles:');
            productos.rows.forEach(producto => {
                console.log(`   - ${producto.id}: ${producto.nombre} ($${producto.precio})`);
            });
        } else {
            console.log('📝 No hay productos. Insertando datos de prueba...');
            await insertarDatosPrueba(client);
        }
        
        return true;
    } catch (error) {
        console.error('❌ Error al conectar con PostgreSQL:', error.message);
        return false;
    } finally {
        if (client) {
            client.release();
        }
    }
}

// Función para crear la tabla productos
async function crearTablaProductos(client) {
    try {
        await client.query(`
            CREATE TABLE productos (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                descripcion TEXT,
                precio DECIMAL(10,2) NOT NULL,
                imagen VARCHAR(255)
            )
        `);
        console.log('✅ Tabla "productos" creada exitosamente');
    } catch (error) {
        console.error('❌ Error al crear tabla:', error.message);
    }
}

// Función para insertar datos de prueba
async function insertarDatosPrueba(client) {
    try {
        await client.query(`
            INSERT INTO productos (nombre, descripcion, precio, imagen) VALUES
            ('Camiseta Básica Blanca', 'Camiseta de algodón 100% premium en color blanco', 24.99, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
            ('Jeans Slim Fit Azul', 'Jeans ajustados de mezclilla azul oscuro', 59.99, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'),
            ('Vestido Floral Verano', 'Vestido ligero con estampado floral para verano', 45.99, 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400'),
            ('Chaqueta Denim Clásica', 'Chaqueta de mezclilla azul claro unisex', 79.99, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400'),
            ('Zapatos Deportivos Running', 'Zapatos cómodos para running y ejercicio', 89.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400')
        `);
        console.log('✅ Datos de prueba insertados exitosamente');
    } catch (error) {
        console.error('❌ Error al insertar datos:', error.message);
    }
}

// Función para obtener todos los productos
async function obtenerProductos() {
    try {
        const result = await pool.query('SELECT * FROM productos ORDER BY id');
        return result.rows;
    } catch (error) {
        console.error('Error al obtener productos:', error);
        throw error;
    }
}

// Función para obtener un producto por ID
async function obtenerProductoPorId(id) {
    try {
        const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
        return result.rows[0];
    } catch (error) {
        console.error('Error al obtener producto:', error);
        throw error;
    }
}

module.exports = {
    verificarConexion,
    obtenerProductos,
    obtenerProductoPorId,
    pool
};