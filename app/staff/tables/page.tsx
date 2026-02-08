import { getStaffTables } from "@/app/actions/staff"
import StaffTableCard from "./StaffTableCard"

export const dynamic = 'force-dynamic';

export default async function StaffTablesPage() {
  const tables = await getStaffTables()

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Tables & Registration</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
            <StaffTableCard key={table.id} table={table} />
        ))}
      </div>
    </div>
  )
}
