import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'varao_membro', label: 'Varão Membro', group: 'Varão', isGuest: false },
  { id: 'varao_visitante', label: 'Varão Convidado', group: 'Varão', isGuest: true },
  
  { id: 'serva_membro', label: 'Serva Membro', group: 'Serva', isGuest: false },
  { id: 'serva_visitante', label: 'Serva Convidada', group: 'Serva', isGuest: true },
  
  { id: 'jovem_membro', label: 'Jovem', group: 'Jovem', isGuest: false },
  { id: 'jovem_visitante', label: 'Jovem Convidado', group: 'Jovem', isGuest: true },

  { id: 'adolescente_membro', label: 'Adolescente', group: 'Adolescente', isGuest: false },
  { id: 'adolescente_visitante', label: 'Adolescente Convidado', group: 'Adolescente', isGuest: true },

  { id: 'intermediario_membro', label: 'Intermediário', group: 'Intermediário', isGuest: false },
  { id: 'intermediario_visitante', label: 'Intermediário Convidado', group: 'Intermediário', isGuest: true },

  { id: 'crianca_membro', label: 'Criança', group: 'Criança', isGuest: false },
  { id: 'crianca_visitante', label: 'Criança Convidada', group: 'Criança', isGuest: true },
];