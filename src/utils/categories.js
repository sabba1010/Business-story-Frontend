import {
  Monitor,
  Laptop,
  Cpu,
  PcCase,
  BatteryCharging,
  Smartphone,
  Tablet,
  Printer,
  Camera,
  ShieldCheck,
  Wifi,
  AppWindow,
  HardDrive,
  Keyboard,
  Gamepad2,
  Watch,
  Package,
} from 'lucide-react';

export const ALL_CATEGORIES = [
  {
    name: 'Desktop',
    short: 'Desktop',
    icon: PcCase,
    subs: ['Gaming PC', 'Brand PC', 'Custom PC', 'All-in-One PC', 'Mini PC', 'Workstation'],
    desc: 'Gaming rigs, workstations & brand PCs',
    seoTitle: 'Desktop PC Price in Bangladesh | Gaming, Brand & Custom PC | Business Story BD',
    seoDescription:
      'Buy Gaming PC, Brand PC, Custom PC, All-in-One PC, Mini PC, and Workstations at the best price in Bangladesh with official warranty from Business Story BD (businessstorybd.com).',
    seoKeywords: ['desktop pc price in bd', 'gaming pc bangladesh', 'brand pc bd', 'custom pc bangladesh', 'business story bd'],
  },
  {
    name: 'Laptop',
    short: 'Laptop',
    icon: Laptop,
    subs: ['Gaming Laptop', 'MacBook', 'Ultrabook', 'Business Laptop', 'Budget Laptop', 'Laptop Accessories'],
    desc: 'MacBook, ROG, Legion & ultrabooks',
    seoTitle: 'Laptop Price in Bangladesh | Gaming, MacBook & Ultrabook | Business Story BD',
    seoDescription:
      'Explore official Gaming Laptops, Apple MacBook, Ultrabooks, Business & Budget Laptops in Bangladesh with 0% EMI and express delivery at Business Story BD.',
    seoKeywords: ['laptop price in bd', 'gaming laptop bangladesh', 'macbook price in bd', 'ultrabook bangladesh', 'business story bd'],
  },
  {
    name: 'Component',
    short: 'Component',
    icon: Cpu,
    subs: [
      'Processor',
      'Motherboard',
      'Graphics Card',
      'RAM',
      'SSD',
      'HDD',
      'Power Supply',
      'Casing',
      'CPU Cooler',
      'Case Fan',
      'Thermal Paste',
      'Capture Card',
    ],
    desc: 'CPUs, GPUs, motherboards, RAM & SSDs',
    seoTitle: 'PC Components Price in Bangladesh | CPU, GPU, RAM, SSD | Business Story BD',
    seoDescription:
      'Shop authentic AMD/Intel processors, RTX graphics cards, motherboards, DDR5/DDR4 RAM, NVMe SSDs, PSUs, casings & CPU coolers in Bangladesh at Business Story BD.',
    seoKeywords: ['pc components price in bd', 'processor price bangladesh', 'graphics card price bd', 'ram ssd price bd', 'business story bd'],
  },
  {
    name: 'Monitor',
    short: 'Monitor',
    icon: Monitor,
    subs: ['Gaming Monitor', '4K & Creator Monitor', 'Curved Monitor', 'OLED Monitor', 'Office Monitor', 'Portable Monitor', 'Monitor Arm'],
    desc: 'OLED, QHD 180Hz & 4K creator displays',
    seoTitle: 'Monitor Price in Bangladesh | Gaming, 4K & Curved Displays | Business Story BD',
    seoDescription:
      'Compare latest Gaming Monitors, 4K Creator, OLED, Curved & Office Monitors in Bangladesh with official warranty and nationwide delivery at Business Story BD.',
    seoKeywords: ['monitor price in bd', 'gaming monitor bangladesh', '4k monitor bd', 'curved monitor price bd', 'business story bd'],
  },
  {
    name: 'UPS',
    short: 'UPS',
    icon: BatteryCharging,
    subs: ['Offline UPS', 'Online UPS', 'Mini UPS', 'IPS', 'Voltage Stabilizer', 'Power Strip'],
    desc: 'Offline/online UPS, mini UPS & surge guards',
    seoTitle: 'UPS Price in Bangladesh | Offline, Online & Mini UPS | Business Story BD',
    seoDescription:
      'Protect your PC and router with reliable Offline UPS, Online UPS, Mini UPS, IPS & Voltage Stabilizers in Bangladesh at best prices from Business Story BD.',
    seoKeywords: ['ups price in bd', 'mini ups bangladesh', 'offline ups price bd', 'online ups bangladesh', 'business story bd'],
  },
  {
    name: 'Phone',
    short: 'Phone',
    icon: Smartphone,
    subs: ['iPhone', 'Android Phone', 'Gaming Phone', 'Feature Phone', 'Phone Accessories'],
    desc: 'Flagship smartphones & mobile gear',
    seoTitle: 'Smartphone Price in Bangladesh | iPhone, Android & Gaming Phones | Business Story BD',
    seoDescription:
      'Buy official iPhone, flagship Android phones, gaming smartphones, and original mobile accessories in Bangladesh at Business Story BD (businessstorybd.com).',
    seoKeywords: ['phone price in bd', 'iphone price in bangladesh', 'android smartphone bd', 'gaming phone price bd', 'business story bd'],
  },
  {
    name: 'Tablet',
    short: 'Tablet',
    icon: Tablet,
    subs: ['iPad', 'Android Tablet', 'Graphics Tablet', 'Tablet Accessories'],
    desc: 'iPad, Android & drawing tablets',
    seoTitle: 'Tablet Price in Bangladesh | iPad, Android & Graphics Tablets | Business Story BD',
    seoDescription:
      'Discover Apple iPad, Android tablets, and graphics drawing tablets in Bangladesh with official warranty and fast shipping from Business Story BD.',
    seoKeywords: ['tablet price in bd', 'ipad price in bangladesh', 'graphics tablet bd', 'android tab price bd', 'business story bd'],
  },
  {
    name: 'Office Equipment',
    short: 'Office',
    icon: Printer,
    subs: ['Printer', 'Scanner', 'Photocopier', 'Projector', 'Barcode Scanner', 'Cash Drawer', 'Toner & Cartridge'],
    desc: 'Printers, projectors & business gear',
    seoTitle: 'Office Equipment Price in Bangladesh | Printer, Projector & Scanner | Business Story BD',
    seoDescription:
      'Equip your business with Printers, Scanners, Photocopiers, Projectors, Barcode Scanners & Toners at best price in Bangladesh from Business Story BD.',
    seoKeywords: ['office equipment bd', 'printer price in bangladesh', 'projector price bd', 'scanner price bd', 'business story bd'],
  },
  {
    name: 'Camera',
    short: 'Camera',
    icon: Camera,
    subs: ['DSLR', 'Mirrorless', 'Action Camera', 'Webcam', 'Lens', 'Gimbal & Tripod', 'Camera Accessories'],
    desc: 'Mirrorless, DSLR, webcams & lenses',
    seoTitle: 'Camera Price in Bangladesh | Mirrorless, DSLR, Action Cam & Lens | Business Story BD',
    seoDescription:
      'Buy authentic Mirrorless, DSLR, Action Cameras, Webcams, Lenses & Gimbals in Bangladesh at the best cash price from Business Story BD.',
    seoKeywords: ['camera price in bd', 'mirrorless camera bangladesh', 'dslr price bd', 'webcam price bd', 'business story bd'],
  },
  {
    name: 'Security',
    short: 'Security',
    icon: ShieldCheck,
    subs: ['CC Camera', 'IP Camera', 'DVR / NVR', 'Smart Lock', 'Access Control', 'Attendance Machine'],
    desc: 'IP cameras, NVR & smart access systems',
    seoTitle: 'Security & CC Camera Price in Bangladesh | IP Cam, NVR & Access Control | Business Story BD',
    seoDescription:
      'Secure your home or office with CC Cameras, IP Cameras, DVR/NVR, Smart Locks, Access Control & Attendance Machines in Bangladesh at Business Story BD.',
    seoKeywords: ['cc camera price in bd', 'ip camera bangladesh', 'nvr dvr price bd', 'smart lock bangladesh', 'business story bd'],
  },
  {
    name: 'Networking',
    short: 'Network',
    icon: Wifi,
    subs: ['Wi-Fi 6 Router', 'Wi-Fi 7 Router', 'Mesh Wi-Fi', 'Switch', 'Access Point', 'ONU', 'LAN Card', 'Network Cable'],
    desc: 'Wi-Fi 6/7 routers, mesh & switches',
    seoTitle: 'Router & Networking Price in Bangladesh | Wi-Fi 6, Mesh & Switch | Business Story BD',
    seoDescription:
      'Shop Wi-Fi 6 & Wi-Fi 7 Routers, Mesh Wi-Fi systems, Switches, Access Points, ONUs & Network Cables in Bangladesh from Business Story BD.',
    seoKeywords: ['router price in bd', 'wifi 6 router bangladesh', 'mesh wifi price bd', 'networking switch bd', 'business story bd'],
  },
  {
    name: 'Software',
    short: 'Software',
    icon: AppWindow,
    subs: ['Windows OS', 'Microsoft Office', 'Antivirus', 'Adobe & Creative', 'Cloud & Backup'],
    desc: 'Genuine OS, Office & security licenses',
    seoTitle: 'Genuine Software Price in Bangladesh | Windows, Office & Antivirus | Business Story BD',
    seoDescription:
      'Buy 100% genuine Windows OS, Microsoft Office, Antivirus, Adobe Creative & Cloud Backup licenses in Bangladesh from Business Story BD.',
    seoKeywords: ['windows license price bd', 'microsoft office bangladesh', 'antivirus price bd', 'genuine software bd', 'business story bd'],
  },
  {
    name: 'Server & Storage',
    short: 'Storage',
    icon: HardDrive,
    subs: ['Server', 'NAS', 'External SSD', 'External HDD', 'Pen Drive', 'Memory Card'],
    desc: 'NAS, external SSDs & enterprise servers',
    seoTitle: 'Server & Storage Price in Bangladesh | NAS, External SSD & HDD | Business Story BD',
    seoDescription:
      'Explore Enterprise Servers, NAS Storage, Portable External SSDs, External HDDs, Pen Drives & Memory Cards in Bangladesh at Business Story BD.',
    seoKeywords: ['server price in bd', 'nas storage bangladesh', 'external ssd price bd', 'pen drive price bd', 'business story bd'],
  },
  {
    name: 'Accessories',
    short: 'Accessories',
    icon: Keyboard,
    subs: [
      'Mechanical Keyboard',
      'Wireless Keyboard',
      'Gaming Mouse',
      'Wireless Mouse',
      'Mouse Pad',
      'Headset',
      'Earbuds',
      'Microphone',
      'Speaker',
      'USB Hub & Dock',
      'Cables & Adapters',
    ],
    desc: 'Keyboards, mice, audio & USB hubs',
    seoTitle: 'PC Accessories Price in Bangladesh | Keyboard, Mouse, Headset & Audio | Business Story BD',
    seoDescription:
      'Find Mechanical Keyboards, Gaming Mice, Headsets, Earbuds, Microphones, Speakers & USB Hubs in Bangladesh with official warranty at Business Story BD.',
    seoKeywords: ['keyboard price in bd', 'gaming mouse bangladesh', 'headset price bd', 'pc accessories bd', 'business story bd'],
  },
  {
    name: 'Gaming',
    short: 'Gaming',
    icon: Gamepad2,
    subs: ['Gaming Console', 'Controller', 'VR Headset', 'Racing Wheel', 'Gaming Chair', 'Streaming Gear'],
    desc: 'Consoles, VR, controllers & streaming',
    seoTitle: 'Gaming Gear Price in Bangladesh | Console, Controller, VR & Chair | Business Story BD',
    seoDescription:
      'Level up with Gaming Consoles, Controllers, VR Headsets, Racing Wheels, Gaming Chairs & Streaming Gear in Bangladesh at Business Story BD.',
    seoKeywords: ['gaming console price bd', 'gaming chair bangladesh', 'controller price bd', 'vr headset bd', 'business story bd'],
  },
  {
    name: 'Gadget',
    short: 'Gadget',
    icon: Watch,
    subs: ['Smart Watch', 'Power Bank', 'Smart Home', 'Drone', 'TV Box', 'Smart TV', 'Audio Gadget'],
    desc: 'Smartwatches, power banks & smart home',
    seoTitle: 'Gadgets Price in Bangladesh | Smart Watch, Power Bank, Drone & Smart TV | Business Story BD',
    seoDescription:
      'Shop trending Smart Watches, Power Banks, Drones, TV Boxes, Smart TVs & Smart Home Gadgets in Bangladesh at Business Story BD (businessstorybd.com).',
    seoKeywords: ['gadget price in bd', 'smart watch bangladesh', 'power bank price bd', 'drone price bd', 'business story bd'],
  },
];

