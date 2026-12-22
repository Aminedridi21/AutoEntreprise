
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProduitService } from '../../../core/services/produit.service';
import { Produit } from '../../../core/models/produit.model';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product.html',
  styleUrl: './product.scss'
})
export class product implements OnInit {

  produits: Produit[] = [];
  loading = false;
  error = '';

  showForm = false;
  editingId: number | null = null;
  formModel: Produit = this.emptyProduit();

  constructor(
    private produitService: ProduitService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  emptyProduit(): Produit {
    return { nom: '', type: 'produit', prix: 0, description: '', reference: '', stock: 0 };
  }

  load() {
    this.loading = true;
    this.error = '';
    this.produitService.getAll().subscribe({
      next: (data) => {
        this.produits = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Impossible de charger les produits.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreate() {
    this.editingId = null;
    this.formModel = this.emptyProduit();
    this.showForm = true;
  }

  openEdit(p: Produit) {
    this.editingId = p.id ?? null;
    this.formModel = { ...p };
    this.showForm = true;
  }

  cancelForm() {
    this.showForm = false;
    this.formModel = this.emptyProduit();
    this.editingId = null;
  }

  submitForm() {
    if (!this.formModel.nom || !this.formModel.type) return;

    if (this.editingId) {
      this.produitService.update(this.editingId, this.formModel).subscribe({
        next: () => {
          this.cancelForm();
          this.load();
        },
        error: () => { this.error = 'Erreur lors de la mise à jour.'; this.cdr.detectChanges(); }
      });
    } else {
      this.produitService.create(this.formModel).subscribe({
        next: () => {
          this.cancelForm();
          this.load();
        },
        error: () => { this.error = 'Erreur lors de la création.'; this.cdr.detectChanges(); }
      });
    }
  }

  confirmDelete(p: Produit) {
    if (!p.id) return;
    if (!confirm(`Supprimer "${p.nom}" ?`)) return;

    this.produitService.delete(p.id).subscribe({
      next: () => this.load(),
      error: () => { this.error = 'Erreur lors de la suppression.'; this.cdr.detectChanges(); }
    });
  }
}