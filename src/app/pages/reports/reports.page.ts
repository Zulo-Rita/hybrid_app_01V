import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AlertController } from '@ionic/angular';
import { ReportService } from '../../services/report.service';
import { FieldReport, ReportCategory, ReportSeverity, SEVERITY_COLORS } from '../../models/report.model';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
})
export class ReportsPageComponent implements OnInit, OnDestroy {
  allReports: FieldReport[] = [];
  filteredReports: FieldReport[] = [];
  searchTerm = '';
  filterCategory: ReportCategory | 'all' = 'all';
  filterSeverity: string = 'all';
  severityColors = SEVERITY_COLORS;
  private sub!: Subscription;

  categories: (ReportCategory | 'all')[] = [
    'all', 'infrastructure', 'environmental', 'safety', 'general', 'wildlife', 'other'
  ];

  constructor(
    private reportService: ReportService,
    private router: Router,
    private alertCtrl: AlertController
  ) {}

  ngOnInit(): void {
    this.sub = this.reportService.reports$.subscribe((reports) => {
      this.allReports = reports;
      this.applyFilters();
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  applyFilters(): void {
    this.filteredReports = this.allReports.filter((r) => {
      const matchSearch =
        !this.searchTerm ||
        r.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        r.tags.some((t) => t.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchCat = this.filterCategory === 'all' || r.category === this.filterCategory;
      const matchSev = this.filterSeverity === 'all' || r.severity === this.filterSeverity;
      return matchSearch && matchCat && matchSev;
    });
  }

  onSearch(event: any): void {
    this.searchTerm = event.detail.value ?? '';
    this.applyFilters();
  }

  selectCategory(cat: ReportCategory | 'all'): void {
    this.filterCategory = cat;
    this.applyFilters();
  }

  selectSeverity(sev: string): void {
    this.filterSeverity = sev;
    this.applyFilters();
  }

  goDetail(id: string): void {
    this.router.navigate(['/report', id]);
  }

  goCapture(): void {
    this.router.navigate(['/capture']);
  }

  async confirmDelete(id: string): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete Report?',
      message: 'This action cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => this.reportService.deleteReport(id),
        },
      ],
    });
    await alert.present();
  }

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('en', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  }
}
