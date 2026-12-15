/**
 * Realistic demo data. This is only used to seed an empty browser;
 * after the first visit localStorage becomes the single source of truth.
 */

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

const now = Date.now()
const hoursAgo = (hours) => new Date(now - hours * 60 * 60 * 1000).toISOString()

export const seedCategories = [
  {
    id: 'starters',
    name: 'Starters',
    description: 'Small plates to wake up your appetite.',
    icon: 'utensils',
    createdAt: hoursAgo(24 * 120),
  },
  {
    id: 'pizza',
    name: 'Pizza',
    description: 'Wood-fired, blistered crusts and generous toppings.',
    icon: 'pizza',
    createdAt: hoursAgo(24 * 120),
  },
  {
    id: 'pasta',
    name: 'Pasta',
    description: 'Fresh pasta rolled in-house every morning.',
    icon: 'wheat',
    createdAt: hoursAgo(24 * 120),
  },
  {
    id: 'mains',
    name: 'Mains',
    description: 'Hearty plates from land and sea.',
    icon: 'chef-hat',
    createdAt: hoursAgo(24 * 120),
  },
  {
    id: 'salads',
    name: 'Salads',
    description: 'Crisp, seasonal and full of colour.',
    icon: 'salad',
    createdAt: hoursAgo(24 * 120),
  },
  {
    id: 'desserts',
    name: 'Desserts',
    description: 'A sweet finish, made in our pastry kitchen.',
    icon: 'cake',
    createdAt: hoursAgo(24 * 120),
  },
]

