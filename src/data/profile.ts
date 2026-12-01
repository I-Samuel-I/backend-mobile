const profileAvatar = '/assets/profile-avatar.png';

// Dados fictícios usados apenas na interface de perfil.
export const profile = {
  id: 'joao-victor',
  name: 'João Victor Silva',
  phone: '(83) 99876-5432',
  email: 'joaovictor@email.com',
  initials: 'JV',
  avatar: profileAvatar,
};

export const profileShortcuts = [
  {
    id: 'coupons',
    label: 'Meus Cupons',
    value: '2 disponíveis',
    icon: 'ticket',
    color: '#FF6B35',
    backgroundColor: '#FFF0E8',
  },
  {
    id: 'balance',
    label: 'Saldo ComeAí',
    value: 'R$ 15,00',
    icon: 'wallet',
    color: '#8C5200',
    backgroundColor: '#FFF0DC',
  },
  {
    id: 'rewards',
    label: 'Recompensas',
    value: '340 pts',
    icon: 'reward',
    color: '#00884D',
    backgroundColor: '#DBF9E7',
  },
];

export const profileSections = [
  {
    id: 'account',
    title: 'MINHA CONTA',
    items: [
      {
        id: 'personal',
        title: 'Dados Pessoais',
        description: 'Nome, CPF, Data de nascimento, Telefone',
        icon: 'user',
      },
      {
        id: 'addresses',
        title: 'Endereços de Entrega',
        description: 'Casa: Rua Exemplo, 123 • Trabalho',
        badge: '2 salvos',
        icon: 'pin',
      },
      {
        id: 'payments',
        title: 'Formas de Pagamento',
        description: 'Cartões salvos, Chave Pix cadastrada',
        icon: 'card',
      },
    ],
  },
  {
    id: 'preferences',
    title: 'PREFERÊNCIAS E SEGURANÇA',
    items: [
      {
        id: 'notifications',
        title: 'Notificações do Pedido',
        description: 'WhatsApp, Notificações Push, SMS',
        icon: 'bell',
      },
      {
        id: 'security',
        title: 'Segurança & Senha',
        description: 'Alterar senha, Biometria facial ativa',
        icon: 'shield',
      },
      {
        id: 'support',
        title: 'Ajuda & Suporte',
        description: 'Central de atendimento, Chat ao vivo ComeAí',
        icon: 'help',
      },
    ],
  },
];
