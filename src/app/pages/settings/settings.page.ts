import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { ReportService } from '../../services/report.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPageComponent implements OnInit {
  reporterName = '';
  organization = '';
  autoLocation = true;
  highResPhotos = false;
  defaultSeverity = 'low';
  stats = { total: 0, synced: 0, unsynced: 0 };

  constructor(
    private reportService: ReportService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.stats = this.reportService.getStats();
    this.reporterName = localStorage.getItem('reporter_name') ?? '';
    this.organization = localStorage.getItem('reporter_org') ?? '';
    this.autoLocation = localStorage.getItem('auto_location') !== 'false';
    this.highResPhotos = localStorage.getItem('high_res') === 'true';
    this.defaultSeverity = localStorage.getItem('default_severity') ?? 'low';
  }

  saveProfile(): void {
    localStorage.setItem('reporter_name', this.reporterName);
    localStorage.setItem('reporter_org', this.organization);
    this.showToast('Profile saved ✓');
  }

  savePrefs(): void {
    localStorage.setItem('auto_location', String(this.autoLocation));
    localStorage.setItem('high_res', String(this.highResPhotos));
    localStorage.setItem('default_severity', this.defaultSeverity);
    this.showToast('Preferences saved ✓');
  }

  async clearAllReports(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Clear All Reports?',
      message: 'This will permanently delete all saved reports.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Clear All',
          role: 'destructive',
          handler: () => {
            localStorage.removeItem('field_reports');
            this.stats = { total: 0, synced: 0, unsynced: 0 };
            this.showToast('All reports cleared.');
          },
        },
      ],
    });
    await alert.present();
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      position: 'top',
      color: 'success',
    });
    await toast.present();
  }
}
