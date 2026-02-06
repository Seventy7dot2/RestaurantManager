'use client'

import Link from 'next/link'
import { cartIcon, menuIcon, orderIcon } from '@/components/Icons'
import { usePathname, useRouter } from 'next/navigation'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { useEffect } from 'react'
// Polling removed in favor of WebSocket updates in pages, or specific global listener if needed.
// But mostly pages will listen. Or we keep a global listener for notifications.

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter() // Need to import useRouter
  const { customerId, loading } = useCustomerSession() // Need to use session

  useEffect(() => {
    if (loading) return
    
    const publicPaths = ['/customer', '/customer/register', '/customer/verify']
    const isPublic = publicPaths.some(p => pathname === p || pathname.startsWith(p + '/'))
    
    if (!customerId && !isPublic) {
        const storedTable = localStorage.getItem('restaurant_table_id')
        if (storedTable) {
             router.push('/customer/register') 
        } else {
             router.push('/customer')
        }
    }
  }, [loading, customerId, pathname, router])

  const isActive = (path: string) => pathname.startsWith(path) ? 'text-primary' : 'text-gray-400'

  // Loading State or Redirecting
  // If loading, show spinner.
  // If not loading, but unauthorized and trying to access private route, show spinner (while redirecting).
  const publicPaths = ['/customer', '/customer/register', '/customer/verify']
  const isPublic = publicPaths.some(p => pathname === p || pathname.startsWith(p + '/'))
  const isAuthorized = !!customerId || isPublic

  if (loading || (!isAuthorized && !loading)) {
      return (
        <div className="flex h-screen items-center justify-center bg-gray-50">
             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      )
  }

  return (
    <div className="flex flex-col h-screen bg-background font-sans">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        {children}
      </main>

      {/* Bottom Nav - Mobile First */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-100 flex justify-around p-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 pb-safe">
        <Link href="/customer/menu" className={`flex flex-col items-center w-16 transition-colors ${isActive('/customer/menu')}`}>
          <div className="mb-1">{menuIcon}</div>
          <span className="text-[10px] font-bold tracking-wide">MENU</span>
        </Link>
        <Link href="/customer/cart" className={`flex flex-col items-center w-16 transition-colors ${isActive('/customer/cart')}`}>
           <div className="mb-1">{cartIcon}</div>
          <span className="text-[10px] font-bold tracking-wide">CART</span>
        </Link>
        <Link href="/customer/orders" className={`flex flex-col items-center w-16 transition-colors ${isActive('/customer/orders')}`}>
           <div className="mb-1">{orderIcon}</div>
          <span className="text-[10px] font-bold tracking-wide">ORDERS</span>
        </Link>
      </nav>
    </div>
  )
}
