'use client'

import { verifyOtp } from '@/app/actions/customer'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useCustomerSession } from '@/hooks/useCustomerSession'

export default function VerifyPage() {
  const [otp, setOtp] = useState('')
  const router = useRouter()
  const { customerId } = useCustomerSession()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerId) return

    const res = await verifyOtp(customerId, otp)
    if (res.success) {
        router.push('/customer/menu')
    } else {
        alert(res.error || 'Invalid OTP')
    }
  }

  return (
    <div className="p-8 max-w-sm mx-auto pt-20">
      <h1 className="text-2xl font-bold mb-2">Verify OTP</h1>
      <p className="text-gray-500 mb-8">Ask staff for the OTP.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="1234"
            maxLength={4}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition"
        >
          Verify & Start Ordering
        </button>
      </form>
    </div>
  )
}
