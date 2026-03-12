import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const authReducer = (state, action) => {
    switch (action.type) {
        case 'LOGIN':
            return { ...state, userInfo: action.payload, loading: false };
        case 'LOGOUT':
            return { ...state, userInfo: null, loading: false };
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, {
        userInfo: null,
        loading: true,
    });

    useEffect(() => {
        const checkSession = async () => {
            try {
                const { data } = await api.get('/users/profile');
                dispatch({ type: 'LOGIN', payload: data });
            } catch (error) {
                dispatch({ type: 'LOGOUT' });
            }
        };
        checkSession();
    }, []);

    const login = (userData) => {
        dispatch({ type: 'LOGIN', payload: userData });
    };

    const logout = async () => {
        try {
            await api.post('/users/logout');
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            dispatch({ type: 'LOGOUT' });
        }
    };

    return (
        <AuthContext.Provider value={{ ...state, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
