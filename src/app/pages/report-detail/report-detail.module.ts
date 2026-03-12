import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ReportDetailPageComponent } from './report-detail.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: ReportDetailPageComponent }]),
  ],
  declarations: [ReportDetailPageComponent],
})
export class ReportDetailPageModule {}
