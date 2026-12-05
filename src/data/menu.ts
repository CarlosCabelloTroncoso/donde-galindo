export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  badge?: string;
  category: MenuCategoryId;
}

export type MenuCategoryId =
  | 'heladeria'
  | 'novedad'
  | 'para-disfrutar'
  | 'sandwich'
  | 'ensaladas'
  | 'agregados'
  | 'ninos'
  | 'liquidos';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  subtitle: string;
}

export const SHOP_INFO = {
  name: 'Donde Galindo',
  tagline: 'Gelatería Artesanal & Restaurante',
  hoursWeekday: '12:30 a 21:00 hrs',
  closedDay: 'Martes cerrado',
  whatsappNumber: '56900000000', // Reemplazar por el número real de Donde Galindo
  coneBrand: 'Barquillos San Francisco',
};

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'heladeria',
    label: 'Gelatería',
    subtitle: 'Barquillos San Francisco · Calidad artesanal',
  },
  {
    id: 'novedad',
    label: 'Novedades',
    subtitle: 'Especialidades de la casa',
  },
  {
    id: 'para-disfrutar',
    label: 'Para Disfrutar',
    subtitle: 'Platos calientes, ceviches y empanadas',
  },
  {
    id: 'sandwich',
    label: 'Sándwiches',
    subtitle: 'Vacuno o lomito recién hechos',
  },
  {
    id: 'ensaladas',
    label: 'Ensaladas',
    subtitle: 'Frescas y abundantes',
  },
  {
    id: 'agregados',
    label: 'Agregados',
    subtitle: 'Acompañamientos y salsas',
  },
  {
    id: 'ninos',
    label: 'Niños',
    subtitle: 'Porciones individuales',
  },
  {
    id: 'liquidos',
    label: 'Líquidos',
    subtitle: 'Jugos naturales y bebidas',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Gelatería
  {
    id: 'helado-simple',
    name: 'Barquillo Simple',
    price: 1500,
    description: '1 bola de gelato artesanal en crujiente Barquillo San Francisco.',
    badge: 'Clásico',
    category: 'heladeria',
  },
  {
    id: 'helado-doble',
    name: 'Barquillo Doble',
    price: 2000,
    description: '2 bolas de gelato a elección en Barquillo San Francisco.',
    badge: 'Más pedido',
    category: 'heladeria',
  },
  {
    id: 'helado-triple',
    name: 'Barquillo Triple',
    price: 3500,
    description: '3 bolas generosas de gelato en Barquillo San Francisco.',
    badge: 'Especial',
    category: 'heladeria',
  },

  // Novedades
  {
    id: 'hamburguesa-galindo',
    name: 'Hamburguesa de Galindo',
    price: 9990,
    description:
      'Hamburguesa angus vacuno, lechuga, tomate, cebolla caramelizada, pepinillos, 1 huevo frito, mayonesa + porción de papas fritas.',
    badge: 'Novedad',
    category: 'novedad',
  },
  {
    id: 'chorrillana-galindo',
    name: 'Chorrillana de Galindo (Lomo)',
    price: 15990,
    description: 'Nuestra chorrillana especial de la casa preparada con lomo.',
    badge: 'Novedad',
    category: 'novedad',
  },

  // Para disfrutar
  {
    id: 'empanada-queso',
    name: 'Empanadas de Queso',
    price: 1500,
    category: 'para-disfrutar',
  },
  {
    id: 'empanada-queso-camaron',
    name: 'Empanadas de Queso Camarón',
    price: 2000,
    category: 'para-disfrutar',
  },
  {
    id: 'camarones-pil-pil',
    name: 'Camarones Ecuatorianos Pil-Pil',
    price: 11900,
    category: 'para-disfrutar',
  },
  {
    id: 'lomo-pil-pil',
    name: 'Lomo Pil-Pil',
    price: 13900,
    category: 'para-disfrutar',
  },
  {
    id: 'ceviche-salmon',
    name: 'Ceviche de Salmón con Camarones',
    price: 15600,
    description: 'Con camarones, palta y más.',
    category: 'para-disfrutar',
  },
  {
    id: 'lomo-a-lo-pobre',
    name: 'Lomo a lo Pobre',
    price: 13000,
    category: 'para-disfrutar',
  },
  {
    id: 'chorrillana-2p',
    name: 'Chorrillana (N) 2 Personas',
    price: 11900,
    category: 'para-disfrutar',
  },
  {
    id: 'salmon-plancha',
    name: 'Salmón Plancha (Solo)',
    price: 10990,
    description: 'Mantequilla rubia o mantequilla negra.',
    category: 'para-disfrutar',
  },
  {
    id: 'lomo-plato-300',
    name: 'Lomo Plato 300 grs. (Solo)',
    price: 12600,
    category: 'para-disfrutar',
  },
  {
    id: 'pechuga-plancha',
    name: 'Pechuga a la Plancha (Solo)',
    price: 8900,
    category: 'para-disfrutar',
  },

  // Sándwiches
  {
    id: 'churrasco-italiano',
    name: 'Churrasco Italiano',
    price: 7990,
    description: 'Vacuno o lomito.',
    category: 'sandwich',
  },
  {
    id: 'barros-luco',
    name: 'Barros Luco',
    price: 7600,
    description: 'Vacuno o lomito.',
    category: 'sandwich',
  },
  {
    id: 'churrasco-chacarero',
    name: 'Churrasco Chacarero',
    price: 8990,
    description: 'Vacuno o lomito.',
    category: 'sandwich',
  },
  {
    id: 'sandwich-ave',
    name: 'Sándwich Ave (Especial)',
    price: 8990,
    category: 'sandwich',
  },

  // Ensaladas
  {
    id: 'ensalada-fresca',
    name: 'Ensalada Fresca',
    price: 7900,
    category: 'ensaladas',
  },
  {
    id: 'cesar-salmon',
    name: 'César Salmón',
    price: 9900,
    category: 'ensaladas',
  },
  {
    id: 'cesar-pollo',
    name: 'César Pollo',
    price: 8900,
    category: 'ensaladas',
  },

  // Agregados
  {
    id: 'agregado-clasico',
    name: 'Arroz Blanco / Puré Natural / Puré Picante',
    price: 2990,
    category: 'agregados',
  },
  {
    id: 'agregado-pobre',
    name: 'Agregado a lo Pobre',
    price: 6000,
    category: 'agregados',
  },
  {
    id: 'agregado-ensalada',
    name: 'Ensaladas Agregado',
    price: 4000,
    description: 'Lechuga (solo), tomate-palta, chilena o surtida.',
    category: 'agregados',
  },
  {
    id: 'salsas-agregado',
    name: 'Salsas Agregado',
    price: 3000,
    description: 'Salsa champiñón o salsa pimienta.',
    category: 'agregados',
  },

  // Niños
  {
    id: 'ninos-papas',
    name: 'Papas Fritas',
    price: 4500,
    category: 'ninos',
  },
  {
    id: 'ninos-nuggets',
    name: 'Nuggets (6 unidades)',
    price: 3500,
    category: 'ninos',
  },
  {
    id: 'ninos-salchichas',
    name: 'Salchichas con Papas Fritas',
    price: 5000,
    category: 'ninos',
  },

  // Líquidos
  {
    id: 'jugos-naturales',
    name: 'Jugos Naturales',
    price: 2500,
    description: 'Frutilla, Piña, Arándanos, Frambuesa, Maracuyá o Mango.',
    category: 'liquidos',
  },
  {
    id: 'latas',
    name: 'Bebidas en Lata',
    price: 1500,
    description: 'Coca-Cola, Light, Fanta, Sprite, Kem Piña, Bilz o Pap.',
    category: 'liquidos',
  },
  {
    id: 'botella-mineral',
    name: 'Minerales (con/sin gas) o Coca-Cola Botella',
    price: 2000,
    category: 'liquidos',
  },
];

export function formatCLP(value: number): string {
  return '$' + value.toLocaleString('es-CL');
}
