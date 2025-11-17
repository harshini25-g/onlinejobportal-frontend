import api from './api';

export const jobService = {


    updateJobOpenings: async (jobId) => {
        return await api.put(`/jobs/updateOpenings/${jobId}`);
    }

};