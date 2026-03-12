import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Geolocation, Position } from '@capacitor/geolocation';
import { FieldReport } from '../models/report.model';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly STORAGE_KEY = 'field_reports';
  private reportsSubject = new BehaviorSubject<FieldReport[]>([]);
  public reports$: Observable<FieldReport[]> = this.reportsSubject.asObservable();

  constructor() {
    this.loadReports();
  }

  private loadReports(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const reports: FieldReport[] = raw ? JSON.parse(raw) : this.getSeedReports();
      if (!raw) this.saveToStorage(reports);
      this.reportsSubject.next(reports);
    } catch {
      this.reportsSubject.next([]);
    }
  }

  private saveToStorage(reports: FieldReport[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(reports));
    this.reportsSubject.next(reports);
  }

  getReports(): FieldReport[] {
    return this.reportsSubject.getValue();
  }

  getReportById(id: string): FieldReport | undefined {
    return this.getReports().find((r) => r.id === id);
  }

  addReport(report: Omit<FieldReport, 'id' | 'timestamp' | 'synced'>): FieldReport {
    const newReport: FieldReport = {
      ...report,
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      synced: false,
    };
    const updated = [newReport, ...this.getReports()];
    this.saveToStorage(updated);
    return newReport;
  }

  updateReport(id: string, changes: Partial<FieldReport>): void {
    const updated = this.getReports().map((r) =>
      r.id === id ? { ...r, ...changes } : r
    );
    this.saveToStorage(updated);
  }

  deleteReport(id: string): void {
    const updated = this.getReports().filter((r) => r.id !== id);
    this.saveToStorage(updated);
  }

  async takePicture(): Promise<Photo | null> {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        quality: 85,
        width: 1080,
        correctOrientation: true,
      });
      return photo;
    } catch (err) {
      console.warn('Camera cancelled or failed:', err);
      return null;
    }
  }

  async pickFromGallery(): Promise<Photo | null> {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
        quality: 85,
        width: 1080,
        correctOrientation: true,
      });
      return photo;
    } catch (err) {
      console.warn('Gallery cancelled or failed:', err);
      return null;
    }
  }

  async getCurrentLocation(): Promise<Position | null> {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });
      return position;
    } catch (err) {
      console.warn('Geolocation failed:', err);
      return null;
    }
  }

  async getLocationName(lat: number, lng: number): Promise<string> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
      const res = await fetch(url);
      const data = await res.json();
      const addr = data.address;
      return (
        addr.road ||
        addr.suburb ||
        addr.city ||
        addr.town ||
        addr.county ||
        `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      );
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }

  getStats() {
    const reports = this.getReports();
    const today = new Date().toDateString();
    const todayCount = reports.filter(
      (r) => new Date(r.timestamp).toDateString() === today
    ).length;
    const criticalCount = reports.filter((r) => r.severity === 'critical').length;
    const syncedCount = reports.filter((r) => r.synced).length;
    return {
      total: reports.length,
      today: todayCount,
      critical: criticalCount,
      synced: syncedCount,
      unsynced: reports.length - syncedCount,
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  private getSeedReports(): FieldReport[] {
    return [
      {
        id: 'seed1',
        title: 'Pothole on Main Bridge',
        description: 'Large pothole approximately 30cm wide causing traffic hazard near the north abutment.',
        photoDataUrl: null,
        latitude: 40.7128,
        longitude: -74.006,
        locationName: 'Main Street Bridge',
        category: 'infrastructure',
        severity: 'high',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        tags: ['road', 'bridge', 'urgent'],
        weather: 'Cloudy',
        synced: true,
      },
      {
        id: 'seed2',
        title: 'Illegal Dumping — River Bank',
        description: 'Approximately 5 bags of construction debris dumped along the eastern river bank.',
        photoDataUrl: null,
        latitude: 40.714,
        longitude: -74.0,
        locationName: 'East River Path',
        category: 'environmental',
        severity: 'medium',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        tags: ['waste', 'river', 'environment'],
        weather: 'Sunny',
        synced: false,
      },
      {
        id: 'seed3',
        title: 'Downed Power Line',
        description: 'Storm damage: low-hanging power line across the trail at approx. 1.2m height.',
        photoDataUrl: null,
        latitude: 40.71,
        longitude: -74.01,
        locationName: 'Riverside Trail',
        category: 'safety',
        severity: 'critical',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        tags: ['electrical', 'danger', 'storm'],
        weather: 'Stormy',
        synced: true,
      },
    ];
  }
}
