import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with Arabic data...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  // ─── Users ───
  const admin = await prisma.user.upsert({
    where: { email: 'admin@supermarket.com' },
    update: {},
    create: {
      email: 'admin@supermarket.com',
      passwordHash: hashedPassword,
      fullName: 'مدير النظام',
      phone: '0500000001',
      role: 'ADMIN',
    },
  });

  const hr = await prisma.user.upsert({
    where: { email: 'hr@supermarket.com' },
    update: {},
    create: {
      email: 'hr@supermarket.com',
      passwordHash: hashedPassword,
      fullName: 'أحمد الموارد البشرية',
      phone: '0500000002',
      role: 'HR',
    },
  });

  const supervisor = await prisma.user.upsert({
    where: { email: 'supervisor@supermarket.com' },
    update: {},
    create: {
      email: 'supervisor@supermarket.com',
      passwordHash: hashedPassword,
      fullName: 'محمد المشرف',
      phone: '0500000003',
      role: 'SUPERVISOR',
    },
  });

  const cashier1 = await prisma.user.upsert({
    where: { email: 'cashier1@supermarket.com' },
    update: {},
    create: {
      email: 'cashier1@supermarket.com',
      passwordHash: hashedPassword,
      fullName: 'سعيد الكاشير',
      phone: '0500000004',
      role: 'CASHIER',
    },
  });

  const cashier2 = await prisma.user.upsert({
    where: { email: 'cashier2@supermarket.com' },
    update: {},
    create: {
      email: 'cashier2@supermarket.com',
      passwordHash: hashedPassword,
      fullName: 'خالد الكاشير',
      phone: '0500000005',
      role: 'CASHIER',
    },
  });

  // ─── Employee Profiles ───
  const empAdmin = await prisma.employee.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id, nationalId: '1000000001', jobTitle: 'مدير النظام', basicSalary: 15000, hireDate: new Date('2020-01-01') },
  });

  await prisma.employee.upsert({
    where: { userId: hr.id },
    update: {},
    create: { userId: hr.id, nationalId: '1000000002', jobTitle: 'أخصائي موارد بشرية', basicSalary: 8000, hireDate: new Date('2021-03-15') },
  });

  await prisma.employee.upsert({
    where: { userId: supervisor.id },
    update: {},
    create: { userId: supervisor.id, nationalId: '1000000003', jobTitle: 'مشرف مبيعات', basicSalary: 6000, hireDate: new Date('2022-06-01') },
  });

  await prisma.employee.upsert({
    where: { userId: cashier1.id },
    update: {},
    create: { userId: cashier1.id, nationalId: '1000000004', jobTitle: 'كاشير أول', basicSalary: 3500, hireDate: new Date('2023-01-10') },
  });

  await prisma.employee.upsert({
    where: { userId: cashier2.id },
    update: {},
    create: { userId: cashier2.id, nationalId: '1000000005', jobTitle: 'كاشير', basicSalary: 3000, hireDate: new Date('2023-09-20') },
  });

  // ─── Shifts ───
  const morning = await prisma.shift.upsert({
    where: { id: 1 },
    update: {},
    create: { name: 'Morning', nameAr: 'صباحية', startTime: '06:00', endTime: '14:00', lateGrace: 15 },
  });

  const evening = await prisma.shift.upsert({
    where: { id: 2 },
    update: {},
    create: { name: 'Evening', nameAr: 'مسائية', startTime: '14:00', endTime: '22:00', lateGrace: 15 },
  });

  await prisma.shift.upsert({
    where: { id: 3 },
    update: {},
    create: { name: 'Night', nameAr: 'ليلية', startTime: '22:00', endTime: '06:00', lateGrace: 10 },
  });

  // ─── Shift Assignments ───
  await prisma.shiftAssignment.createMany({
    data: [
      { userId: cashier1.id, shiftId: morning.id, startDate: new Date('2024-01-01') },
      { userId: cashier2.id, shiftId: evening.id, startDate: new Date('2024-01-01') },
      { userId: supervisor.id, shiftId: morning.id, startDate: new Date('2024-01-01') },
    ],
    skipDuplicates: true,
  });

  // ─── Products ───
  const products = [
    { barcode: '6201000000010', name: 'Full Fat Milk 1L', nameAr: 'حليب كامل الدسم 1 لتر', price: 7.50, costPrice: 5.25, stock: 200, unit: 'قطعة' },
    { barcode: '6201000000027', name: 'Brown Bread 500g', nameAr: 'خبز أسمر 500 غرام', price: 4.00, costPrice: 2.80, stock: 150, unit: 'قطعة' },
    { barcode: '6201000000034', name: 'White Sugar 1kg', nameAr: 'سكر أبيض 1 كجم', price: 6.00, costPrice: 4.20, stock: 300, unit: 'كيس' },
    { barcode: '6201000000041', name: 'Cooking Oil 1.5L', nameAr: 'زيت طبخ 1.5 لتر', price: 18.00, costPrice: 13.50, stock: 100, unit: 'عبوة' },
    { barcode: '6201000000058', name: 'Basmati Rice 5kg', nameAr: 'أرز بسمتي 5 كجم', price: 32.00, costPrice: 24.00, stock: 80, unit: 'كيس' },
    { barcode: '6201000000065', name: 'Mineral Water 1.5L', nameAr: 'مياه معدنية 1.5 لتر', price: 2.00, costPrice: 1.20, stock: 500, unit: 'قارورة' },
    { barcode: '6201000000072', name: 'Tomato Paste 140g', nameAr: 'معجون طماطم 140 غرام', price: 3.50, costPrice: 2.45, stock: 250, unit: 'علبة' },
    { barcode: '6201000000089', name: 'Chicken Breasts 1kg', nameAr: 'صدور دجاج 1 كجم', price: 28.00, costPrice: 21.00, stock: 60, unit: 'كيلو' },
    { barcode: '6201000000096', name: 'Greek Yogurt 500g', nameAr: 'زبادي يوناني 500 غرام', price: 10.00, costPrice: 7.00, stock: 120, unit: 'عبوة' },
    { barcode: '6201000000102', name: 'Pasta 400g', nameAr: 'معكرونة 400 غرام', price: 3.00, costPrice: 2.10, stock: 180, unit: 'قطعة' },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { barcode: p.barcode },
      update: {},
      create: p,
    });
  }

  // ─── Sample Tasks ───
  const task1 = await prisma.task.create({
    data: {
      title: 'ترتيب الرفوف - قسم البقالة',
      description: 'يرجى ترتيب وتنظيم رفوف قسم البقالة والتأكد من تواريخ الصلاحية',
      status: 'PENDING',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 86400000),
      createdById: supervisor.id,
      assignments: { create: { userId: cashier1.id } },
    },
  });

  await prisma.task.create({
    data: {
      title: 'جرد يومي للمنتجات الطازجة',
      description: 'التحقق من تواريخ انتهاء صلاحية الألبان واللحوم',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      dueDate: new Date(Date.now() + 3600000 * 3),
      createdById: supervisor.id,
      isRecurring: true,
      recurrence: { create: { frequency: 'DAILY', interval: 1 } },
      assignments: { create: { userId: cashier2.id } },
    },
  });

  await prisma.task.create({
    data: {
      title: 'تنظيف الممر رقم 3',
      description: 'تنظيف ومسح الممر الثالث وتعقيم العربات',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      createdById: supervisor.id,
      assignments: { create: { userId: cashier1.id, completedAt: new Date() } },
    },
  });

  // ─── Notification for task1 ───
  await prisma.notification.create({
    data: {
      userId: cashier1.id,
      taskId: task1.id,
      type: 'TASK_ASSIGNED',
      title: 'مهمة جديدة',
      body: `تم تعيين مهمة "${task1.title}" لك من قبل ${supervisor.fullName}`,
    },
  });

  console.log('✅ Seeding complete!');
  console.log('');
  console.log('📋 Credentials (password for all: 123456):');
  console.log('   Admin:      admin@supermarket.com');
  console.log('   HR:         hr@supermarket.com');
  console.log('   Supervisor: supervisor@supermarket.com');
  console.log('   Cashier 1:  cashier1@supermarket.com');
  console.log('   Cashier 2:  cashier2@supermarket.com');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
