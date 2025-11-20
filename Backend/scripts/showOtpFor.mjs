import dotenv from 'dotenv'
dotenv.config()
import connectDb from '../config/db.js'
import User from '../models/user.model.js'

const email = process.argv[2]
if (!email) {
  console.error('Usage: node showOtpFor.mjs <email>')
  process.exit(2)
}

(async () => {
  try {
    await connectDb()
    const u = await User.findOne({ email })
    if (!u) {
      console.log('NO_USER')
    } else {
      console.log('EMAIL:', email)
      console.log('OTP:', u.resetOtp)
      console.log('OTP_EXPIRES:', u.otpExpires)
      console.log('IS_VERIFIED:', u.isOtpVerified)
    }
    process.exit(0)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
})()
