import type { MenuItem } from "@/lib/schemas";

const calabresaImage = '/assets/pizzaria/calabresa.png';
const portuguesaImage = '/assets/pizzaria/portuguesa.png';
const quatroQueijosImage = '/assets/pizzaria/quatro-queijos.png';

export const pizzariaMenu: MenuItem[] = [
  {
    id: 'calabresa',
    category: 'Pizzas',
    priceInCents: 3890,
    name: 'Pizza de Calabresa',
    description: 'Molho especial de tomate da casa, queijo mussarela, fatias crocantes de calabresa.',
    price: 'R$ 38,90',
    image: calabresaImage,
  },
  {
    id: 'portuguesa',
    category: 'Pizzas',
    priceInCents: 4200,
    name: 'Pizza Portuguesa',
    description: 'Presunto cozido no vapor, ovos, cebola fresca, ervilha, azeitonas pretas e mussarela.',
    price: 'R$ 42,00',
    image: portuguesaImage,
  },
  {
    id: 'quatro-queijos',
    category: 'Pizzas',
    priceInCents: 4500,
    name: 'Pizza Quatro Queijos',
    description: 'Gorgonzola, parmesão ralado, provolone defumado e mussarela.',
    price: 'R$ 45,00',
    image: quatroQueijosImage,
  },
]
