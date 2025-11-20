import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { serverUrl } from '../App'

function ForgotPassword() {
    const [step, setStep] = useState(1) // 1=email,2=otp,3=new password,4=done
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState(new Array(6).fill(''))
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const inputsRef = useRef([])

    useEffect(() => {
        if (step === 2) {
            // focus first otp input when entering OTP step
            inputsRef.current[0]?.focus()
        }
    }, [step])

    const handleSend = async (e) => {
        e && e.preventDefault()
        setError('')
        setMessage('')
        if (!email) return setError('Email is required')
        setLoading(true)
        try {
            const res = await axios.post(`${serverUrl}/api/auth/forgot-password`, { email })
            setMessage(res?.data?.message || 'OTP sent (dev)')
            setStep(2)
        } catch (err) {
            setError(err?.response?.data?.message || err.message || 'Failed to send OTP')
        } finally {
            setLoading(false)
        }
    }

    const handleOtpChange = (index, value) => {
        if (!/^[0-9]?$/.test(value)) return
        const next = [...otp]
        next[index] = value
        setOtp(next)
        if (value && index < 5) {
            inputsRef.current[index + 1]?.focus()
        }
    }

    const handleOtpPaste = (e) => {
        e.preventDefault()
        const pasted = (e.clipboardData || window.clipboardData).getData('text')
        const digits = pasted.replace(/\D/g, '').slice(0, 6).split('')
        if (digits.length) {
            const next = new Array(6).fill('')
            digits.forEach((d, i) => (next[i] = d))
            setOtp(next)
            const lastIndex = digits.length - 1
            inputsRef.current[lastIndex]?.focus()
        }
    }

    const handleVerify = async (e) => {
        e && e.preventDefault()
        setError('')
        setMessage('')
        const code = otp.join('')
        if (code.length < 4) return setError('Enter the full OTP')
        setLoading(true)
        try {
            const res = await axios.post(`${serverUrl}/api/auth/verify-otp`, { email, otp: code })
            setMessage(res?.data?.message || 'OTP verified')
            setStep(3)
        } catch (err) {
            setError(err?.response?.data?.message || err.message || 'OTP verification failed')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = async (e) => {
        e && e.preventDefault()
        setError('')
        setMessage('')
        if (!newPassword || newPassword.length < 6) return setError('Password must be at least 6 characters')
        if (newPassword !== confirmPassword) return setError('Passwords do not match')
        setLoading(true)
        try {
            const res = await axios.post(`${serverUrl}/api/auth/reset-password`, { email, otp: otp.join(''), newPassword })
            setMessage(res?.data?.message || 'Password reset')
            setStep(4)
        } catch (err) {
            setError(err?.response?.data?.message || err.message || 'Reset failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex w-full items-center justify-center min-h-screen p-6 bg-linear-to-br from-slate-900 via-blue-900 to-purple-900">
            <div className="relative w-full max-w-md">
                <div className="absolute inset-0 -z-10 rounded-3xl bg-linear-to-br from-blue-700/30 via-indigo-700/20 to-purple-700/20 blur-3xl opacity-40"></div>

                <div className="relative z-10 bg-white/6 backdrop-blur-lg border border-white/20 rounded-3xl p-8 shadow-2xl">
                    <div className="text-center mb-4">
                        <h2 className="text-2xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-cyan-300 via-blue-300 to-purple-300">Forgot Password</h2>
                        <p className="text-slate-200 text-sm mt-2">{step === 1 && "Enter your account email to receive an OTP."}{step === 2 && "Enter the 6-digit OTP we sent."}{step === 3 && "Set a new password for your account."}{step === 4 && "Password reset successful."}</p>
                    </div>

                    {step === 1 && (
                        <form onSubmit={handleSend} className="space-y-4">
                            <label className="block text-xs font-semibold text-slate-200 mb-1 uppercase tracking-wide">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/12 rounded-2xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition duration-200"
                                placeholder="you@example.com"
                            />

                            {error && <div className="text-sm text-red-300">{error}</div>}
                            {message && <div className="text-sm text-green-300">{message}</div>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-linear-to-r from-cyan-400/30 to-blue-500/30 border border-cyan-300/40 text-white font-bold py-3 rounded-2xl transition transform duration-150 active:scale-95 cursor-pointer disabled:opacity-60"
                            >
                                {loading ? 'Sending...' : 'Send OTP'}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerify} className="space-y-4">
                            <div className="flex justify-center gap-2">
                                {otp.map((digit, i) => (
                                    <input
                                        key={i}
                                        ref={(el) => (inputsRef.current[i] = el)}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(i, e.target.value)}
                                        onPaste={handleOtpPaste}
                                        className="w-12 h-12 text-center rounded-xl bg-white/6 border border-white/12 text-white text-lg"
                                    />
                                ))}
                            </div>

                            {error && <div className="text-sm text-red-300">{error}</div>}
                            {message && <div className="text-sm text-green-300">{message}</div>}

                            <div className="flex gap-2">
                                <button type="button" onClick={() => setStep(1)} className="flex-1 py-2 rounded-2xl border border-white/12 text-slate-200">Edit email</button>
                                <button type="submit" disabled={loading} className="flex-1 py-2 rounded-2xl bg-cyan-500 text-white">{loading ? 'Verifying...' : 'Verify OTP'}</button>
                            </div>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handleReset} className="space-y-4">
                            <label className="block text-xs font-semibold text-slate-200 mb-1 uppercase tracking-wide">New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/12 rounded-2xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition duration-200"
                                placeholder="New password"
                            />

                            <label className="block text-xs font-semibold text-slate-200 mb-1 uppercase tracking-wide">Confirm Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/12 rounded-2xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 transition duration-200"
                                placeholder="Confirm password"
                            />

                            {error && <div className="text-sm text-red-300">{error}</div>}
                            {message && <div className="text-sm text-green-300">{message}</div>}

                            <button type="submit" disabled={loading} className="w-full py-3 rounded-2xl bg-cyan-500 text-white">{loading ? 'Resetting...' : 'Reset Password'}</button>
                        </form>
                    )}

                    {step === 4 && (
                        <div className="space-y-4 text-center">
                            <p className="text-green-300">{message || 'Password reset successful.'}</p>
                            <a href="/signin" className="inline-block mt-2 text-cyan-200 underline">Sign in</a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword