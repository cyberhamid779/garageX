import api from './api';
import type { BaseResponse } from '../types/common';
import type { PartResponse } from '../types/part';

export const partService = {
  getAll: () =>
    api.get<BaseResponse<PartResponse[]>>('/Parts'),
};
