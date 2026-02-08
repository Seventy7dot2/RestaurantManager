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

// --- Order Management ---

export async function getActiveOrdersForManager() {
    return await prisma.order.findMany({
        where: {
            status: { in: [OrderStatus.PLACED, OrderStatus.CONFIRMED] }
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
        orderBy: { createdAt: 'asc' }
    })
}

export async function getClosedOrdersForManager() {
    return await prisma.order.findMany({
        where: {
            status: { in: [OrderStatus.DELIVERED, OrderStatus.CANCELLED] }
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
        orderBy: { updatedAt: 'desc' },
        take: 50 // Limit to last 50 closed orders for performance
    })
}

export async function printBill(tableId: number) {
    // Generate bill details
    // Find active session for table
    const activeSession = await prisma.customerSession.findFirst({
        where: { tableId, sessionActive: true },
        include: {
            table: true,
            orders: {
                where: { NOT: { status: OrderStatus.CANCELLED } },
                include: { items: { include: { menuItem: true } } }
            }
        }
    })

    if (!activeSession) return { success: false, error: 'No active session' }

    // Aggregate items
    const aggregatedItems: Record<number, { name: string; quantity: number; price: number; total: number }> = {}

    activeSession.orders.forEach(order => {
        order.items.forEach(item => {
            const id = item.menuItemId
            if (aggregatedItems[id]) {
                aggregatedItems[id].quantity += item.quantity
                aggregatedItems[id].total += Number(item.price) * item.quantity
            } else {
                aggregatedItems[id] = {
                    name: item.menuItem.name,
                    quantity: item.quantity,
                    price: Number(item.price),
                    total: Number(item.price) * item.quantity
                }
            }
        })
    })

    const items = Object.values(aggregatedItems)
    const totalAmount = items.reduce((sum, item) => sum + item.total, 0)
    
    return { 
        success: true, 
        bill: {
            tableNumber: activeSession.table.tableNumber,
            date: new Date().toLocaleString(),
            items,
            totalAmount
        }
    }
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

export async function registerCustomerManually(tableId: number, name: string, phoneNumber: string) {
    // Basic check: Must be numeric
    if (!/^\d+$/.test(phoneNumber)) {
        return { success: false, error: 'Phone number must contain only numbers' }
    }

    try {
        const user = await prisma.user.upsert({
            where: { phoneNumber: BigInt(phoneNumber) },
            update: {},
            create: { phoneNumber: BigInt(phoneNumber) }
        })

        await prisma.customerSession.create({
            data: {
                userId: user.id,
                tableId,
                sessionActive: true
            }
        })
        revalidatePath('/manager')
        return { success: true }
    } catch {
        return { success: false, error: 'Registration failed' }
    }
}

export async function addManagerOrder(tableId: number, items: { menuItemId: number, quantity: number }[]) {
    try {
        const session = await prisma.customerSession.findFirst({
            where: { tableId, sessionActive: true }
        })
        if (!session) return { success: false, error: 'No active session' }

        // Create order directly as PLACED
        const order = await prisma.order.create({
            data: {
                tableId,
                sessionId: session.id,
                status: OrderStatus.PLACED,
                totalAmount: 0 // Will update below
            }
        })

        let total = 0
        for (const item of items) {
            const menuItem = await prisma.menu.findUnique({ where: { id: item.menuItemId } })
            if (menuItem) {
                const price = Number(menuItem.price) * item.quantity
                total += price
                await prisma.orderItem.create({
                    data: {
                        orderId: order.id,
                        menuItemId: item.menuItemId,
                        quantity: item.quantity,
                        price: new Decimal(price)
                    }
                })
            }
        }

        await prisma.order.update({
            where: { id: order.id },
            data: { totalAmount: new Decimal(total) }
        })

        revalidatePath('/manager')
        return { success: true }
    } catch {
        return { success: false, error: 'Failed to add order' }
    }
}

export async function cancelOrderManager(orderId: number) {
    try {
        await prisma.order.update({
            where: { id: orderId },
            data: { status: OrderStatus.CANCELLED }
        })
        revalidatePath('/manager')
        return { success: true }
    } catch {
        return { success: false, error: 'Failed to cancel order' }
    }
}