export const CATEGORY_NAMES = ALL_CATEGORIES.map((c) => c.name);

export function mergeCategories(apiCategories = []) {
  const apiByName = new Map(
    apiCategories.map((category) => [String(category.name || '').toLowerCase(), category])
  );
  const builtInNames = new Set(ALL_CATEGORIES.map((category) => category.name.toLowerCase()));
  const builtIn = ALL_CATEGORIES.map((category) => {
    const apiCategory = apiByName.get(category.name.toLowerCase());
    return apiCategory
      ? { ...category, subs: apiCategory.subCategories || category.subs }
      : category;
  });
  const custom = apiCategories
    .filter((category) => category.name && !builtInNames.has(category.name.toLowerCase()))
    .map((category) => ({
      name: category.name,
      short: category.name,
      icon: Package,
      subs: category.subCategories || [],
      desc: `Browse ${category.name} products`,
      seoTitle: `${category.name} Price in Bangladesh | Business Story BD`,
      seoDescription: `Shop ${category.name} products at Business Story BD.`,
      seoKeywords: [category.name.toLowerCase(), 'business story bd'],
    }));

  return [...builtIn, ...custom];
}

export function getCategoryByName(name) {
  return ALL_CATEGORIES.find((c) => c.name.toLowerCase() === String(name || '').toLowerCase());
}
