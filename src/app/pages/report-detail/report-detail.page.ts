import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ReportService } from '../../services/report.service';
import { FieldReport, SEVERITY_COLORS, CATEGORY_LABELS } from '../../models/report.model';

@Component({
  selector: 'app-report-detail',
  templateUrl: './report-detail.page.html',
  styleUrls: ['./report-detail.page.scss'],
})
export class ReportDetailPageComponent implements OnInit {
  report: FieldReport | undefined;
  severityColors = SEVERITY_COLORS;
  categoryLabels = CATEGORY_LABELS;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reportService: ReportService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.report = this.reportService.getReportById(id);
    if (!this.report) this.router.navigate(['/reports']);
  }

  get mapUrl(): string | null {
    if (!this.report?.latitude || !this.report.longitude) return null;
    const lat = this.report.latitude;
    const lng = this.report.longitude;
    return `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
  }

  get openMapUrl(): string | null {
    if (!this.report?.latitude || !this.report.longitude) return null;
    return `https://maps.google.com/?q=${this.report.latitude},${this.report.longitude}`;
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('en', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }

  async toggleSync(): Promise<void> {
    if (!this.report) return;
    const newSynced = !this.report.synced;
    this.reportService.updateReport(this.report.id, { synced: newSynced });
    this.report = { ...this.report, synced: newSynced };
    const toast = await this.toastCtrl.create({
      message: newSynced ? 'Marked as synced ✓' : 'Marked as unsynced',
      duration: 1800,
      color: newSynced ? 'success' : 'medium',
      position: 'top',
    });
    await toast.present();
  }

  async confirmDelete(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Report?',
      message: 'This cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.reportService.deleteReport(this.report!.id);
            this.router.navigate(['/reports']);
          },
        },
      ],
    });
    await alert.present();
  }

  goBack(): void {
    this.router.navigate(['/reports']);
  }
}
