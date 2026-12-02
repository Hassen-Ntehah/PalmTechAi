import { Component, OnInit, inject, ViewChild, ElementRef, ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { PredictionService, DiseaseRecordResponse, DetectionBox } from '../../services/prediction.service';
import { AuthService } from '../../services/auth.service';
import { UserMenuComponent } from '../../components/user-menu/user-menu';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

interface DiseaseColorConfig {
  stroke: string;
  fill: string;
  badgeBg: string;
  badgeText: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NgIcon, UserMenuComponent, TranslatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  private readonly predictionService = inject(PredictionService);
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(TranslationService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('modalCanvas') modalCanvasRef?: ElementRef<HTMLCanvasElement>;

  records: DiseaseRecordResponse[] = [];
  filteredRecords: DiseaseRecordResponse[] = [];
  isLoading = true;
  errorMessage = '';

  // Filter & Search Controls
  searchQuery = '';
  selectedDiseaseFilter = 'ALL';
  selectedSeverityFilter = 'ALL';
  sortBy = 'date_desc';
  viewMode: 'grid' | 'table' = 'grid';

  // Detail Modal
  selectedRecord: DiseaseRecordResponse | null = null;
  deletingRecordId: string | null = null;

  currentUser = this.authService.getCurrentUser();

  readonly diseaseOptions = [
    'ALL',
    'Black Scorch',
    'Fusarium Wilt',
    'Parlatoria Blanchardi',
    'Leaf Spots',
    'Rachis Blight',
    'Potassium Deficiency',
    'Manganese Deficiency',
    'Magnesium Deficiency',
    'Healthy sample'
  ];

  private readonly colorMap: Record<string, DiseaseColorConfig> = {
    'Black Scorch': {
      stroke: '#dc2626',
      fill: 'rgba(220, 38, 38, 0.22)',
      badgeBg: '#fee2e2',
      badgeText: '#991b1b'
    },
    'Fusarium Wilt': {
      stroke: '#b91c1c',
      fill: 'rgba(185, 28, 28, 0.25)',
      badgeBg: '#fef2f2',
      badgeText: '#7f1d1d'
    },
    'Parlatoria Blanchardi': {
      stroke: '#d97706',
      fill: 'rgba(217, 119, 6, 0.22)',
      badgeBg: '#fef3c7',
      badgeText: '#92400e'
    },
    'Leaf Spots': {
      stroke: '#2563eb',
      fill: 'rgba(37, 99, 235, 0.22)',
      badgeBg: '#dbeafe',
      badgeText: '#1e40af'
    },
    'Rachis Blight': {
      stroke: '#7c3aed',
      fill: 'rgba(124, 58, 237, 0.22)',
      badgeBg: '#ede9fe',
      badgeText: '#5b21b6'
    },
    'Potassium Deficiency': {
      stroke: '#eab308',
      fill: 'rgba(234, 179, 8, 0.22)',
      badgeBg: '#fef9c3',
      badgeText: '#854d0e'
    },
    'Manganese Deficiency': {
      stroke: '#f97316',
      fill: 'rgba(249, 115, 22, 0.22)',
      badgeBg: '#ffedd5',
      badgeText: '#9a3412'
    },
    'Magnesium Deficiency': {
      stroke: '#06b6d4',
      fill: 'rgba(6, 182, 212, 0.22)',
      badgeBg: '#cffafe',
      badgeText: '#155e75'
    },
    'Healthy sample': {
      stroke: '#40A480',
      fill: 'rgba(64, 164, 128, 0.18)',
      badgeBg: '#D5EDE4',
      badgeText: '#286A52'
    }
  };

  private readonly defaultColor: DiseaseColorConfig = {
    stroke: '#40A480',
    fill: 'rgba(64, 164, 128, 0.2)',
    badgeBg: '#D5EDE4',
    badgeText: '#286A52'
  };

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchUserRecords();
    } else {
      this.isLoading = false;
    }
  }

  fetchUserRecords(): void {
    this.isLoading = true;
    this.errorMessage = '';
    const userId = this.currentUser?.userId || 'anonymous_grower';

    this.predictionService.getUserHistory(userId).subscribe({
      next: (data) => {
        this.records = data || [];
        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        console.warn('Failed to load disease history:', err);
        this.errorMessage =
          'Could not retrieve records from the backend server. If hosted on Render free tier, please wait a few seconds for it to wake up and click Refresh.';
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    let result = [...this.records];

    // 1. Text Search (Image name or primary diagnosis)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(
        (r) =>
          (r.imageName && r.imageName.toLowerCase().includes(q)) ||
          (r.primaryDiagnosis && r.primaryDiagnosis.toLowerCase().includes(q)) ||
          (r.farmId && r.farmId.toLowerCase().includes(q))
      );
    }

    // 2. Disease Class Filter
    if (this.selectedDiseaseFilter !== 'ALL') {
      result = result.filter((r) => r.primaryDiagnosis === this.selectedDiseaseFilter);
    }

    // 3. Severity Filter
    if (this.selectedSeverityFilter === 'LOW') {
      result = result.filter((r) => r.severity <= 0.2);
    } else if (this.selectedSeverityFilter === 'MODERATE') {
      result = result.filter((r) => r.severity > 0.2 && r.severity <= 0.5);
    } else if (this.selectedSeverityFilter === 'SEVERE') {
      result = result.filter((r) => r.severity > 0.5);
    }

    // 4. Sorting
    if (this.sortBy === 'date_desc') {
      result.sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());
    } else if (this.sortBy === 'date_asc') {
      result.sort((a, b) => new Date(a.scannedAt).getTime() - new Date(b.scannedAt).getTime());
    } else if (this.sortBy === 'severity_desc') {
      result.sort((a, b) => b.severity - a.severity);
    } else if (this.sortBy === 'severity_asc') {
      result.sort((a, b) => a.severity - b.severity);
    }

    this.filteredRecords = result;
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  deleteRecord(event: MouseEvent, recordId: string): void {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this scan record from your farm history?')) {
      return;
    }

    this.deletingRecordId = recordId;
    this.predictionService.deleteDiseaseRecord(recordId).subscribe({
      next: () => {
        this.records = this.records.filter((r) => r.id !== recordId);
        this.applyFilters();
        if (this.selectedRecord?.id === recordId) {
          this.closeDetailModal();
        }
        this.deletingRecordId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert('Failed to delete record: ' + (err.error?.message || err.message));
        this.deletingRecordId = null;
      }
    });
  }

  openDetailModal(record: DiseaseRecordResponse): void {
    this.selectedRecord = record;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.renderModalCanvas(record);
    }, 50);
  }

  closeDetailModal(): void {
    this.selectedRecord = null;
  }

  private renderModalCanvas(record: DiseaseRecordResponse): void {
    if (!this.modalCanvasRef || !record.imageData) return;
    const canvas = this.modalCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;

      // Draw base leaf image
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw bounding boxes
      const boxes = record.detectionBoxes || [];
      if (boxes.length > 0) {
        const baseFontSize = Math.max(16, Math.round(canvas.width / 45));
        ctx.font = `bold ${baseFontSize}px 'Plus Jakarta Sans', Arial, sans-serif`;

        for (const box of boxes) {
          const x1 = Math.max(0, Math.min(canvas.width, box.x1));
          const y1 = Math.max(0, Math.min(canvas.height, box.y1));
          const x2 = Math.max(0, Math.min(canvas.width, box.x2));
          const y2 = Math.max(0, Math.min(canvas.height, box.y2));
          const w = x2 - x1;
          const h = y2 - y1;

          if (w <= 0 || h <= 0) continue;

          const colorCfg = this.getColorForDisease(box.label);

          // Fill
          ctx.fillStyle = colorCfg.fill;
          ctx.fillRect(x1, y1, w, h);

          // Stroke
          ctx.strokeStyle = colorCfg.stroke;
          ctx.lineWidth = Math.max(3, Math.round(canvas.width / 300));
          ctx.strokeRect(x1, y1, w, h);

          // Label
          const text = `${box.label} ${Math.round(box.confidence * 100)}%`;
          const textMetrics = ctx.measureText(text);
          const padH = Math.round(baseFontSize * 0.45);
          const padV = Math.round(baseFontSize * 0.25);
          const tagW = textMetrics.width + padH * 2;
          const tagH = baseFontSize + padV * 2;

          let tagX = x1;
          let tagY = y1 - tagH - 2;
          if (tagY < 0) tagY = y1 + 2;

          ctx.fillStyle = colorCfg.stroke;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(tagX, tagY, tagW, tagH, 6);
          } else {
            ctx.rect(tagX, tagY, tagW, tagH);
          }
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, tagX + padH, tagY + tagH / 2);
        }
      }
    };
    img.src = record.imageData;
  }

  getColorForDisease(label: string): DiseaseColorConfig {
    if (!label) return this.defaultColor;
    for (const key of Object.keys(this.colorMap)) {
      if (label.toLowerCase().includes(key.toLowerCase())) {
        return this.colorMap[key];
      }
    }
    return this.defaultColor;
  }

  // --- STATS GETTERS ---
  get totalScansCount(): number {
    return this.records.length;
  }

  get infectedCount(): number {
    return this.records.filter((r) => r.primaryDiagnosis !== 'Healthy sample').length;
  }

  get healthyCount(): number {
    return this.records.filter((r) => r.primaryDiagnosis === 'Healthy sample').length;
  }

  get averageSeverityPercent(): number {
    if (this.records.length === 0) return 0;
    const total = this.records.reduce((acc, r) => acc + (r.severity || 0), 0);
    return Math.round((total / this.records.length) * 100);
  }

  get topPrevalentDisease(): string {
    const diseased = this.records.filter((r) => r.primaryDiagnosis !== 'Healthy sample');
    if (diseased.length === 0) return '';

    const counts: Record<string, number> = {};
    for (const r of diseased) {
      counts[r.primaryDiagnosis] = (counts[r.primaryDiagnosis] || 0) + 1;
    }

    let top = '';
    let max = 0;
    for (const [k, v] of Object.entries(counts)) {
      if (v > max) {
        max = v;
        top = k;
      }
    }
    return top;
  }

  get topPrevalentDiseaseLabel(): string {
    const top = this.topPrevalentDisease;
    return top ? this.i18n.translateDisease(top) : this.i18n.t('dash.noneHealthy');
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Just now';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  }
}
