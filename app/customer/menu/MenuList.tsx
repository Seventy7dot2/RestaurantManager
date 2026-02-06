import { useState, useEffect } from 'react'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { addToCart, decreaseCartItem, getCart } from '@/app/actions/customer'
import { useRouter } from 'next/navigation'
import { useWebSocket } from '@/hooks/useWebSocket'
import { playNotificationSound } from '@/lib/sound'

export default function MenuList({ menu }: { menu: any[] }) {
    const [selectedCategory, setSelectedCategory] = useState<string>('All')
    const { tableId, customerId } = useCustomerSession()
    const router = useRouter()
    
    // Optimistic Cart State: Map<MenuItemId, Quantity>
    const [cartQuantities, setCartQuantities] = useState<Record<number, number>>({})
    const [loadingCart, setLoadingCart] = useState(true)

    const categories = ['All', ...Array.from(new Set(menu.map(item => item.category)))]
    const filteredMenu = selectedCategory === 'All' ? menu : menu.filter(item => item.category === selectedCategory)

    // Fetch initial cart
    useEffect(() => {
        if (!customerId) return
        getCart(customerId).then(cart => {
            if (cart) {
                const qtyMap: Record<number, number> = {}
                cart.items.forEach((item: any) => {
                    qtyMap[item.menuItemId] = item.quantity
                })
                setCartQuantities(qtyMap)
            }
            setLoadingCart(false)
        })
    }, [customerId])

    const handleAdd = async (itemId: number) => {
        if (!tableId || !customerId) return
        
        // Optimistic Update
        const newQty = (cartQuantities[itemId] || 0) + 1
        setCartQuantities(prev => ({ ...prev, [itemId]: newQty }))

        await addToCart(tableId, customerId, itemId, 1)
        router.refresh() // Refresh to update server components (like Cart page data) if needed
    }

    const handleDecrease = async (itemId: number) => {
         if (!tableId || !customerId) return
         
         const currentQty = cartQuantities[itemId] || 0
         if (currentQty === 0) return

         // Optimistic Update
         const newQty = currentQty - 1
         setCartQuantities(prev => {
             const copy = { ...prev }
             if (newQty === 0) delete copy[itemId]
             else copy[itemId] = newQty
             return copy
         })

         await decreaseCartItem(tableId, customerId, itemId)
         router.refresh()
    }
    
    // Calculate total items
    const totalItems = Object.values(cartQuantities).reduce((a, b) => a + b, 0)

    return (
        <div className="pb-24">
            {/* Category Filter */}
            <div className="sticky top-0 bg-surface z-10 shadow-sm overflow-x-auto whitespace-nowrap p-4 flex gap-2 no-scrollbar">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition flex-shrink-0
                            ${selectedCategory === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}
                        `}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Menu Grid - Mobile Stacked Cards */}
            <div className="p-4 grid gap-4">
                {filteredMenu.map(item => {
                    const qty = cartQuantities[item.id] || 0
                    return (
                        <div key={item.id} className="bg-surface p-4 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.05)] border border-gray-50 flex justify-between items-center">
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-900 text-lg">{item.name}</h3>
                                <p className="text-gray-500 text-sm mt-1">{item.category}</p>
                                <p className="font-bold mt-2 text-primary text-lg">₹{item.price}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2 ml-4">
                                 {item.isAvailable ? (
                                    qty > 0 ? (
                                        <div className="flex items-center bg-orange-50 rounded-lg overflow-hidden border border-orange-100">
                                            <button 
                                                onClick={() => handleDecrease(item.id)}
                                                className="w-10 h-10 flex items-center justify-center text-primary font-bold text-lg active:bg-orange-200 transition"
                                            >
                                                −
                                            </button>
                                            <span className="w-8 text-center font-bold text-gray-900">{qty}</span>
                                            <button 
                                                onClick={() => handleAdd(item.id)}
                                                className="w-10 h-10 flex items-center justify-center text-primary font-bold text-lg active:bg-orange-200 transition"
                                            >
                                                +
                                            </button>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => handleAdd(item.id)}
                                            className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-bold shadow-md shadow-orange-200 active:scale-95 transition-transform"
                                        >
                                            ADD
                                        </button>
                                    )
                                 ) : (
                                    <span className="text-red-500 text-xs font-bold uppercase tracking-wide">Sold Out</span>
                                 )}
                            </div>
                        </div>
                    )
                })}
            </div>
            
            {/* Floating Cart Indicator */}
            {totalItems > 0 && (
                 <div className="fixed bottom-[80px] left-4 right-4 z-40 animate-slide-up">
                    <button 
                        onClick={() => router.push('/customer/cart')}
                        className="w-full bg-gray-900 text-white p-4 rounded-xl shadow-xl flex justify-between items-center"
                    >
                        <div className="flex items-center gap-2">
                             <div className="bg-white text-black w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">{totalItems}</div>
                             <span className="font-bold text-sm">item{totalItems > 1 ? 's' : ''} added</span>
                        </div>
                        <span className="font-bold text-sm">View Cart →</span>
                    </button>
                 </div>
            )}
        </div>
    )
}
