import type {
  AttributeDefinition,
  Category,
  Collection,
  Customer,
  Discount,
  FAQ,
  Order,
  PaymentMethod,
  Product,
  ShippingMethod,
  StaticPage,
  Testimonial,
} from '../types/domain'

export const categories: Category[] = [
  { id: 'cat-fashion', slug: 'fashion', name: 'Wardrobe', description: 'Natural fabrics and enduring silhouettes.', image: '/images/hero-retail.png', active: true, sortOrder: 1 },
  { id: 'cat-home', slug: 'home-living', name: 'Home & Living', description: 'Useful objects with a sculptural point of view.', image: '/images/hero-retail.png', active: true, sortOrder: 2 },
  { id: 'cat-tech', slug: 'technology', name: 'Technology', description: 'Thoughtful technology for everyday life.', image: '/images/hero-retail.png', active: true, sortOrder: 3 },
  { id: 'cat-beauty', slug: 'beauty-wellness', name: 'Beauty & Wellness', description: 'Daily rituals, refined.', image: '/images/hero-retail.png', active: true, sortOrder: 4 },
  { id: 'cat-grocery', slug: 'pantry', name: 'Pantry', description: 'Exceptional staples from small makers.', image: '/images/hero-retail.png', active: true, sortOrder: 5 },
  { id: 'cat-gifts', slug: 'gifts', name: 'Gifts', description: 'Objects worth giving and receiving.', image: '/images/hero-retail.png', active: true, sortOrder: 6 },
]

const productBlueprints = [
  ['Merino Column Cardigan', 'Elowen', 'cat-fashion', 6890, 'Size', ['XS', 'S', 'M', 'L'], 'Forest'],
  ['Sculpted Leather Tote', 'Atelier No. 8', 'cat-fashion', 12400, 'Colour', ['Olive', 'Oxblood', 'Black'], 'Olive'],
  ['Relaxed Linen Shirt', 'Common Thread', 'cat-fashion', 4490, 'Size', ['S', 'M', 'L', 'XL'], 'Ivory'],
  ['Pleated Day Trouser', 'Elowen', 'cat-fashion', 5290, 'Size', ['26', '28', '30', '32'], 'Charcoal'],
  ['Everyday Wool Scarf', 'North Loom', 'cat-fashion', 2890, 'Colour', ['Moss', 'Oat', 'Rust'], 'Moss'],
  ['Cloud Lounge Chair', 'Form & Field', 'cat-home', 42900, 'Finish', ['Ivory', 'Moss'], 'Ivory'],
  ['Travertine Side Table', 'Aster House', 'cat-home', 18900, 'Material', ['Travertine', 'Marble'], 'Travertine'],
  ['Hand-thrown Carafe', 'Mori Studio', 'cat-home', 2490, 'Colour', ['Chalk', 'Ink'], 'Chalk'],
  ['Linen Table Set', 'North Loom', 'cat-home', 3590, 'Size', ['4 place', '6 place'], 'Oat'],
  ['Portable Amber Lamp', 'Form & Field', 'cat-home', 7900, 'Finish', ['Brass', 'Graphite'], 'Brass'],
  ['Studio ANC Headphones', 'Orra', 'cat-tech', 15990, 'Colour', ['Black', 'Stone'], 'Black'],
  ['Pocket Projector', 'Orra', 'cat-tech', 28900, 'Storage', ['32 GB', '64 GB'], '64 GB'],
  ['Mechanical Desk Keyboard', 'Arc Systems', 'cat-tech', 8490, 'Switch', ['Quiet', 'Tactile'], 'Quiet'],
  ['Smart Ceramic Speaker', 'Mori Audio', 'cat-tech', 11900, 'Colour', ['Chalk', 'Charcoal'], 'Chalk'],
  ['Travel Power Station', 'Arc Systems', 'cat-tech', 13490, 'Capacity', ['10K mAh', '20K mAh'], '20K mAh'],
  ['Restorative Face Oil', 'Nara Botanics', 'cat-beauty', 1890, 'Size', ['15 ml', '30 ml'], '30 ml'],
  ['Mineral Daily Screen', 'Nara Botanics', 'cat-beauty', 1490, 'Size', ['30 ml', '50 ml'], '50 ml'],
  ['Hinoki Bath Soak', 'Quiet Hours', 'cat-beauty', 1290, 'Size', ['250 g', '500 g'], '250 g'],
  ['Sculpting Hand Balm', 'Quiet Hours', 'cat-beauty', 890, 'Fragrance', ['Hinoki', 'Unscented'], 'Hinoki'],
  ['Silk Sleep Set', 'Elowen', 'cat-beauty', 3290, 'Colour', ['Stone', 'Rose'], 'Stone'],
  ['Single-origin Filter Coffee', 'Field Notes', 'cat-grocery', 780, 'Weight', ['250 g', '500 g'], '250 g'],
  ['Wild Forest Honey', 'Open Acre', 'cat-grocery', 690, 'Pack size', ['250 g', '500 g'], '500 g'],
  ['Stone-milled Chocolate', 'Field Notes', 'cat-grocery', 390, 'Cocoa', ['70%', '85%'], '70%'],
  ['Heritage Olive Oil', 'Open Acre', 'cat-grocery', 1490, 'Size', ['500 ml', '1 L'], '500 ml'],
  ['Ceremonial Tea Set', 'Mori Studio', 'cat-gifts', 5490, 'Colour', ['Ash', 'Ink'], 'Ash'],
  ['Desk Ritual Gift Box', 'Arden & Row', 'cat-gifts', 3890, 'Set', ['Essential', 'Complete'], 'Complete'],
  ['Weekend Host Set', 'Arden & Row', 'cat-gifts', 7290, 'Set', ['Classic', 'Celebration'], 'Classic'],
  ['Botanical Discovery Kit', 'Nara Botanics', 'cat-gifts', 2690, 'Set', ['Three piece', 'Five piece'], 'Five piece'],
  ['Modern Home Library', 'Edition House', 'cat-gifts', 4990, 'Volume', ['Design', 'Food', 'Travel'], 'Design'],
  ['Digital Gift Card', 'Arden & Row', 'cat-gifts', 2500, 'Value', ['₹2,500', '₹5,000', '₹10,000'], '₹2,500'],
] as const

