'use client'

import { useState, useEffect } from 'react'
import { closeTableSession, printBill, registerCustomerManually, addManagerOrder, cancelOrderManager } from '@/app/actions/manager'
import { QRCodeSVG } from 'qrcode.react'

export default function TableCard({ table, menu }: { table: any, menu: any[] }) {
    const activeSession = table.sessions[0]
    const isOccupied = !!activeSession
    const [duration, setDuration] = useState<string>('00:00:00')
    const [showLogs, setShowLogs] = useState(false)
    const [billPrinting, setBillPrinting] = useState(false)
    
    // Manual Registration State
    const [showRegister, setShowRegister] = useState(false)
    const [regName, setRegName] = useState('')
    const [regPhone, setRegPhone] = useState('')

    // Add Order State
    const [showAddOrder, setShowAddOrder] = useState(false)
    const [selectedItems, setSelectedItems] = useState<{ menuItemId: number, quantity: number }[]>([])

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
    const currentBill = activeSession?.orders.filter((o: any) => o.status !== 'CANCELLED').reduce((sum: number, o: any) => sum + Number(o.totalAmount), 0) || 0

    const handlePrintBill = async () => {
        setBillPrinting(true)
        const res = await printBill(table.id)
        if (res.success && res.bill) {
             const printWindow = window.open('', '', 'width=800,height=1100')
            if (printWindow) {
                printWindow.document.write(`
                    <html>
                        <head>
                            <title>Invoice - Table ${res.bill.tableNumber}</title>
                            <style>
                                body { font-family: 'Courier New', Courier, monospace; padding: 40px; max-width: 800px; margin: 0 auto; }
                                .header { text-align: center; margin-bottom: 40px; border-bottom: 2px dashed #000; padding-bottom: 20px; }
                                .restaurant-name { font-size: 24px; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; }
                                .bill-info { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
                                table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                                th { text-align: left; border-bottom: 1px solid #000; padding: 10px 0; }
                                td { padding: 8px 0; }
                                .text-right { text-align: right; }
                                .total-section { border-top: 2px dashed #000; padding-top: 20px; display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; }
                                .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #666; }
                                @media print {
                                    body { padding: 0; }
                                    button { display: none; }
                                }
                            </style>
                        </head>
                        <body>
                            <div className="header">
                                <div className="restaurant-name">Restaurant Name</div>
                                <div>123 Food Street, Tasty City</div>
                                <div>Tel: +91 98765 43210</div>
                            </div>
                            
                            <div className="bill-info">
                                <div>Table: <strong>${res.bill.tableNumber}</strong></div>
                                <div>Date: ${res.bill.date}</div>
                            </div>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th className="text-right">Qty</th>
                                        <th className="text-right">Price</th>
                                        <th className="text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${res.bill.items.map((item: any) => `
                                        <tr>
                                            <td>${item.name}</td>
                                            <td className="text-right">${item.quantity}</td>
                                            <td className="text-right">${item.price.toFixed(2)}</td>
                                            <td className="text-right">${item.total.toFixed(2)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>

                            <div className="total-section">
                                <span>Grand Total</span>
                                <span>₹${res.bill.totalAmount.toFixed(2)}</span>
                            </div>

                            <div className="footer">
                                <p>Thank you for dining with us!</p>
                                <p>Please visit again.</p>
                            </div>

                            <script>
                                window.onload = () => {
                                    window.print();
                                }
                            </script>
                        </body>
                    </html>
                `)
                printWindow.document.close()
            }
        } else {
            alert(res.error || 'Error printing bill')
        }
        setBillPrinting(false)
    }

    const handleCloseSession = async () => {
        if (confirm('Are you sure you want to close this session? Customer will strictly not be able to order anymore.')) {
            await closeTableSession(table.id)
        }
    }

    const handlePrintQR = () => {
        const printWindow = window.open('', '', 'width=600,height=600')
        if (printWindow) {
            const qrCodeSvg = document.getElementById(`qr-${table.id}`)?.innerHTML
            
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Table ${table.tableNumber} QR Code</title>
                        <style>
                            body {
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                justify-content: center;
                                height: 100vh;
                                margin: 0;
                                font-family: sans-serif;
                            }
                            h1 { font-size: 3rem; margin-bottom: 2rem; }
                        </style>
                    </head>
                    <body>
                        <h1>Table ${table.tableNumber}</h1>
                        <svg width="300" height="300" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
                            ${qrCodeSvg || ''}
                        </svg>
                        <script>
                            window.onload = () => {
                                window.print();
                                window.close();
                            }
                        </script>
                    </body>
                </html>
            `)
            printWindow.document.close()
        }
    }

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

    const handleAddItem = (menuItemId: number) => {
        const existing = selectedItems.find(i => i.menuItemId === menuItemId)
        if (existing) {
            setSelectedItems(selectedItems.map(i => i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + 1 } : i))
        } else {
            setSelectedItems([...selectedItems, { menuItemId, quantity: 1 }])
        }
    }

    const handleRemoveItem = (menuItemId: number) => {
        const existing = selectedItems.find(i => i.menuItemId === menuItemId)
        if (existing && existing.quantity > 1) {
            setSelectedItems(selectedItems.map(i => i.menuItemId === menuItemId ? { ...i, quantity: i.quantity - 1 } : i))
        } else {
            setSelectedItems(selectedItems.filter(i => i.menuItemId !== menuItemId))
        }
    }

    const submitOrder = async () => {
        if (selectedItems.length === 0) return
        const res = await addManagerOrder(table.id, selectedItems)
        if (res.success) {
            setShowAddOrder(false)
            setSelectedItems([])
        } else {
            alert('Failed to add order')
        }
    }

    const handleCancelOrder = async (orderId: number) => {
        if(confirm('Are you sure you want to cancel this order?')) {
            await cancelOrderManager(orderId)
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
                <div className="flex-1 flex flex-col">
                    {/* Timer & Bill */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-orange-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Time</p>
                            <p className="text-lg font-mono font-bold text-gray-800">{duration}</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Bill</p>
                            <p className="text-lg font-mono font-bold text-green-700">₹{currentBill}</p>
                        </div>
                    </div>

                    {/* Actions - Separated */}
                    <div className="space-y-3 mt-auto">
                        <div className="grid grid-cols-2 gap-2">
                             <button
                                onClick={() => setShowAddOrder(true)}
                                className="bg-primary text-white py-2 rounded-lg text-xs font-bold hover:bg-orange-700 transition"
                            >
                                + Add Item
                            </button>
                             <button 
                                onClick={handlePrintBill}
                                disabled={billPrinting}
                                className="bg-gray-900 text-white py-2 rounded-lg text-xs font-bold hover:bg-black transition flex justify-center items-center gap-1"
                            >
                                {billPrinting ? 'Printing...' : 'Print Bill'}
                            </button>
                        </div>
                        
                        <div className="pt-2 border-t border-gray-100">
                             <button 
                                onClick={handleCloseSession}
                                className="w-full bg-red-50 text-red-600 py-2 rounded-lg text-xs font-bold hover:bg-red-100 transition border border-red-100"
                            >
                                Close Session
                            </button>
                        </div>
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
                        <div className="mt-4 border-t border-gray-100 pt-2 space-y-2 max-h-48 overflow-y-auto text-xs relative">
                             {/* Orders Log */}
                             {activeSession.orders.map((o: any) => (
                                 <div key={o.id} className="flex justify-between items-center py-1 border-b border-gray-50 last:border-0">
                                     <div className={o.status === 'CANCELLED' ? 'text-gray-300 line-through' : 'text-gray-600'}>
                                        <span className="font-bold">Order #{o.id}</span>
                                        <span className="ml-2">({o.status})</span>
                                        <div className="ml-2 text-[10px]">
                                            {o.items.map((i: any) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                                        </div>
                                     </div>
                                     <div className="flex items-center gap-2">
                                         <span className={o.status === 'CANCELLED' ? 'text-gray-300' : 'font-bold'}>₹{o.totalAmount}</span>
                                         {o.status !== 'CANCELLED' && (
                                             <button 
                                                onClick={() => handleCancelOrder(o.id)}
                                                className="text-red-500 hover:text-red-700"
                                                title="Cancel Order"
                                             >
                                                x
                                             </button>
                                         )}
                                     </div>
                                 </div>
                             ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center flex-1 py-8 text-gray-400">
                    <div className="mb-4 p-2 bg-white rounded-lg shadow-sm border border-gray-100" id={`qr-${table.id}`}>
                        <QRCodeSVG value={table.qrCodeUrl} size={128} level="H" />
                    </div>
                    
                    <div className="flex gap-2">
                         <button 
                            onClick={() => setShowRegister(true)}
                            className="bg-primary text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-orange-700 transition"
                        >
                            Manual Register
                        </button>
                        <button 
                            onClick={handlePrintQR}
                            className="text-gray-600 hover:text-gray-900 text-xs font-bold px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
                        >
                            Print QR
                        </button>
                    </div>
                </div>
            )}

            {/* Modals */}
            {/* Manual Register Modal */}
            {showRegister && (
                <div className="absolute inset-0 bg-white z-10 flex flex-col p-4 rounded-xl">
                    <h4 className="font-bold mb-4">Register Customer</h4>
                    <input 
                        className="border p-2 rounded mb-2 text-sm" 
                        placeholder="Name" 
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                    />
                    <input 
                        className="border p-2 rounded mb-4 text-sm" 
                        placeholder="Phone" 
                        type="tel"
                        value={regPhone}
                        onChange={e => setRegPhone(e.target.value)}
                    />
                    <div className="flex gap-2 mt-auto">
                        <button onClick={handleManualRegister} className="flex-1 bg-primary text-white py-2 rounded text-sm font-bold">Register</button>
                        <button onClick={() => setShowRegister(false)} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded text-sm font-bold">Cancel</button>
                    </div>
                </div>
            )}

            {/* Add Order Modal */}
            {showAddOrder && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
                            <h3 className="font-bold">Add Item to Table {table.tableNumber}</h3>
                            <button onClick={() => setShowAddOrder(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        
                        <div className="p-4 overflow-y-auto flex-1">
                            {menu.map((item) => {
                                const count = selectedItems.find(i => i.menuItemId === item.id)?.quantity || 0
                                return (
                                    <div key={item.id} className="flex justify-between items-center py-3 border-b border-gray-50">
                                        <div>
                                            <p className="font-bold text-sm">{item.name}</p>
                                            <p className="text-xs text-gray-500">₹{item.price}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {count > 0 && (
                                                <>
                                                    <button onClick={() => handleRemoveItem(item.id)} className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center font-bold">-</button>
                                                    <span className="font-bold w-4 text-center">{count}</span>
                                                </>
                                            )}
                                            <button onClick={() => handleAddItem(item.id)} className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center font-bold">+</button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="p-4 border-t bg-gray-50 rounded-b-xl flex justify-between items-center">
                            <div>
                                <p className="text-xs text-gray-500">Total Items: {selectedItems.reduce((acc, i) => acc + i.quantity, 0)}</p>
                            </div>
                            <button 
                                onClick={submitOrder}
                                disabled={selectedItems.length === 0}
                                className="bg-gray-900 text-white px-6 py-2 rounded-lg font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black transition"
                            >
                                Confirm Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
