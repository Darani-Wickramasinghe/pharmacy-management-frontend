import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { CORE_API, NOTIFICATION_API } from '../config'
import { loggedOut } from '../features/auth/authSlice'
import type { RootState } from '../app/store'
import type {
  AppNotification,
  BatchInput,
  DailyIncome,
  Grn,
  GrnItem,
  LoginResponse,
  Medicine,
  MedicineBatch,
  MedicineCategory,
  MedicineInput,
  MedicineSearchResult,
  MessageResponse,
  NotificationPage,
  Payment,
  Receipt,
  Sale,
  SaleItem,
  SaleReturn,
  StockAdjustmentInput,
  StockViewRow,
  Supplier,
  SupplierOrder,
} from '../types'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

// Logs the user out when the token is rejected (expired or invalid).
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)

  const url = typeof args === 'string' ? args : args.url
  const isAuthCall = url.includes('/api/auth/')

  if (result.error?.status === 401 && !isAuthCall) {
    api.dispatch(loggedOut())
  }

  return result
}

const core = (path: string) => `${CORE_API}${path}`
const notif = (path: string) => `${NOTIFICATION_API}${path}`

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [
    'Medicine',
    'Category',
    'Batch',
    'Stock',
    'Sale',
    'SaleItem',
    'Grn',
    'GrnItem',
    'Supplier',
    'Notification',
    'SupplierOrder',
    'User',
    'Role',
    'PurchaseOrder',
    'PurchaseOrderItem',
    'StockTx',
    'Audit',
  ],
  endpoints: (build) => ({
    // ---------------- Auth ----------------
    login: build.mutation<
      LoginResponse,
      { username: string; password: string }
    >({
      query: (body) => ({
        url: core('/api/auth/login'),
        method: 'POST',
        body,
      }),
    }),
    forgotPassword: build.mutation<MessageResponse, { email: string }>({
      query: (body) => ({
        url: core('/api/auth/forgot-password'),
        method: 'POST',
        body,
      }),
    }),
    resetPassword: build.mutation<
      MessageResponse,
      { token: string; newPassword: string }
    >({
      query: (body) => ({
        url: core('/api/auth/reset-password'),
        method: 'POST',
        body,
      }),
    }),

    // ---------------- Medicines ----------------
    getMedicines: build.query<Medicine[], void>({
      query: () => core('/api/medicines'),
      providesTags: ['Medicine'],
    }),
    createMedicine: build.mutation<Medicine, MedicineInput>({
      query: (body) => ({
        url: core('/api/medicines'),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Medicine', 'Stock'],
    }),
    updateMedicine: build.mutation<
      Medicine,
      { id: string; body: MedicineInput }
    >({
      query: ({ id, body }) => ({
        url: core(`/api/medicines/${id}`),
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Medicine', 'Stock'],
    }),
    deleteMedicine: build.mutation<void, string>({
      query: (id) => ({
        url: core(`/api/medicines/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: ['Medicine', 'Stock'],
    }),
    getCategories: build.query<MedicineCategory[], void>({
      query: () => core('/api/medicine-categories'),
      providesTags: ['Category'],
    }),
    createCategory: build.mutation<
      MedicineCategory,
      { categoryName: string; description?: string }
    >({
      query: (body) => ({
        url: core('/api/medicine-categories'),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category'],
    }),
    posSearch: build.query<MedicineSearchResult[], string>({
      query: (name) =>
        core(`/api/medicines/pos-search?name=${encodeURIComponent(name)}`),
      providesTags: ['Stock'],
    }),
    getStockView: build.query<StockViewRow[], void>({
      query: () => core('/api/medicines/stock-view'),
      providesTags: ['Stock'],
    }),
    getLowStock: build.query<Medicine[], void>({
      query: () => core('/api/medicines/low-stock'),
      providesTags: ['Stock'],
    }),

    // ---------------- Batches ----------------
    getBatches: build.query<MedicineBatch[], void>({
      query: () => core('/api/medicine-batches'),
      providesTags: ['Batch'],
    }),
    getBatchesByMedicine: build.query<MedicineBatch[], string>({
      query: (medicineId) =>
        core(`/api/medicine-batches/medicine/${medicineId}`),
      providesTags: ['Batch'],
    }),
    getNearExpiry: build.query<MedicineBatch[], number>({
      query: (days) => core(`/api/medicine-batches/near-expiry?days=${days}`),
      providesTags: ['Batch'],
    }),
    getExpired: build.query<MedicineBatch[], void>({
      query: () => core('/api/medicine-batches/expired'),
      providesTags: ['Batch'],
    }),
    createBatch: build.mutation<
      MedicineBatch,
      { medicineId: string; body: BatchInput }
    >({
      query: ({ medicineId, body }) => ({
        url: core(`/api/medicine-batches/medicine/${medicineId}`),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Batch'],
    }),
    adjustStock: build.mutation<
      unknown,
      { batchId: string; body: StockAdjustmentInput }
    >({
      query: ({ batchId, body }) => ({
        url: core(`/api/stock-transactions/batch/${batchId}/adjust`),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Batch', 'Stock'],
    }),

    // ---------------- Suppliers ----------------
    getSuppliers: build.query<Supplier[], void>({
      query: () => core('/api/suppliers'),
      providesTags: ['Supplier'],
    }),

    // ---------------- GRN ----------------
    getGrns: build.query<Grn[], void>({
      query: () => core('/api/grns'),
      providesTags: ['Grn'],
    }),
    createGrn: build.mutation<
      Grn,
      {
        supplierId: string
        purchaseOrderId?: string
        body: {
          grnNumber: string
          supplierInvoiceNo?: string
          receivedDate: string
          totalAmount: number
          status: string
        }
      }
    >({
      query: ({ supplierId, purchaseOrderId, body }) => ({
        url: core(
          `/api/grns/supplier/${supplierId}${
            purchaseOrderId ? `?purchaseOrderId=${purchaseOrderId}` : ''
          }`,
        ),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Grn'],
    }),
    getGrnItems: build.query<GrnItem[], string>({
      query: (grnId) => core(`/api/grn-items/grn/${grnId}`),
      providesTags: ['GrnItem'],
    }),
    createGrnItem: build.mutation<
      GrnItem,
      {
        grnId: string
        medicineId: string
        batchId: string
        body: { quantity: number; unitCost: number; totalCost: number }
      }
    >({
      query: ({ grnId, medicineId, batchId, body }) => ({
        url: core(
          `/api/grn-items/grn/${grnId}/medicine/${medicineId}/batch/${batchId}`,
        ),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['GrnItem', 'Grn', 'Batch', 'Stock'],
    }),
    deleteGrnItem: build.mutation<void, string>({
      query: (id) => ({
        url: core(`/api/grn-items/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: ['GrnItem', 'Grn', 'Batch', 'Stock'],
    }),

    // ---------------- Sales / POS ----------------
    createSale: build.mutation<
      Sale,
      {
        invoiceNumber: string
        subtotal: number
        discount: number
        tax: number
        status: string
      }
    >({
      query: (body) => ({
        url: core('/api/sales'),
        method: 'POST',
        body,
      }),
    }),
    getSale: build.query<Sale, string>({
      query: (id) => core(`/api/sales/${id}`),
      providesTags: (_r, _e, id) => [{ type: 'Sale', id }],
    }),
    getMySales: build.query<Sale[], void>({
      query: () => core('/api/sales/mine'),
      providesTags: [{ type: 'Sale', id: 'LIST' }],
    }),
    getAllSales: build.query<Sale[], void>({
      query: () => core('/api/sales'),
      providesTags: [{ type: 'Sale', id: 'LIST' }],
    }),
    deleteSale: build.mutation<void, string>({
      query: (id) => ({
        url: core(`/api/sales/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Sale', id: 'LIST' }, 'Stock', 'Batch'],
    }),
    getSaleItems: build.query<SaleItem[], string>({
      query: (saleId) => core(`/api/sale-items/sale/${saleId}`),
      providesTags: ['SaleItem'],
    }),
    addSaleItem: build.mutation<
      SaleItem[],
      {
        saleId: string
        medicineId: string
        batchId: string
        quantity: number
        unitPrice: number
        discount: number
      }
    >({
      query: ({ saleId, medicineId, batchId, ...rest }) => ({
        url: core(
          `/api/sale-items/sale/${saleId}/medicine/${medicineId}/batch/${batchId}`,
        ),
        method: 'POST',
        // The server uses the batch price and cost; unitCost is only
        // here because the request is validated.
        body: { ...rest, unitCost: 0 },
      }),
      invalidatesTags: (_r, _e, arg) => [
        'SaleItem',
        'Stock',
        'Batch',
        { type: 'Sale', id: arg.saleId },
      ],
    }),
    removeSaleItem: build.mutation<
      void,
      { saleItemId: string; saleId: string }
    >({
      query: ({ saleItemId }) => ({
        url: core(`/api/sale-items/${saleItemId}`),
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, arg) => [
        'SaleItem',
        'Stock',
        'Batch',
        { type: 'Sale', id: arg.saleId },
      ],
    }),
    pay: build.mutation<
      Payment,
      { saleId: string; paymentMethod: string; amount: number }
    >({
      query: ({ saleId, paymentMethod, amount }) => ({
        url: core(`/api/payments/sale/${saleId}`),
        method: 'POST',
        body: {
          sale: { saleId },
          paymentMethod,
          amount,
          paymentStatus: 'COMPLETED',
        },
      }),
      invalidatesTags: (_r, _e, arg) => [
        { type: 'Sale', id: 'LIST' },
        { type: 'Sale', id: arg.saleId },
      ],
    }),
    getReceipt: build.query<Receipt, string>({
      query: (saleId) => core(`/api/sales/${saleId}/receipt`),
      providesTags: (_r, _e, id) => [{ type: 'Sale', id }],
    }),
    createReturn: build.mutation<
      SaleReturn,
      { saleItemId: string; quantity: number; reason?: string }
    >({
      query: ({ saleItemId, ...body }) => ({
        url: core(`/api/sales/items/${saleItemId}/returns`),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Stock', 'Batch'],
    }),
    getMyDailyIncome: build.query<DailyIncome, string | void>({
      query: (date) =>
        core(
          `/api/sales/mine/daily-income${date ? `?date=${date}` : ''}`,
        ),
      providesTags: [{ type: 'Sale', id: 'LIST' }],
    }),

    // ---------------- Notifications ----------------
    getNotifications: build.query<
      NotificationPage,
      { page: number; size: number; unreadOnly: boolean }
    >({
      query: ({ page, size, unreadOnly }) =>
        notif(
          `/api/notifications?page=${page}&size=${size}&unreadOnly=${unreadOnly}`,
        ),
      providesTags: ['Notification'],
    }),
    getUnreadCount: build.query<{ count: number }, void>({
      query: () => notif('/api/notifications/unread-count'),
      providesTags: ['Notification'],
    }),
    getUnreadNotifications: build.query<AppNotification[], void>({
      query: () => notif('/api/notifications/unread'),
      providesTags: ['Notification'],
    }),
    markNotificationRead: build.mutation<AppNotification, string>({
      query: (id) => ({
        url: notif(`/api/notifications/${id}/read`),
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),
    markAllNotificationsRead: build.mutation<{ updated: number }, void>({
      query: () => ({
        url: notif('/api/notifications/read-all'),
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),
    deleteNotification: build.mutation<void, string>({
      query: (id) => ({
        url: notif(`/api/notifications/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: ['Notification'],
    }),

    // ---------------- Supplier portal ----------------
    getSupplierOrders: build.query<SupplierOrder[], void>({
      query: () => core('/api/supplier-portal/orders'),
      providesTags: ['SupplierOrder'],
    }),
    acceptSupplierOrder: build.mutation<SupplierOrder, string>({
      query: (id) => ({
        url: core(`/api/supplier-portal/orders/${id}/accept`),
        method: 'POST',
      }),
      invalidatesTags: ['SupplierOrder'],
    }),
    rejectSupplierOrder: build.mutation<
      SupplierOrder,
      { id: string; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: core(`/api/supplier-portal/orders/${id}/reject`),
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['SupplierOrder'],
    }),
    provideSupplierInvoice: build.mutation<
      SupplierOrder,
      {
        id: string
        invoiceNumber: string
        invoiceAmount: number
        invoiceDate: string
      }
    >({
      query: ({ id, ...body }) => ({
        url: core(`/api/supplier-portal/orders/${id}/invoice`),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SupplierOrder'],
    }),
  }),
})

export const {
  useLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetMedicinesQuery,
  useCreateMedicineMutation,
  useUpdateMedicineMutation,
  useDeleteMedicineMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  usePosSearchQuery,
  useGetStockViewQuery,
  useGetLowStockQuery,
  useGetBatchesQuery,
  useGetBatchesByMedicineQuery,
  useGetNearExpiryQuery,
  useGetExpiredQuery,
  useCreateBatchMutation,
  useAdjustStockMutation,
  useGetSuppliersQuery,
  useGetGrnsQuery,
  useCreateGrnMutation,
  useGetGrnItemsQuery,
  useCreateGrnItemMutation,
  useDeleteGrnItemMutation,
  useCreateSaleMutation,
  useGetSaleQuery,
  useGetMySalesQuery,
  useGetAllSalesQuery,
  useDeleteSaleMutation,
  useGetSaleItemsQuery,
  useAddSaleItemMutation,
  useRemoveSaleItemMutation,
  usePayMutation,
  useGetReceiptQuery,
  useCreateReturnMutation,
  useGetMyDailyIncomeQuery,
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useGetUnreadNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
  useGetSupplierOrdersQuery,
  useAcceptSupplierOrderMutation,
  useRejectSupplierOrderMutation,
  useProvideSupplierInvoiceMutation,
} = api
