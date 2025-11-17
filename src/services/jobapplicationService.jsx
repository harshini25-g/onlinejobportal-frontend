import api from './api';

export const jobapplicationService = {

    getApplicationsByJobId: async (jobId) => {
        return await api.get(`/jobapplication/getApplicationsByJobId/${jobId}`);
    },


    updateApplicationStatus: async (applicationId, newStatus) => {
        return await api.put(`/jobapplication/updateStatus/${applicationId}?status=${newStatus}`);
    },

};