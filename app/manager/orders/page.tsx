import { getActiveOrdersForManager, getClosedOrdersForManager } from '@/app/actions/manager'
import OrderCard from './OrderCard'

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const activeOrders = await getActiveOrdersForManager()
  const closedOrders = await getClosedOrdersForManager()

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Orders Dashboard</h1>
      
      {/* Active Orders Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            Active Orders
            <span className="bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full">{activeOrders.length}</span>
        </h2>
        
        {activeOrders.length === 0 ? (
            <p className="text-gray-500 italic">No active orders.</p>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
                ))}
            </div>
        )}
      </section>

      {/* Closed Orders Section */}
      <section>
        <h2 className="text-2xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            Closed Orders (Last 50)
            <span className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full">{closedOrders.length}</span>
        </h2>

        {closedOrders.length === 0 ? (
            <p className="text-gray-500 italic">No closed orders.</p>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-75">
                {closedOrders.map((order) => (
                <OrderCard key={order.id} order={order} isClosed={true} />
                ))}
            </div>
        )}
      </section>
    </div>
  )
}
