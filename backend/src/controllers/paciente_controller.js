import subirImagenCloudinary from "../helpers/uploadCloudinary.js"
import Paciente from "../models/Paciente.js"
import { randomBytes } from 'node:crypto'

const registrarPaciente = async (req, res) => {
    try {
        // paso 1
        const { emailPropietario } = req.body
        // paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg : "Los sentimos, debes llenar todos los campos"
        })
        const emailExistente = await Paciente.findOne({emailPropietario})

        if (emailExistente) return res.status(400).json({
            msg : "El email ya se encuentra registrado"
        })

        const password = randomBytes(2).toString('hex').toUpperCase()
        // paso 3
        const nuevoPaciente = new Paciente({
            ...req.body,
            passwordPropietario: await Paciente.prototype.encryptPassword("VET"+password),
            veterinario: req.veterinarioHeader._id
        })

        if (req.files?.imagen) {
            const { secure_url, public_id } = subirImagenCloudinary(req.files.imagen.tempFilePath)
            nuevoPaciente.avatarMascota = secure_url
            nuevoPaciente.avatarMascotaID = public_id
        }

        await nuevoPaciente.save()

        // paso 4
        res.status(201).json({
            msg : "Registro exitoso"
        })

        
    } catch (error) {
        res.status(500).json({
            msg : `Error en el server - ${error}`
        })
        
    }
}

export {
    registrarPaciente
}