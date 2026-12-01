import nodemailer from "nodemailer";
import dotenv from 'dotenv';
dotenv.config()

const transporter = nodemailer.createTransport({
    host: process.env.HOST_MAILTRAP,
    port: Number(process.env.PORT_MAILTRAP),
    auth: {
        user: process.env.USER_MAILTRAP,
        pass: process.env.PASS_MAILTRAP,
    },
})

const sendMail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: '"SMARTVET" <admin@vet.com>',
            to,
            subject,
            html,
        })
        console.log("Email enviado: ", info.messageId)
    } catch (error) {
        console.error("Error enviado email: ", error.message)
    }
}

export default sendMail;
