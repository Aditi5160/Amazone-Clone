/**
 * Amazon.in Clone Catalog, Hero Carousel, 4-Column Deal Grids & Offers
 */

export const PINCODE_DIRECTORY = {
  "411005": "Pune 411005",
  "411001": "Pune 411001",
  "400001": "Mumbai 400001",
  "110001": "New Delhi 110001",
  "560001": "Bengaluru 560001",
  "500001": "Hyderabad 500001",
  "600001": "Chennai 600001",
  "700001": "Kolkata 700001",
  "380001": "Ahmedabad 380001"
};

export const HERO_CARDS = [
  {
    id: "hero-1",
    theme: "hero-card-red",
    layout: "full-bleed",
    title: "Starting ₹49",
    subtitle: "Mops, sponges & more",
    brandPills: ["Scotch-Brite", "Gala"],
    artwork: "mop",
    saleBadge: "Black Friday Sale | Live Now",
    bankText: "Up to 10% Instant Discount*",
    banks: ["AXIS BANK", "HDFC BANK", "IDFC FIRST", "YES BANK"],
    filterCategory: "Home & Kitchen"
  },
  {
    id: "hero-2",
    theme: "hero-card-cream",
    layout: "framed",
    title: "Starting ₹199",
    subtitle: "Water bottles & lunch boxes for every routine",
    brandPills: ["Wide selection", "Latest trends"],
    artwork: "lunchbox",
    saleBadge: "",
    bankText: "Up to 10% Instant Discount*",
    banks: ["HDFC BANK", "HSBC", "PNB", "YES BANK"],
    filterCategory: "Home & Kitchen"
  },
  {
    id: "hero-3",
    theme: "hero-card-red",
    layout: "funzone",
    title: "Win up to ₹300 back",
    subtitle: "Spin & Win daily rewards",
    brandPills: [],
    artwork: "wheel",
    saleBadge: "",
    bankText: "*Terms & conditions apply",
    banks: [],
    action: "funzone"
  },
  {
    id: "hero-4",
    theme: "hero-card-orange",
    layout: "full-bleed",
    title: "Under ₹399",
    subtitle: "Makeup must-haves",
    brandPills: ["Free Delivery on 1st 3 orders*", "Latest Trends"],
    artwork: "makeup",
    saleBadge: "Black Friday Sale | Live Now",
    bankText: "Unlimited 5% cashback* with Amazon Pay ICICI",
    banks: ["Amazon Pay ICICI"],
    filterCategory: "Beauty"
  },
  {
    id: "hero-5",
    theme: "hero-card-orange",
    layout: "framed",
    title: "Starting ₹699",
    subtitle: "Speakers & soundbars",
    brandPills: ["boAt", "ZEBRONICS"],
    artwork: "speaker",
    saleBadge: "Black Friday Sale | Live Now",
    bankText: "Up to 10% Instant Discount*",
    banks: ["AXIS BANK", "HDFC BANK", "IDFC FIRST", "SBI"],
    filterCategory: "Electronics"
  },
  {
    id: "hero-6",
    theme: "hero-card-blue",
    layout: "framed",
    title: "Up to 45% off",
    subtitle: "Audio & Smart Devices",
    brandPills: ["Samsung", "Echo & Alexa"],
    artwork: "earbuds",
    saleBadge: "Black Friday Tech Deals",
    bankText: "Extra ₹2,000 Off on Bank Cards*",
    banks: ["HDFC", "ICICI", "SBI"],
    filterCategory: "Mobiles"
  }
];

