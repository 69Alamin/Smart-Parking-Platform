export const plans = [
  {
    id: 'standard',
    name: 'Standard parking',
    price: '৳60',
    unit: '/hr',
    from: true,
    blurb: 'Secure, verified facilities',
    features: [
      'Pay only for the hours you use',
      'Live space availability',
      'OTP check-in and check-out',
      'Digital receipt (PDF) after every stay',
    ],
    cta: 'Get started',
  },
  {
    id: 'premium',
    name: 'Premium locations',
    price: '৳120',
    unit: '/hr',
    from: true,
    blurb: 'Prime locations and covered bays',
    features: [
      'Covered bays in prime areas',
      'EV charging at selected locations',
      'Priority support from managers',
      'Everything in Standard',
    ],
    cta: 'Get started',
    featured: true,
  },
  {
    id: 'monthly',
    name: 'Monthly pass',
    price: '৳3,500',
    unit: '/month',
    from: true,
    blurb: 'Perfect for daily commuters',
    features: [
      'A dedicated spot every working day',
      'Skip the daily booking',
      'One simple monthly receipt',
      'Everything in Standard',
    ],
    cta: 'Get started',
  },
]

export const pricingFaqs = [
  {
    q: 'How is the parking fee calculated?',
    a: 'You pay an hourly rate set for each parking location. Your fee is the rate multiplied by the time slot you reserve, with no subscription and no hidden service fees.',
  },
  {
    q: 'Can the hourly rate change?',
    a: 'Yes. Each location can adjust its rate depending on demand, for example during peak hours. The rate you see when you reserve is the rate you pay.',
  },
  {
    q: 'Do I need an account to see prices?',
    a: 'No. Anyone can browse locations, availability and prices. You only need a driver account when you want to reserve a space.',
  },
  {
    q: 'How do I pay and get a receipt?',
    a: 'After your stay, you can download a PDF receipt from your parking history in your driver account.',
  },
]

export const supportFaqs = [
  {
    q: 'Do I need an account to reserve parking?',
    a: 'Yes. Guests can browse locations and prices, but reserving a space requires a driver account. Sign-up takes about a minute and new driver accounts are approved by our admin team.',
  },
  {
    q: 'How does check-in work?',
    a: 'When you arrive, you give the parking manager your one-time code (OTP) from the app. They verify it and your session starts. Check-out works the same way.',
  },
  {
    q: 'I found a problem or a violation at a parking lot. What should I do?',
    a: 'Registered drivers can report issues directly from their account. For anything urgent, call our support line and we will contact the parking manager.',
  },
  {
    q: 'How long does account approval take?',
    a: 'Most driver accounts are reviewed within one business day. You will be notified as soon as your account is approved.',
  },
]
