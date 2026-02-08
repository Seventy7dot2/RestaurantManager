'use client'

import { useState } from 'react'
import { registerCustomerManually } from '@/app/actions/manager'

export default function StaffTableCard({ table }: { table: any }) {
    const activeSession = table.sessions[0]
    const isOccupied = !!activeSession
    
    // Manual Registration State
    const [showRegister, setShowRegister] = useState(false)
    const [regName, setRegName] = useState('')
    const [regPhone, setRegPhone] = useState('')

    const handleManualRegister = async () => {
        if (!regName || !regPhone) return alert('Enter Name and Phone')
        
         // Basic Client-side check
        if (!/^\d+$/.test(regPhone)) {
             return alert('Phone number must contain only numbers')
        }

        const res = await registerCustomerManually(table.id, regName, regPhone)
        if (res.success) {
            setShowRegister(false)
            setRegName('')
            setRegPhone('')
        } else {
            alert(res.error || 'Registration Failed')
        }
    }

    return (
        <div className={`p-6 rounded-xl shadow-sm border flex flex-col relative group transition-all
             ${table.isDeleted ? 'bg-gray-100 border-gray-200 opacity-70' : 'bg-white border-gray-100'}
             ${isOccupied ? 'border-indigo-100 ring-1 ring-indigo-50' : ''}
          `}>
             
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                 <h3 className="text-2xl font-bold text-gray-800">Table {table.tableNumber}</h3>
                 <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide ${
                     isOccupied ? 'bg-indigo-100 text-indigo-700 animate-pulse-slow' : 'bg-gray-100 text-gray-500'
                 }`}>
                  {isOccupied ? 'Occupied' : 'Free'}
                </span>
            </div>

            {isOccupied ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <p className="text-gray-500 mb-2">{activeSession.user.phoneNumber}</p>
                    <div className="bg-gray-100 rounded-lg py-3 px-6 inline-block mb-2">
                        <span className="text-2xl font-mono font-bold tracking-widest text-indigo-600">{activeSession.otp}</span>
                    </div>
                    <p className="text-xs text-gray-400">OTP for Customer</p>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center flex-1 py-4">
                    <button 
                        onClick={() => setShowRegister(true)}
                        className="bg-indigo-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 transition w-full"
                    >
                        Manual Register
                    </button>
                </div>
            )}

            {/* Manual Register Modal */}
            {showRegister && (
                <div className="absolute inset-0 bg-white z-10 flex flex-col p-4 rounded-xl border border-indigo-100 shadow-lg">
                    <h4 className="font-bold mb-4 text-indigo-900">Register Customer</h4>
                    <input 
                        className="border p-2 rounded mb-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="Name" 
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                    />
                    <input 
                        className="border p-2 rounded mb-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                        placeholder="Phone" 
                        type="tel"
                        value={regPhone}
                        onChange={e => setRegPhone(e.target.value)}
                    />
                    <div className="flex gap-2 mt-auto">
                        <button onClick={handleManualRegister} className="flex-1 bg-indigo-600 text-white py-2 rounded text-sm font-bold hover:bg-indigo-700">Register</button>
                        <button onClick={() => setShowRegister(false)} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded text-sm font-bold hover:bg-gray-200">Cancel</button>
                    </div>
                </div>
            )}
        </div>
    )
}
