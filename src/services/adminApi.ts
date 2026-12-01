import { CORE_API } from '../config'
import { api } from './api'
import type {
  AppUser,
  AuditLog,
  ExpiryReport,
  ProfitIncomeReport,
  PurchaseOrder,
  PurchaseOrderItem,
  PurchaseReport,
  RoleInfo,
  SalesSummaryReport,
  StockReport,
  StockTransaction,
  Supplier,
} from '../types'

const core = (path: string) => `${CORE_API}${path}`

export interface SupplierInput {
  supplierName: string
  contactPerson?: string
  email?: string
  phone?: string
  address?: string
  status: string
}

export interface UserCreateInput {
  username: string
  passwordHash: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  status: string
  role: { roleId: string }
}

export interface UserUpdateInput {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  status: string
  roleId: string
}

export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    // ---------------- Suppliers ----------------
    createSupplier: build.mutation<Supplier, SupplierInput>({
      query: (body) => ({ url: core('/api/suppliers'), method: 'POST', body }),
      invalidatesTags: ['Supplier'],
    }),
    updateSupplier: build.mutation<
      Supplier,
      { id: string; body: SupplierInput }
    >({
      query: ({ id, body }) => ({
        url: core(`/api/suppliers/${id}`),
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Supplier'],
    }),
    deleteSupplier: build.mutation<void, string>({
      query: (id) => ({ url: core(`/api/suppliers/${id}`), method: 'DELETE' }),
      invalidatesTags: ['Supplier'],
    }),
    linkSupplierUser: build.mutation<
      Supplier,
      { supplierId: string; userId: string }
    >({
      query: ({ supplierId, userId }) => ({
        url: core(`/api/suppliers/${supplierId}/user/${userId}`),
        method: 'PUT',
      }),
      invalidatesTags: ['Supplier'],
    }),
    unlinkSupplierUser: build.mutation<Supplier, string>({
      query: (supplierId) => ({
        url: core(`/api/suppliers/${supplierId}/user`),
        method: 'DELETE',
      }),
      invalidatesTags: ['Supplier'],
    }),

    // ---------------- Users ----------------
    getUsers: build.query<AppUser[], void>({
      query: () => core('/api/users'),
      providesTags: ['User'],
    }),
    getRoles: build.query<RoleInfo[], void>({
      query: () => core('/api/roles'),
      providesTags: ['Role'],
    }),
    createUser: build.mutation<AppUser, UserCreateInput>({
      query: (body) => ({ url: core('/api/users'), method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    updateUser: build.mutation<AppUser, { id: string; body: UserUpdateInput }>({
      query: ({ id, body }) => ({
        url: core(`/api/users/${id}`),
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    // The backend deactivates the user instead of deleting.
    deactivateUser: build.mutation<void, string>({
      query: (id) => ({ url: core(`/api/users/${id}`), method: 'DELETE' }),
      invalidatesTags: ['User'],
    }),

    // ---------------- Purchase orders ----------------
    getPurchaseOrders: build.query<PurchaseOrder[], void>({
      query: () => core('/api/purchase-orders'),
      providesTags: ['PurchaseOrder'],
    }),
    createPurchaseOrder: build.mutation<
      PurchaseOrder,
      {
        supplierId: string
        body: {
          orderNumber: string
          orderDate: string
          expectedDate?: string
          status: string
          totalAmount: number
        }
      }
    >({
      query: ({ supplierId, body }) => ({
        url: core(`/api/purchase-orders/supplier/${supplierId}`),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PurchaseOrder'],
    }),
    sendPurchaseOrder: build.mutation<PurchaseOrder, string>({
      query: (id) => ({
        url: core(`/api/purchase-orders/${id}/send`),
        method: 'POST',
      }),
      invalidatesTags: ['PurchaseOrder'],
    }),
    cancelPurchaseOrder: build.mutation<PurchaseOrder, string>({
      query: (id) => ({
        url: core(`/api/purchase-orders/${id}/cancel`),
        method: 'POST',
      }),
      invalidatesTags: ['PurchaseOrder'],
    }),
    deletePurchaseOrder: build.mutation<void, string>({
      query: (id) => ({
        url: core(`/api/purchase-orders/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: ['PurchaseOrder'],
    }),
    getPurchaseOrderItems: build.query<PurchaseOrderItem[], string>({
      query: (poId) => core(`/api/purchase-order-items/order/${poId}`),
      providesTags: ['PurchaseOrderItem'],
    }),
    addPurchaseOrderItem: build.mutation<
      PurchaseOrderItem,
      {
        poId: string
        medicineId: string
        body: { quantity: number; unitPrice: number; totalPrice: number }
      }
    >({
      query: ({ poId, medicineId, body }) => ({
        url: core(
          `/api/purchase-order-items/order/${poId}/medicine/${medicineId}`,
        ),
        method: 'POST',
        body,
      }),
      invalidatesTags: ['PurchaseOrderItem', 'PurchaseOrder'],
    }),
    deletePurchaseOrderItem: build.mutation<void, string>({
      query: (id) => ({
        url: core(`/api/purchase-order-items/${id}`),
        method: 'DELETE',
      }),
      invalidatesTags: ['PurchaseOrderItem', 'PurchaseOrder'],
    }),

    // ---------------- History ----------------
    getStockTransactions: build.query<StockTransaction[], void>({
      query: () => core('/api/stock-transactions'),
      providesTags: ['StockTx', 'Stock'],
    }),
    getAuditLogs: build.query<AuditLog[], void>({
      query: () => core('/api/audit-logs'),
      providesTags: ['Audit'],
    }),

    // ---------------- Reports ----------------
    getSalesSummary: build.query<
      SalesSummaryReport,
      { startDate: string; endDate: string; groupBy: string }
    >({
      query: ({ startDate, endDate, groupBy }) =>
        core(
          `/api/reports/sales-summary?startDate=${startDate}&endDate=${endDate}&groupBy=${groupBy}`,
        ),
    }),
    getProfitIncome: build.query<
      ProfitIncomeReport,
      { startDate: string; endDate: string }
    >({
      query: ({ startDate, endDate }) =>
        core(
          `/api/reports/profit-income?startDate=${startDate}&endDate=${endDate}`,
        ),
    }),
    getStockReport: build.query<StockReport, void>({
      query: () => core('/api/reports/stock'),
    }),
    getPurchaseReport: build.query<
      PurchaseReport,
      { startDate: string; endDate: string }
    >({
      query: ({ startDate, endDate }) =>
        core(
          `/api/reports/purchases?startDate=${startDate}&endDate=${endDate}`,
        ),
    }),
    getExpiryReport: build.query<ExpiryReport, number>({
      query: (days) => core(`/api/reports/expiry?days=${days}`),
    }),
  }),
})

export const {
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
  useLinkSupplierUserMutation,
  useUnlinkSupplierUserMutation,
  useGetUsersQuery,
  useGetRolesQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeactivateUserMutation,
  useGetPurchaseOrdersQuery,
  useCreatePurchaseOrderMutation,
  useSendPurchaseOrderMutation,
  useCancelPurchaseOrderMutation,
  useDeletePurchaseOrderMutation,
  useGetPurchaseOrderItemsQuery,
  useAddPurchaseOrderItemMutation,
  useDeletePurchaseOrderItemMutation,
  useGetStockTransactionsQuery,
  useGetAuditLogsQuery,
  useLazyGetSalesSummaryQuery,
  useGetSalesSummaryQuery,
  useLazyGetProfitIncomeQuery,
  useLazyGetStockReportQuery,
  useLazyGetPurchaseReportQuery,
  useLazyGetExpiryReportQuery,
} = adminApi
