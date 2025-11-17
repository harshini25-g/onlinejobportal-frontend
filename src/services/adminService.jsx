import api from './api';

export const adminService = {


    getCurrentAdmin: async () => {
        return await api.get('/admin/me');
    },


    getAdminById: async (adminId) => {
        return await api.get(`/admin/getAdminById/${adminId}`);
    },


}