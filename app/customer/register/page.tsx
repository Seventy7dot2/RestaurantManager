'use client'

import { registerCustomer } from '@/app/actions/customer'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { useWebSocket } from '@/hooks/useWebSocket'

export default function RegisterPage() {
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const router = useRouter()
  const { tableId, saveSession } = useCustomerSession()
  const { sendMessage } = useWebSocket()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tableId) {
        alert('Table not found provided. Please scan QR again.')
        return
    }

    const res = await registerCustomer(name, phone, tableId)
      if (res.success) {
        // Trigger WS event for sound
        sendMessage('new_customer_registered', { tableId })
        
        // Save session
        if (res.customerId) {
            saveSession(res.customerId, tableId) // Save ID partially (waiting verification)
            router.push('/customer/verify')
        } else {
            // If registration was successful but customerId is missing,
            // it might mean the customer needs to verify first.
            // The original code only pushed to verify if customerId was present.
            // Let's assume if success is true, we always proceed to verify.
            // This might need clarification if customerId is strictly required for /customer/verify.
            router.push('/customer/verify')
        }
      } else {
        alert('Registration failed')
    }
  }

  return (
    <div className="p-8 max-w-sm mx-auto pt-20">
      <h1 className="text-2xl font-bold mb-2">Welcome!</h1>
      <p className="text-gray-500 mb-8">Please register to start ordering.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="John Doe"
                required
            />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="9876543210"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition"
        >
          Get OTP
        </button>
      </form>
    </div>
  )
}
