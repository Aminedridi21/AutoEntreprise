export interface Tache {
  id?: number;
  description: string;
  statut?: 'creee' | 'en_cours' | 'fini';
  leadId?: number;
  offreReference?: string;
  userId: number;
  userNom?: string;
  createdAt?: string;
  updatedAt?: string;
}