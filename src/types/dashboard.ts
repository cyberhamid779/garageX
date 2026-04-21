export interface DashboardSummaryResponse {
  totalJobOrders: number;
  createdJobOrders: number;
  inProgressJobOrders: number;
  completedJobOrders: number;
  cancelledJobOrders: number;
  totalInvoices: number;
  paidInvoices: number;
  partiallyPaidInvoices: number;
  issuedInvoices: number;
}
