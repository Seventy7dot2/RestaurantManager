'use client'

import { getCart, placeOrder } from '@/app/actions/customer'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useWebSocket } from '@/hooks/useWebSocket'

export default function CartPage() {
    const { customerId } = useCustomerSession()
    const [cart, setCart] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const { sendMessage } = useWebSocket()

    useEffect(() => {
        if (!customerId) return
        getCart(customerId).then(data => {
            setCart(data)
            setLoading(false)
        })
    }, [customerId])

    const handlePlaceOrder = async () => {
        if (!cart) return
        const res = await placeOrder(cart.id)
        if (res.success) {
            // TRIGGER WS EVENT
            sendMessage('new_order_placed', { orderId: cart.id, tableId: cart.tableId })
            
            router.push('/customer/orders')
        } else {
            alert('Failed to place order')
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-400">Loading cart...</div>

    return (
        <div className="p-4 pt-6 min-h-screen bg-background">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Your Cart</h1>
            
            {!cart || cart.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[50vh] text-gray-400">
                    <p className="text-lg">Your cart is empty.</p>
                    <button onClick={() => router.push('/customer/menu')} className="mt-4 text-primary font-bold">Browse Menu</button>
                </div>
            ) : (
                <>
                    <div className="space-y-4 mb-24">
                        {cart.items.map((item: any) => (
                            <div key={item.id} className="bg-surface p-4 rounded-xl shadow-sm border border-gray-50 flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-lg text-gray-800">{item.menuItem.name}</p>
                                    <p className="text-sm text-gray-500 mt-1">Qty: {item.quantity}</p>
                                </div>
                                <p className="font-bold text-lg text-gray-800">₹{item.price}</p>
                            </div>
                        ))}
                    </div>
                    
                    <div className="fixed bottom-[70px] left-0 right-0 p-4 bg-surface border-t border-gray-100 z-40">
                         <div className="flex justify-between font-bold text-xl mb-4 text-gray-800">
                            <span>Total</span>
                            <span>₹{cart.totalAmount}</span>
                         </div>
                         <button
                            onClick={handlePlaceOrder}
                            className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-200 active:scale-[0.98] transition-transform"
                        >
                            Place Order
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}
