'use client'

import { getStaffDashboardData, updateOrderStatus } from "@/app/actions/staff"
import { useWebSocket } from "@/hooks/useWebSocket"
import { useState, useEffect } from 'react'
import { OrderStatus } from "@prisma/client"

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const { lastMessage, sendMessage } = useWebSocket()
  
  const fetchData = async () => {
       const data = await getStaffDashboardData()
       setOrders(data.activeOrders)
  }

  useEffect(() => {
      fetchData()
  }, [])

  useEffect(() => {
       if (lastMessage && (lastMessage.type === 'new_order_placed' || lastMessage.type === 'order_status_updated')) {
           fetchData()
       }
  }, [lastMessage])

  const handleUpdateStatus = async (id: number, status: OrderStatus) => {
      await updateOrderStatus(id, status)
      sendMessage('order_status_updated', { orderId: id, status })
      fetchData()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Order Management</h1>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className={`p-6 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.05)] border ${
              order.status === 'PLACED' ? 'bg-orange-50 border-orange-200 animate-pulse-slow' : 'bg-white border-white'
          }`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">Table {order.table.tableNumber}</h3>
                    <p className="text-sm text-gray-500">#{order.id} • {order.session.user.phoneNumber}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide
                    ${order.status === 'PLACED' ? 'bg-red-100 text-red-700' : 
                      order.status === 'CONFIRMED' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}
                `}>
                    {order.status}
                </span>
            </div>

            <div className="mb-6 space-y-2">
                {order.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm py-1 border-b border-gray-50 last:border-0 border-dashed">
                        <span className="font-medium">{item.quantity}x {item.menuItem.name}</span>
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                {order.status === 'PLACED' && (
                    <button 
                        onClick={() => handleUpdateStatus(order.id, OrderStatus.CONFIRMED)}
                        className="bg-primary text-white px-4 py-3 rounded-xl hover:bg-orange-600 transition w-full font-bold shadow-lg shadow-orange-200"
                    >
                        Confirm Order
                    </button>
                )}

                {order.status === 'CONFIRMED' && (
                    <button 
                        onClick={() => handleUpdateStatus(order.id, OrderStatus.DELIVERED)}
                        className="bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition w-full font-bold shadow-lg shadow-green-200"
                    >
                        Mark Delivered
                    </button>
                )}
            </div>
          </div>
        ))}
         {orders.length === 0 && <div className="text-center py-20 text-gray-400">
             <p className="text-xl">No active orders</p>
         </div>}
      </div>
    </div>
  )
}
