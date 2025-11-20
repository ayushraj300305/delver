import dotenv from 'dotenv'
dotenv.config()
import connectDb from '../config/db.js'
import User from '../models/user.model.js'

(async () => {
  try {
    await connectDb()
    const email = 'test@example.com'
    const user = await User.findOne({ email })
    if (!user) {
      console.log('NO_USER')
      process.exit(0)
    }
    user.isOtpVerified = true
    user.resetOtp = undefined
    user.otpExpires = undefined
    await user.save()
    console.log('OK_MARKED_VERIFIED')
    process.exit(0)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
})()
