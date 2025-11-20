import dotenv from 'dotenv'
dotenv.config()
import connectDb from '../config/db.js'
import User from '../models/user.model.js'

const [,, email, otp] = process.argv
if (!email || !otp) {
  console.error('Usage: node checkOtp.mjs <email> <otp>')
  process.exit(2)
}

(async () => {
  try {
    await connectDb()
    const user = await User.findOne({ email })
    console.log('user found:', !!user)
    if (!user) process.exit(0)
    console.log('resetOtp (raw):', user.resetOtp)
    console.log('resetOtp (typeof):', typeof user.resetOtp)
    console.log('otpExpires:', user.otpExpires)
    console.log('isOtpVerified:', user.isOtpVerified)

    const condInvalid = !user.resetOtp || String(user.resetOtp) !== String(otp) || (user.otpExpires && user.otpExpires < Date.now())
    console.log('condInvalid evaluated to:', condInvalid)

    process.exit(0)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
})()
