export function formatBDT(amount) {
  const num = Math.round(Number(amount) || 0);
  return `৳${num.toLocaleString('en-IN')}`;
}

export function calcMonthlyEMI(price, months = 12) {
  return Math.ceil((Number(price) || 0) / months);
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'In Stock':
      return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
    case 'Pre-Order':
      return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
    case 'Up Coming':
      return 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25';
    default:
      return 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25';
  }
}

export const PC_BUILDER_SLOTS = [
  { key: 'cpu', label: 'Processor (CPU)', required: true, hint: 'Choose Intel or AMD desktop CPU' },
  { key: 'cooler', label: 'CPU Cooler', required: false, hint: 'Air cooler or AIO liquid cooler' },
  { key: 'motherboard', label: 'Motherboard', required: true, hint: 'Matches your CPU socket & RAM type' },
  { key: 'ram', label: 'Memory (RAM)', required: true, hint: 'DDR5 or DDR4 desktop memory' },
  { key: 'storage', label: 'Storage (NVMe SSD)', required: true, hint: 'PCIe Gen4 high-speed SSD' },
  { key: 'gpu', label: 'Graphics Card (GPU)', required: false, hint: 'Dedicated NVIDIA RTX or AMD Radeon' },
  { key: 'psu', label: 'Power Supply (PSU)', required: true, hint: '80+ Bronze / Gold rated power' },
  { key: 'casing', label: 'PC Casing', required: true, hint: 'Airflow or panoramic tempered glass' },
  { key: 'monitor', label: 'Monitor', required: false, hint: 'High-refresh gaming or 4K creator display' },
  { key: 'keyboard', label: 'Keyboard', required: false, hint: 'Mechanical or wireless keyboard' },
  { key: 'mouse', label: 'Mouse', required: false, hint: 'Esports lightweight gaming mouse' },
  { key: 'ups', label: 'UPS Backup', required: false, hint: 'Power surge & outage protection' },
];
