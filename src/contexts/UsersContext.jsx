'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LoginContext } from './LoginContext';

/**
 * Context pour la gestion des utilisateurs
 * @type {React.Context}
 */
export const UsersContext = createContext();

/**
 * Provider pour le context des utilisateurs
 * Gère le state global des utilisateurs
 * @param {Object} props - Props du composant
 * @param {React.ReactNode} props.children - Composants enfants
 * @returns {JSX.Element} Provider avec les utilisateurs
 */
export const UsersProvider = ({ children }) => {
    const { user, setUser, isLoading: isSessionLoading } = useContext(LoginContext);
    // Liste des utilisateurs
    const [users, setUsers] = useState([]);
    // État de chargement
    const [isLoading, setIsLoading] = useState(true);
    // Erreur éventuelle
    const [error, setError] = useState(null);

    const usersIndex = useMemo(() => Object.fromEntries(
        users.map((entry) => [String(entry.id), entry])
    ), [users]);

    useEffect(() => {
        if (isSessionLoading) return;
        const controller = new AbortController();
        async function loadUsers() {
            if (!user) {
                setUsers([]);
                setError(null);
                setIsLoading(false);
                return;
            }
            try {
                setIsLoading(true);
                setError(null);
                const response = await fetch('/api/users', { signal: controller.signal, credentials: 'same-origin' });
                if (response.status === 401) {
                    if (!controller.signal.aborted) {
                        setUsers([]);
                        setUser(null);
                    }
                    return;
                }
                if (!response.ok) throw new Error('Ошибка загрузки пользователей');
                const data = await response.json();
                if (!controller.signal.aborted) setUsers(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err);
                    console.error('Ошибка загрузки пользователей:', err);
                }
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        }
        Promise.resolve().then(() => { if (!controller.signal.aborted) loadUsers(); });
        return () => controller.abort();
    }, [user, setUser, isSessionLoading]);

    /**
     * Récupère un utilisateur par son ID (O(1) avec index)
     * @param {string|number} id - ID de l'utilisateur
     * @returns {Object|undefined} L'utilisateur trouvé ou undefined
     */
    const getUser = useCallback((id) => {
        return usersIndex[String(id)] || undefined;
    }, [usersIndex]);

    // Valeur exposée par le context
    return (
        <UsersContext.Provider value={{
            users,
            isLoading,
            error,
            getUser,
        }}>
            {children}
        </UsersContext.Provider>
    );
};
