import { v2 as cloudinary } from 'cloudinary'
import fs from "node:fs/promises"

const subirImagenCloudinary = async (filePath, folder="Pacientes") => {
    try{
        const { secure_url, public_id } = await cloudinary.uploader.upload(filePath, { folder })
        await fs.unlink(filePath)
        return { secure_url, public_id }
    } catch(error) {
        console.log(error)
    }
}

export default subirImagenCloudinary