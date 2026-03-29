import { User } from '../user/user.model'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

// 🔹 generate OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export const authService = {
  // Register
  async registerUser(payload: any) {
    const { name, email, password } = payload

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      throw new Error('User already exists')
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const otp = generateOtp()

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpiry: new Date(Date.now() + 5 * 60 * 1000) // 5 min
    })

    // 👉 here you will send OTP email (later)

    return {
      message: 'User registered. Verify OTP.',
      email: user.email,
      otp: user.otp
    }
  },

  // ✅ Verify OTP
  async verifyOtp(payload: any) {
    const { email, otp } = payload

    const user = await User.findOne({ email })

    if (!user) throw new Error('User not found')

    if (user.otp !== otp) throw new Error('Invalid OTP')

    if (user.otpExpiry! < new Date()) {
      throw new Error('OTP expired')
    }

    user.isVerified = true
    user.otp = undefined
    user.otpExpiry = undefined

    await user.save()

    return { message: 'Account verified' }
  },

  // ✅ Login
  async loginUser(payload: any) {
    const { email, password } = payload

    const user = await User.findOne({ email }).select('+password')

    if (!user) throw new Error('User not found')

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) throw new Error('Invalid credentials')

    if (!user.isVerified) {
      throw new Error('Please verify your account')
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    )

    return {
      token,
      user
    }
  }
}