export const QUAD_GRID_ROWS = [
  // Row 1 (Matches Reference Screenshot 1)
  [
    {
      title: "Trending Deals under ₹999",
      targetCategory: "Sports & Fitness",
      type: "2x1",
      tiles: [
        { label: "Slovic Pull Up Bar for...", artwork: "pullup", bg: "tile-bg-neutral", productId: "p-pullup" },
        { label: "Wakefit Standard Slee...", artwork: "pillow", bg: "tile-bg-neutral", productId: "p-pillow" }
      ]
    },
    {
      title: "All under ₹499 | Fashion, home & more",
      targetCategory: "All",
      targetMaxPrice: 499,
      type: "2x1",
      tiles: [
        { label: "Under ₹99 Store", promoSmall: "Under", promoBig: "₹99", bg: "tile-bg-red", maxPrice: 299 },
        { label: "Under ₹199 Store", promoSmall: "Under", promoBig: "₹199", bg: "tile-bg-red", maxPrice: 499 }
      ]
    },
    {
      title: "Lowest prices on Amazon + Extra 15% cashback",
      targetCategory: "Fashion",
      type: "2x1",
      tiles: [
        { label: "Graphic Tees | Starting ₹299", artwork: "teesOffer", bg: "tile-bg-neutral", productId: "p-tee" },
        { label: "Headphones | Starting ₹699", artwork: "headphonesOffer", bg: "tile-bg-neutral", productId: "p-speaker" }
      ]
    },
    {
      title: "Under ₹499 | Top offers on top styles",
      targetCategory: "Fashion",
      type: "2x1",
      tiles: [
        { label: "Ethnic Kurtis & Sets", artwork: "topKurti", bg: "tile-bg-neutral", productId: "p-kurti" },
        { label: "Festive Designer Sarees", artwork: "topSaree", bg: "tile-bg-neutral", productId: "p-saree" }
      ]
    }
  ],
  // Row 2 (Matches Reference Screenshot 2 Top)
  [
    {
      title: "Starting ₹169 | Toddler toys, plush & more",
      targetCategory: "Toys & Games",
      type: "2x2",
      tiles: [
        { label: "Starting ₹299 | Dolls & pl...", artwork: "dolls", bg: "tile-bg-pink", productId: "p-dolls" },
        { label: "Starting ₹169 | Toddler t...", artwork: "toddler", bg: "tile-bg-pink", productId: "p-blocks" },
        { label: "Starting ₹169 | Plushies", artwork: "plushie", bg: "tile-bg-pink", productId: "p-plushie" },
        { label: "Starting ₹299 | Building s...", artwork: "blocks", bg: "tile-bg-pink", productId: "p-blocks" }
      ]
    },
    {
      title: "Starting ₹199 | Deals on RC cars & more",
      targetCategory: "Toys & Games",
      type: "2x2",
      tiles: [
        { label: "RC cars", artwork: "rcCar", bg: "tile-bg-stars", productId: "p-rc-car" },
        { label: "Toy airplanes", artwork: "toyPlane", bg: "tile-bg-stars", productId: "p-toy-plane" },
        { label: "Toy buses", artwork: "toyBus", bg: "tile-bg-stars", productId: "p-toy-bus" },
        { label: "Motor vehicle playsets", artwork: "motorPlayset", bg: "tile-bg-stars", productId: "p-rc-car" }
      ]
    },
    {
      title: "Bestselling Devices",
      targetCategory: "Amazon Devices",
      type: "2x2",
      tiles: [
        { label: "Kindle paperwhite | ₹16,...", artwork: "kindle", bg: "tile-bg-blue", productId: "p-kindle" },
        { label: "Amazon Echo Show 8 | ₹...", artwork: "echoShow", bg: "tile-bg-blue", productId: "p-echo-show" },
        { label: "Echo Spot | ₹8,499", artwork: "echoSpot", bg: "tile-bg-blue", productId: "p-echo-spot" },
        { label: "Fire TV Cube | ₹12,999", artwork: "fireCube", bg: "tile-bg-blue", productId: "p-fire-cube" }
      ]
    },
    {
      title: "Up to 75% off | Best deals on mobile accessories",
      targetCategory: "Mobiles",
      type: "2x2",
      tiles: [
        { label: "Samsung | Up to 35% off", artwork: "earbuds", bg: "tile-bg-outdoor", productId: "p-earbuds" },
        { label: "Daily Objects | Up to 70...", artwork: "phoneCase", bg: "tile-bg-outdoor", productId: "p-case" },
        { label: "URBN | Up to 65% off", artwork: "powerbank", bg: "tile-bg-outdoor", productId: "p-powerbank" },
        { label: "Spigen | Up to 75% off", artwork: "screenGuard", bg: "tile-bg-outdoor", productId: "p-screenguard" }
      ]
    }
  ],
  // Row 3 (Matches Reference Screenshot 2 Bottom)
  [
    {
      title: "Customers' Most-Loved Fashion for you",
      targetCategory: "Fashion",
      type: "2x1",
      tiles: [
        { label: "Classic Crewneck Tees", artwork: "whiteTee", bg: "tile-bg-neutral", productId: "p-tee" },
        { label: "Puma Casual Sneakers", artwork: "sneakers", bg: "tile-bg-neutral", productId: "p-sneakers" }
      ]
    },
    {
      title: "Lowest prices on Amazon + Extra 15% cashback",
      targetCategory: "Fashion",
      type: "2x1",
      tiles: [
        { label: "Kurtis", artwork: "kurti", bg: "tile-bg-neutral", productId: "p-kurti" },
        { label: "Sarees", artwork: "saree", bg: "tile-bg-neutral", productId: "p-saree" }
      ]
    },
    {
      title: "Up to 70% off | Storage devices & SSDs",
      targetCategory: "Computers",
      type: "2x1",
      tiles: [
        { label: "External HDD", artwork: "hdd", bg: "tile-bg-purple", productId: "p-hdd" },
        { label: "External SSD", artwork: "ssd", bg: "tile-bg-purple", productId: "p-ssd" }
      ]
    },
    {
      title: "Starting ₹99 | Handpicked sports & fitness essentials",
      targetCategory: "Sports & Fitness",
      type: "2x1",
      tiles: [
        { label: "Starting ₹99 | Cycles, hel...", artwork: "cycle", bg: "tile-bg-outdoor", productId: "p-cycle" },
        { label: "Starting ₹249 | Cricket b...", artwork: "cricket", bg: "tile-bg-outdoor", productId: "p-cricket" }
      ]
    }
  ]
];

