'use client'

import { useState, useEffect } from 'react'
import { closeTableSession, printBill } from '@/app/actions/manager'

export default function TableCard({ table }: { table: any }) {
    const activeSession = table.sessions[0]
    const isOccupied = !!activeSession
    const [duration, setDuration] = useState<string>('00:00:00')
    const [showLogs, setShowLogs] = useState(false)
    const [billPrinting, setBillPrinting] = useState(false)

    // Calculate Duration
    useEffect(() => {
        if (!isOccupied) {
            setDuration('00:00:00')
            return
        };

        const interval = setInterval(() => {
            const start = new Date(activeSession.createdAt).getTime()
            const now = new Date().getTime()
            const diff = now - start
            
            const hours = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, '0')
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0')
            const seconds = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0')
            
            setDuration(`${hours}:${minutes}:${seconds}`)
        }, 1000)

        return () => clearInterval(interval)
    }, [activeSession, isOccupied])

    // Calculate Bill Total
    const currentBill = activeSession?.orders.reduce((sum: number, o: any) => sum + o.totalAmount, 0) || 0

    const handlePrintBill = async () => {
        setBillPrinting(true)
        const res = await printBill(table.id)
        if (res.success) {
            alert(`Bill Printed! Total: ₹${res.totalAmount}`)
        } else {
            alert('Error printing bill')
        }
        setBillPrinting(false)
    }

    const handleCloseSession = async () => {
        if (confirm('Are you sure you want to close this session? Customer will strictly not be able to order anymore.')) {
            await closeTableSession(table.id)
        }
    }

    return (
        <div className={`p-6 rounded-xl shadow-sm border flex flex-col relative group transition-all
             ${table.isDeleted ? 'bg-gray-100 border-gray-200 opacity-70' : 'bg-white border-gray-100'}
             ${isOccupied ? 'border-primary ring-1 ring-orange-100' : ''}
          `}>
             
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                 <h3 className="text-2xl font-bold">Table {table.tableNumber}</h3>
                 <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide ${
                     isOccupied ? 'bg-orange-100 text-orange-700 animate-pulse-slow' : 'bg-gray-100 text-gray-500'
                 }`}>
                  {isOccupied ? 'Occupied' : 'Free'}
                </span>
            </div>

            {isOccupied ? (
                <div className="flex-1">
                    {/* Timer & Bill */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-orange-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Time</p>
                            <p className="text-lg font-mono font-bold text-gray-800">{duration}</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Bill</p>
                            <p className="text-lg font-mono font-bold text-green-700">₹{currentBill}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                        <button 
                            onClick={handlePrintBill}
                            disabled={billPrinting}
                            className="bg-gray-900 text-white py-2 rounded-lg text-xs font-bold hover:bg-black transition"
                        >
                            {billPrinting ? 'Printing...' : 'Print Bill'}
                        </button>
                        <button 
                            onClick={handleCloseSession}
                            className="bg-red-100 text-red-700 py-2 rounded-lg text-xs font-bold hover:bg-red-200 transition"
                        >
                            Close Session
                        </button>
                    </div>

                     {/* Logs Toggle */}
                    <button 
                        onClick={() => setShowLogs(!showLogs)}
                        className="w-full mt-2 text-xs text-gray-400 font-bold hover:text-primary underline"
                    >
                        {showLogs ? 'Hide Logs' : 'View Logs'}
                    </button>

                    {/* Logs View */}
                    {showLogs && (
                        <div className="mt-4 border-t border-gray-100 pt-2 space-y-2 max-h-32 overflow-y-auto text-xs">
                             {/* Orders Log */}
                             {activeSession.orders.map((o: any) => (
                                 <div key={o.id} className="flex justify-between text-gray-600">
                                     <span>Order #{o.id} ({o.status})</span>
                                     <span>₹{o.totalAmount}</span>
                                 </div>
                             ))}
                             {/* Requests Log could be merged if fetched */}
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center flex-1 py-8 text-gray-400">
                    <p className="text-sm">Ready for customers</p>
                    <p className="text-xs mt-2">{table.qrCodeUrl}</p>
                </div>
            )}
        </div>
    )
}
