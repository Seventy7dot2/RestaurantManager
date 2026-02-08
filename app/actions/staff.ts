'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { TableStatus, OrderStatus, RequestStatus } from '@prisma/client'

export async function getStaffTables() {
    return await prisma.table.findMany({
        where: { status: { not: TableStatus.DELETED } },
        orderBy: { tableNumber: 'asc' },
        include: {
            sessions: {
                where: { sessionActive: true },
                include: { user: true }
            }
        }
    })
}

export async function getStaffDashboardData() {
    const activeOrders = await prisma.order.findMany({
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

    const waiterRequests = await prisma.waiterRequest.findMany({
        where: { status: RequestStatus.PENDING },
        include: { table: true }
    })

    const newRegistrations = await prisma.customerSession.findMany({
        where: {
            sessionActive: true,
        },
        orderBy: { createdAt: 'desc' },
        include: { 
            table: true,
            user: true
        }, 
        take: 20
    })

    return { activeOrders, waiterRequests, newRegistrations }
}

export async function updateOrderStatus(orderId: number, status: OrderStatus) {
    await prisma.order.update({
        where: { id: orderId },
        data: { status }
    })
    revalidatePath('/staff')
    return { success: true }
}

export async function resolveRequest(requestId: number) {
    await prisma.waiterRequest.update({
        where: { id: requestId },
        data: { status: RequestStatus.COMPLETED }
    })
    revalidatePath('/staff')
    return { success: true }
}
