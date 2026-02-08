import { PrismaClient, TableStatus, StaffRole, OrderStatus, RequestStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding ...')

  // 1. Create Tables
  console.log('Seeding tables...')
  for (let i = 1; i <= 10; i++) {
    await prisma.table.upsert({
      where: { tableNumber: i },
      update: {
        // If it exists, ensure it has the correct QR code URL just in case
        qrCodeUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/customer?table=${i}`,
      },
      create: {
        tableNumber: i,
        qrCodeUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/customer?table=${i}`,
        status: TableStatus.ACTIVE
      }
    })
  }

  // 2. Create Menu Items
  console.log('Seeding menu...')
  const menuItems = [
    { name: 'Crispy Corn', category: 'Starters', price: 150 },
    { name: 'Chicken Wings', category: 'Starters', price: 250 },
    { name: 'Paneer Tikka', category: 'Starters', price: 200 },
    { name: 'Butter Chicken', category: 'Main Course', price: 350 },
    { name: 'Dal Makhani', category: 'Main Course', price: 280 },
    { name: 'Garlic Naan', category: 'Main Course', price: 50 },
    { name: 'Veg Biryani', category: 'Main Course', price: 250 },
    { name: 'Chicken Biryani', category: 'Main Course', price: 300 },
    { name: 'Chocolate Brownie', category: 'Desserts', price: 180 },
    { name: 'Ice Cream', category: 'Desserts', price: 100 },
    { name: 'Coke', category: 'Beverages', price: 50 },
    { name: 'Lime Soda', category: 'Beverages', price: 80 },
  ]

  for (const item of menuItems) {
    // Check if item exists by name to avoid duplicates since name isn't unique in schema but logically should constitute uniqueness for seeding
    const existing = await prisma.menu.findFirst({
        where: { name: item.name }
    })

    if (!existing) {
        await prisma.menu.create({
            data: {
                name: item.name,
                category: item.category,
                price: item.price,
                isAvailable: true
            }
        })
    } else {
        // Optional: Update price if needed
        await prisma.menu.update({
            where: { id: existing.id },
            data: { price: item.price, category: item.category }
        })
    }
  }

  // 3. Create Staff
  console.log('Seeding staff...')
  const staffMembers = [
      { name: 'Alice Manager', role: StaffRole.MANAGER },
      { name: 'Bob Waiter', role: StaffRole.WAITER },
      { name: 'Charlie Admin', role: StaffRole.ADMIN },
  ]

  for (const staff of staffMembers) {
      const existing = await prisma.staff.findFirst({
          where: { name: staff.name }
      })

      if (!existing) {
          await prisma.staff.create({
              data: {
                  name: staff.name,
                  role: staff.role,
                  email: `${staff.name.toLowerCase().replace(/\s+/g, '')}@example.com`,
                  password: 'password123' // password123
              }
          })
      }
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
