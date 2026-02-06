'use client'

import { createTable } from '@/app/actions/manager'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function NewTablePage() {
  const [tableNumber, setTableNumber] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tableNumber) return
    
    await createTable(parseInt(tableNumber))
    router.push('/manager/tables')
    router.refresh()
  }

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Add New Table</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Table Number</label>
          <input
            type="number"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="e.g. 5"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          Create Table
        </button>
      </form>
    </div>
  )
}
