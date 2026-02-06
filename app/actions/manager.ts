'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { TableStatus, OrderStatus, RequestStatus } from '@prisma/client'
import { Decimal } from '@prisma/client/runtime/library'

// --- Table Management ---

export async function getTables() {
  const tables = await prisma.table.findMany({
    where: { status: { not: TableStatus.DELETED } },
    orderBy: { tableNumber: 'asc' },
    include: {
      sessions: {
        where: { sessionActive: true },
        include: {
            user: true, // Include the user info (name/phone)
            orders: {
                where: { NOT: { status: OrderStatus.CANCELLED } },
                include: { items: true }
            }
        }
      },
      requests: {
          where: { status: RequestStatus.PENDING }
      }
    }
  })
  return tables
}

export async function createTable(tableNumber: number) {
  try {
    const table = await prisma.table.create({
      data: {
        tableNumber,
        qrCodeUrl: `${process.env.NEXT_PUBLIC_APP_URL}/customer?table=${tableNumber}`,
        status: TableStatus.ACTIVE
      }
    })
    revalidatePath('/manager/tables')
    return { success: true, data: table }
  } catch {
    return { success: false, error: 'Table creation failed' }
  }
}

export async function toggleTableStatus(id: number, isActive: boolean) {
    await prisma.table.update({
        where: { id },
        data: { status: isActive ? TableStatus.ACTIVE : TableStatus.DISABLED }
    })
    revalidatePath('/manager/tables')
    return { success: true }
}

export async function deleteTable(id: number) {
    await prisma.table.update({
        where: { id },
        data: { status: TableStatus.DELETED }
    })
    revalidatePath('/manager/tables')
    return { success: true }
}

// --- Menu Management ---

export async function getMenu() {
  return await prisma.menu.findMany({
    orderBy: { category: 'asc' }
  })
}

export async function createMenuItem(data: { name: string; category: string; price: number }) {
  try {
    const item = await prisma.menu.create({
      data: {
        name: data.name,
        category: data.category,
        price: new Decimal(data.price),
        isAvailable: true
      }
    })
    revalidatePath('/manager/menu')
    return { success: true, data: item }
  } catch {
    return { success: false, error: 'Failed to create menu item' }
  }
}

export async function updateMenuItem(id: number, data: Partial<{ name: string; category: string; price: number; isAvailable: boolean }>) {
  try {
    const updateData: any = { ...data }
    if (data.price !== undefined) {
        updateData.price = new Decimal(data.price)
    }

    const item = await prisma.menu.update({
      where: { id },
      data: updateData
    })

    revalidatePath('/manager/menu')
    return { success: true, data: item }
  } catch {
    return { success: false, error: 'Failed to update menu item' }
  }
}

export async function deleteMenuItem(id: number) {
  try {
    await prisma.menu.delete({ where: { id } })
    revalidatePath('/manager/menu')
    return { success: true }
  } catch {
    return { success: false, error: 'Failed to delete menu item' }
  }
}

// --- Manager Order/Bill View ---

export async function getActiveOrdersForManager() {
    return await prisma.order.findMany({
        where: {
            NOT: { status: OrderStatus.CANCELLED } 
        },
        include: {
            table: true,
            session: {
                include: { user: true }
            },
            items: {
                include: { menuItem: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function printBill(tableId: number) {
    // Generate bill details
    // Find active session for table
    const activeSession = await prisma.customerSession.findFirst({
        where: { tableId, sessionActive: true },
        include: {
            orders: {
                where: { NOT: { status: OrderStatus.CANCELLED } },
                include: { items: { include: { menuItem: true } } }
            }
        }
    })

    if (!activeSession) return { success: false, error: 'No active session' }

    // Calculate totals, etc.
    const totalAmount = activeSession.orders.reduce((sum, order) => sum.add(order.totalAmount), new Decimal(0))
    
    // In a real app, this might generate a PDF or send to a printer.
    // Here we returns data for the frontend to show a "Printing..." toast or modal.
    return { success: true, totalAmount, items: activeSession.orders.flatMap(o => o.items) }
}

export async function closeTableSession(tableId: number) {
    // End all active sessions for this table
    await prisma.customerSession.updateMany({
        where: { tableId, sessionActive: true },
        data: { sessionActive: false }
    })
    revalidatePath('/manager')
    return { success: true }
}
