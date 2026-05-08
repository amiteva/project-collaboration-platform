const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  await prisma.taskComment.deleteMany()
  await prisma.task.deleteMany()
  await prisma.projectMember.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()

  const hash = (pw) => bcrypt.hashSync(pw, 10)

  // Users
  const aleks = await prisma.user.create({
    data: { name: 'Aleks', email: 'aleks@email.com', passwordHash: hash('password123'), role: 'ADMIN' },
  })
  const filip = await prisma.user.create({
    data: { name: 'Filip', email: 'filip@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const katerina = await prisma.user.create({
    data: { name: 'Katerina', email: 'katerina@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const zoran = await prisma.user.create({
    data: { name: 'Zoran', email: 'zoran@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const dimitar = await prisma.user.create({
    data: { name: 'Dimitar', email: 'dimitar@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const marin = await prisma.user.create({
    data: { name: 'Marin', email: 'marin@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const elena = await prisma.user.create({
    data: { name: 'Elena', email: 'elena@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const radica = await prisma.user.create({
    data: { name: 'Radica', email: 'radica@email.com', passwordHash: hash('password123'), role: 'USER' },
  })
  const iva = await prisma.user.create({
    data: { name: 'Iva', email: 'iva@email.com', passwordHash: hash('password123'), role: 'USER' },
  })

  // Project 1: Platform Redesign — aleks OWNER, filip + katerina MEMBERS
  const p1 = await prisma.project.create({
    data: {
      name: 'Platform Redesign',
      description: 'Full redesign of the internal platform UI with improved UX and accessibility.',
      ownerId: aleks.id,
    },
  })
  await prisma.projectMember.createMany({
    data: [
      { projectId: p1.id, userId: aleks.id, role: 'OWNER' },
      { projectId: p1.id, userId: filip.id, role: 'MEMBER' },
      { projectId: p1.id, userId: katerina.id, role: 'MEMBER' },
    ],
  })

  // Project 2: Mobile App — zoran OWNER, dimitar + aleks + iva MEMBERS
  const p2 = await prisma.project.create({
    data: {
      name: 'Mobile App',
      description: 'Cross-platform mobile application for iOS and Android.',
      ownerId: zoran.id,
    },
  })
  await prisma.projectMember.createMany({
    data: [
      { projectId: p2.id, userId: zoran.id, role: 'OWNER' },
      { projectId: p2.id, userId: dimitar.id, role: 'MEMBER' },
      { projectId: p2.id, userId: aleks.id, role: 'MEMBER' },
      { projectId: p2.id, userId: iva.id, role: 'MEMBER' },
    ],
  })

  // Project 3: Data Pipeline — dimitar OWNER, marin + elena MEMBERS
  const p3 = await prisma.project.create({
    data: {
      name: 'Data Pipeline',
      description: 'Build ETL pipeline for real-time analytics and reporting.',
      ownerId: dimitar.id,
    },
  })
  await prisma.projectMember.createMany({
    data: [
      { projectId: p3.id, userId: dimitar.id, role: 'OWNER' },
      { projectId: p3.id, userId: marin.id, role: 'MEMBER' },
      { projectId: p3.id, userId: elena.id, role: 'MEMBER' },
    ],
  })

  // Project 4: Marketing Campaign — marin OWNER, radica + iva + filip MEMBERS
  const p4 = await prisma.project.create({
    data: {
      name: 'Marketing Campaign',
      description: 'Q2 digital marketing campaign across social media and email channels.',
      ownerId: marin.id,
    },
  })
  await prisma.projectMember.createMany({
    data: [
      { projectId: p4.id, userId: marin.id, role: 'OWNER' },
      { projectId: p4.id, userId: radica.id, role: 'MEMBER' },
      { projectId: p4.id, userId: iva.id, role: 'MEMBER' },
      { projectId: p4.id, userId: filip.id, role: 'MEMBER' },
    ],
  })

  // Project 5: API Integration — katerina OWNER, zoran + aleks + radica MEMBERS
  const p5 = await prisma.project.create({
    data: {
      name: 'API Integration',
      description: 'Third-party API integrations for payment processing and shipping.',
      ownerId: katerina.id,
    },
  })
  await prisma.projectMember.createMany({
    data: [
      { projectId: p5.id, userId: katerina.id, role: 'OWNER' },
      { projectId: p5.id, userId: zoran.id, role: 'MEMBER' },
      { projectId: p5.id, userId: aleks.id, role: 'MEMBER' },
      { projectId: p5.id, userId: radica.id, role: 'MEMBER' },
    ],
  })

  // Tasks for Platform Redesign (p1)
  const t1 = await prisma.task.create({ data: { projectId: p1.id, title: 'Audit current UI components', description: 'Document all existing components and identify inconsistencies.', status: 'DONE', assignedToUserId: aleks.id, createdByUserId: aleks.id, dueDate: new Date('2026-02-15'), estimatedTime: 6 } })
  const t2 = await prisma.task.create({ data: { projectId: p1.id, title: 'Design new component library', description: 'Create reusable MUI-based component library aligned with new brand guidelines.', status: 'IN_PROGRESS', assignedToUserId: filip.id, createdByUserId: aleks.id, dueDate: new Date('2026-03-25'), estimatedTime: 20 } })
  const t3 = await prisma.task.create({ data: { projectId: p1.id, title: 'Implement dashboard redesign', description: 'Apply new design to the main dashboard page.', status: 'TODO', assignedToUserId: katerina.id, createdByUserId: aleks.id, dueDate: new Date('2026-04-10'), estimatedTime: 12 } })
  const t4 = await prisma.task.create({ data: { projectId: p1.id, title: 'Accessibility review', description: 'Ensure WCAG 2.1 AA compliance across all new components.', status: 'TODO', assignedToUserId: null, createdByUserId: filip.id, dueDate: new Date('2026-04-20'), estimatedTime: 8 } })

  // Tasks for Mobile App (p2)
  const t5 = await prisma.task.create({ data: { projectId: p2.id, title: 'Set up React Native project', description: 'Initialize project with navigation, state management, and CI setup.', status: 'DONE', assignedToUserId: zoran.id, createdByUserId: zoran.id, dueDate: new Date('2026-02-10'), estimatedTime: 5 } })
  const t6 = await prisma.task.create({ data: { projectId: p2.id, title: 'Build authentication screens', description: 'Login, register, and forgot password screens with form validation.', status: 'IN_PROGRESS', assignedToUserId: dimitar.id, createdByUserId: zoran.id, dueDate: new Date('2026-03-20'), estimatedTime: 10 } })
  const t7 = await prisma.task.create({ data: { projectId: p2.id, title: 'Push notification integration', description: 'Integrate Firebase Cloud Messaging for iOS and Android.', status: 'TODO', assignedToUserId: iva.id, createdByUserId: zoran.id, dueDate: new Date('2026-04-05'), estimatedTime: 8 } })

  // Tasks for Data Pipeline (p3)
  const t8 = await prisma.task.create({ data: { projectId: p3.id, title: 'Define data schema', description: 'Design the event schema and decide on data formats (Avro/JSON).', status: 'DONE', assignedToUserId: dimitar.id, createdByUserId: dimitar.id, dueDate: new Date('2026-02-20'), estimatedTime: 4 } })
  const t9 = await prisma.task.create({ data: { projectId: p3.id, title: 'Build ingestion service', description: 'Kafka consumer service to ingest events from all platform sources.', status: 'IN_PROGRESS', assignedToUserId: marin.id, createdByUserId: dimitar.id, dueDate: new Date('2026-03-30'), estimatedTime: 16 } })
  const t10 = await prisma.task.create({ data: { projectId: p3.id, title: 'Set up monitoring dashboards', description: 'Configure Grafana dashboards for pipeline health and throughput.', status: 'TODO', assignedToUserId: elena.id, createdByUserId: dimitar.id, dueDate: new Date('2026-04-15'), estimatedTime: 6 } })

  // Tasks for Marketing Campaign (p4)
  const t11 = await prisma.task.create({ data: { projectId: p4.id, title: 'Create content calendar', description: 'Plan all social media posts and email sends for Q2.', status: 'DONE', assignedToUserId: marin.id, createdByUserId: marin.id, dueDate: new Date('2026-02-28'), estimatedTime: 3 } })
  const t12 = await prisma.task.create({ data: { projectId: p4.id, title: 'Design campaign assets', description: 'Create banners, social graphics, and email templates in brand style.', status: 'IN_PROGRESS', assignedToUserId: radica.id, createdByUserId: marin.id, dueDate: new Date('2026-03-22'), estimatedTime: 14 } })
  const t13 = await prisma.task.create({ data: { projectId: p4.id, title: 'Set up email automation', description: 'Configure drip campaign sequences in Mailchimp.', status: 'TODO', assignedToUserId: filip.id, createdByUserId: marin.id, dueDate: new Date('2026-04-01'), estimatedTime: 5 } })

  // Tasks for API Integration (p5)
  const t14 = await prisma.task.create({ data: { projectId: p5.id, title: 'Stripe payment integration', description: 'Integrate Stripe for one-time payments and subscriptions.', status: 'DONE', assignedToUserId: katerina.id, createdByUserId: katerina.id, dueDate: new Date('2026-02-25'), estimatedTime: 12 } })
  const t15 = await prisma.task.create({ data: { projectId: p5.id, title: 'Shipping provider API', description: 'Connect to DHL and FedEx APIs for real-time shipping rates.', status: 'IN_PROGRESS', assignedToUserId: zoran.id, createdByUserId: katerina.id, dueDate: new Date('2026-03-28'), estimatedTime: 10 } })
  const t16 = await prisma.task.create({ data: { projectId: p5.id, title: 'Write integration tests', description: 'End-to-end tests for all third-party integrations with mock servers.', status: 'TODO', assignedToUserId: radica.id, createdByUserId: katerina.id, dueDate: new Date('2026-04-18'), estimatedTime: 8 } })

  // Comments
  await prisma.taskComment.createMany({
    data: [
      { taskId: t1.id, userId: filip.id, content: 'Found around 40 components, many with duplicated styles. Good starting point.' },
      { taskId: t1.id, userId: aleks.id, content: 'Great work. Lets prioritize the navigation and form components first.' },
      { taskId: t2.id, userId: katerina.id, content: 'The new button variants look much cleaner. Can we also add a ghost variant?' },
      { taskId: t2.id, userId: filip.id, content: 'Already added it in the latest commit. Check the Storybook.' },
      { taskId: t5.id, userId: dimitar.id, content: 'Setup looks solid. Should we use Expo or bare React Native?' },
      { taskId: t5.id, userId: zoran.id, content: 'Going with bare RN for more control over native modules.' },
      { taskId: t6.id, userId: zoran.id, content: 'Remember to add biometric login support for iOS.' },
      { taskId: t8.id, userId: marin.id, content: 'JSON is simpler for now but we should plan migration to Avro for scale.' },
      { taskId: t8.id, userId: dimitar.id, content: 'Agreed. Will add a migration path in the architecture doc.' },
      { taskId: t9.id, userId: elena.id, content: 'What is the expected throughput? Need to size the consumer group properly.' },
      { taskId: t9.id, userId: marin.id, content: 'Around 5k events per second at peak. Will document in the README.' },
      { taskId: t11.id, userId: radica.id, content: 'Content calendar looks good! Can we add the LinkedIn posts too?' },
      { taskId: t11.id, userId: marin.id, content: 'Added LinkedIn. Also added slots for the blog posts.' },
      { taskId: t14.id, userId: zoran.id, content: 'Webhooks working correctly in staging. Ready for production testing.' },
      { taskId: t14.id, userId: katerina.id, content: 'Great. Lets do a final security review before going live.' },
      { taskId: t15.id, userId: katerina.id, content: 'DHL rate endpoint has a 2s latency. We should cache the responses.' },
      { taskId: t15.id, userId: zoran.id, content: 'Adding Redis cache with 10-minute TTL. Should fix the latency issue.' },
    ],
  })

  console.log('Seed complete!')
  console.log('')
  console.log('Accounts (all passwords: password123):')
  console.log('  aleks@email.com    ADMIN — Owner: Platform Redesign | Member: Mobile App, API Integration')
  console.log('  filip@email.com    USER  — Member: Platform Redesign, Marketing Campaign')
  console.log('  katerina@email.com USER  — Owner: API Integration | Member: Platform Redesign')
  console.log('  zoran@email.com    USER  — Owner: Mobile App | Member: API Integration')
  console.log('  dimitar@email.com  USER  — Owner: Data Pipeline | Member: Mobile App')
  console.log('  marin@email.com    USER  — Owner: Marketing Campaign | Member: Data Pipeline')
  console.log('  elena@email.com    USER  — Member: Data Pipeline')
  console.log('  radica@email.com   USER  — Member: Marketing Campaign, API Integration')
  console.log('  iva@email.com      USER  — Member: Mobile App, Marketing Campaign')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