export const products: Product[] = productBlueprints.map((item, index) => {
  const [name, brand, categoryId, price, optionName, optionValues, attributeValue] = item
  const optionCode = optionName.toLowerCase().replaceAll(' ', '-')
  const stock = index % 9 === 0 ? 0 : 6 + ((index * 7) % 44)
  return {
    id: `product-${index + 1}`,
    slug: name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'),
    name,
    sku: `AR-${String(index + 1).padStart(4, '0')}`,
    shortDescription: `A refined ${name.toLowerCase()} selected for its quality, function, and enduring design.`,
    description: `Made with close attention to materials and detail, the ${name} is designed to earn its place in your everyday. Each piece is responsibly sourced and carefully finished.`,
    brand,
    categoryId,
    collectionIds: index < 8 ? ['collection-new'] : index % 3 === 0 ? ['collection-icons'] : ['collection-everyday'],
    images: [
      { id: `image-${index + 1}-a`, url: '/images/hero-retail.png', alt: name, primary: true },
      { id: `image-${index + 1}-b`, url: '/images/hero-retail.png', alt: `${name} detail` },
    ],
    price,
    compareAtPrice: index % 3 === 0 ? Math.round(price * 1.22) : undefined,
    costPrice: Math.round(price * 0.54),
    taxStatus: 'taxable',
    stock,
    lowStockThreshold: 5,
    rating: 4 + ((index * 3) % 10) / 10,
    reviewCount: 12 + index * 7,
    badge: stock === 0 ? 'Sold out' : index < 5 ? 'New' : index % 4 === 0 ? 'Bestseller' : undefined,
    tags: [categoryId.replace('cat-', ''), index % 2 ? 'modern' : 'classic'],
    options: [{ code: optionCode, name: optionName, values: [...optionValues], required: true }],
    variants: optionValues.map((value, optionIndex) => ({
      id: `variant-${index + 1}-${optionIndex + 1}`,
      sku: `AR-${String(index + 1).padStart(4, '0')}-${optionIndex + 1}`,
      optionValues: { [optionCode]: value },
      price,
      stock: stock === 0 ? 0 : 2 + optionIndex * 3,
    })),
    attributes: [
      { code: optionCode, name: optionName, value: attributeValue },
      { code: 'care', name: 'Care', value: 'Follow maker instructions' },
    ],
    seoTitle: `${name} by ${brand}`,
    seoDescription: `Shop ${name} from ${brand}.`,
    status: 'active',
    featured: index % 6 === 0,
    createdAt: new Date(2026, 6, 28 - (index % 24)).toISOString(),
    sales: 22 + ((index * 19) % 160),
  }
})

