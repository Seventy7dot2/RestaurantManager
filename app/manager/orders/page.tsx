import { getActiveOrdersForManager, closeTableSession } from '@/app/actions/manager'

export default async function OrdersPage() {
  const orders = await getActiveOrdersForManager()

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Active Orders</h1>
      
      <div className="space-y-6">
        {orders.length === 0 ? <p className="text-gray-500">No active orders.</p> : null}
        
        {orders.map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-4">
                <div>
                    <h3 className="text-xl font-bold">Table {order.table.tableNumber}</h3>
                    <p className="text-sm text-gray-500">Customer: {order.session.user.phoneNumber}</p>
                </div>
                <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2
                        ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                    `}>
                        {order.status}
                    </span>
                    <p className="text-sm text-gray-400">#{order.id}</p>
                </div>
            </div>

            <div className="space-y-2 mb-6">
                {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.menuItem.name}</span>
                        <span className="font-medium">₹{Number(item.price)}</span>
                    </div>
                ))}
            </div>

            <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                <p className="text-lg font-bold">Total: ₹{Number(order.totalAmount)}</p>
                
                {/* Manual simple billing action for prototype */}
                <form action={async () => {
                    'use server'
                    // This is a simplified "Print Bill / Close Session" action
                    await closeTableSession(order.tableId)
                }}>
                    <button className="bg-gray-900 text-white px-4 py-2 rounded hover:bg-black transition text-sm">
                        Print Bill & Close
                    </button>
                </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
