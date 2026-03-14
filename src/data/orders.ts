export type OrderStatus = "pendente" | "pago" | "em_separacao" | "enviado" | "entregue" | "cancelado";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCpf: string;
  address: {
    cep: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  shipping: string;
  payment: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

// Mock orders for admin panel
export const mockOrders: Order[] = [
  {
    id: "PED-001",
    customerName: "Maria Silva",
    customerEmail: "maria@email.com",
    customerPhone: "(11) 99999-0001",
    customerCpf: "123.456.789-00",
    address: { cep: "01001-000", street: "Rua Augusta", number: "100", complement: "Apto 12", neighborhood: "Consolação", city: "São Paulo", state: "SP" },
    shipping: "correios",
    payment: "pix",
    items: [
      { productId: "1", name: "Camiseta Algodão Premium", price: 89.90, quantity: 2, subtotal: 179.80 },
      { productId: "5", name: "Relógio Minimalista", price: 379.90, quantity: 1, subtotal: 379.90 },
    ],
    total: 559.70,
    status: "pago",
    createdAt: "2026-03-09T10:30:00Z",
  },
  {
    id: "PED-002",
    customerName: "João Santos",
    customerEmail: "joao@email.com",
    customerPhone: "(21) 99999-0002",
    customerCpf: "987.654.321-00",
    address: { cep: "20040-020", street: "Av. Rio Branco", number: "50", complement: "", neighborhood: "Centro", city: "Rio de Janeiro", state: "RJ" },
    shipping: "transportadora",
    payment: "cartao",
    items: [
      { productId: "3", name: "Tênis Casual Couro", price: 319.90, quantity: 1, subtotal: 319.90 },
    ],
    total: 319.90,
    status: "enviado",
    createdAt: "2026-03-08T14:20:00Z",
  },
  {
    id: "PED-003",
    customerName: "Ana Oliveira",
    customerEmail: "ana@email.com",
    customerPhone: "(31) 99999-0003",
    customerCpf: "111.222.333-44",
    address: { cep: "30130-000", street: "Rua da Bahia", number: "200", complement: "Sala 5", neighborhood: "Centro", city: "Belo Horizonte", state: "MG" },
    shipping: "retirada",
    payment: "boleto",
    items: [
      { productId: "6", name: "Vaso Cerâmica Artesanal", price: 189.90, quantity: 3, subtotal: 569.70 },
      { productId: "8", name: "Luminária de Mesa", price: 259.90, quantity: 1, subtotal: 259.90 },
    ],
    total: 829.60,
    status: "pendente",
    createdAt: "2026-03-09T08:15:00Z",
  },
];
