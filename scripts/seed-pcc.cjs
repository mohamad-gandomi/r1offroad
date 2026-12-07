// Idempotent catalog & coupon seed for the R1 Offroad local PCC database.
const path = require('node:path')
const fs = require('node:fs')

const pccRoot = path.resolve(__dirname, '../pcc')
require(path.join(pccRoot, 'node_modules/ts-node')).register({
  transpileOnly: true,
  compilerOptions: { module: 'CommonJS', moduleResolution: 'Node' },
})

const { PrismaClient } = require(path.join(pccRoot, 'node_modules/@prisma/client'))
const { PRODUCTS, CATEGORIES } = require('../frontend/src/data/products.ts')

const envFile = fs.readFileSync(path.join(pccRoot, '.env'), 'utf8')
const getEnv = (key) => {
  const line = envFile.split(/\r?\n/).find((l) => l.startsWith(`${key}=`))
  return line ? line.slice(key.length + 1).replace(/^"|"$/g, '').trim() : ''
}
const dbUrl = getEnv('DATABASE_URL')
if (!dbUrl || !dbUrl.includes('/r1offroad_pcc?')) {
  throw new Error('Seed is restricted to the r1offroad_pcc local database')
}
process.env.DATABASE_URL = dbUrl
const publicOrigin = (getEnv('PUBLIC_API_ORIGIN') || 'http://localhost:4000').replace(/\/$/, '')
const uploadsDir = path.join(pccRoot, 'uploads')
const frontendPublicDir = path.resolve(__dirname, '../frontend/public')
fs.mkdirSync(uploadsDir, { recursive: true })

