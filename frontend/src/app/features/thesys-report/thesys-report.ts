import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-thesys-report',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="report-container">
      @if (loading) {
        <div class="report-loading">
          <div class="spinner-large"></div>
          <p>Génération du rapport en cours...</p>
        </div>
      }

      @if (error) {
        <div class="report-error">
          <p>{{ error }}</p>
        </div>
      }

      @if (safeContent && !loading) {
        <div class="report-header">
          <h3>Rapport d'exécution</h3>
          <span class="report-time">{{ executionTime }}</span>
        </div>
        <div class="thesys-output"
             [innerHTML]="safeContent">
        </div>
      }
    </div>
  `,
  styles: [`
    .report-container {
      margin-top: 20px;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
    }
    .report-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid #f3f4f6;
      background: #fafafa;
    }
    .report-header h3 {
      font-size: 15px;
      font-weight: 600;
      color: #1a1f2e;
      margin: 0;
    }
    .report-time {
      font-size: 12px;
      color: #9ca3af;
    }
    .thesys-output { padding: 20px; }
    .report-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      color: #6b7280;
      gap: 12px;
    }
    .report-error {
      padding: 20px;
      background: #fef2f2;
      color: #dc2626;
      font-size: 14px;
    }
    .spinner-large {
      width: 32px;
      height: 32px;
      border: 3px solid #e5e7eb;
      border-top-color: #378ADD;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ThesysReportComponent implements OnChanges {

  @Input() reportData: any = null;
  @Input() loading = false;
  @Input() error: string | null = null;

  // ✅ SafeHtml au lieu de string | null
  safeContent: SafeHtml | null = null;
  executionTime = '';

  constructor(private sanitizer: DomSanitizer) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['reportData'] && this.reportData) {
      this.parseThesysResponse(this.reportData);
      this.executionTime = new Date().toLocaleTimeString('fr-FR');
    }
  }

  private parseThesysResponse(data: any): void {
    // ✅ Extraire le contenu avec vérification null à chaque étape
    const content = this.extractContent(data);

    if (content) {
      // ✅ bypassSecurityTrustHtml accepte string — plus d'erreur null
      this.safeContent = this.sanitizer.bypassSecurityTrustHtml(content);
    } else {
      // ✅ Si pas de contenu Thesys, afficher les données brutes
      this.safeContent = this.sanitizer.bypassSecurityTrustHtml(
        this.buildFallbackHtml(data)
      );
    }
  }

  // ✅ Retourne string (jamais null) grâce au fallback
  private extractContent(data: any): string | null {
    if (!data) return null;

    // Format Thesys standard
    if (data?.choices?.[0]?.message?.content) {
      return data.choices[0].message.content as string;
    }

    // Format custom depuis n8n
    if (data?.thesysResponse && typeof data.thesysResponse === 'string') {
      return data.thesysResponse;
    }

    // Format string direct
    if (typeof data === 'string' && data.length > 0) {
      return data;
    }

    // Format result simple
    if (data?.result && typeof data.result === 'string') {
      return `<p>${data.result}</p>`;
    }

    return null;
  }

  // ✅ Fallback HTML si Thesys ne répond pas
  private buildFallbackHtml(data: any): string {
    const json = JSON.stringify(data, null, 2);
    return `
      <div style="font-family:monospace;font-size:13px;background:#f9fafb;
                  padding:16px;border-radius:8px;overflow:auto">
        <p style="color:#6b7280;margin-bottom:8px">Données brutes reçues :</p>
        <pre style="margin:0;color:#374151">${json}</pre>
      </div>
    `;
  }
}