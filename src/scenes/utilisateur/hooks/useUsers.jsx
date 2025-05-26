import { useState, useEffect, useCallback } from 'react';
import UserService from '../../../services/userService';
import AuthService from '../../../services/authService';

/**
 * Hook personnalisé pour la gestion des utilisateurs
 * Fournit des fonctions pour récupérer, créer, mettre à jour et supprimer des utilisateurs
 */
const useUsers = () => {
  // États
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charge tous les utilisateurs depuis l'API
   */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await UserService.getUsers();
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des utilisateurs');
      console.error('Erreur lors du chargement des utilisateurs:', err);
    } finally {
      setLoading(false);
    }
  }, []);
  
  /**
   * Charge un utilisateur spécifique par son ID
   * @param {string} userId - ID de l'utilisateur à charger
   */
  const fetchUserById = useCallback(async (userId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await UserService.getUserById(userId);
      setCurrentUser(data);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors du chargement de l'utilisateur ${userId}`);
      console.error(`Erreur lors du chargement de l'utilisateur ${userId}:`, err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crée un nouvel utilisateur
   * @param {Object} userData - Données du nouvel utilisateur
   * @returns {Object} - Données de l'utilisateur créé
   */
  const createUser = useCallback(async (userData) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Création de l'utilisateur avec les données:", userData);
      const newUser = await UserService.createUser(userData);
      
      // Mise à jour correcte de la liste des utilisateurs
      setUsers(prevUsers => {
        if (Array.isArray(prevUsers)) {
          return [...prevUsers, newUser];
        } else if (prevUsers && prevUsers.data && Array.isArray(prevUsers.data)) {
          return {
            ...prevUsers,
            data: [...prevUsers.data, newUser]
          };
        } else {
          return { data: [newUser] };
        }
      });
      
      return newUser;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création de l'utilisateur");
      console.error("Erreur lors de la création de l'utilisateur:", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Met à jour un utilisateur existant
   * @param {string} userId - ID de l'utilisateur à mettre à jour
   * @param {Object} userData - Nouvelles données de l'utilisateur
   * @returns {Object} - Données mises à jour de l'utilisateur
   */
  const updateUser = useCallback(async (userId, userData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedUser = await UserService.updateUser(userId, userData);
      
      // Mettre à jour la liste des utilisateurs
      setUsers(prevUsers => {
        if (Array.isArray(prevUsers)) {
          return prevUsers.map(user => 
            user.id === userId ? updatedUser : user
          );
        } else if (prevUsers && prevUsers.data && Array.isArray(prevUsers.data)) {
          return {
            ...prevUsers,
            data: prevUsers.data.map(user => 
              user.id === userId ? updatedUser : user
            )
          };
        }
        return prevUsers;
      });
      
      // Mettre à jour l'utilisateur courant si c'est celui qui est modifié
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(updatedUser);
      }
      
      return updatedUser;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de la mise à jour de l'utilisateur ${userId}`);
      console.error(`Erreur lors de la mise à jour de l'utilisateur ${userId}:`, err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  /**
   * Supprime un utilisateur par son ID
   * @param {string} userId - ID de l'utilisateur à supprimer
   * @returns {boolean} - Indique si la suppression a réussi
   */
  const deleteUser = useCallback(async (userId) => {
    setLoading(true);
    setError(null);
    try {
      await UserService.deleteUser(userId);
      console.log(`Utilisateur ${userId} supprimé avec succès`);
      
      // Retirer l'utilisateur de la liste - CORRECTION ICI
      setUsers(prevUsers => {
        // Si users est un array direct
        if (Array.isArray(prevUsers)) {
          return prevUsers.filter(user => user.id !== userId);
        }
        // Si users est un objet avec une propriété data
        else if (prevUsers && prevUsers.data && Array.isArray(prevUsers.data)) {
          return {
            ...prevUsers,
            data: prevUsers.data.filter(user => user.id !== userId)
          };
        }
        // Cas par défaut
        return prevUsers;
      });

      // Réinitialiser l'utilisateur courant s'il vient d'être supprimé
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(null);
      }
      
      return true;
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors de la suppression de l'utilisateur ${userId}`);
      console.error(`Erreur lors de la suppression de l'utilisateur ${userId}:`, err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  /**
   * Charge le profil de l'utilisateur connecté
   */
  const fetchCurrentUserProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await AuthService.getCurrentUser();
      setCurrentUser(userProfile);
      return userProfile;
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement du profil utilisateur');
      console.error('Erreur lors du chargement du profil utilisateur:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger tous les utilisateurs au montage du composant
  useEffect(() => {
    if (AuthService.isAuthenticated()) {
      fetchUsers();
    }
  }, [fetchUsers]);

  return {
    // États
    users,
    currentUser,
    loading,
    error,
    
    // Actions
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser,
    fetchCurrentUserProfile,
  };
};

export default useUsers;