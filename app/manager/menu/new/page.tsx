'use client'

import { createMenuItem } from '@/app/actions/manager'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function NewMenuItemPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: ''
  })

  // Predefined categories for prototype simplicity
  const categories = ['Starters', 'Main Course', 'Desserts', 'Beverages']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createMenuItem({
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price)
    })
    router.push('/manager/menu')
    router.refresh()
  }

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Add Menu Item</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            required
          >
              <option value="">Select Category</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
          <input
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({...formData, price: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          Add Item
        </button>
      </form>
    </div>
  )
}
