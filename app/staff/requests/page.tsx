'use client'

import { getStaffDashboardData, resolveRequest } from "@/app/actions/staff"
import { useWebSocket } from "@/hooks/useWebSocket"
import { useState, useEffect } from 'react'

export default function StaffRequestsPage() {
  const [requests, setRequests] = useState<any[]>([])
  const { lastMessage } = useWebSocket()
  
  const fetchData = async () => {
       const data = await getStaffDashboardData()
       setRequests(data.waiterRequests)
  }

  useEffect(() => {
      fetchData()
  }, [])

  useEffect(() => {
       if (lastMessage && lastMessage.type === 'customer_request_created') {
           fetchData()
       }
  }, [lastMessage])

  const handleResolve = async (id: number) => {
      await resolveRequest(id)
      fetchData()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Customer Requests</h1>
      
      <div className="space-y-4">
        {requests.map((req) => (
          <div key={req.id} className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-red-500 flex flex-row justify-between items-center gap-4">
            <div>
                <h3 className="text-xl font-bold text-gray-900">Table {req.table.tableNumber}</h3>
                <p className="text-lg text-gray-800 mt-1 font-medium">{req.message}</p>
                <p className="text-xs text-gray-400 mt-2">{new Date(req.createdAt).toLocaleTimeString()}</p>
            </div>
            
            <button 
                onClick={() => handleResolve(req.id)}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition text-sm font-bold active:scale-95 whitespace-nowrap"
            >
                Mark Done
            </button>
          </div>
        ))}
         {requests.length === 0 && <div className="text-center py-20 text-gray-400">
             <p className="text-xl">No pending alerts</p>
             <p className="text-sm mt-2">Good job!</p>
         </div>}
      </div>
    </div>
  )
}
