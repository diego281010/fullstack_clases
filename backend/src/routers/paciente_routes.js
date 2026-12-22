import { Router } from 'express'
import { chatbot, generate, registrarPaciente } from '../controllers/paciente_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

// Rutas públicas
router.post("/chat", chatbot)
router.post("/generate", generate)

// Rutas privadas
router.post("/paciente/registro",verificarTokenJWT, registrarPaciente)



export default router
