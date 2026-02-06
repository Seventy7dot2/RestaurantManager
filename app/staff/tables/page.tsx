import { getStaffDashboardData } from "@/app/actions/staff"

export default async function StaffTablesPage() {
  const { newRegistrations } = await getStaffDashboardData()

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Active Tables & OTPs</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {newRegistrations.map((reg) => (
            <div key={reg.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                <h3 className="text-4xl font-bold mb-2 text-gray-800">Table {reg.table.tableNumber}</h3>
                <p className="text-gray-500 mb-4">{reg.user.phoneNumber}</p>
                <div className="bg-gray-100 rounded-lg py-4 px-8 inline-block mb-2">
                    <span className="text-3xl font-mono font-bold tracking-widest text-indigo-600">{reg.otp}</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">Share this OTP with customer</p>
            </div>
        ))}
        {newRegistrations.length === 0 && <p className="text-gray-500 col-span-3 text-center py-10">No active sessions.</p>}
      </div>
    </div>
  )
}
