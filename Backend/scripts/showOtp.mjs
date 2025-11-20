import dotenv from 'dotenv'
dotenv.config()
import connectDb from '../config/db.js'
import User from '../models/user.model.js'

(async () => {
  try {
    await connectDb()
    const u = await User.findOne({ email: 'test@example.com' })
    if (!u) {
      console.log('NO_USER')
    } else {
      console.log('OTP:', u.resetOtp)
    }
    process.exit(0)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
})()
