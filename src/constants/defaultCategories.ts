import { CategoryDef } from '../types';

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  {
    id: 'alimento',
    name: 'Alimento',
    color: '#EF4444', // Red
    iconName: 'Utensils',
    subcategories: [
      'Compra afuera',
      'Alimento'
    ]
  },
  {
    id: 'coche',
    name: 'Coche',
    color: '#F59E0B', // Amber
    iconName: 'Car',
    subcategories: [
      'Mantenimiento de coche',
      'Parquimetro / estacionamiento',
      'Combustible'
    ]
  },
  {
    id: 'compras',
    name: 'Compras',
    color: '#8B5CF6', // Purple
    iconName: 'ShoppingBag',
    subcategories: [
      'Varias'
    ]
  },
  {
    id: 'hogar',
    name: 'Hogar',
    color: '#3B82F6', // Blue
    iconName: 'Home',
    subcategories: [
      'Recibos',
      'Mandado',
      'Renta / Hipoteca',
      'Mantenimiento',
      'Limpieza',
      'Muebles & Electrodomésticos',
      'Seguridad'
    ]
  },
  {
    id: 'recreativo',
    name: 'Recreativo',
    color: '#EC4899', // Pink
    iconName: 'Smile',
    subcategories: [
      'Salidas / Bares',
      'Restaurantes',
      'Viajes / Vacaciones',
      'Cine / Teatro',
      'Eventos & Conciertos',
      'Hobbies'
    ]
  },
  {
    id: 'salud',
    name: 'Salud & Cuidado Personal',
    color: '#10B981', // Emerald
    iconName: 'HeartPulse',
    subcategories: [
      'Farmacia / Medicinas',
      'Consultas Médicas / Dentista',
      'Gimnasio / Deporte',
      'Cuidado Personal / Estética',
      'Ropa & Calzado'
    ]
  },
  {
    id: 'servicios',
    name: 'Servicios & Suscripciones',
    color: '#06B6D4', // Cyan
    iconName: 'Tv',
    subcategories: [
      'Streaming (Netflix, Spotify, etc.)',
      'Internet / Telefonía',
      'Software & Apps',
      'Membresías'
    ]
  },
  {
    id: 'varios',
    name: 'Otros & Varios',
    color: '#6B7280', // Gray
    iconName: 'HelpCircle',
    subcategories: [
      'Regalos & Detalles',
      'Imprevistos',
      'Trámites & Impuestos',
      'Envíos / Paquetes',
      'Varios'
    ]
  }
];

