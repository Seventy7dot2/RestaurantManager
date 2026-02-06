import Link from 'next/link'

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-indigo-600">Manager</h2>
        </div>
        <nav className="mt-6">
          <Link href="/manager" className="block px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">
            Dashboard
          </Link>
          <Link href="/manager/tables" className="block px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">
            Tables & QR
          </Link>
          <Link href="/manager/menu" className="block px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">
            Menu Management
          </Link>
          <Link href="/manager/orders" className="block px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">
            Active Orders
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  )
}
