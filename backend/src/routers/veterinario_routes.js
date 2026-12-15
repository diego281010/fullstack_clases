// aqui se crean las rutas usando la funcion que se vaya a usar en esa ruta
import { Router } from 'express'
import { registro, confirmarMail, recuperarPassword, comprobarTokenPassword, crearNuevoPassword, login, perfil, actualizarPerfil } from '../controllers/veterinario_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

// Rutas públicas
router.post('/registro', registro)

router.get('/confirmar/:token', confirmarMail)

router.post('/recuperar', recuperarPassword)

router.get('/comprobar/:token', comprobarTokenPassword)

router.post('/nuevo/:token', crearNuevoPassword)

router.post('/veterinario/login', login)

// Rutas privadas
router.get('/perfil', verificarTokenJWT, perfil)

router.put('/actualizarperfil/:id', verificarTokenJWT, actualizarPerfil)

export default router

