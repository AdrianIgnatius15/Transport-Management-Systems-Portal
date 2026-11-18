import { Address } from "./address";
import { OrderStatus } from "./enums/order-status";
import { Shipment } from "./shipment";
import { ShipmentDocument } from "./document";

export class Order {
    id: string = "";
    clientId: string = "";
    orderNumber: string = "";
    status: OrderStatus = OrderStatus.CREATED;
    priority: string = "";
    originAddressId: string = "";
    originAddress: Address = new Address();
    destinationAddressId: string = "";
    destinationAddress: Address = new Address();
    shipments: Shipment[] = [];
    documents: ShipmentDocument[] = [];
    createdAt?: Date;
    updatedAt?: Date;
}