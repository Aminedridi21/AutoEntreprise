export interface Produit {
  id?: number;
  nom: string;
  type: 'produit' | 'service';
  description?: string;
  prix: number;
  reference?: string;
  stock?: number;
  createdAt?: string;
  updatedAt?: string;
}