export type GroupType = 'Varão' | 'Serva' | 'Criança' | 'Intermediário' | 'Adolescente' | 'Jovem';

export interface Category {
  id: string;
  label: string;
  group: GroupType;
  isGuest: boolean;
}

export interface AttendanceCounts {
  [key: string]: number;
}

export interface EventDetails {
  name: string;
  date: string;
}