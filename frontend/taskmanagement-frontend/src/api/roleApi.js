import API from './axios';

export const getRoles = async () => {
    try {
        const response = await API.get('/Role');
        return response.data;
    } catch (error) {
        console.error("Error fetching roles:", error);
        throw error;
    }
};
