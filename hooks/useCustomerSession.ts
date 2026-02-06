'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function useCustomerSession() {
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [tableId, setTableId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const storedCustomer = localStorage.getItem('restaurant_customer_id')
    const storedTable = localStorage.getItem('restaurant_table_id')

    if (storedCustomer) setCustomerId(parseInt(storedCustomer))
    if (storedTable) setTableId(parseInt(storedTable))
    
    setLoading(false)
  }, [])

  const saveSession = (cId: number, tId: number) => {
    localStorage.setItem('restaurant_customer_id', cId.toString())
    localStorage.setItem('restaurant_table_id', tId.toString())
    setCustomerId(cId)
    setTableId(tId)
  }

  const clearSession = () => {
      localStorage.removeItem('restaurant_customer_id')
      localStorage.removeItem('restaurant_table_id')
      setCustomerId(null)
      setTableId(null)
      router.push('/')
  }

  return { customerId, tableId, loading, saveSession, clearSession }
}
