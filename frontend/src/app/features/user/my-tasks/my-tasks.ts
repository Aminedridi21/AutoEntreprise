
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TacheService } from '../../../core/services/tache.service';
import { AuthService } from '../../../core/services/auth.service';
import { Tache } from '../../../core/models/tache.model';
import { UserService } from '../../../core/services/user.service';
@Component({
  selector: 'app-my-tasks',
  imports: [],
  templateUrl: './my-tasks.html',
  styleUrl: './my-tasks.scss',
})
export class MyTasks implements OnInit {
  taches: Tache[] = [];
  loading = false;
  error = '';
  UserService: any;
  
  constructor(
    private tacheService: TacheService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }
 
 load() {
  this.loading = true;
  this.userService.getMyUser().subscribe({
    next: (user) => {
      const userId = user.id;
      console.log('userId:', userId);

      this.tacheService.getByUser(userId).subscribe({
        next: (data) => {
          this.taches = data;
          console.log(this.taches);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Impossible de charger vos tâches.';
          this.loading = false;
        }
      });
    },
    error: () => {
      this.error = 'Impossible de récupérer votre profil.';
      this.loading = false;
    }
  });
}

  updateStatut(tache: Tache, statut: string) {
    this.tacheService.updateStatut(tache.id!, statut).subscribe({
      next: () => this.load(),
      error: () => this.error = 'Erreur lors de la mise à jour du statut.'
    });
  }

  getStatutClass(statut?: string) {
    if (statut === 'en_cours') return 'badge-en-cours';
    if (statut === 'fini') return 'badge-fini';
    return 'badge-creee';
  }
}