export const collections: Collection[] = [
  { id: 'collection-new', slug: 'new-noted', name: 'New & Noted', description: 'The newest additions to our considered collection.', image: '/images/hero-retail.png', type: 'manual', productIds: products.slice(0, 8).map((p) => p.id), active: true },
  { id: 'collection-icons', slug: 'modern-icons', name: 'Modern Icons', description: 'Future classics across every category.', image: '/images/hero-retail.png', type: 'manual', productIds: products.filter((_, i) => i % 3 === 0).map((p) => p.id), active: true },
  { id: 'collection-everyday', slug: 'everyday-objects', name: 'Everyday Objects', description: 'Useful things, improved.', image: '/images/hero-retail.png', type: 'rule-based', productIds: products.slice(8, 22).map((p) => p.id), active: true },
  { id: 'collection-gifts', slug: 'gifts-under-5000', name: 'Gifts under ₹5,000', description: 'Thoughtful gestures for every occasion.', image: '/images/hero-retail.png', type: 'rule-based', productIds: products.filter((p) => p.price < 5000).map((p) => p.id), active: true },
]

export const attributeDefinitions: AttributeDefinition[] = [
  { id: 'attr-size', name: 'Size', code: 'size', inputType: 'dropdown', required: true, createsVariants: true, filterable: true, visibleOnProduct: true, allowedValues: ['XS', 'S', 'M', 'L', 'XL'], sortOrder: 1 },
  { id: 'attr-colour', name: 'Colour', code: 'colour', inputType: 'colour', required: false, createsVariants: true, filterable: true, visibleOnProduct: true, allowedValues: ['Black', 'Ivory', 'Olive', 'Stone'], sortOrder: 2 },
  { id: 'attr-material', name: 'Material', code: 'material', inputType: 'dropdown', required: false, createsVariants: false, filterable: true, visibleOnProduct: true, allowedValues: ['Cotton', 'Linen', 'Wool', 'Wood', 'Stone', 'Metal'], sortOrder: 3 },
  { id: 'attr-storage', name: 'Storage', code: 'storage', inputType: 'dropdown', required: false, createsVariants: true, filterable: true, visibleOnProduct: true, allowedValues: ['32 GB', '64 GB', '128 GB', '256 GB'], sortOrder: 4 },
]

export const customers: Customer[] = Array.from({ length: 8 }, (_, index) => ({
  id: `customer-${index + 1}`,
  name: ['Maya Iyer', 'Kabir Shah', 'Aanya Rao', 'Rohan Mehta', 'Tara Bose', 'Neel Kapoor', 'Ira Sen', 'Dev Menon'][index],
  email: index === 0 ? 'customer@example.com' : `customer${index + 1}@example.com`,
  phone: `+91 98${String(76543210 + index).padStart(8, '0')}`,
  status: index === 7 ? 'blocked' : 'active',
  addresses: [{ id: `address-${index + 1}`, label: 'Home', firstName: ['Maya', 'Kabir', 'Aanya', 'Rohan', 'Tara', 'Neel', 'Ira', 'Dev'][index], lastName: ['Iyer', 'Shah', 'Rao', 'Mehta', 'Bose', 'Kapoor', 'Sen', 'Menon'][index], line1: `${12 + index}, Residency Road`, city: 'Bengaluru', region: 'Karnataka', postalCode: '560025', country: 'India', phone: `+91 98765 4321${index}`, isDefault: true }],
  tags: index % 3 === 0 ? ['VIP'] : ['Retail'],
  totalSpent: 6800 + index * 12450,
  joinedAt: new Date(2025, index, 12).toISOString(),
}))

export const orders: Order[] = Array.from({ length: 10 }, (_, index) => {
  const product = products[index]
  const customer = customers[index % customers.length]
  const quantity = 1 + (index % 2)
  const subtotal = product.price * quantity
  return {
    id: `ARV-${1048 + index}`,
    customerId: customer.id,
    customerName: customer.name,
    email: customer.email,
    items: [{ id: `order-item-${index}`, productId: product.id, name: product.name, image: product.images[0].url, quantity, unitPrice: product.price, selectedOptions: product.variants[0].optionValues }],
    shippingAddress: customer.addresses[0],
    status: ['placed', 'confirmed', 'packed', 'shipped', 'delivered'][index % 5] as Order['status'],
    paymentStatus: index % 4 === 0 ? 'pending' : 'paid',
    paymentMethod: index % 3 === 0 ? 'Cash on delivery' : 'UPI',
    subtotal,
    discount: index % 3 === 0 ? 500 : 0,
    shipping: subtotal > 5000 ? 0 : 199,
    tax: Math.round(subtotal * 0.05),
    total: subtotal + Math.round(subtotal * 0.05) + (subtotal > 5000 ? 0 : 199) - (index % 3 === 0 ? 500 : 0),
    createdAt: new Date(2026, 6, 31 - index).toISOString(),
    estimatedDelivery: new Date(2026, 7, 4 + index).toISOString(),
  }
})

