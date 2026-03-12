import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, ToastController, AlertController } from '@ionic/angular';
import { ReportService } from '../../services/report.service';
import { ReportCategory, ReportSeverity } from '../../models/report.model';

@Component({
  selector: 'app-capture',
  templateUrl: './capture.page.html',
  styleUrls: ['./capture.page.scss'],
})
export class CapturePageComponent implements OnInit {
  // Form fields
  title = '';
  description = '';
  category: ReportCategory = 'general';
  severity: ReportSeverity = 'low';
  tagsInput = '';

  // Device data
  photoDataUrl: string | null = null;
  latitude: number | null = null;
  longitude: number | null = null;
  locationName: string | null = null;
  locationLoading = false;
  weather = '';

  categories: { value: ReportCategory; label: string; icon: string }[] = [
    { value: 'infrastructure', label: 'Infrastructure', icon: '🏗️' },
    { value: 'environmental', label: 'Environmental', icon: '🌿' },
    { value: 'safety', label: 'Safety', icon: '⚠️' },
    { value: 'general', label: 'General', icon: '📋' },
    { value: 'wildlife', label: 'Wildlife', icon: '🦅' },
    { value: 'other', label: 'Other', icon: '📌' },
  ];

  severities: { value: ReportSeverity; label: string; color: string }[] = [
    { value: 'low', label: 'Low', color: '#22c55e' },
    { value: 'medium', label: 'Medium', color: '#f59e0b' },
    { value: 'high', label: 'High', color: '#f97316' },
    { value: 'critical', label: 'Critical', color: '#ef4444' },
  ];

  constructor(
    private reportService: ReportService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit(): void {}

  // ── Camera ──────────────────────────────────────────────

  async onTakePhoto(): Promise<void> {
    const photo = await this.reportService.takePicture();
    if (photo?.dataUrl) {
      this.photoDataUrl = photo.dataUrl;
    }
  }

  async onPickGallery(): Promise<void> {
    const photo = await this.reportService.pickFromGallery();
    if (photo?.dataUrl) {
      this.photoDataUrl = photo.dataUrl;
    }
  }

  removePhoto(): void {
    this.photoDataUrl = null;
  }

  // ── Geolocation ─────────────────────────────────────────

  async onGetLocation(): Promise<void> {
    this.locationLoading = true;
    const pos = await this.reportService.getCurrentLocation();
    if (pos) {
      this.latitude = pos.coords.latitude;
      this.longitude = pos.coords.longitude;
      this.locationName = await this.reportService.getLocationName(
        this.latitude,
        this.longitude
      );
    } else {
      await this.showToast('Could not get location. Check permissions.', 'warning');
    }
    this.locationLoading = false;
  }

  clearLocation(): void {
    this.latitude = null;
    this.longitude = null;
    this.locationName = null;
  }

  // ── Submit ──────────────────────────────────────────────

  get isValid(): boolean {
    return this.title.trim().length >= 3;
  }

  async onSubmit(): Promise<void> {
    if (!this.isValid) {
      await this.showToast('Please add a title (min 3 characters).', 'danger');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Saving report…' });
    await loading.present();

    const tags = this.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const report = this.reportService.addReport({
      title: this.title.trim(),
      description: this.description.trim(),
      photoDataUrl: this.photoDataUrl,
      latitude: this.latitude,
      longitude: this.longitude,
      locationName: this.locationName,
      category: this.category,
      severity: this.severity,
      tags,
      weather: this.weather,
    });

    await loading.dismiss();
    await this.showToast('Report saved successfully! ✓', 'success');
    this.router.navigate(['/report', report.id]);
  }

  async onDiscard(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Discard Report?',
      message: 'All unsaved data will be lost.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Discard',
          role: 'destructive',
          handler: () => this.router.navigate(['/home']),
        },
      ],
    });
    await alert.present();
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2500,
      color,
      position: 'top',
    });
    await toast.present();
  }
}
