import { getStaffDashboardData } from "@/app/actions/staff"
import Link from 'next/link'

export const dynamic = 'force-dynamic';

export default async function StaffDashboard() {
  const { activeOrders, waiterRequests, newRegistrations } = await getStaffDashboardData()
  
  const pendingOrders = activeOrders.filter(o => o.status === 'PLACED')
  const readyOrders = activeOrders.filter(o => o.status === 'CONFIRMED')

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Staff Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link href="/staff/orders" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Pending Orders</h3>
          <p className="text-4xl font-bold text-orange-600 mt-2">{pendingOrders.length}</p>
        </Link>
        <Link href="/staff/requests" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Active Requests</h3>
          <p className="text-4xl font-bold text-red-600 mt-2">{waiterRequests.length}</p>
        </Link>
        <Link href="/staff/tables" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Active Tables</h3>
          <p className="text-4xl font-bold text-green-600 mt-2">{newRegistrations.length}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold mb-4">New Registrations (OTPs)</h2>
            <ul className="divide-y divide-gray-100">
                {newRegistrations.slice(0, 5).map(reg => (
                    <li key={reg.id} className="py-3 flex justify-between">
                        <div>
                            <span className="font-bold">Table {reg.table.tableNumber}</span>
                            <span className="ml-2 text-gray-500">{reg.user.phoneNumber}</span>
                        </div>
                        <span className="font-mono bg-gray-100 px-2 rounded text-lg font-bold">{reg.otp}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-4 text-center">
                <Link href="/staff/tables" className="text-orange-600 text-sm hover:underline">View All</Link>
            </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold mb-4">Pending Requests</h2>
            {waiterRequests.length === 0 ? <p className="text-gray-400">No pending requests.</p> : (
                <ul className="divide-y divide-gray-100">
                    {waiterRequests.slice(0, 5).map(req => (
                        <li key={req.id} className="py-3">
                            <div className="flex justify-between">
                                <span className="font-bold">Table {req.table.tableNumber}</span>
                                <span className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-gray-700">{req.message}</p>
                        </li>
                    ))}
                </ul>
            )}
             <div className="mt-4 text-center">
                <Link href="/staff/requests" className="text-orange-600 text-sm hover:underline">View All</Link>
            </div>
        </div>
      </div>
    </div>
  )
}
