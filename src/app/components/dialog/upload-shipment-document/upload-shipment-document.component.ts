import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { DocumentService } from '../../../services/document.service';
import { Order } from '../../../models/order';

@Component({
  selector: 'app-upload-shipment-document',
  standalone: false,
  templateUrl: './upload-shipment-document.component.html',
  styleUrl: './upload-shipment-document.component.css',
})
export class UploadShipmentDocumentComponent implements OnInit {
  public order: Order;
  public files: File[] = [];
  public uploading = false;
  public isDragging = false;
  public uploadMessage = '';
  public uploadError = '';

  constructor(
    private dialogReference: MatDialogRef<UploadShipmentDocumentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Order,
    private readonly documentService: DocumentService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {
    this.order = data;
  }

  ngOnInit(): void {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      for (let i = 0; i < input.files.length; i++) {
        const file = input.files.item(i);
        if (file) this.files.push(file);
      }
      input.value = '';
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer?.files) {
      for (let i = 0; i < event.dataTransfer.files.length; i++) {
        const file = event.dataTransfer.files.item(i);
        if (file) this.files.push(file);
      }
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  removeFile(index: number): void {
    this.files.splice(index, 1);
    this.uploadMessage = '';
    this.uploadError = '';
  }

  uploadFiles(): void {
    if (this.files.length === 0 || this.uploading) return;

    this.uploading = true;
    this.uploadMessage = '';
    this.uploadError = '';

    this.documentService.uploadDocument(this.order.id, this.files).pipe(
      finalize(() => {
        this.uploading = false;
        this.changeDetectorRef.markForCheck();
      })
    ).subscribe({
      next: response => {
        this.uploadMessage = response.message || 'Files uploaded successfully.';
        this.dialogReference.close(true);
      },
      error: error => {
        this.uploadError = error.message || 'Unable to upload files. Please try again.';
      }
    });
  }

  close(): void {
    this.dialogReference.close();
  }
}
