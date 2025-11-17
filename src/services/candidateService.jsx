import api from './api';

export const candidateService = {
    getCurrentCandidate: async () => {
        return await api.get('/candidates/me');
    },

    updateCandidate: async (candidateId, formData) => {
        return await api.put(`/candidates/updateCandidate/${candidateId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    getCandidateById: async (candidateId) => {
        return await api.get(`/candidates/getCandidateById/${candidateId}`);
    },

};