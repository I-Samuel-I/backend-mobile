import type { Restaurant } from "@/lib/schemas";

const acaiImage = '/assets/restaurant-acai.png';
const burgerImage = '/assets/restaurant-burger.png';
const pizzaImage = '/assets/restaurant-pizza.png';
const tacoImage = '/assets/restaurant-taco.png';

export const restaurants: Restaurant[] = [
  {
    id: 'pizzaria-do-ze',
    category: 'Pizzas',
    name: 'Pizzaria do Zé',
    description: 'Pizzas artesanais • Forno a lenha • Calzones',
    image: pizzaImage,
    imageAlt: 'Pizza artesanal em um forno a lenha',
    rating: '4.8',
    reviews: '1.2k',
    deliveryTime: '25 - 40 min',
    deliveryFee: 'R$ 5,00',
    tag: '850m de você',
    verified: true,
    coupon: 'Cupom R$ 10 OFF',
    featured: true,
  },
  {
    id: 'burger-real',
    category: 'Burgers',
    name: 'Burger Real & Grill',
    description: 'Hambúrgueres artesanais • Batatas • Combos',
    image: burgerImage,
    imageAlt: 'Hambúrguer artesanal com queijo e batatas',
    rating: '4.9',
    reviews: '840',
    deliveryTime: '20 - 35 min',
    deliveryFee: 'Grátis',
    freeDelivery: true,
    distance: '1.4 km',
    tag: 'Entrega Grátis',
  },
  {
    id: 'acai-do-vale',
    category: 'Açaí',
    name: 'Açaí do Vale & Sobremesas',
    description: 'Açaí puro • Sobremesas geladas • Taças',
    image: acaiImage,
    imageAlt: 'Taça de açaí com frutas e acompanhamentos',
    rating: '4.7',
    reviews: '620',
    deliveryTime: '15 - 30 min',
    deliveryFee: 'R$ 3,50',
    distance: '900m',
    tag: 'Entrega Rápida',
  },
  {
    id: 'tacos-do-santiago',
    category: 'Lanches',
    name: 'Tacos do Santiago',
    description: 'Ingredientes mexicanos • Tacos tradicionais • Receita familiar',
    image: tacoImage,
    imageAlt: 'Uma mão segurando um taco tradicional mexicano',
    rating: '4.8',
    reviews: '670',
    deliveryTime: '20 - 30 min',
    deliveryFee: 'R$ 4,50',
    distance: '1.1 km',
    tag: 'Entrega Rápida',
  },
]
