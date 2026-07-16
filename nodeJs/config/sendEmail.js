const { Resend } = require('resend');
const dotenv = require('dotenv')
dotenv.config()

if(!process.env.RESEND_API){
    console.log("Provide RESEND_API in side the .env file")
}

const resend = new Resend(process.env.RESEND_API);


const sendEmail = async({sendTo, subject, html })=>{
    try {
        const { data, error } = await resend.emails.send({
            from: 'AI chatbot <onboarding@resend.dev>',
            to: sendTo,
            subject: subject,
            html: html,
          });

        if (error) {
            return console.error({ error });
        }
    } catch (error) {
        console.log(error)
    }
}

exports.sendEmail = sendEmail