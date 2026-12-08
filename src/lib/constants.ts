export const DEFAULT_CENTER = {
  lat: 13.0827,
  lng: 80.2707,
  label: 'Chennai · Tamil Nadu Hub',
}

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export const TIME_SLOTS = [
  '07:00 - 09:00',
  '09:00 - 11:00',
  '11:00 - 13:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
] as const

export const JOB_TYPES = [
  'Part-Time',
  'Weekend Only',
  'Evening Shift',
  'Morning Shift',
  'One-Day Event',
  'Flexible',
] as const

export const ALL_SKILLS = [
  'Customer Service',
  'Cashier / POS',
  'Mathematics',
  'Science Tutoring',
  'English Communication',
  'Delivery / Two-Wheeler',
  'Event Coordination',
  'Photography',
  'Excel / Data Entry',
  'Social Media',
  'Barista / Cafe',
  'Inventory & Stock',
  'Graphic Design',
  'Python / Coding',
] as const

export const TAMIL_NADU_DISTRICTS = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kancheepuram',
  'Kanniyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivaganga',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi',
  'Tiruchirappalli',
  'Tirunelveli',
  'Tirupathur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Viluppuram',
  'Virudhunagar',
] as const

export interface JobCategoryPreset {
  id: string
  name: string
  description: string
  image: string
}

export const JOB_CATEGORY_PRESETS: JobCategoryPreset[] = [
  {
    id: 'cat-delivery',
    name: 'Delivery & Errands',
    description: 'Hyperlocal campus, pharmacy, bakery, and book deliveries on flexible shifts.',
    image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-tutoring',
    name: 'Tutoring & Coaching',
    description: 'Home & coaching-center tuition for Samacheer, State Board, math, coding & English.',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-retail',
    name: 'Shop & Retail Help',
    description: 'Evening billing desk, store organization, bookstore helper, and customer care.',
    image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-events',
    name: 'Events & Campus Crew',
    description: 'Weekend expos, college fest logistics, registration desks, and photography.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-cafe',
    name: 'Cafe & Barista',
    description: 'Specialty coffee counters, dessert parlors, and quick-serve bakery shifts.',
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-data',
    name: 'Data Entry & Office',
    description: 'Spreadsheet cataloging, clinic reception, and invoice digitization around classes.',
    image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=600&q=80',
  },
]

export const PUBLIC_FAQS = [
  {
    q: 'How does NearJob match me with Tamil Nadu shifts?',
    a: 'NearJob compares your place or district in Tamil Nadu, verified skills, and preferred working hours (morning, evening, or weekend) to calculate a Match % score.',
  },
  {
    q: 'Are employers on NearJob screened and safe?',
    a: 'Yes. Local businesses in Tamil Nadu undergo registration checks and ongoing job moderation review so students only see legitimate shifts with transparent hourly or per-shift pay.',
  },
  {
    q: 'Is there any fee for students to apply?',
    a: 'Never. NearJob is 100% free for college students across Tamil Nadu to search by place, filter by working hours, upload resumes, apply, and chat directly with employers.',
  },
  {
    q: 'Can I work only on weekends or evenings after college?',
    a: 'Absolutely! Filter shifts by Morning (6 AM – 12 PM), Afternoon (12 PM – 5 PM), Evening (5 PM – 10 PM), or Weekend Only to pick part-time roles that fit your timetable.',
  },
  {
    q: 'How quickly do employers respond?',
    a: 'Most local employers across Chennai, Coimbatore, Madurai, Trichy, Salem, and Vellore respond within 4–24 hours in built-in NearJob chat.',
  },
]
