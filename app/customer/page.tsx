'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, Suspense } from 'react'
import { useCustomerSession } from '@/hooks/useCustomerSession'

function CustomerEntryContent() {
  const searchParams = useSearchParams()
  const tableParam = searchParams.get('table')
  const { customerId, loading, saveSession } = useCustomerSession()
  const router = useRouter()

  useEffect(() => {
    if (loading) return

    const handleEntry = async () => {
        if (tableParam) {
            const scannedTableId = parseInt(tableParam)
            
            // If we have an existing session
            if (customerId) {
                // Validate if it matches the SCANNED table and is ACTIVE
                const { validateSession } = await import('@/app/actions/customer')
                
                const isValid = await validateSession(customerId, scannedTableId)
                
                if (isValid.success) {
                    // Valid session for this table -> Menu
                    localStorage.setItem('restaurant_table_id', tableParam)
                    router.push('/customer/menu')
                    return
                } else {
                    // Invalid (Session closed OR Wrong Table) -> Clear and Register
                    localStorage.removeItem('restaurant_customer_id')
                    localStorage.setItem('restaurant_table_id', tableParam)
                    window.location.href = '/customer/register' 
                    return
                }
            } else {
                // No session -> Register
                localStorage.setItem('restaurant_table_id', tableParam)
                router.push('/customer/register')
            }
        } else {
            // No table param - Check Local Storage
            const storedTable = localStorage.getItem('restaurant_table_id')
            if (storedTable) {
                // We have a table in storage, let's behave as if we scanned it (or redirect to menu/register)
                if (customerId) {
                     // Check validity matching this stored table
                     const { validateSession } = await import('@/app/actions/customer')
                     const isValid = await validateSession(customerId, parseInt(storedTable))
                     if (isValid.success) {
                         router.push('/customer/menu')
                         return
                     } else {
                         // Stale session
                          localStorage.removeItem('restaurant_customer_id')
                          // We still have table, so go to register
                          window.location.href = '/customer/register'
                          return
                     }
                } else {
                    // No session, but known table -> Register
                    router.push('/customer/register')
                    return
                }
            }
        }
    }

    handleEntry()
  }, [loading, customerId, tableParam, router])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50 text-center">
        {(!tableParam) ? (
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm">
                <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 17h.01M9 20h.01M12 12h.01M15 11h.01M12 12v.01M12 12h.01M12 4a8 8 0 100 16 8 8 0 000-16z" /></svg>
                </div>
                <h1 className="text-xl font-bold text-gray-800 mb-2">Welcome!</h1>
                <p className="text-gray-500">Please scan the QR code on your table to access the menu.</p>
            </div>
        ) : (
             <div className="flex flex-col items-center">
                 <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
                 <p className="text-gray-500 font-medium">Verifying Table Access...</p>
             </div>
        )}
    </div>
  )
}

export default function CustomerEntryPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center p-8 bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        }>
            <CustomerEntryContent />
        </Suspense>
    )
}