function syncProductMedia(relImagePath, altText) {
  const filename = path.basename(relImagePath)
  const srcPath = path.join(frontendPublicDir, relImagePath.replace(/^\//, ''))
  const destPath = path.join(uploadsDir, filename)
  if (fs.existsSync(srcPath) && !fs.existsSync(destPath)) {
    fs.copyFileSync(srcPath, destPath)
  }
  const size = fs.existsSync(destPath) ? fs.statSync(destPath).size : 0
  const url = `${publicOrigin}/uploads/${encodeURIComponent(filename)}`
  return { filename, size, url, altText }
}

const prisma = new PrismaClient()

const MAIN_CATEGORIES = [
  {
    slug: 'furniture',
    name: 'میز و صندلی',
    displayOrder: 1,
    children: [
      { slug: 'camping-chair', name: 'صندلی تاشو' },
      { slug: 'camping-table', name: 'میز کمپینگ' },
    ],
  },
  {
    slug: 'lighting',
    name: 'نور و روشنایی',
    displayOrder: 2,
    children: [
      { slug: 'led-lightbar', name: 'لایت‌بار آفرود' },
      { slug: 'camp-lantern', name: 'چراغ قوه و هدلامپ' },
    ],
  },
  {
    slug: 'tent',
    name: 'چادر و تجهیزات خواب',
    displayOrder: 3,
    children: [
      { slug: 'rooftop-tent', name: 'چادر سقفی' },
      { slug: 'sleeping-bag', name: 'کیسه‌خواب و زیرانداز' },
    ],
  },
  {
    slug: 'recovery',
    name: 'تجهیزات خودرو و آفرود',
    displayOrder: 4,
    children: [
      { slug: 'snatch-strap', name: 'تسمه و وینچ ریکاوری' },
      { slug: 'air-compressor', name: 'پمپ باد آفرود' },
    ],
  },
  {
    slug: 'kitchen',
    name: 'آشپزی، فلاسک و ظروف',
    displayOrder: 5,
    children: [
      { slug: 'car-fridge', name: 'یخچال خودرویی' },
      { slug: 'stove-cookware', name: 'اجاق، فلاسک و ظروف' },
    ],
  },
  {
    slug: 'storage',
    name: 'چاقو و ابزار',
    displayOrder: 6,
    children: [
      { slug: 'jerry-can', name: 'گالن و مخازن' },
      { slug: 'knives-tools', name: 'چاقو، تبر و ابزار' },
    ],
  },
]

const PRODUCT_SUBCATEGORY_MAP = {
  'r1-rooftop-tent-hard': 'rooftop-tent',
  'r1-sleeping-bag-down-15': 'sleeping-bag',
  'r1-snatch-strap-10t': 'snatch-strap',
  'r1-compressor-dual-cylinder': 'air-compressor',
  'r1-fridge-compressor-35l': 'car-fridge',
  'r1-lightbar-curved-120w': 'led-lightbar',
  'r1-camp-chair-moon': 'camping-chair',
  'r1-jerry-can-fuel-20l': 'jerry-can',
}

async function main() {
  // 1. Seed 6 Main Categories + Subcategories
  const categoryMap = new Map()
  for (const mainCat of MAIN_CATEGORIES) {
    const parent = await prisma.category.upsert({
      where: { slug: mainCat.slug },
      update: { name: mainCat.name, displayOrder: mainCat.displayOrder, parentId: null },
      create: { slug: mainCat.slug, name: mainCat.name, displayOrder: mainCat.displayOrder },
    })
    categoryMap.set(mainCat.slug, parent.id)

    for (let i = 0; i < mainCat.children.length; i++) {
      const sub = mainCat.children[i]
      const child = await prisma.category.upsert({
        where: { slug: sub.slug },
        update: { name: sub.name, parentId: parent.id, displayOrder: i + 1 },
        create: { slug: sub.slug, name: sub.name, parentId: parent.id, displayOrder: i + 1 },
      })
      categoryMap.set(sub.slug, child.id)
    }
  }

  // 2. Seed Products & Sync Media
  let created = 0
  for (const product of PRODUCTS) {
    const mediaInfo = syncProductMedia(product.image, product.title)
    await prisma.media.upsert({
      where: { filename: mediaInfo.filename },
      update: { url: mediaInfo.url, size: mediaInfo.size },
      create: {
        filename: mediaInfo.filename,
        originalName: mediaInfo.filename,
        mimeType: 'image/webp',
        size: mediaInfo.size,
        url: mediaInfo.url,
        altText: mediaInfo.altText,
      },
    })

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
      include: { images: true },
    })
    const targetCategoryId =
      categoryMap.get(PRODUCT_SUBCATEGORY_MAP[product.id]) ||
      categoryMap.get(product.category)

    if (existing) {
      // Sync categoryId to subcategory if needed & fix legacy /images/ URLs
      if (targetCategoryId && existing.categoryId !== targetCategoryId) {
        await prisma.product.update({
          where: { id: existing.id },
          data: { categoryId: targetCategoryId },
        })
      }
      for (const img of existing.images) {
        if (img.url.startsWith('/images/')) {
          await prisma.productImage.update({
            where: { id: img.id },
            data: { url: mediaInfo.url },
          })
        }
      }
      continue
    }

    const salePrice = product.discountPercent
      ? Math.round(product.basePrice * (1 - product.discountPercent / 100))
      : null

    const specifications = [
      { label: 'frontId', value: product.id },
      { label: 'brand', value: product.brand },
      { label: 'warranty', value: product.warranty },
      { label: 'material', value: product.material },
      ...Object.entries(product.specs || {}).map(([label, value]) => ({
        label,
        value: String(value),
      })),
    ]

    await prisma.product.create({
      data: {
        name: product.title,
        slug: product.slug,
        sku: product.id.toUpperCase(),
        productType: 'SIMPLE',
        isPhysical: true,
        description: product.description,
        shortDescription: product.subtitle,
        basePrice: product.basePrice,
        salePrice,
        manageStock: false,
        stockQuantity: product.inStock ? 25 : 0,
        status: 'PUBLISHED',
        featured: true,
        categoryId: targetCategoryId,
        weight: product.weightKg,
        dimensions: product.dimensions,
        specifications,
        images: {
          create: [{ url: mediaInfo.url, altText: product.title, isPrimary: true }],
        },
      },
    })
    created++
  }

  // Remove obsolete root 'backpack' category if empty
  await prisma.category.deleteMany({
    where: { slug: 'backpack', products: { none: {} }, children: { none: {} } },
  })

  // 3. Seed Discount Coupons
  const coupons = [
    { code: 'OFFROAD', description: 'تخفیف ۱۵ درصدی ویژه کمپینگ و آفرود', discountValue: 15 },
    { code: 'R1PRO', description: 'تخفیف ۱۰ درصدی باشگاه مشتریان R1', discountValue: 10 },
    { code: 'HESAM', description: 'کد تخفیف ویژه ۲۰ درصدی مدیریت', discountValue: 20 },
  ]
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: {
        code: c.code,
        description: c.description,
        discountType: 'PERCENTAGE',
        discountValue: c.discountValue,
        isActive: true,
      },
    })
  }

  // 4. Seed Hero Banners (home.hero) if empty
  const HERO_BANNERS = [
    {
      eyebrow: 'فصل ماجراجویی و کویر',
      displayTitle: 'چادرهای سقفی هاردشل آفرود R1',
      subtitle: 'باز و بسته شدن جک هیدرولیکی زیر ۶۰ ثانیه',
      image: '/images/banners/banner-rooftop.webp',
      linkUrl: '/products',
    },
    {
      eyebrow: 'تجهیزات نجات و امداد',
      displayTitle: 'ست‌های ریکاوری، تسمه و پمپ باد',
      subtitle: 'تسمه‌های جنبشی ۱۰ تن و شگل‌های الیافی نشکن',
      image: '/images/banners/banner-recovery.webp',
      linkUrl: '/products',
    },
    {
      eyebrow: 'روشنایی تریل و دید شبانه',
      displayTitle: 'لایت‌بار منحنی ۱۲۰ وات ضدآب IP68',
      subtitle: 'پرتاب نور ۶۰۰ متری با چیپ‌های پرقدرت Cree آمریکا',
      image: '/images/banners/banner-lighting.webp',
      linkUrl: '/products',
    },
    {
      eyebrow: 'خرید اقساطی اسنپ‌پی',
      displayTitle: 'خرید ۴ قسطه بدون ضامن و بهره',
      subtitle: 'تجهیز کامل خودرو و پرداخت آسان در ۴ ماه',
      image: '/images/banners/banner-snapp.webp',
      linkUrl: '/products',
    },
  ]

  await prisma.bannerPlacement.upsert({
    where: { key: 'home.hero' },
    update: {},
    create: { key: 'home.hero', version: 1 },
  })
  const existingBannersCount = await prisma.banner.count({ where: { placementKey: 'home.hero' } })
  if (existingBannersCount === 0) {
    for (let i = 0; i < HERO_BANNERS.length; i++) {
      const b = HERO_BANNERS[i]
      const mediaInfo = syncProductMedia(b.image, b.displayTitle)
      await prisma.media.upsert({
        where: { filename: mediaInfo.filename },
        update: { url: mediaInfo.url, size: mediaInfo.size },
        create: {
          filename: mediaInfo.filename,
          originalName: mediaInfo.filename,
          mimeType: 'image/webp',
          size: mediaInfo.size,
          url: mediaInfo.url,
          altText: b.displayTitle,
        },
      })
      await prisma.banner.create({
        data: {
          placementKey: 'home.hero',
          title: b.displayTitle,
          eyebrow: b.eyebrow,
          displayTitle: b.displayTitle,
          subtitle: b.subtitle,
          imageUrl: mediaInfo.url,
          altText: b.displayTitle,
          linkUrl: b.linkUrl,
          contentType: 'IMAGE',
          isActive: true,
          position: i,
        },
      })
    }
    console.log('Seeded 4 home.hero banners into PCC.')
  } else {
    console.log(`home.hero banners: ${existingBannersCount} already present.`)
  }

  console.log(`R1 Offroad catalog: ${created} created, ${PRODUCTS.length - created} already present. Coupons synced.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
