'use client'

import { getMenu } from '@/app/actions/manager' // Reusing getMenu
import { addToCart } from '@/app/actions/customer'
import { useState, useEffect } from 'react'
import { useCustomerSession } from '@/hooks/useCustomerSession'
import { useRouter } from 'next/navigation'

// We need a server component wrapper or just fetch in client for simplicity in this mixed mode
// Actually, better to fetch data in a server component parement and pass to client.
// But keeping it simple for prototype: Client component with data fetching is disallowed in Server Actions directly if not careful.
// Let's make this page simple: Use a Server Component to fetch Menu, then pass to Client Wrapper.

import MenuList from './MenuList'

export default async function MenuPage() {
    const menu = await getMenu()
    return <MenuList menu={menu} />
}
