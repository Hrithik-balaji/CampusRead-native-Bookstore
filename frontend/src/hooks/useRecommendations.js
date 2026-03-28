import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * useRecommendations hook
 * 
 * Fetches recommendations from any of the recommendation API endpoints.
 * Feeds the `source` label back to the UI so we can display "Personalized for You"
 * vs "Trending Now".
 * 
 * @param {string} endpoint - The recommendation API path (e.g. '/recommendations/homepage')
 * @param {object} params   - Query params (e.g. { limit: 8 })
 * @param {Array}  deps     - Extra dependencies that should trigger a re-fetch
 */
const useRecommendations = (endpoint, params = {}, deps = []) => {
    const [books, setBooks] = useState([]);
    const [source, setSource] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get(endpoint, { params });
            setBooks(data.books || data || []);
            setSource(data.source || 'curated');
        } catch (e) {
            setError(e.message || 'Failed to load recommendations');
        } finally {
            setLoading(false);
        }
    }, [endpoint, JSON.stringify(params), ...deps]);

    useEffect(() => { fetch(); }, [fetch]);

    return { books, source, loading, error, refetch: fetch };
};

/**
 * logActivity — sends a recommendation signal event to the backend.
 * Non-blocking: never throws, prevents user experience disruption.
 */
export const logActivity = async (eventType, bookId, metadata = {}) => {
    try {
        await api.post('/recommendations/activity', {
            eventType,
            bookId,
            metadata,
            sessionId: sessionStorage.getItem('sid') || Math.random().toString(36).slice(2),
        });
    } catch {
        // Silently ignore — logging is non-critical
    }
};

export default useRecommendations;
