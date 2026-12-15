// en controllers se hace la lógica o funciones que se van a usar cuando se mande a una ruta
import mongoose from "mongoose";
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req, res) => {
    try {
        // Paso 1
        const { email, password } = req.body
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"
        })

        const verificarEmailDB = await Veterinario.findOne({ email })

        if (verificarEmailDB) return res.status(400).json({
            msg: "Lo sentimos, el email ya se encuentra registrado"
        })
        // Paso 3
        const nuevoVeterinario = new Veterinario(req.body)

        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)
        const token = nuevoVeterinario.createToken()
        await sendMailToRegister(email,token)
        await nuevoVeterinario.save()
        // Paso 4
        res.status(201).json({
            msg: "Revise tu correo para confirmar la cuenta"
        })
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const confirmarMail = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        // Paso 2
        const veterinarioDB = await Veterinario.findOne({token})
        if (!veterinarioDB) return res.status(400).json({
            msg : "Token inválido o cuenta ya confirmada"
        })
        // Paso 3
        veterinarioDB.token = null
        veterinarioDB.confirmEmail=true
        
        veterinarioDB.save()
        
        // Paso 4
        res.status(200).json({
            msg : "Cuenta confirmada correctamente"
        })
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const recuperarPassword = async (req, res) => {
    try {
        // Paso 1
        const { email } = req.body
        // Paso 2
        if (!email) return res.status(404).json({
            msg : "Debes ingresar un correo electrónico"
        })
        const veterinarioDB = await Veterinario.findOne({email})
        if(!veterinarioDB) return res.status(404).json({
            msg : "El usuario no se encuentra registrado"
        })
        // Paso 3
        const token = veterinarioDB.createToken()
        veterinarioDB.token = token
        await sendMailToRecoveryPassword(email, token)
        await veterinarioDB.save()
        // Paso 4
    } catch(error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const comprobarTokenPassword = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        // Paso 2
        const veterinarioDB = await Veterinario.findOne({token})
        if (veterinarioDB?.token !== token) return res.status(404).json({
            msg : "Lo sentimos no puede validar la cuenta"
        })
        // Paso 3
        
        // Paso 4
        res.status(200).json({
            msg : "Token confirmado, ya puedes crear tu nuevo password"
        })
    } catch(error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const crearNuevoPassword = async (req, res) => {
    try {
        // Paso 1
        const { token } = req.params
        const { password, confirmPassword } = req.body
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"
        })

        if (!token) return res.status(404).json({
            msg : "Token inválido"
        })

        const veterinarioDB = await Veterinario.findOne({ token })

        if (veterinarioDB?.token !== token) return res.status(404).json({
            msg : "Token no coincide"
        })     

        if (password !== confirmPassword) return res.status(400).json({
            msg : "Contraseñas no son iguales"
        })

        // Paso 3

        veterinarioDB.password = await veterinarioDB.encryptPassword(password)
        veterinarioDB.token = null
        await veterinarioDB.save()
        // Paso 4
        res.status(201).json({
            msg: "Cambio de contraseña exitoso"
        })
    } catch(error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const login = async (req, res) => {
    try {
        // Paso 1
        const { email, password } = req.body
        // Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({
            msg: "Lo sentimos, debes llenar todos los campos"
        })

        const veterinarioDB = await Veterinario.findOne({ email })
        if (!veterinarioDB) return res.status(404).json({
            msg: "El usuario no se encuentra registrado"
        })

        if (!veterinarioDB.confirmEmail) return res.status(403).json({
            msg: "Debes verificar tu cuenta antes de iniciar sesión"
        })

        const verificarPassword = await veterinarioDB.matchPassword(password)
        if (!verificarPassword) return res.status(401).json({
            msg: "El password no es correcto"
        })
        // Paso 3
        const { nombre, apellido, direccion, telefono, _id, rol } = veterinarioDB
        const token = crearTokenJWT(veterinarioDB._id, veterinarioDB.rol)
        // Paso 4
        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email: veterinarioDB.email
        })
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const perfil = (req, res) => {
    try {
        // El middleware verificarTokenJWT deja al veterinario en req.veterinarioHeader
        const { token, confirmEmail, createdAt, updatedAt, __v, ...datosPerfil } = req.veterinarioHeader
        res.status(200).json(datosPerfil)
    } catch (error) {
        res.status(500).json({
            msg: `Error en el servidor - ${error}`
        })
    }
}

const actualizarPerfil = async  (req,res) => {
    try {
    // parte 1
    const {id} = req.params;
    const { nombre, apellido, direccion, celular, email } = req.body
    
    // parte 2
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({
        msg : `ID inválido: ${id}`
    })

    const veterinarioDB = await Veterinario.findById(id)

    if(!veterinarioDB) return res.status(404).json({
        msg : `No existe el veterinario con ID ${id}`
    })

    if (Object.values(req.body).includes(" ")) return res.status(400).json({
        msg : "Debes llenar todos los campos"
    })

    if(veterinarioDB.email !== email) {
        const emailExistente = await Veterinario.findOne({email})
        if (emailExistente) {
            return res.status(400).json({
                msg : `El email ya se encuentra registrado`
            })
        }
    }
    // parte 3
    veterinarioDB.nombre = nombre ?? veterinarioDB.nombre
    veterinarioDB.apellido = apellido ?? veterinarioDB.apellido
    veterinarioDB.direccion = direccion ?? veterinarioDB.direccion
    veterinarioDB.celular = celular ?? veterinarioDB.celular
    veterinarioDB.email = email ?? veterinarioDB.email
    await veterinarioDB.save()

    // parte 4
    res.status(200).json(veterinarioDB)
    } catch (error) {
        res.status(500).json({
            msg : `Error en el servidor - ${error}`
        })
        
    }
}

export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil,
    actualizarPerfil
}
