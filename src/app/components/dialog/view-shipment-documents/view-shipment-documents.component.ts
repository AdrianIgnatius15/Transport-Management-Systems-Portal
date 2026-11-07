import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs';
import { Order } from '../../../models/order';
import { ShipmentDocument } from '../../../models/document';
import { DocumentService } from '../../../services/document.service';

@Component({
  selector: 'app-view-shipment-documents',
  standalone: false,
  templateUrl: './view-shipment-documents.component.html',
  styleUrl: './view-shipment-documents.component.css',
})
export class ViewShipmentDocumentsComponent implements OnInit {
  public selectedDocument: ShipmentDocument | null = null;
  public documentUrl = '';
  public previewUrl: SafeResourceUrl | null = null;
  public loadingUrl = false;
  public errorMessage = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public order: Order,
    private readonly dialogReference: MatDialogRef<ViewShipmentDocumentsComponent>,
    private readonly documentService: DocumentService,
    private readonly sanitizer: DomSanitizer,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const firstDocument = this.order.documents?.[0];
    if (firstDocument) this.selectDocument(firstDocument);
  }

  selectDocument(document: ShipmentDocument): void {
    this.selectedDocument = document;
    this.documentUrl = '';
    this.previewUrl = null;
    this.errorMessage = '';
    this.loadingUrl = true;

    this.documentService.getPresignedURL(document.fileName, this.order.id).pipe(
      finalize(() => {
        this.loadingUrl = false;
        this.changeDetectorRef.markForCheck();
      })
    ).subscribe({
      next: response => {
        if (!this.isHttpUrl(response.url)) {
          this.errorMessage = 'The document link returned by the server is invalid.';
          return;
        }

        this.documentUrl = response.url;
        if (this.isPdf(document)) {
          this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(response.url);
        }
        this.changeDetectorRef.markForCheck();
      },
      error: error => {
        this.errorMessage = error.message || 'Unable to load this document.';
      }
    });
  }

  isPdf(document: ShipmentDocument): boolean {
    return document.fileName.toLowerCase().endsWith('.pdf');
  }

  isImage(document: ShipmentDocument): boolean {
    return /\.(png|jpe?g|gif|webp)$/i.test(document.fileName);
  }

  close(): void {
    this.dialogReference.close();
  }

  private isHttpUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
}
