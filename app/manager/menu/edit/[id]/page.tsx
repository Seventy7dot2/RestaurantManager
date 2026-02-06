'use client'

import { updateMenuItem, getMenu } from '@/app/actions/manager' // Assuming existing actions
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// We need to fetch item details. Since getMenu returns all, we can filter or create a new action getItem.
// For prototype, getting all and finding one is okay but inefficient. 
// Ideally we should have `getMenuItem(id)`. I'll assume we can use `getMenu` and filter here for simplicity or add `getMenuItem`.
// Let's add `getMenuItem` to manager actions later or fetch all here. 
// Actually, server components are better for fetching initial data.

export default function EditMenuPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        isAvailable: true
    })

    const categories = ['Starters', 'Main Course', 'Desserts', 'Beverages']

    useEffect(() => {
        // Fetch menu and find item
        // A better way for a Real App: pass initial data from Server Component parent.
        // But since this is a client component page (due to form interaction), we fetch or need props.
        // Let's rely on an action to get data.
        const fetchData = async () => {
             // In a real app we'd have a specific getMenuItem action.
             // Improvised:
             const menu = await getMenu();
             const item = menu.find((i: any) => i.id === parseInt(params.id))
             if (item) {
                 setFormData({
                     name: item.name,
                     category: item.category,
                     price: item.price.toString(),
                     isAvailable: item.isAvailable
                 })
             }
             setLoading(false)
        }
        fetchData()
    }, [params.id])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await updateMenuItem(parseInt(params.id), {
            name: formData.name,
            category: formData.category,
            price: parseFloat(formData.price),
            isAvailable: formData.isAvailable
        })
        router.push('/manager/menu')
        router.refresh()
    }

    if (loading) return <div className="p-8">Loading...</div>

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100 mt-10">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Edit Menu Item</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                        required
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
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
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                        required
                    />
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={formData.isAvailable}
                        onChange={(e) => setFormData({...formData, isAvailable: e.target.checked})}
                        className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">Available via ordering</label>
                </div>

                <button
                    type="submit"
                    className="w-full bg-primary text-white py-2 rounded-lg hover:bg-orange-700 transition font-bold"
                >
                    Save Changes
                </button>
            </form>
        </div>
    )
}
