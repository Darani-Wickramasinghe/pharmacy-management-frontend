export type Role = 'ADMIN' | 'PHARMACIST' | 'CASHIER' | 'SUPPLIER'

export interface LoginResponse {
  token: string
  username: string
  role: string
}

export interface MessageResponse {
  message: string
}

export interface MedicineCategory {
  categoryId: string
  categoryName: string
  description?: string
}

export interface Medicine {
  medicineId: string
  category?: MedicineCategory | null
  medicineName: string
  genericName: string
  barcode: string
  unit: string
  reorderLevel: number
  status: string
}

export interface MedicineInput {
  category?: { categoryId: string } | null
  medicineName: string
  genericName: string
  barcode: string
  unit: string
  reorderLevel: number
  status: string
}

export interface MedicineSearchResult {
  medicineId: string
  medicineName: string
  genericName: string
  barcode: string
  unit: string
  status: string
  availableQuantity: number
  nextBatchId: string | null
  nextBatchNumber: string | null
  nextBatchExpiryDate: string | null
  sellingPrice: number | null
}

export interface StockViewRow {
  medicineId: string
  medicineName: string
  quantityAvailable: number
}

export interface MedicineBatch {
  batchId: string
  medicine: Medicine
  batchNumber: string
  expiryDate: string
  purchasePrice: number
  sellingPrice: number
  quantityReceived: number
  quantityAvailable: number
}

export interface BatchInput {
  batchNumber: string
  expiryDate: string
  purchasePrice: number
  sellingPrice: number
  quantityReceived: number
  quantityAvailable: number
}

export interface Supplier {
  supplierId: string
  supplierName: string
  contactPerson?: string
  email?: string
  phone?: string
  address?: string
  status: string
  user?: { userId: string; username: string } | null
}

export interface Grn {
  grnId: string
  grnNumber: string
  supplier: Supplier
  supplierInvoiceNo?: string
  receivedDate: string
  totalAmount: number
  status: string
  purchaseOrder?: { purchaseOrderId: string; orderNumber: string } | null
}

export interface GrnItem {
  grnItemId: string
  medicine: Medicine
  batch: MedicineBatch
  quantity: number
  unitCost: number
  totalCost: number
}

export interface Sale {
  saleId: string
  invoiceNumber: string
  saleDate: string
  subtotal: number
  discount: number
  tax: number
  totalAmount: number
  status: string
}

export interface SaleItem {
  saleItemId: string
  lineGroupId: string | null
  medicine: Medicine
  batch: MedicineBatch
  quantity: number
  unitPrice: number
  discount: number
  totalPrice: number
}

export interface Payment {
  paymentId: string
  paymentMethod: string
  amount: number
  paymentStatus: string
  paymentDate: string
}

export interface Receipt {
  sale: Sale
  items: SaleItem[]
  payments: Payment[]
}

export interface SaleReturn {
  returnId: string
  quantity: number
  reason?: string
  returnDate: string
}

export interface DailyIncome {
  date: string
  salesCount: number
  totalIncome: number
}

export interface AppNotification {
  notificationId: string
  notificationType: string
  title: string
  message: string
  priority: string
  isRead: boolean
  createdAt: string
}

export interface NotificationPage {
  content: AppNotification[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface SupplierOrderItem {
  medicineId: string
  medicineName: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface SupplierOrder {
  purchaseOrderId: string
  orderNumber: string
  orderDate: string
  expectedDate?: string | null
  status: string
  totalAmount: number
  sentAt?: string | null
  respondedAt?: string | null
  responseNote?: string | null
  invoiceNumber?: string | null
  invoiceAmount?: number | null
  invoiceDate?: string | null
  items: SupplierOrderItem[]
}

export interface StockAdjustmentInput {
  type: string
  quantity: number
  reason: string
}

// ---------------- Admin / purchasing / reports ----------------

export interface RoleInfo {
  roleId: string
  roleName: string
  description?: string
}

export interface AppUser {
  userId: string
  role: RoleInfo
  username: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  status: string
  createdAt?: string
}

export interface PurchaseOrder {
  purchaseOrderId: string
  orderNumber: string
  supplier: Supplier
  orderDate: string
  expectedDate?: string | null
  status: string
  totalAmount: number
  sentAt?: string | null
  respondedAt?: string | null
  responseNote?: string | null
  invoiceNumber?: string | null
  invoiceAmount?: number | null
  invoiceDate?: string | null
}

export interface PurchaseOrderItem {
  orderItemId: string
  medicine: Medicine
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface StockTransaction {
  transactionId: string
  medicine: Medicine
  batch: MedicineBatch
  transactionType: string
  quantity: number
  referenceType: string
  referenceId?: string | null
  performedBy?: { username: string } | null
  transactionDate: string
  remarks?: string
}

export interface AuditLog {
  auditLogId: string
  user?: { username: string } | null
  action: string
  entityName?: string
  entityId?: string
  details?: string
  createdAt: string
}

export interface SalesSummaryRow {
  period: string
  salesCount: number
  grossSales: number
  returnsAmount: number
  netSales: number
}

export interface SalesSummaryReport {
  startDate: string
  endDate: string
  groupBy: string
  totalSales: number
  grossSales: number
  returnsAmount: number
  netSales: number
  rows: SalesSummaryRow[]
}

export interface ProfitIncomeReport {
  startDate: string
  endDate: string
  totalRevenue: number
  totalCost: number
  grossProfit: number
  profitMargin: number
}

export interface StockReportRow {
  medicineId: string
  medicineName: string
  sellableQuantity: number
  expiredQuantity: number
  reorderLevel: number
  lowStock: boolean
  stockValue: number
}

export interface StockReport {
  asOf: string
  medicineCount: number
  lowStockCount: number
  totalStockValue: number
  expiredStockValue: number
  rows: StockReportRow[]
}

export interface PurchaseReport {
  startDate: string
  endDate: string
  grnCount: number
  totalPurchased: number
  purchaseOrdersByStatus: Record<string, number>
  suppliers: {
    supplierId: string
    supplierName: string
    grnCount: number
    totalAmount: number
  }[]
}

export interface ExpiryReportRow {
  batchId: string
  medicineId: string
  medicineName: string
  batchNumber: string
  expiryDate: string
  daysToExpiry: number
  quantityAvailable: number
  valueAtRisk: number
}

export interface ExpiryReport {
  asOf: string
  days: number
  expiredBatchCount: number
  nearExpiryBatchCount: number
  expiredValue: number
  nearExpiryValue: number
  expired: ExpiryReportRow[]
  nearExpiry: ExpiryReportRow[]
}
