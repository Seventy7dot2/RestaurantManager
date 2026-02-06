'use client'

import { getCustomerOrders, createWaiterRequest } from '@/app/actions/customer'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { useState, useEffect } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useRouter } from 'next/navigation'

export default function OrdersPage() {
    const { customerId, tableId } = useCustomerSession()
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [customMessage, setCustomMessage] = useState('')
    const { lastMessage, sendMessage } = useWebSocket()
    const router = useRouter()

    const fetchOrders = () => {
        if (!customerId) {
            setLoading(false)
            return
        }
        getCustomerOrders(customerId)
            .then(data => {
                setOrders(data.filter(o => o.status !== 'CART'))
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }

    useEffect(() => {
        fetchOrders()
    }, [customerId])

    // Listen for WS updates
    useEffect(() => {
        if (lastMessage) {
            // If order status updated or any relevant event, refresh
            // In a real app check payload ID match
            if (lastMessage.type === 'order_status_updated' || lastMessage.type === 'new_order_placed') {
               fetchOrders()
            }
        }
    }, [lastMessage])

    const handleCallWaiter = async () => {
        if (!tableId) return
        const msg = customMessage.trim() || 'Customer calling waiter'
        await createWaiterRequest(tableId, msg)
        sendMessage('customer_request_created', { tableId, message: msg })
        alert('Waiter called!')
        setCustomMessage('')
    }

    const handleRequestBill = async () => {
        if (!tableId) return
        await createWaiterRequest(tableId, 'Bill Requested')
        sendMessage('customer_request_created', { tableId, type: 'BILL' }) // Differentiate if needed
        alert('Bill requested!')
    }

    if (loading) return <div className="p-8 text-center text-gray-400">Loading orders...</div>

    return (
        <div className="p-4 pt-6 min-h-screen bg-background pb-32">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Your Orders</h1>

             <div className="grid grid-cols-1 gap-4 mb-8">
                 <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Call Waiter</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Message (e.g. Water)"
                            maxLength={20}
                            value={customMessage}
                            onChange={(e) => setCustomMessage(e.target.value)}
                            className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button 
                            onClick={handleCallWaiter}
                            className="bg-yellow-50 text-yellow-700 px-4 py-2 rounded-lg font-bold text-sm shadow-sm border border-yellow-100 active:bg-yellow-100 transition whitespace-nowrap"
                        >
                            🔔 Call
                        </button>
                    </div>
                 </div>

                 <button 
                    onClick={handleRequestBill}
                    className="w-full bg-green-50 text-green-700 py-3 rounded-xl font-bold text-sm shadow-sm border border-green-100 active:bg-green-100 transition"
                >
                    📄 Request Bill
                </button>
             </div>

            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.id} className="bg-surface p-6 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.05)] border border-gray-50">
                        <div className="flex justify-between items-start mb-4 border-b border-gray-50 pb-4">
                            <span className="text-xs text-gray-400 font-mono">#{order.id}</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide
                                ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                            `}>
                                {order.status}
                            </span>
                        </div>
                        <div className="space-y-3">
                             {order.items.map((item: any) => (
                                <div key={item.id} className="flex justify-between text-sm items-center">
                                    <span className="text-gray-700 font-medium">{item.quantity}x {item.menuItem.name}</span>
                                    <span className="font-bold text-gray-900">₹{item.price}</span>
                                </div>
                            ))}
                        </div>
                         <div className="flex justify-between items-center border-t border-gray-50 pt-4 mt-4">
                            <span className="font-bold text-gray-500">Total</span>
                            <span className="font-bold text-xl text-primary">₹{order.totalAmount}</span>
                        </div>
                    </div>
                ))}
                 {orders.length === 0 && <p className="text-gray-400 text-center mt-10">No active orders found.</p>}
            </div>
        </div>
    )
}
