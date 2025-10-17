const express = require('express');
const { verificarConexion, obtenerProductos, obtenerProductoPorId } = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Ruta para verificar la conexión a la base de datos
app.get('/api/test-db', async (req, res) => {
    try {
        const conexionExitosa = await verificarConexion();
        if (conexionExitosa) {
            res.json({ 
                success: true, 
                message: 'Conexión a PostgreSQL exitosa' 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: 'Error en la conexión a la base de datos' 
            });
        }
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error al verificar la conexión' 
        });
    }
});

// Ruta para obtener todos los productos
app.get('/api/productos', async (req, res) => {
    try {
        const productos = await obtenerProductos();
        res.json({
            success: true,
            data: productos
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener los productos'
        });
    }
});

// Ruta para obtener un producto por ID
app.get('/api/productos/:id', async (req, res) => {
    try {
        const producto = await obtenerProductoPorId(req.params.id);
        if (producto) {
            res.json({
                success: true,
                data: producto
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener el producto'
        });
    }
});

// Ruta de inicio
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Tienda de Ropa - PostgreSQL</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .container { max-width: 800px; margin: 0 auto; }
                .button { 
                    display: inline-block; 
                    padding: 10px 20px; 
                    margin: 10px; 
                    background: #007bff; 
                    color: white; 
                    text-decoration: none; 
                    border-radius: 5px; 
                }
                .success { color: green; }
                .error { color: red; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🏪 Tienda de Ropa - PostgreSQL</h1>
                <p>Proyecto de conexión a base de datos PostgreSQL</p>
                
                <h2>Endpoints disponibles:</h2>
                <ul>
                    <li><a href="/api/test-db" class="button">Probar Conexión BD</a></li>
                    <li><a href="/api/productos" class="button">Ver Todos los Productos</a></li>
                </ul>
                
                <h2>Productos individuales:</h2>
                <div>
                    <a href="/api/productos/1" class="button">Producto 1</a>
                    <a href="/api/productos/2" class="button">Producto 2</a>
                    <a href="/api/productos/3" class="button">Producto 3</a>
                    <a href="/api/productos/4" class="button">Producto 4</a>
                    <a href="/api/productos/5" class="button">Producto 5</a>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Iniciar el servidor
app.listen(PORT, async () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    
    // Verificar conexión a la base de datos al iniciar
    console.log('🔍 Verificando conexión a la base de datos...');
    await verificarConexion();
});