export const seedProducts = [
  {
    id: 'bruschetta',
    categoryId: 'starters',
    name: 'Tomato & Basil Bruschetta',
    description:
      'Toasted sourdough, vine-ripened tomatoes, torn basil, garlic and a drizzle of Sicilian olive oil.',
    price: 9.5,
    image: img('photo-1572695157366-5e585ab2b69f'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 90),
  },
  {
    id: 'calamari',
    categoryId: 'starters',
    name: 'Crispy Calamari',
    description:
      'Lightly floured squid, fried until golden and served with lemon aioli and charred lemon.',
    price: 12,
    image: img('photo-1599487488170-d11ec9c172f0'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 90),
  },
  {
    id: 'burrata',
    categoryId: 'starters',
    name: 'Burrata & Heirloom Tomato',
    description:
      'Creamy burrata, heritage tomatoes, basil oil and toasted focaccia on the side.',
    price: 14,
    image: img('photo-1546069901-ba9599a7e63c'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 90),
  },
  {
    id: 'truffle-fries',
    categoryId: 'starters',
    name: 'Truffle Parmesan Fries',
    description:
      'Hand-cut fries tossed with truffle oil, aged parmesan and a pinch of sea salt.',
    price: 7.5,
    image: img('photo-1573080496219-bb080dd4f877'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 90),
  },
  {
    id: 'margherita',
    categoryId: 'pizza',
    name: 'Margherita',
    description:
      'San Marzano tomato, fior di latte, fresh basil and extra virgin olive oil on a 48-hour dough.',
    price: 16,
    image: img('photo-1574071318508-1cdbab80d002'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 88),
  },
  {
    id: 'diavola',
    categoryId: 'pizza',
    name: 'Diavola',
    description:
      'Spicy salami, tomato, mozzarella, chilli flakes and a touch of honey to balance the heat.',
    price: 18,
    image: img('photo-1628840042765-356cda07504e'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 88),
  },
  {
    id: 'truffle-mushroom-pizza',
    categoryId: 'pizza',
    name: 'Truffle Mushroom',
    description:
      'Roasted mushrooms, taleggio, caramelised onions and truffle cream. Earthy and rich.',
    price: 19,
    image: img('photo-1513104890138-7c749659a591'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 88),
  },
  {
    id: 'prosciutto-rucola',
    categoryId: 'pizza',
    name: 'Prosciutto & Rucola',
    description:
      'Prosciutto di Parma, rocket, shaved parmesan and lemon dressing over a white base.',
    price: 20,
    image: img('photo-1593560708920-61dd98c46a4e'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 88),
  },
  {
    id: 'cacio-e-pepe',
    categoryId: 'pasta',
    name: 'Cacio e Pepe',
    description:
      'Tonnarelli, Pecorino Romano and cracked black pepper. Simple, silky and satisfying.',
    price: 16,
    image: img('photo-1621996346565-e3dbc646d9a9'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 80),
  },
  {
    id: 'rigatoni-vodka',
    categoryId: 'pasta',
    name: 'Rigatoni alla Vodka',
    description:
      'Rigatoni in a velvety tomato-cream sauce with chilli, basil and a generous grating of parmesan.',
    price: 17,
    image: img('photo-1598866594230-a7c12756260f'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 80),
  },
  {
    id: 'seafood-linguine',
    categoryId: 'pasta',
    name: 'Seafood Linguine',
    description:
      'Prawns, mussels and calamari with garlic, white wine, cherry tomato and parsley.',
    price: 24,
    image: img('photo-1563379926898-05f4575a45d8'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 80),
  },
  {
    id: 'mushroom-ravioli',
    categoryId: 'pasta',
    name: 'Wild Mushroom Ravioli',
    description:
      'Hand-folded ravioli filled with wild mushrooms, finished with sage butter and pecorino.',
    price: 21,
    image: img('photo-1587740908075-9e245070dfaa'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 80),
  },
  {
    id: 'sea-bass',
    categoryId: 'mains',
    name: 'Grilled Sea Bass',
    description:
      'Line-caught sea bass with crushed potatoes, salsa verde and a warm herb salad.',
    price: 27,
    image: img('photo-1519708227418-c8fd9a32b7a2'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 70),
  },
  {
    id: 'roast-chicken',
    categoryId: 'mains',
    name: 'Herb Roast Chicken',
    description:
      'Free-range chicken, rosemary jus, roasted garlic and seasonal root vegetables.',
    price: 24,
    image: img('photo-1532550907401-a500c9a57435'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 70),
  },
  {
    id: 'ribeye',
    categoryId: 'mains',
    name: 'Dry-Aged Ribeye',
    description:
      '28-day dry-aged ribeye with peppercorn sauce, confit shallots and triple-cooked chips.',
    price: 32,
    image: img('photo-1544025162-d76694265947'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 70),
  },
  {
    id: 'lamb-ragu',
    categoryId: 'mains',
    name: 'Slow-Braised Lamb Ragù',
    description:
      'Eight-hour lamb shoulder with gremolata, creamy polenta and charred spring onions.',
    price: 26,
    image: img('photo-1547592180-85f173990554'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 70),
  },
  {
    id: 'caesar-salad',
    categoryId: 'salads',
    name: 'Classic Caesar',
    description:
      'Little gem, sourdough croutons, aged parmesan and house Caesar dressing.',
    price: 13,
    image: img('photo-1550304943-4f24f54ddde9'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 60),
  },
  {
    id: 'quinoa-bowl',
    categoryId: 'salads',
    name: 'Mediterranean Quinoa',
    description:
      'Quinoa, cucumber, olives, cherry tomato, feta and a lemon-oregano dressing.',
    price: 14,
    image: img('photo-1512621776951-a57141f2eefd'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 60),
  },
  {
    id: 'rocket-pear',
    categoryId: 'salads',
    name: 'Rocket & Pear',
    description:
      'Peppery rocket, poached pear, candied walnuts and blue cheese with a honey vinaigrette.',
    price: 12,
    image: img('photo-1505253716362-afaea1d3d1af'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 60),
  },
  {
    id: 'tiramisu',
    categoryId: 'desserts',
    name: 'Classic Tiramisu',
    description:
      'Espresso-soaked savoiardi, mascarpone cream and a dusting of dark cocoa.',
    price: 8.5,
    image: img('photo-1571877227200-a0d98ea607e9'),
    featured: true,
    available: true,
    createdAt: hoursAgo(24 * 50),
  },
  {
    id: 'chocolate-fondant',
    categoryId: 'desserts',
    name: 'Dark Chocolate Fondant',
    description:
      'Warm 70% chocolate cake with a molten centre and vanilla bean ice cream.',
    price: 9,
    image: img('photo-1606313564200-e75d5e30476c'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 50),
  },
  {
    id: 'lemon-tart',
    categoryId: 'desserts',
    name: 'Amalfi Lemon Tart',
    description:
      'Sharp lemon curd in a buttery pastry shell with torched Italian meringue.',
    price: 8,
    image: img('photo-1519915028121-7d3463d20b13'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 50),
  },
  {
    id: 'pistachio-gelato',
    categoryId: 'desserts',
    name: 'Pistachio Gelato',
    description:
      'Two scoops of Sicilian pistachio gelato with toasted pistachio crumble.',
    price: 6.5,
    image: img('photo-1563805042-7684c019e1cb'),
    featured: false,
    available: true,
    createdAt: hoursAgo(24 * 50),
  },
]

export const seedUsers = [
  {
    id: 'u-admin',
    name: 'Marco Rossi',
    email: 'admin@restoplus.com',
    password: 'admin123',
    role: 'admin',
    phone: '+1 (415) 555-0114',
    address: 'RestoPlus Kitchen, 128 Market Street, San Francisco',
    createdAt: hoursAgo(24 * 400),
  },
  {
    id: 'u-client-alex',
    name: 'Alex Morgan',
    email: 'client@restoplus.com',
    password: 'client123',
    role: 'client',
    phone: '+1 (415) 555-0192',
    address: '44 Fillmore Street, Apt 3B, San Francisco',
    createdAt: hoursAgo(24 * 70),
  },
  {
    id: 'u-client-sofia',
    name: 'Sofia Reyes',
    email: 'sofia@restoplus.com',
    password: 'sofia123',
    role: 'client',
    phone: '+1 (415) 555-0177',
    address: '12 Hayes Valley, San Francisco',
    createdAt: hoursAgo(24 * 30),
  },
]

const FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'completed']
const STEP_MINUTES = [0, 6, 22, 48, 75]
const STEP_NOTES = {
  pending: 'Order placed by the client.',
  confirmed: 'Order confirmed by the restaurant.',
  preparing: 'The kitchen has started preparing your order.',
  ready: 'Your order is ready for pickup or service.',
  completed: 'Order completed. Thank you for dining with us!',
}

function buildHistory(status, createdAt) {
  const created = new Date(createdAt).getTime()
  if (status === 'cancelled') {
    return [
      {
        status: 'pending',
        at: new Date(created).toISOString(),
        note: STEP_NOTES.pending,
      },
      {
        status: 'cancelled',
        at: new Date(created + 14 * 60 * 1000).toISOString(),
        note: 'Order cancelled by the restaurant.',
      },
    ]
  }
  const lastIndex = FLOW.indexOf(status)
  return FLOW.slice(0, lastIndex + 1).map((value, index) => ({
    status: value,
    at: new Date(created + STEP_MINUTES[index] * 60 * 1000).toISOString(),
    note: STEP_NOTES[value],
  }))
}

const productsById = Object.fromEntries(seedProducts.map((p) => [p.id, p]))
const categoriesById = Object.fromEntries(seedCategories.map((c) => [c.id, c]))

function makeOrder({
  id,
  reference,
  user,
  entries,
  status,
  createdAt,
  notes = '',
}) {
  const items = entries.map(([productId, quantity]) => {
    const product = productsById[productId]
    return {
      productId,
      name: product.name,
      image: product.image,
      categoryName: categoriesById[product.categoryId]?.name || '',
      unitPrice: product.price,
      quantity,
      lineTotal: Math.round(product.price * quantity * 100) / 100,
    }
  })
  const total = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100
  const history = buildHistory(status, createdAt)
  return {
    id,
    reference,
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: user.phone || '',
    deliveryNotes: notes,
    items,
    subtotal: total,
    total,
    status,
    statusHistory: history,
    createdAt,
    updatedAt: history[history.length - 1].at,
  }
}

export const seedOrders = [
  makeOrder({
    id: 'order-1008',
    reference: 'RP-5Q9L4Z',
    user: seedUsers[2],
    entries: [
      ['margherita', 2],
    ],
    status: 'cancelled',
    createdAt: hoursAgo(24 * 4 + 2),
    notes: 'Extra basil on the side, please.',
  }),
  makeOrder({
    id: 'order-1005',
    reference: 'RP-6H4J9P',
    user: seedUsers[1],
    entries: [
      ['diavola', 1],
      ['calamari', 1],
    ],
    status: 'completed',
    createdAt: hoursAgo(24 * 6 + 4),
  }),
  makeOrder({
    id: 'order-1006',
    reference: 'RP-1V7R3K',
    user: seedUsers[2],
    entries: [
      ['burrata', 1],
      ['cacio-e-pepe', 2],
      ['chocolate-fondant', 1],
    ],
    status: 'completed',
    createdAt: hoursAgo(24 * 2 + 5),
  }),
  makeOrder({
    id: 'order-1001',
    reference: 'RP-4K7M2Q',
    user: seedUsers[1],
    entries: [
      ['margherita', 1],
      ['caesar-salad', 1],
    ],
    status: 'completed',
    createdAt: hoursAgo(24 * 2 + 1),
  }),
  makeOrder({
    id: 'order-1002',
    reference: 'RP-9B2X6L',
    user: seedUsers[2],
    entries: [
      ['ribeye', 1],
      ['truffle-fries', 1],
    ],
    status: 'preparing',
    createdAt: hoursAgo(4),
    notes: 'Steak medium rare. Please leave the order at reception.',
  }),
  makeOrder({
    id: 'order-1003',
    reference: 'RP-7T5N8D',
    user: seedUsers[1],
    entries: [
      ['rigatoni-vodka', 2],
      ['tiramisu', 1],
    ],
    status: 'confirmed',
    createdAt: hoursAgo(3),
  }),
  makeOrder({
    id: 'order-1007',
    reference: 'RP-8M2S5T',
    user: seedUsers[1],
    entries: [
      ['roast-chicken', 1],
      ['rocket-pear', 1],
    ],
    status: 'ready',
    createdAt: hoursAgo(1),
  }),
  makeOrder({
    id: 'order-1004',
    reference: 'RP-3C8W1F',
    user: seedUsers[2],
    entries: [
      ['sea-bass', 1],
      ['quinoa-bowl', 1],
    ],
    status: 'pending',
    createdAt: hoursAgo(0.4),
    notes: 'No dairy in the salad, please.',
  }),
]
