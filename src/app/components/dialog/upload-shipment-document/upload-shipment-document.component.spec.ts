import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadShipmentDocumentComponent } from './upload-shipment-document.component';

describe('UploadShipmentDocumentComponent', () => {
  let component: UploadShipmentDocumentComponent;
  let fixture: ComponentFixture<UploadShipmentDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UploadShipmentDocumentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadShipmentDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
