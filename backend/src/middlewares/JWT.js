import jwt from "jsonwebtoken"
import Veterinario from "../models/Veterinario.js"

// Crea un JWT con el id y el rol del usuario, válido por 1 día
const crearTokenJWT = (id, rol) => {
    return jwt.sign({ id, rol }, process.env.JWT_SECRET, { expiresIn: "1d" })
}

// Middleware que protege las rutas privadas
const verificarTokenJWT = async (req, res, next) => {
    try {
        // Obtener el token desde la cabecera
        // authorization = "Bearer ABCD12345"
        const { authorization } = req.headers
        if (!authorization) return res.status(401).json({
            msg: "Acceso denegado: token no proporcionado"
        })

        // "Bearer ABCD12345" -> ["Bearer", "ABCD12345"] -> "ABCD12345"
        const token = authorization.split(" ")[1]

        const { id, rol } = jwt.verify(token, process.env.JWT_SECRET)

        if (rol === "veterinario") {
            const veterinarioDB = await Veterinario.findById(id).select("-password").lean()
            if (!veterinarioDB) return res.status(401).json({
                msg: "Usuario no encontrado"
            })
            // Otorgarle el gafete
            req.veterinarioHeader = veterinarioDB
            return next()
        }

        return res.status(403).json({
            msg: "Acceso denegado: rol no autorizado"
        })
    } catch (error) {
        console.log(error)
        res.status(401).json({
            msg: `Token inválido o expirado - ${error}`
        })
    }
}

export {
    crearTokenJWT,
    verificarTokenJWT
}
