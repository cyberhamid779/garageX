import api from './api';
import type { BaseResponse } from '../types/common';
import type {
  JobOrderResponse,
  CreateJobOrderRequest,
  AddJobTaskRequest,
  AddJobPartUsageRequest,
} from '../types/jobOrder';

export const jobOrderService = {
  getAll: () =>
    api.get<BaseResponse<JobOrderResponse[]>>('/JobOrders'),

  getById: (id: number) =>
    api.get<BaseResponse<JobOrderResponse>>(`/JobOrders/${id}`),

  getByVehicleId: (vehicleId: number) =>
    api.get<BaseResponse<JobOrderResponse[]>>(`/JobOrders/by-vehicle/${vehicleId}`),

  create: (data: CreateJobOrderRequest) =>
    api.post<BaseResponse<JobOrderResponse>>('/JobOrders', data),

  addTask: (jobOrderId: number, data: Omit<AddJobTaskRequest, 'jobOrderId'>) =>
    api.post<BaseResponse>(`/JobOrders/${jobOrderId}/tasks`, data),

  addPartUsage: (jobOrderId: number, data: Omit<AddJobPartUsageRequest, 'jobOrderId'>) =>
    api.post<BaseResponse>(`/JobOrders/${jobOrderId}/part-usages`, data),

  changeStatus: (jobOrderId: number, data: { newStatus: number; note?: string }) =>
    api.patch<BaseResponse>(`/JobOrders/${jobOrderId}/status`, data),
};
