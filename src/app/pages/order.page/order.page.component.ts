import { Component, inject, OnDestroy, OnInit, signal, WritableSignal } from '@angular/core';
import { UserProfileService } from '../../services/user-profile.service';
import { MatDialog } from '@angular/material/dialog';
import { UpdateUserProfileComponent } from '../../components/dialog/update-user-profile/update-user-profile.component';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order';
import { Subject, takeUntil } from 'rxjs';
import { themeMaterial, type ColDef } from "ag-grid-community";
import { TableCustomNoRowsOverlayComponent } from '../../components/table-custom-no-rows-overlay/table-custom-no-rows-overlay.component';
import { OrderTableActionsComponent } from '../../components/order-table-actions/order-table-actions.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CreateOrderShipmentComponent } from '../../components/dialog/create-order-shipment/create-order-shipment.component';
import { UpdateOrderShipmentComponent } from '../../components/dialog/update-order-shipment/update-order-shipment.component';
import { Address } from '../../models/address';
import { ViewOrderMapComponent } from '../../components/dialog/view-order-map/view-order-map.component';
import { UploadShipmentDocumentComponent } from '../../components/dialog/upload-shipment-document/upload-shipment-document.component';
import { ViewShipmentDocumentsComponent } from '../../components/dialog/view-shipment-documents/view-shipment-documents.component';

@Component({
  selector: 'app-order.page',
  standalone: false,
  templateUrl: './order.page.component.html',
  styleUrl: './order.page.component.css'
})
export class OrderPageComponent implements OnInit, OnDestroy {
  private _snackbar: MatSnackBar = inject(MatSnackBar);

  public userAuthenticatedFlag: boolean = false;
  public orders : Order[] = [];
  public isDataLoadingFlag: WritableSignal<boolean> = signal(false);
  public columnDefinitions: ColDef<Order>[] = [
    { field: "id" },
    { field: "clientId" },
    { field: "orderNumber" },
    { 
      field: "status",
    },
    { field: "priority" },
    { 
      field: "originAddress",
      valueFormatter: (params) => this.formatAddress(params.value),
      autoHeight: true,
      wrapText: true,
      minWidth: 220
    },
    { 
      field: "destinationAddress",
      valueFormatter: (params) => this.formatAddress(params.value),
      autoHeight: true,
      wrapText: true,
      minWidth: 220
    },
    { field: "createdAt" },
    { 
      headerName: "Actions",
      cellRenderer: OrderTableActionsComponent,
      minWidth: 720,
      autoHeight: true,
      sortable: false,
      resizable: false,
      cellRendererParams: {
        onDeleteOrder: (data: Order) => this.deleteOrder(data),
        onEditOrder: (data: Order) => this.updateOrder(data),
        onViewOrderRoute: (data: Order) => this.viewOrderShipmentRoute(data),
        onViewShipmentDocuments: (data: Order) => this.viewShipmentDocuments(data),
        onUploadShipmentDocument: (data: Order) => this.uploadShipmentDocument(data)
      }
    }
  ];
  public noOrdersOverlayComponent = TableCustomNoRowsOverlayComponent;
  public overlayComponentParams: any = {
    loading: { overlayText: "Please wait while your data is loading..." },
    noRows: { overlayText: "There's no orders from your account to ship!" },
    noMatchingRows: { overlayText: "Current Filter Matches No Rows" },
    exporting: { overlayText: "Exporting your data..." },
  };
  public tableTheme = themeMaterial.withParams({
    fontFamily: "Delivery",
    headerFontFamily: "Delivery",
    headerFontWeight: 900,
    cellFontFamily: "Delivery"
  });

  private destroyServiceSubscribeFlag: Subject<void> = new Subject<void>();

  constructor(
    private readonly userProfileSvc: UserProfileService,
    private readonly orderService: OrderService,
    private readonly updateUserProfileDialog: MatDialog,
    private readonly createShipmentOrderDialog: MatDialog,
    private readonly updateShipmentOrderDialog: MatDialog,
    private readonly viewOrderMapDialog: MatDialog,
    private readonly uploadShipmentDocumentDialog: MatDialog
  ) {}

  async ngOnInit(): Promise<void> {
    await this.updateShipperInfoOrLoadOrdersofShipment();
  }

