import API from './axios';

export const getRecentActivities = async () => {
    try {
        const response = await API.get('/activity/recent');
        return response.data;
    } catch (error) {
        console.error("Error fetching activities:", error);
        return [];
    }
};

export const getActivities = async () => {
    try {
        const response = await API.get('/activity');
        return response.data;
    } catch (error) {
        console.error("Error fetching activities:", error);
        return [];
    }
};
