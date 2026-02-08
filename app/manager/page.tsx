import { getActiveOrdersForManager } from "@/app/actions/manager"
import { Decimal } from "@prisma/client/runtime/library"

export const dynamic = 'force-dynamic';

export default async function ManagerDashboard() {
  const activeOrders = await getActiveOrdersForManager()
  const revenue = activeOrders.reduce((sum, order) => sum.add(order.totalAmount), new Decimal(0))
  const activeTablesCount = new Set(activeOrders.map(o => o.tableId)).size

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Active Orders</h3>
          <p className="text-4xl font-bold text-indigo-600 mt-2">{activeOrders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Active Tables</h3>
          <p className="text-4xl font-bold text-green-600 mt-2">{activeTablesCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Today&apos;s Revenue (Est.)</h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">₹{revenue.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        {activeOrders.length === 0 ? (
          <p className="text-gray-500">No active orders.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {activeOrders.slice(0, 5).map((order) => (
              <li key={order.id} className="py-4 flex justify-between items-center">
                <div>
                  <p className="font-medium">Table {order.table.tableNumber}</p>
                  <p className="text-sm text-gray-500">{order.status} • {order.items.length} items</p>
                </div>
                <div className="text-right">
                    <p className="font-bold">₹{Number(order.totalAmount)}</p>
                    <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
