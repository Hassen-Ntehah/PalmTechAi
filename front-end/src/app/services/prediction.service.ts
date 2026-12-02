import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DetectionBox {
  label: string;
  confidence: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PredictionResponse {
  imageName: string;
  primaryDiagnosis: string;
  highestConfidence?: number;
  severity: number;
  detections: DetectionBox[];
}

export interface DiagnosticInput {
  disease_class: string;
  severity: number;
  tree_age: number;
  soil_ph: 'Acidic' | 'Neutral' | 'Alkaline';
}

export interface TreatmentPlan {
  disease: string;
  active_ingredient: string;
  action_protocol: string;
  dosage_grams: number;
  water_volume_liters: number;
  warnings: string[];
}

export interface SaveDiseaseRecordPayload {
  userId?: string;
  farmId?: string;
  imageName: string;
  imageData?: string;
  primaryDiagnosis: string;
  severity: number;
  detectionBoxes: DetectionBox[];
}

export interface DiseaseRecordResponse {
  id: string;
  userId: string;
  farmId?: string;
  imageName: string;
  imageData?: string;
  primaryDiagnosis: string;
  severity: number;
  detectionBoxes: DetectionBox[];
  scannedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class PredictionService {
  private readonly http = inject(HttpClient);
  private readonly fastApiUrl = environment.fastApiUrl;
  private readonly orchestratorUrl = `${environment.apiBaseUrl}/api`;

  predictDisease(file: File): Observable<PredictionResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<PredictionResponse>(`${this.fastApiUrl}/predict-disease`, formData);
  }

  recommendTreatment(input: DiagnosticInput): Observable<TreatmentPlan> {
    return this.http.post<TreatmentPlan>(`${this.fastApiUrl}/recommend-treatment`, input);
  }

  saveDiseaseRecord(payload: SaveDiseaseRecordPayload): Observable<DiseaseRecordResponse> {
    return this.http.post<DiseaseRecordResponse>(`${this.orchestratorUrl}/disease-records`, payload);
  }

  getUserHistory(userId: string): Observable<DiseaseRecordResponse[]> {
    return this.http.get<DiseaseRecordResponse[]>(`${this.orchestratorUrl}/disease-records/user/${userId}`);
  }

  getFarmHistory(farmId: string): Observable<DiseaseRecordResponse[]> {
    return this.http.get<DiseaseRecordResponse[]>(`${this.orchestratorUrl}/disease-records/farm/${farmId}`);
  }

  deleteDiseaseRecord(id: string): Observable<void> {
    return this.http.delete<void>(`${this.orchestratorUrl}/disease-records/${id}`);
  }
}
