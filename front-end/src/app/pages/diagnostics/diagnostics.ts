import { Component, ElementRef, ViewChild, inject, ChangeDetectorRef, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { PredictionService, PredictionResponse, DetectionBox, DiagnosticInput, TreatmentPlan, SaveDiseaseRecordPayload } from '../../services/prediction.service';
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
  selector: 'app-diagnostics',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NgIcon, UserMenuComponent, TranslatePipe],
  templateUrl: './diagnostics.html',
  styleUrl: './diagnostics.css'
})
export class DiagnosticsComponent implements OnInit {
  private readonly predictionService = inject(PredictionService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(FormBuilder);
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(TranslationService);

  @ViewChild('imageCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  isDragging = false;
  isAnalyzing = false;
  selectedFile: File | null = null;
  imageLoaded = false;
  currentImage: HTMLImageElement | null = null;
  predictionResult: PredictionResponse | null = null;
  errorMessage = '';
  showBoundingBoxes = true;

  // MongoDB persistence state
  imageDataUrl = '';
  isSavedToMongo = false;
  savedRecordId = '';

  // Treatment Form state
  treatmentPlan: TreatmentPlan | null = null;
  isCalculatingTreatment = false;
  treatmentError = '';

  readonly diseaseClasses = [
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

  treatmentForm: FormGroup = this.fb.group({
    disease_class: ['Black Scorch', [Validators.required]],
    severity: [0.25, [Validators.required, Validators.min(0), Validators.max(1)]],
    tree_age: [8, [Validators.required, Validators.min(1)]],
    soil_ph: ['Neutral', [Validators.required]]
  });

  currentUser = this.authService.getCurrentUser();

  ngOnInit(): void {
    // Initial baseline calculation in browser only (avoids SSR prerender network timeouts)
    if (isPlatformBrowser(this.platformId)) {
      this.calculateTreatment();
    }
  }

  // Returns only the detections belonging to the disease with the highest confidence
  get filteredDetections(): DetectionBox[] {
    if (!this.predictionResult?.detections) return [];
    const highestDisease = this.predictionResult.primaryDiagnosis;
    return this.predictionResult.detections
      .filter((d) => d.label === highestDisease)
      .sort((a, b) => b.confidence - a.confidence);
  }

  get primaryConfidencePercent(): number {
    if (this.predictionResult?.highestConfidence) {
      return Math.round(this.predictionResult.highestConfidence * 100);
    }
    if (this.filteredDetections.length > 0) {
      return Math.round(this.filteredDetections[0].confidence * 100);
    }
    return 100;
  }

  get primaryHighConfidenceDiagnosis(): string {
    return this.predictionResult?.primaryDiagnosis || 'Healthy sample';
  }

  // Color mapping by disease name
  private readonly colorMap: Record<string, DiseaseColorConfig> = {
    'Black Scorch': {
      stroke: '#dc2626',
      fill: 'rgba(220, 38, 38, 0.22)',
      badgeBg: '#fee2e2',
      badgeText: '#991b1b'
    },
    'Bayoud': {
      stroke: '#b91c1c',
      fill: 'rgba(185, 28, 28, 0.25)',
      badgeBg: '#fef2f2',
      badgeText: '#7f1d1d'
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
    'Scale': {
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

  getColorForDisease(label: string): DiseaseColorConfig {
    if (!label) return this.defaultColor;
    for (const key of Object.keys(this.colorMap)) {
      if (label.toLowerCase().includes(key.toLowerCase())) {
        return this.colorMap[key];
      }
    }
    return this.defaultColor;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.handleFileSelection(file);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFileSelection(input.files[0]);
    }
  }

  triggerFileInput(): void {
    this.fileInputRef?.nativeElement?.click();
  }

  handleFileSelection(file: File): void {
    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Please upload a valid image file (JPEG, PNG, WEBP).';
      return;
    }

    this.selectedFile = file;
    this.errorMessage = '';
    this.predictionResult = null;
    this.isSavedToMongo = false;
    this.savedRecordId = '';
    this.imageLoaded = true;
    this.isAnalyzing = true;

    // Trigger change detection so the canvas element and right panel are immediately mounted
    this.cdr.detectChanges();

    // 1. Immediately launch YOLO inference in parallel with client-side image rendering
    this.runYoloInference(file);

    // 2. Concurrently read and decode image for canvas display
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      this.imageDataUrl = (e.target?.result as string) || '';
      const img = new Image();
      img.onload = () => {
        this.currentImage = img;
        // If inference already finished, render boxes; otherwise render clean base image
        this.renderCanvasWithDetections(this.predictionResult?.detections || []);
        this.cdr.detectChanges();
      };
      img.onerror = () => {
        console.warn('Could not decode image for canvas preview');
      };
      img.src = this.imageDataUrl;
    };
    reader.onerror = () => {
      this.errorMessage = 'Failed to read selected image file.';
      this.isAnalyzing = false;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  private runYoloInference(file: File): void {
    this.isAnalyzing = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.predictionService.predictDisease(file).subscribe({
      next: (result) => {
        this.isAnalyzing = false;
        this.predictionResult = result;
        this.cdr.detectChanges();

        if (this.currentImage) {
          this.renderCanvasWithDetections(result.detections);
        }

        // Auto-populate treatment form with detected disease & severity
        const detectedDisease = this.filteredDetections.length > 0
          ? this.filteredDetections[0].label
          : result.primaryDiagnosis;

        if (this.diseaseClasses.includes(detectedDisease)) {
          this.treatmentForm.patchValue({
            disease_class: detectedDisease,
            severity: result.severity ?? 0.25
          });
        } else {
          this.treatmentForm.patchValue({
            severity: result.severity ?? 0.25
          });
        }

        // Auto-run treatment plan calculation
        this.calculateTreatment();

        // Directly persist image and prediction to MongoDB Atlas under current user
        this.saveRecordToMongoDB(result);
      },
      error: (err) => {
        this.isAnalyzing = false;
        this.cdr.detectChanges();
        if (err.status === 0 || err.status === 504) {
          this.errorMessage =
            'Cannot connect to the PalmTech AI inference server. If hosted on Render free tier, wait ~30s for the service to wake up and try again.';
        } else if (err.error?.detail) {
          this.errorMessage = `Inference error: ${err.error.detail}`;
        } else {
          this.errorMessage = 'Failed to analyze palm leaf. Please check the FastAPI console logs.';
        }
      }
    });
  }

  private saveRecordToMongoDB(result: PredictionResponse): void {
    const user = this.authService.getCurrentUser();
    const userId = user?.userId || 'anonymous_grower';

    const payload: SaveDiseaseRecordPayload = {
      userId: userId,
      imageName: result.imageName || this.selectedFile?.name || 'leaf_scan.jpg',
      imageData: this.imageDataUrl,
      primaryDiagnosis: result.primaryDiagnosis,
      severity: result.severity,
      detectionBoxes: result.detections || []
    };

    this.predictionService.saveDiseaseRecord(payload).subscribe({
      next: (saved) => {
        this.isSavedToMongo = true;
        this.savedRecordId = saved.id;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.warn('Could not auto-save to MongoDB:', err);
      }
    });
  }

  calculateTreatment(): void {
    if (this.treatmentForm.invalid) {
      this.treatmentForm.markAllAsTouched();
      return;
    }

    this.isCalculatingTreatment = true;
    this.treatmentError = '';

    const payload: DiagnosticInput = {
      disease_class: this.treatmentForm.value.disease_class,
      severity: Number(this.treatmentForm.value.severity),
      tree_age: Number(this.treatmentForm.value.tree_age),
      soil_ph: this.treatmentForm.value.soil_ph
    };

    this.predictionService.recommendTreatment(payload).subscribe({
      next: (plan) => {
        this.isCalculatingTreatment = false;
        this.treatmentPlan = plan;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isCalculatingTreatment = false;
        this.treatmentError = err.error?.detail || 'Failed to calculate treatment plan. Please retry in a few seconds.';
        this.cdr.detectChanges();
      }
    });
  }

  toggleBoundingBoxes(): void {
    this.showBoundingBoxes = !this.showBoundingBoxes;
    const detections = this.predictionResult?.detections || [];
    this.renderCanvasWithDetections(detections);
  }

  renderCanvasWithDetections(detections: DetectionBox[] = []): void {
    if (!this.currentImage) return;

    this.cdr.detectChanges();

    setTimeout(() => {
      const canvas = this.canvasRef?.nativeElement;
      if (!canvas || !this.currentImage) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const imgWidth = this.currentImage.naturalWidth || this.currentImage.width || 800;
      const imgHeight = this.currentImage.naturalHeight || this.currentImage.height || 600;

      // Ensure canvas element dimensions match natural image size
      canvas.width = imgWidth;
      canvas.height = imgHeight;

      // 1. Draw base image
      ctx.clearRect(0, 0, imgWidth, imgHeight);
      ctx.drawImage(this.currentImage, 0, 0, imgWidth, imgHeight);

      // 2. Only draw bounding boxes for the disease with the highest confidence
      const targetDisease = this.predictionResult?.primaryDiagnosis;
      const visibleDetections = (detections || []).filter(
        (det) => !targetDisease || det.label === targetDisease
      );

      if (this.showBoundingBoxes && visibleDetections.length > 0) {
        const baseFontSize = Math.max(16, Math.round(imgWidth / 45));
        ctx.font = `bold ${baseFontSize}px 'Plus Jakarta Sans', Arial, sans-serif`;

        for (const det of visibleDetections) {
          const x1 = Math.max(0, Math.min(imgWidth, det.x1));
          const y1 = Math.max(0, Math.min(imgHeight, det.y1));
          const x2 = Math.max(0, Math.min(imgWidth, det.x2));
          const y2 = Math.max(0, Math.min(imgHeight, det.y2));
          const w = x2 - x1;
          const h = y2 - y1;

          if (w <= 0 || h <= 0) continue;

          const colorCfg = this.getColorForDisease(det.label);

          // Semi-transparent highlight fill
          ctx.fillStyle = colorCfg.fill;
          ctx.fillRect(x1, y1, w, h);

          // High-contrast stroke with drop shadow
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
          ctx.shadowBlur = 6;
          ctx.strokeStyle = colorCfg.stroke;
          ctx.lineWidth = Math.max(3, Math.round(imgWidth / 300));
          ctx.strokeRect(x1, y1, w, h);
          ctx.restore();

          // Label text & pill
          const labelText = `${det.label} ${Math.round(det.confidence * 100)}%`;
          const textMetrics = ctx.measureText(labelText);
          const paddingH = Math.round(baseFontSize * 0.45);
          const paddingV = Math.round(baseFontSize * 0.25);
          const tagW = textMetrics.width + paddingH * 2;
          const tagH = baseFontSize + paddingV * 2;

          let tagX = x1;
          let tagY = y1 - tagH - 2;
          if (tagY < 0) {
            tagY = y1 + 2;
          }
          if (tagX + tagW > imgWidth) {
            tagX = imgWidth - tagW - 2;
          }

          // Label Pill Background
          ctx.fillStyle = colorCfg.stroke;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(tagX, tagY, tagW, tagH, 6);
          } else {
            ctx.rect(tagX, tagY, tagW, tagH);
          }
          ctx.fill();

          // Label text
          ctx.fillStyle = '#ffffff';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, tagX + paddingH, tagY + tagH / 2);
        }
      }
    }, 20);
  }

  downloadAnnotatedImage(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `palmtech-diagnosis-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  resetAnalysis(): void {
    this.selectedFile = null;
    this.imageLoaded = false;
    this.currentImage = null;
    this.predictionResult = null;
    this.errorMessage = '';
    this.imageDataUrl = '';
    this.isSavedToMongo = false;
    this.savedRecordId = '';
    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}
