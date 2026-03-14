export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  promoPrice?: number;
  image: string;
  category: string;
  sku: string;
  stock: number;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export const categories: Category[] = [
  { id: "1", name: "Roupas", slug: "roupas" },
  { id: "2", name: "Acessórios", slug: "acessorios" },
  { id: "3", name: "Calçados", slug: "calcados" },
  { id: "4", name: "Casa & Decoração", slug: "casa-decoracao" },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Camiseta Algodão Premium",
    description: "Camiseta feita com algodão orgânico de alta qualidade. Confortável e durável, perfeita para o dia a dia. Disponível em diversas cores.",
    price: 129.90,
    promoPrice: 89.90,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop",
    category: "1",
    sku: "CAM-001",
    stock: 50,
    active: true,
  },
  {
    id: "2",
    name: "Calça Jeans Slim",
    description: "Calça jeans com corte slim moderno. Tecido com elastano para maior conforto. Lavagem escura sofisticada.",
    price: 249.90,
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=600&fit=crop",
    category: "1",
    sku: "CAL-001",
    stock: 30,
    active: true,
  },
  {
    id: "3",
    name: "Tênis Casual Couro",
    description: "Tênis de couro legítimo com solado emborrachado. Design minimalista e elegante para qualquer ocasião.",
    price: 399.90,
    promoPrice: 319.90,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=600&fit=crop",
    category: "3",
    sku: "TEN-001",
    stock: 20,
    active: true,
  },
  {
    id: "4",
    name: "Bolsa Tote de Lona",
    description: "Bolsa tote espaçosa em lona resistente. Ideal para o trabalho ou passeios. Interior forrado com bolso organizador.",
    price: 179.90,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=600&fit=crop",
    category: "2",
    sku: "BOL-001",
    stock: 40,
    active: true,
  },
  {
    id: "5",
    name: "Relógio Minimalista",
    description: "Relógio com design minimalista e pulseira de couro. Movimento quartz de precisão. Resistente à água.",
    price: 459.90,
    promoPrice: 379.90,
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=600&fit=crop",
    category: "2",
    sku: "REL-001",
    stock: 15,
    active: true,
  },
  {
    id: "6",
    name: "Vaso Cerâmica Artesanal",
    description: "Vaso de cerâmica feito à mão por artesãos locais. Peça única com acabamento rústico e elegante.",
    price: 189.90,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600&h=600&fit=crop",
    category: "4",
    sku: "VAS-001",
    stock: 25,
    active: true,
  },
  {
    id: "7",
    name: "Jaqueta Corta-Vento",
    description: "Jaqueta leve e impermeável, perfeita para atividades ao ar livre. Tecido respirável com capuz ajustável.",
    price: 349.90,
    promoPrice: 279.90,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=600&fit=crop",
    category: "1",
    sku: "JAQ-001",
    stock: 18,
    active: true,
  },
  {
    id: "8",
    name: "Luminária de Mesa",
    description: "Luminária com design contemporâneo em metal escovado. Luz LED regulável. Base estável e elegante.",
    price: 259.90,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=600&h=600&fit=crop",
    category: "4",
    sku: "LUM-001",
    stock: 22,
    active: true,
  },
];