  private async updateShipperInfoOrLoadOrdersofShipment() {
    const user = await this.userProfileSvc.getUserProfile();
    if (user !== null) {
      this.userProfileSvc.getShipperAccountDetails(user.id ?? "")
        .pipe(takeUntil(this.destroyServiceSubscribeFlag))
        .subscribe(data => {
          if(data !== null) {
            //Check if the shipper account has company phone exists, if not prompt the dialog.
            if (data.contactPhone === null || data.contactPhone === "") {
              this.updateUserProfileDialog.open(
                UpdateUserProfileComponent,
                {
                  data: data
                }
              );
            } else {
              this.isDataLoadingFlag.set(true);
              this.orderService.getAllOrdersByShipperIdPaginated(user.id ?? "", { pageNumber: 1, pageSize: 5 })
                  .pipe(takeUntil(this.destroyServiceSubscribeFlag))
                .subscribe(paginatedOrders => {
                  if (paginatedOrders) {
                    this.isDataLoadingFlag.set(false);
                  }

                  this.orders = JSON.parse(JSON.stringify(paginatedOrders.items));
                });
            }
          }
        });
    }
  }

  public async createOrder() {
    const user = await this.userProfileSvc.getUserProfile();
    if (user !== null) {
      const createShipmentDialog = this.createShipmentOrderDialog.open(CreateOrderShipmentComponent, {
        width: 'min(1000px, 96vw)',
        maxHeight: '92vh'
      });
      createShipmentDialog.afterClosed().subscribe(data => {
        if (data) {
          this.orders = [...this.orders, data];
        }
      })
    }
  }

  public updateOrder(dataToUpdate: Order) {
    this.updateShipmentOrderDialog.open(UpdateOrderShipmentComponent, {
      data: dataToUpdate 
    });
  }

  public viewOrderShipmentRoute(orderData: Order) {
    this.viewOrderMapDialog.open(ViewOrderMapComponent, {
      data: orderData,
      width: 'min(720px, 95vw)',
      maxHeight: '90vh'
    });
  }

  public uploadShipmentDocument(orderData: Order) {
    const dialogRef = this.uploadShipmentDocumentDialog.open(UploadShipmentDocumentComponent, {
      data: orderData,
      width: 'min(560px, 94vw)',
      maxHeight: '90vh'
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyServiceSubscribeFlag))
      .subscribe(uploaded => {
        if (uploaded) {
          this.refreshOrders();
          this._snackbar.open('Shipment documents uploaded successfully.');
        }
      });
  }

  public viewShipmentDocuments(orderData: Order) {
    this.uploadShipmentDocumentDialog.open(ViewShipmentDocumentsComponent, {
      data: orderData,
      width: 'min(860px, 96vw)',
      maxHeight: '90vh'
    });
  }

  private async refreshOrders(): Promise<void> {
    const user = await this.userProfileSvc.getUserProfile();
    if (user === null) return;

    this.isDataLoadingFlag.set(true);
    this.orderService.getAllOrdersByShipperIdPaginated(user.id ?? '', { pageNumber: 1, pageSize: 5 })
      .pipe(takeUntil(this.destroyServiceSubscribeFlag))
      .subscribe({
        next: paginatedOrders => {
          this.orders = [...paginatedOrders.items];
          this.isDataLoadingFlag.set(false);
        },
        error: () => this.isDataLoadingFlag.set(false)
      });
  }

  public deleteOrder(dataToDelete: Order) {
    console.info("Order delete", dataToDelete);
    this.orderService.deleteOrder(dataToDelete).subscribe({
      next: () => {
        console.log("Order deleted");
        this.orders = this.orders.filter(order => order.id === dataToDelete.id);
        this._snackbar.open(`The order shipment ID ${dataToDelete.id} has been deleted`);
      }
    })
  }

  private formatAddress(address: Address): string {
    if (!address) {
      return '';
    }
    const parts = [
      address.line1,
      address.city,
      address.state,
      address.postalCode,
      address.country
    ].filter(part => part && part.trim());
    
    return parts.join(', ');
  }

  private formatShipmentStatus(status: boolean) {
    if (status === true) {
      return true;
    } else {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.destroyServiceSubscribeFlag.next();
    this.destroyServiceSubscribeFlag.complete();
  }
}
