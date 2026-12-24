export interface Project {
  title: string;
  description: string;
  logo: string;
  link: string;
  slug: string;
}

export const projects: Project[] = [
  {
    title: 'SajiloBillss',
    description: 'An evolving business invoicing and operations SaaS MVP for Nepal, with tenant-scoped customers, orders, bookings and invoices using React, TypeScript, FastAPI and PostgreSQL.',
    logo: '',
    link: 'https://github.com/pyatrick666/SajiloBills',
    slug: 'sajilobillss',
  },
  {
    title: 'Hotel Information & Table Booking System',
    description: 'A hotel information website and table-booking request workflow with React, TypeScript, Supabase and PostgreSQL. Booking submissions are requests for owner review.',
    logo: '/logos/hotel.svg',
    link: 'https://patrickdev.lovable.app/#top',
    slug: 'demo-hotelsinfowithtablebookingsystem',
  },
  {
    title: 'CarRentalApp',
    description: 'A C# Windows Forms vehicle-rental booking application using ADO.NET and SQL Server, with booking records and searchable rental data.',
    logo: '/logos/carrental.svg',
    link: 'https://github.com/pyatrick666/CarRentalApp',
    slug: 'carrentalapp',
  },
  {
    title: 'Cit-E Cycling Web Portal',
    description: 'A PHP and MySQL coursework web portal with public registration, administrator login, participant and club search, and record management.',
    logo: '',
    link: 'https://github.com/pyatrick666/cit-e-cycling-web-portal',
    slug: 'cit-e-cycling-web-portal',
  },
  {
    title: '360° Warehouse Cyber Awareness',
    description: 'An interactive 360° cybersecurity learning prototype built with HTML, CSS, JavaScript and A-Frame, featuring risk hotspots, scenario questions and progress tracking.',
    logo: '/logos/360vr.svg',
    link: 'https://pyatrick666.github.io/360-VR-/',
    slug: '360-vr',
  },
  {
    title: 'Raspberry Pi Pico DHT22 Project',
    description: 'A MicroPython embedded project using the RP2040 PIO interface to read temperature and humidity from a DHT22 sensor, with I²C LCD helper modules.',
    logo: '/logos/raspberrypi-pico.svg',
    link: 'https://github.com/pyatrick666/RaspberryPi-PICO',
    slug: 'raspberrypi-pico',
  },
  {
    title: 'ChessMate',
    description: 'A Flutter and Dart chess application project focused on a clean, playable mobile experience.',
    logo: '/logos/chessmate.svg',
    link: 'https://pyatrick666.itch.io/chessmate',
    slug: 'chessmate',
  },
  {
    title: 'Account Registration System',
    description: 'A C# console learning project demonstrating object-oriented account operations, password validation and local file I/O. Not intended for production authentication.',
    logo: '',
    link: 'https://github.com/pyatrick666/AccountRegistrationSystem',
    slug: 'account-registration-system',
  },
];