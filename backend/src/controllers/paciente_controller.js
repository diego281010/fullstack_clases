import { sendMailToOwner } from "../helpers/sendMail.js"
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
            const { secure_url, public_id } = await subirImagenCloudinary(req.files.imagen.tempFilePath)
            nuevoPaciente.avatarMascota = secure_url
            nuevoPaciente.avatarMascotaID = public_id
        }

        await nuevoPaciente.save()

        await sendMailToOwner(emailPropietario, "VET"+password)

        // paso 4
        res.status(201).json({
            msg : "Registro exitoso de la mascota y correo enviado al propietario"
        })

        
    } catch (error) {
        res.status(500).json({
            msg : `Error en el server - ${error}`
        })
        
    }
}

const chatbot = async (req, res) =>{
    try{
        const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`

        const response = await fetch(url,
        {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.API_TOKEN}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messages: [
            {
                role: "system",
                content: "Eres un asistente amable y experto en programación."
            },
            {
                role: "user",
                content: req.body.prompt
            }
            ]
        })
        }
    )

    const data = await response.json()
    console.log("STATUS:", response.status);
    console.log("DATA:", data);
    res.status(200).json({respuesta: data.result.response})

    }catch(error){
        console.log(error)
    }
}



const generate = async (req, res) =>{
    try{
        const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`
        const response = await fetch(url,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.API_TOKEN}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                prompt: req.body.prompt
        }),
        }
        )
    
        // Convertir en formato JSON
        const result = await response.json()
        // ABF63HRT3HB2
        const imageBase64 = result.result.image
        // 010101010101 - ABF63HRT3HB2
        const imageBuffer = Buffer.from(imageBase64, "base64")

        res.set("Content-Type", "image/jpeg")
        // 😎
        res.send(imageBuffer)

    }catch(error){
        console.log(error)
    }
}

export {
    registrarPaciente,
    chatbot,
    generate
}