export const discounts: Discount[] = [
  { id: 'discount-1', code: 'WELCOME10', type: 'percentage', value: 10, minimumPurchase: 1000, startsAt: '2026-01-01', endsAt: '2027-01-01', usageLimit: 1000, perCustomerLimit: 1, active: true },
  { id: 'discount-2', code: 'ARVI500', type: 'fixed', value: 500, minimumPurchase: 5000, startsAt: '2026-06-01', endsAt: '2026-12-31', usageLimit: 500, active: true },
  { id: 'discount-3', code: 'FREESHIP', type: 'free-shipping', value: 0, minimumPurchase: 1500, startsAt: '2026-01-01', endsAt: '2027-01-01', active: true },
]

export const paymentMethods: PaymentMethod[] = [
  { id: 'pay-upi', type: 'upi', name: 'UPI', description: 'Pay using any UPI app', enabled: true, sortOrder: 1, testMode: true },
  { id: 'pay-card', type: 'card', name: 'Credit or debit card', description: 'Mock card form for testing only', enabled: true, sortOrder: 2, testMode: true },
  { id: 'pay-netbanking', type: 'net-banking', name: 'Net banking', description: 'Select your bank after placing the order', enabled: true, sortOrder: 3, testMode: true },
  { id: 'pay-wallet', type: 'wallet', name: 'Wallet', description: 'Choose a supported digital wallet', enabled: false, sortOrder: 4, testMode: true },
  { id: 'pay-cod', type: 'cod', name: 'Cash on delivery', description: 'Pay when your order arrives', enabled: true, sortOrder: 5, testMode: true },
  { id: 'pay-emi', type: 'emi', name: 'EMI', description: 'Monthly payment options coming soon', enabled: false, sortOrder: 6, testMode: true },
]

export const shippingMethods: ShippingMethod[] = [
  { id: 'ship-standard', name: 'Standard delivery', description: 'Tracked ground delivery', charge: 199, freeThreshold: 5000, estimatedDays: '3–5 business days', enabled: true },
  { id: 'ship-express', name: 'Express delivery', description: 'Priority air delivery', charge: 499, estimatedDays: '1–2 business days', enabled: true },
  { id: 'ship-pickup', name: 'Studio pickup', description: 'Collect from our Bengaluru studio', charge: 0, estimatedDays: 'Ready within 1 business day', enabled: true },
]

export const faqs: FAQ[] = [
  { id: 'faq-1', question: 'How can I track my order?', answer: 'Open your account orders page and select the order to see its latest status.' },
  { id: 'faq-2', question: 'What is your return window?', answer: 'Eligible unused items can be returned within 14 days of delivery.' },
  { id: 'faq-3', question: 'Do you ship across India?', answer: 'Yes, we deliver to most serviceable postcodes across India.' },
]

export const testimonials: Testimonial[] = [
  { id: 'test-1', name: 'Anika S.', role: 'Architect', quote: 'Everything feels selected with a point of view, yet genuinely useful.', rating: 5 },
  { id: 'test-2', name: 'Rahul M.', role: 'Product designer', quote: 'The quality matched the photography and delivery was considered throughout.', rating: 5 },
  { id: 'test-3', name: 'Leena P.', role: 'Stylist', quote: 'My first stop for thoughtful gifts that do not feel predictable.', rating: 5 },
]

export const staticPages: StaticPage[] = [
  { id: 'page-about', title: 'Our Story', slug: 'about', content: 'Arden & Row brings together useful, beautiful objects from makers who care about materials, process, and longevity.', seoTitle: 'Our Story | Arden & Row', seoDescription: 'Learn about our approach to considered retail.', published: true },
  { id: 'page-privacy', title: 'Privacy Policy', slug: 'privacy-policy', content: 'This demonstration application does not submit personal information to a production backend.', seoTitle: 'Privacy Policy', seoDescription: 'Privacy policy', published: true },
  { id: 'page-terms', title: 'Terms & Conditions', slug: 'terms-and-conditions', content: 'All transactions in this frontend demonstration are simulated and no payment is processed.', seoTitle: 'Terms', seoDescription: 'Terms and conditions', published: true },
  { id: 'page-shipping', title: 'Shipping Policy', slug: 'shipping-policy', content: 'Shipping estimates and charges are shown at checkout and are configurable by the store administrator.', seoTitle: 'Shipping Policy', seoDescription: 'Shipping policy', published: true },
  { id: 'page-return', title: 'Return Policy', slug: 'return-policy', content: 'Eligible unused items may be returned within 14 days of delivery.', seoTitle: 'Return Policy', seoDescription: 'Return policy', published: true },
]
