export interface ShipmentDocument {
    id: string;
    documentType: string;
    fileName: string;
    createdAt?: string | Date;
}

export class Document {
    id: string = "";
    orderId: string = "";
    type: string = "";
    url: string = "";
    createdAt?: Date;
}