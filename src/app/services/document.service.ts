import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ErrorHandlerService } from './error-handler.service';
import { catchError, Observable } from 'rxjs';

export interface UploadShipmentFilesResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  constructor(
    private readonly httpClient: HttpClient,
    private readonly errorHandleSvc: ErrorHandlerService
  ) { }

  public uploadDocument(orderId: string, files: File[]): Observable<UploadShipmentFilesResponse> {
    const form = new FormData();
    files.forEach(file => form.append('files', file, file.name));

    return this.httpClient.post<UploadShipmentFilesResponse>(
      `http://localhost:9000/api/document/upload-shipment-files/${encodeURIComponent(orderId)}`,
      form
    )
      .pipe(catchError(this.errorHandleSvc.handlingError));
  }

  public getPresignedURL(fileName: string, orderId: string, expiresIn: number = 10) {
    return this.httpClient.get<{url : string}>(
      `http://localhost:9000/api/document/download-url`,
      {
        params: {
          fileKey: fileName,
          orderId: orderId,
          expiresIn: expiresIn
        }
      }
    ).pipe(catchError(this.errorHandleSvc.handlingError));
  }

  public deleteDocument(orderId: string, fileName: string) {
    return this.httpClient.delete(`http://localhost:9000/api/document/delete-file/${orderId}/${fileName}`)
    .pipe(catchError(this.errorHandleSvc.handlingError));
  }
}
