import { getTables, getMenu } from '@/app/actions/manager'
import Link from 'next/link'
import { revalidatePath } from 'next/cache'
import TableCard from './TableCard'

export const dynamic = 'force-dynamic';

export default async function TablesPage() {
  const tables = await getTables()
  const menu = await getMenu()

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Tables & QR Codes</h1>
        <Link href="/manager/tables/new" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition">
          + Add Table
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {tables.map((table) => (
            <TableCard key={table.id} table={table} menu={menu} />
        ))}
      </div>
    </div>
  )
}
