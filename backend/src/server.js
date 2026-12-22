// Requerir módulos
import express from 'express';
import dotenv from "dotenv"
import routerVeterinarios from './routers/veterinario_routes.js';
import routerPacientes from './routers/paciente_routes.js';
import cors from 'cors';
import { v2 as cloudinary } from 'cloudinary'
import fileUpload from 'express-fileupload'

// Inicializaciones
const app = express();

// Configuraciones
dotenv.config()

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: './uploads'
}));

// Middlewares
app.use(express.json())
app.use(cors())

// Variables globales
app.set("port", process.env.PORT || 3000)

// Rutas
app.get('/', (req, res) => res.send("Bienvenidos, esperemos no se les muera el cacorro"))
app.use('/api', routerVeterinarios)
app.use('/api', routerPacientes)

// Exportar instancia de express por medio de app
export default app;
