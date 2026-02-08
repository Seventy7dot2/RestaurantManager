'use client'

import { useState } from 'react'
import { printBill, closeTableSession } from '@/app/actions/manager'

export default function OrderCard({ order, isClosed = false }: { order: any, isClosed?: boolean }) {
    const [printing, setPrinting] = useState(false)

    const handlePrintBill = async () => {
        setPrinting(true)
        const res = await printBill(order.tableId)
        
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
        setPrinting(false)
    }

    const handleClose = async () => {
        if (confirm('Are you sure you want to close this session?')) {
            await closeTableSession(order.tableId)
        }
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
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
                {order.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.menuItem.name}</span>
                        <span className="font-medium">₹{Number(item.price)}</span>
                    </div>
                ))}
            </div>

            <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between items-center mb-4">
                     <p className="text-lg font-bold">Total: ₹{Number(order.totalAmount)}</p>
                </div>
               
                <div className="grid grid-cols-2 gap-3">
                     <button 
                        onClick={handlePrintBill}
                        disabled={printing}
                        className="bg-gray-900 text-white px-4 py-2 rounded hover:bg-black transition text-sm flex justify-center items-center"
                    >
                        {printing ? 'Printing...' : 'Print Bill'}
                    </button>
                    {!isClosed && (
                        <button 
                            onClick={handleClose}
                            className="bg-red-50 text-red-600 px-4 py-2 rounded hover:bg-red-100 transition text-sm border border-red-100"
                        >
                            Close Session
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
