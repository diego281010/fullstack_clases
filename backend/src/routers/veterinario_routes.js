// aqui se crean las rutas usando la funcion que se vaya a usar en esa ruta
import { Router } from 'express'
import { registro, confirmarMail, recuperarPassword, comprobarTokenPassword, crearNuevoPassword } from '../controllers/veterinario_controller.js'

const router = Router()

router.post('/registro', registro)

router.get('/confirmar/:token', confirmarMail)

router.post('/recuperar', recuperarPassword)

router.get('/comprobar/:token', comprobarTokenPassword)

router.post('/nuevo/:token', crearNuevoPassword)

export default router

