import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { DocumentService } from '../../../services/document.service';

import { ViewShipmentDocumentsComponent } from './view-shipment-documents.component';

describe('ViewShipmentDocumentsComponent', () => {
  let component: ViewShipmentDocumentsComponent;
  let fixture: ComponentFixture<ViewShipmentDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewShipmentDocumentsComponent],
      imports: [CommonModule, MatButtonModule, MatDialogModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { id: 'order-1', orderNumber: 'order-number-1', documents: [] } },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
        { provide: DocumentService, useValue: { getPresignedURL: jasmine.createSpy('getPresignedURL') } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewShipmentDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
