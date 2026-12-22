import { v2 as cloudinary } from 'cloudinary'
import fs from "fs"

const subirImagenCloudinary = async (filePath, folder="Pacientes") => {
    const { secure_url, public_id } = await cloudinary.uploader.upload(filePath, { folder })
    fs.unlink(filePath)
    return { secure_url, public_id }
}

export default subirImagenCloudinary