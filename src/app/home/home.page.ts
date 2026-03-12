import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ReportService } from '../../services/report.service';
import { FieldReport, SEVERITY_COLORS } from '../../models/report.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePageComponent implements OnInit, OnDestroy {
  stats = { total: 0, today: 0, critical: 0, synced: 0, unsynced: 0 };
  recentReports: FieldReport[] = [];
  greeting = '';
  isPopoverOpen = false;
  private sub!: Subscription;
  severityColors = SEVERITY_COLORS;

  constructor(private reportService: ReportService, private router: Router) {}

  ngOnInit(): void {
    this.setGreeting();
    this.sub = this.reportService.reports$.subscribe((reports: FieldReport[]) => {
      this.stats = this.reportService.getStats();
      this.recentReports = reports.slice(0, 3);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  setGreeting(): void {
    const h = new Date().getHours();
    if (h < 12) this.greeting = 'Good morning';
    else if (h < 17) this.greeting = 'Good afternoon';
    else this.greeting = 'Good evening';
  }

  showCaptureInfo(event: Event): void {
    event.stopPropagation();
    this.isPopoverOpen = true;
  }

  goCapture(): void {
    this.router.navigate(['/capture']);
  }

  goReports(): void {
    this.router.navigate(['/reports']);
  }

  goDetail(id: string): void {
    this.router.navigate(['/report', id]);
  }

  formatTime(iso: string): string {
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
      Math.round((new Date(iso).getTime() - Date.now()) / 60000),
      'minute'
    );
  }
}
