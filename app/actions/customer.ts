'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { OrderStatus } from '@prisma/client'
import { Decimal } from '@prisma/client/runtime/library'

// --- Customer Auth ---

export async function registerCustomer(name: string, phoneNumber: string, tableId: number) {
  // Strict check: Must be exactly 10 digits
  if (!/^\d{10}$/.test(phoneNumber)) {
      return { success: false, error: 'Phone number must be exactly 10 digits' }
  }

  // Generate simple 4 digit OTP
  const otp = Math.floor(1000 + Math.random() * 9000).toString()
  
  try {
    // Upsert User based on phone number
    const user = await prisma.user.upsert({
      where: { phoneNumber: BigInt(phoneNumber) },
      update: {},
      create: { phoneNumber: BigInt(phoneNumber) }
    })

    // Create a new session for this visit
    const session = await prisma.customerSession.create({
      data: {
        userId: user.id,
        tableId,
        otp, // In real app, hash this
        sessionActive: true
      }
    })

    // Return the session ID as `customerId` for frontend compatibility
    return { success: true, customerId: session.id }
  } catch {
    return { success: false, error: 'Registration failed' }
  }
}

export async function verifyOtp(customerId: number, otp: string) {
  // customerId maps to CustomerSession ID
  const session = await prisma.customerSession.findUnique({
    where: { id: customerId }
  })

  if (session && session.otp === otp) {
    return { success: true }
  }
  return { success: false, error: 'Invalid OTP' }
}

export async function validateSession(customerId: number, tableId: number) {
    const session = await prisma.customerSession.findUnique({
        where: { id: customerId }
    })
    
    if (session && session.tableId === tableId && session.sessionActive) {
        return { success: true }
    }
    return { success: false }
}

// --- Ordering ---

export async function addToCart(tableId: number, customerId: number, menuItemId: number, quantity: number) {
  try {
    // customerId = sessionId
    // Find existing CART order or create one
    let order = await prisma.order.findFirst({
        where: {
            tableId,
            sessionId: customerId,
            status: OrderStatus.CART
        }
    })

    if (!order) {
        order = await prisma.order.create({
            data: {
                tableId,
                sessionId: customerId,
                status: OrderStatus.CART
            }
        })
    }

    // Check if item already exists in cart order
    const existingItem = await prisma.orderItem.findFirst({
        where: {
            orderId: order.id,
            menuItemId
        }
    })

    const menuItem = await prisma.menu.findUnique({ where: { id: menuItemId } })
    if (!menuItem) throw new Error('Item not found')

    if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity
        const newPrice = menuItem.price.mul(newQuantity)

        await prisma.orderItem.update({
            where: { id: existingItem.id },
            data: {
                quantity: newQuantity,
                price: newPrice
            }
        })
    } else {
        // Create new
        const price = menuItem.price.mul(quantity)
        
        await prisma.orderItem.create({
            data: {
                orderId: order.id,
                menuItemId,
                quantity,
                price
            }
        })
    }
    
    // Update total amount
    const total = await prisma.orderItem.aggregate({
        where: { orderId: order.id },
        _sum: { price: true }
    })
    
    await prisma.order.update({
        where: { id: order.id },
        data: { totalAmount: total._sum.price || new Decimal(0) }
    })

    revalidatePath('/customer/cart')
    return { success: true }
  } catch (error) {
      console.error(error)
    return { success: false, error: 'Failed to add to cart' }
  }
}

export async function decreaseCartItem(tableId: number, customerId: number, menuItemId: number) {
  try {
     const order = await prisma.order.findFirst({
        where: { tableId, sessionId: customerId, status: OrderStatus.CART }
    })
    if (!order) return { success: false }

    const existingItem = await prisma.orderItem.findFirst({
        where: { orderId: order.id, menuItemId }
    })

    if (!existingItem) return { success: false }

    const menuItem = await prisma.menu.findUnique({ where: { id: menuItemId } })
    if (!menuItem) return { success: false }

    if (existingItem.quantity > 1) {
         const newQuantity = existingItem.quantity - 1
         const newPrice = menuItem.price.mul(newQuantity)

         await prisma.orderItem.update({
            where: { id: existingItem.id },
            data: {
                quantity: newQuantity,
                price: newPrice
            }
        })
    } else {
        await prisma.orderItem.delete({ where: { id: existingItem.id } })
    }

    // Update total
    const total = await prisma.orderItem.aggregate({
        where: { orderId: order.id },
        _sum: { price: true }
    })

    await prisma.order.update({
        where: { id: order.id },
        data: { totalAmount: total._sum.price || new Decimal(0) }
    })

    revalidatePath('/customer/cart')
    return { success: true }
  } catch {
      return { success: false }
  }
}

export async function placeOrder(orderId: number) {
    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { session: true }
        })

        if (!order) return { success: false, error: 'Order not found' }
        if (!order.session.sessionActive) return { success: false, error: 'Session is closed. Please ask staff to open a new session.' }

        await prisma.order.update({
            where: { id: orderId },
            data: { status: OrderStatus.PLACED }
        })
        return { success: true }
    } catch {
        return { success: false, error: 'Failed to place order' }
    }
}

export async function getCustomerOrders(customerId: number) {
    // customerId is sessionId
    return await prisma.order.findMany({
        where: { sessionId: customerId },
        include: {
            items: {
                include: { menuItem: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function getCart(customerId: number) {
    return await prisma.order.findFirst({
        where: { sessionId: customerId, status: OrderStatus.CART },
        include: {
            items: {
                include: { menuItem: true }
            }
        }
    })
}

export async function createWaiterRequest(tableId: number, message: string) {
    await prisma.waiterRequest.create({
        data: { tableId, message }
    })
    return { success: true }
}