export const PRODUCTS = [
  {
    id: "p-mop",
    title: "Gala e-Quick Spin Mop with 2 Microfiber Refills, Stainless Steel Pole & Bucket (Blue/Black)",
    brand: "Gala",
    category: "Home & Kitchen",
    price: 949,
    mrp: 1799,
    rating: 4.4,
    reviewsCount: 28410,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 74,
    newRelease: false,
    artwork: "mop",
    deliveryDays: 1,
    highlights: [
      "360-degree rotating microfiber mop head reaches under furniture effortlessly",
      "Heavy-duty stainless steel wringer basket with splash guard",
      "Includes 2 machine-washable super-absorbent microfiber refills",
      "Ergonomic adjustable handle reduces back strain while mopping"
    ]
  },
  {
    id: "p-lunchbox",
    title: "Milton Thermosteel Executive Lunch Box & 3 Insulated Water Bottles Combo Set",
    brand: "Milton",
    category: "Home & Kitchen",
    price: 799,
    mrp: 1450,
    rating: 4.5,
    reviewsCount: 14230,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 68,
    newRelease: false,
    artwork: "lunchbox",
    deliveryDays: 1,
    highlights: [
      "Food-grade 304 stainless steel leak-proof containers",
      "Double-wall vacuum insulated bottles keep water cold for 24 hours",
      "Compact carry pouch ideal for office, school, and travel"
    ]
  },
  {
    id: "p-makeup",
    title: "Maybelline New York Colossal Kajal + Hypercurl Waterproof Mascara & Liner Value Pack",
    brand: "Maybelline",
    category: "Beauty",
    price: 349,
    mrp: 699,
    rating: 4.5,
    reviewsCount: 52100,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 86,
    newRelease: false,
    artwork: "makeup",
    deliveryDays: 1,
    highlights: [
      "24-hour smudge-proof & waterproof intense black pigment",
      "Ophthalmologically tested, safe for contact lens wearers",
      "Enriched with Vitamin E for smooth glide application"
    ]
  },
  {
    id: "p-speaker",
    title: "boAt Stone 352 Pro Bluetooth Speaker with 14W Signature Sound, RGB LEDs & 12H Playback",
    brand: "boAt",
    category: "Electronics",
    price: 1299,
    mrp: 3990,
    rating: 4.3,
    reviewsCount: 41890,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 79,
    newRelease: true,
    artwork: "speaker",
    deliveryDays: 1,
    highlights: [
      "14W boAt Signature Sound with dynamic RGB lighting modes",
      "IPX5 splash and water resistance for outdoor parties",
      "Up to 12 hours continuous playback with Type-C fast charging"
    ]
  },
  {
    id: "p-pullup",
    title: "Slovic Heavy Duty Doorway Pull Up Bar for Home Workout (No Screws Required, Supports 130 kg)",
    brand: "Slovic",
    category: "Sports & Fitness",
    price: 899,
    mrp: 1999,
    rating: 4.3,
    reviewsCount: 6420,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 62,
    newRelease: false,
    artwork: "pullup",
    deliveryDays: 2,
    highlights: [
      "Adjustable width fits standard doorframes 27 to 39 inches",
      "Thick anti-slip foam grips prevent calluses and hand fatigue",
      "Built-in spirit level ensures quick, balanced installation"
    ]
  },
  {
    id: "p-pillow",
    title: "Wakefit Sleeping Pillow, Hollow Fibre, Height Adjustable Ergonomic Bed Pillow (Set of 2, White & Grey)",
    brand: "Wakefit",
    category: "Home & Kitchen",
    price: 699,
    mrp: 1199,
    rating: 4.4,
    reviewsCount: 38910,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 91,
    newRelease: false,
    artwork: "pillow",
    deliveryDays: 1,
    highlights: [
      "Customizable loft: unzip and adjust hollow siliconized fibre filling",
      "Breathable 100% micro-peach fabric outer cover",
      "Hypoallergenic & machine washable for lasting freshness"
    ]
  },
  {
    id: "p-kindle",
    title: "All-new Kindle Paperwhite (16 GB) – 7\" Glare-free Display, Weeks of Battery Life, Waterproof",
    brand: "Amazon",
    category: "Kindle",
    extraCategories: ["Amazon Devices", "Electronics"],
    price: 16999,
    mrp: 18999,
    rating: 4.7,
    reviewsCount: 19340,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: true,
    artwork: "kindle",
    deliveryDays: 1,
    highlights: [
      "7-inch high-resolution 300 ppi glare-free Paperwhite display",
      "25% faster page turns with adjustable warm light from white to amber",
      "Single USB-C charge lasts up to 12 weeks; IPX8 waterproof"
    ]
  },
  {
    id: "p-echo-show",
    title: "Amazon Echo Show 8 (3rd Gen) | Smart Display with Spatial Audio, 13MP Camera & Alexa",
    brand: "Amazon",
    category: "Amazon Devices",
    extraCategories: ["Electronics"],
    price: 13999,
    mrp: 16999,
    rating: 4.5,
    reviewsCount: 8210,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: true,
    artwork: "echoShow",
    deliveryDays: 1,
    highlights: [
      "8-inch HD touchscreen with adaptive content and spatial audio",
      "13 MP centered camera with auto-framing for crystal-clear video calls",
      "Built-in Zigbee & Matter smart home hub"
    ]
  },
  {
    id: "p-echo-spot",
    title: "All-New Amazon Echo Spot (Ocean Blue) | Smart Alarm Clock with Alexa & Vibrant Sound",
    brand: "Amazon",
    category: "Amazon Devices",
    extraCategories: ["Electronics"],
    price: 8499,
    mrp: 9999,
    rating: 4.6,
    reviewsCount: 5120,
    prime: true,
    bestseller: true,
    deal: true,
    claimedPct: 55,
    newRelease: true,
    artwork: "echoSpot",
    deliveryDays: 1,
    highlights: [
      "Customizable smart clock face with weather & song displays",
      "Rich vocals and deep bass in a compact bedside footprint",
      "Tap to snooze alarms and control smart lights hands-free"
    ]
  },
  {
    id: "p-fire-cube",
    title: "Fire TV Cube (3rd Gen) | Hands-Free 4K Ultra HD Streaming Media Player with Alexa & Wi-Fi 6E",
    brand: "Amazon",
    category: "Amazon Devices",
    extraCategories: ["Electronics"],
    price: 12999,
    mrp: 13999,
    rating: 4.6,
    reviewsCount: 3940,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "fireCube",
    deliveryDays: 2,
    highlights: [
      "Octa-core 2.0 GHz processor for instant 4K Dolby Vision & Atmos playback",
      "Control compatible soundbars, TVs, and set-top boxes by voice",
      "Includes HDMI input, Ethernet port, and Wi-Fi 6E support"
    ]
  },
  {
    id: "p-earbuds",
    title: "Samsung Galaxy Buds3 Pro True Wireless Earbuds with Active Noise Cancellation & 360 Audio",
    brand: "Samsung",
    category: "Mobiles",
    extraCategories: ["Electronics"],
    price: 11999,
    mrp: 19999,
    rating: 4.5,
    reviewsCount: 7450,
    prime: true,
    bestseller: true,
    deal: true,
    claimedPct: 71,
    newRelease: true,
    artwork: "earbuds",
    deliveryDays: 1,
    highlights: [
      "Adaptive Active Noise Cancellation with 2-way enhanced speaker",
      "Up to 30 hours total battery life with wireless charging case",
      "IP57 dust and water resistance for daily commute & workouts"
    ]
  },
  {
    id: "p-case",
    title: "DailyObjects Magnetic MagSafe Shockproof Matte Back Cover Case for iPhone 16 / 15 Series",
    brand: "DailyObjects",
    category: "Mobiles",
    price: 499,
    mrp: 1699,
    rating: 4.3,
    reviewsCount: 4210,
    prime: true,
    bestseller: false,
    deal: true,
    claimedPct: 64,
    newRelease: false,
    artwork: "phoneCase",
    deliveryDays: 1,
    highlights: [
      "Strong N52 MagSafe magnetic ring for snap-on wireless charging",
      "Raised camera & screen bezels for 360° drop protection",
      "Anti-fingerprint matte polycarbonate back"
    ]
  },
  {
    id: "p-powerbank",
    title: "URBN 20000 mAh 22.5W Super Fast Charging Nano Power Bank with Type-C Input & Output",
    brand: "URBN",
    category: "Mobiles",
    extraCategories: ["Electronics"],
    price: 1199,
    mrp: 3499,
    rating: 4.4,
    reviewsCount: 21800,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "powerbank",
    deliveryDays: 1,
    highlights: [
      "Ultra-compact pocket size with 22.5W PD + QC 3.0 fast charging",
      "Charges smartphone from 0 to 50% in just 30 minutes",
      "12-layer circuit protection, made in India"
    ]
  },
  {
    id: "p-screenguard",
    title: "Spigen Tempered Glass Screen Protector [GlasTR EZ Fit] with Auto-Alignment Kit (Pack of 2)",
    brand: "Spigen",
    category: "Mobiles",
    price: 649,
    mrp: 2499,
    rating: 4.7,
    reviewsCount: 33400,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "screenGuard",
    deliveryDays: 1,
    highlights: [
      "9H hardness tempered glass resists scratches and impacts",
      "Auto-alignment tray ensures bubble-free installation in seconds",
      "Oleophobic coating repels smudges and fingerprints"
    ]
  },
  {
    id: "p-hdd",
    title: "Seagate Expansion 2TB External HDD - USB 3.0 for Windows and Mac with Rescue Data Recovery",
    brand: "Seagate",
    category: "Computers",
    extraCategories: ["Electronics"],
    price: 5799,
    mrp: 8999,
    rating: 4.5,
    reviewsCount: 44120,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "hdd",
    deliveryDays: 1,
    highlights: [
      "Drag-and-drop file saving right out of the box",
      "High-speed USB 3.0 connectivity, no external power supply needed",
      "Includes 3-year Rescue Data Recovery Services"
    ]
  },
  {
    id: "p-ssd",
    title: "Samsung T7 Shield 1TB Portable External SSD, IP65 Water & Dust Resistant, 1050MB/s Read/Write",
    brand: "Samsung",
    category: "Computers",
    extraCategories: ["Electronics"],
    price: 8999,
    mrp: 15999,
    rating: 4.8,
    reviewsCount: 16200,
    prime: true,
    bestseller: true,
    deal: true,
    claimedPct: 83,
    newRelease: true,
    artwork: "ssd",
    deliveryDays: 1,
    highlights: [
      "Blazing fast NVMe performance up to 1,050 MB/s via USB 3.2 Gen 2",
      "Rugged rubberized exterior rated for 3-meter drops & IP65",
      "Compatible with PC, Mac, Android phones, and gaming consoles"
    ]
  },
  {
    id: "p-rc-car",
    title: "Mirana C-Type USB Rechargeable 4WD Off-Road RC Monster Truck Toy Car for Kids",
    brand: "Mirana",
    category: "Toys & Games",
    price: 899,
    mrp: 1999,
    rating: 4.4,
    reviewsCount: 9820,
    prime: true,
    bestseller: true,
    deal: true,
    claimedPct: 58,
    newRelease: false,
    artwork: "rcCar",
    deliveryDays: 1,
    highlights: [
      "High-torque 4x4 suspension conquers grass, gravel, and indoor carpets",
      "2.4GHz interference-free remote controller with 40m range",
      "USB Type-C rechargeable lithium battery included"
    ]
  },
  {
    id: "p-toy-plane",
    title: "Die-Cast Metal Fighter Jet & Commercial Airplane Toy Set with Pull-Back Action & Lights",
    brand: "Centaur",
    category: "Toys & Games",
    price: 399,
    mrp: 899,
    rating: 4.2,
    reviewsCount: 3150,
    prime: true,
    bestseller: false,
    deal: true,
    newRelease: false,
    artwork: "toyPlane",
    deliveryDays: 2,
    highlights: [
      "Durable alloy metal body with realistic cockpit details",
      "Pull-back friction motor with LED wingtip lights"
    ]
  },
  {
    id: "p-toy-bus",
    title: "Yellow School Bus & City Express Die-Cast Toy Playset with Opening Doors (Pack of 2)",
    brand: "Funskool",
    category: "Toys & Games",
    price: 299,
    mrp: 599,
    rating: 4.3,
    reviewsCount: 4120,
    prime: true,
    bestseller: false,
    deal: true,
    newRelease: false,
    artwork: "toyBus",
    deliveryDays: 2,
    highlights: [
      "Non-toxic ABS & alloy construction safe for ages 3+",
      "Smooth-rolling rubber tires for hours of imaginative play"
    ]
  },
  {
    id: "p-plushie",
    title: "Ultra-Soft Velvet Unicorn & Penguin Plush Stuffed Toy Combo (30 cm, Washable)",
    brand: "Babique",
    category: "Toys & Games",
    price: 249,
    mrp: 699,
    rating: 4.6,
    reviewsCount: 18500,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "plushie",
    deliveryDays: 1,
    highlights: [
      "Skin-friendly plush fabric filled with bouncy virgin polyester fibre",
      "Great gift for birthdays, toddlers, and nursery decor"
    ]
  },
  {
    id: "p-blocks",
    title: "LEGO Classic Creative Bricks & Magnetic Building Tiles Starter Set (220 Pieces)",
    brand: "LEGO",
    category: "Toys & Games",
    price: 499,
    mrp: 999,
    rating: 4.7,
    reviewsCount: 12900,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "blocks",
    deliveryDays: 1,
    highlights: [
      "Encourages STEM creativity, spatial thinking, and motor skills",
      "Compatible with all standard building brick sets"
    ]
  },
  {
    id: "p-dolls",
    title: "Barbie Fashionista Doll & Accessories Gift Set with Sparkle Dress & Shoes",
    brand: "Barbie",
    category: "Toys & Games",
    price: 399,
    mrp: 799,
    rating: 4.5,
    reviewsCount: 8760,
    prime: true,
    bestseller: false,
    deal: true,
    newRelease: false,
    artwork: "dolls",
    deliveryDays: 2,
    highlights: [
      "Poseable fashion doll with removable party outfit and handbag",
      "Inspires storytelling and creative roleplay for ages 3 to 9"
    ]
  },
  {
    id: "p-tee",
    title: "Allen Solly Women's Classic Cotton Blend Crewneck T-Shirt & Oversized Graphic Tee",
    brand: "Allen Solly",
    category: "Fashion",
    price: 299,
    mrp: 799,
    rating: 4.3,
    reviewsCount: 19200,
    prime: true,
    bestseller: true,
    deal: true,
    newRelease: false,
    artwork: "whiteTee",
    deliveryDays: 1,
    highlights: [
      "100% combed bio-washed breathable cotton jersey",
      "Regular fit ideal for daily casual & activewear"
    ]
  },
  {
    id: "p-kurti",
    title: "ANNI DESIGNER Women's Cotton Blend Printed Straight Kurti with Pant & Dupatta Set",
    brand: "ANNI DESIGNER",
    category: "Fashion",
    price: 449,
    mrp: 1999,
    rating: 4.2,
    reviewsCount: 29400,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "kurti",
    deliveryDays: 2,
    highlights: [
      "Soft breathable cotton-blend fabric comfortable for all-day wear",
      "Vibrant ethnic floral print ideal for office & festive occasions"
    ]
  },
  {
    id: "p-saree",
    title: "SIRIL Women's Woven Kanjivaram Silk Blend Zari Border Saree with Unstitched Blouse Piece",
    brand: "SIRIL",
    category: "Fashion",
    price: 489,
    mrp: 2499,
    rating: 4.3,
    reviewsCount: 15600,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "saree",
    deliveryDays: 2,
    highlights: [
      "Rich Banarasi/Kanjivaram inspired golden zari border",
      "5.5m saree length with matching 0.8m unstitched blouse piece"
    ]
  },
  {
    id: "p-sneakers",
    title: "Puma Men's Smashic Casual Sneakers – SoftFoam+ Cushioned Insole (Off-White / Gum)",
    brand: "Puma",
    category: "Fashion",
    price: 1799,
    mrp: 3999,
    rating: 4.4,
    reviewsCount: 11200,
    prime: true,
    bestseller: true,
    deal: true,
    claimedPct: 77,
    newRelease: true,
    artwork: "sneakers",
    deliveryDays: 1,
    highlights: [
      "Classic low-top court silhouette with SoftFoam+ step-in comfort",
      "Non-marking rubber outsole for durable everyday grip"
    ]
  },
  {
    id: "p-cycle",
    title: "Leader Scout MTB 26T Mountain Bicycle with Front Suspension & Dual Disc Brakes (Red/Black)",
    brand: "Leader",
    category: "Sports & Fitness",
    price: 5499,
    mrp: 11999,
    rating: 4.2,
    reviewsCount: 7340,
    prime: true,
    bestseller: false,
    deal: true,
    newRelease: false,
    artwork: "cycle",
    deliveryDays: 3,
    highlights: [
      "High-tensile steel MTB frame with 85% pre-assembled delivery",
      "Double disc brakes & knobby 26T tyres for trail and city roads"
    ]
  },
  {
    id: "p-cricket",
    title: "SG Scorer Classic Kashmir Willow Cricket Bat (Full Size SH) with Leather Ball & Cover",
    brand: "SG",
    category: "Sports & Fitness",
    price: 1299,
    mrp: 2299,
    rating: 4.5,
    reviewsCount: 10940,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "cricket",
    deliveryDays: 1,
    highlights: [
      "Hand-crafted Kashmir Willow blade with thick edges and sweet spot",
      "Sarawak cane handle for superior shock absorption"
    ]
  },
  {
    id: "p-books",
    title: "Atomic Habits by James Clear (Paperback) + The Psychology of Money Combo Set",
    brand: "Penguin",
    category: "Books",
    price: 429,
    mrp: 998,
    rating: 4.8,
    reviewsCount: 91200,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "books",
    deliveryDays: 1,
    highlights: [
      "International #1 bestselling self-improvement & personal finance combo",
      "Crisp original print edition with fast Prime shipping"
    ]
  },
  {
    id: "p-pet",
    title: "Pedigree Adult Dry Dog Food, Chicken & Vegetables, 3kg Pack – Complete Nutrition",
    brand: "Pedigree",
    category: "Pet Supplies",
    price: 689,
    mrp: 820,
    rating: 4.6,
    reviewsCount: 36700,
    prime: true,
    bestseller: true,
    deal: false,
    newRelease: false,
    artwork: "petFood",
    deliveryDays: 1,
    highlights: [
      "Complete & balanced nutrition with 20% crude protein & Omega 6",
      "Supports healthy skin, shiny coat, and strong immunity"
    ]
  }
];

export const COUPONS = [
  { code: "BLACKFRIDAY", desc: "Flat 15% off on all orders above ₹499", type: "percent", value: 15, minOrder: 499 },
  { code: "SAVE10", desc: "10% instant discount on any order", type: "percent", value: 10, minOrder: 0 },
  { code: "FUN300", desc: "Flat ₹300 off on orders above ₹1,499", type: "flat", value: 300, minOrder: 1499 },
  { code: "PRIME100", desc: "Flat ₹100 off on orders above ₹799", type: "flat", value: 100, minOrder: 799 }
];

export const DEFAULT_REVIEWS = [
  { author: "Rohan Deshmukh", rating: 5, title: "Superb quality & fast Pune delivery", body: "Delivered the very next morning! Packaging was intact and the build quality easily beats anything in this price bracket.", date: "18 Nov 2026" },
  { author: "Ananya Iyer", rating: 4, title: "Great value during Black Friday sale", body: "Got an extra 10% bank discount on top of the deal price. Works smoothly out of the box.", date: "22 Nov 2026" },
  { author: "Vikram Malhotra", rating: 5, title: "Genuine product, totally satisfied", body: "Been using it daily for two weeks without a single issue. Highly recommended.", date: "25 Nov 2026" }
];
