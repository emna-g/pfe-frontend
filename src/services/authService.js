import axiosInstance from "./api/axiosInstance";

const AuthService = {
  // Se connecter
  login: async (email, password) => {
    
    try {
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });
      console.log("Login response:", response.data);
      
      // Stocker le token dans le localStorage
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // S'inscrire
  register: async (userData) => {
    try {
      const response = await axiosInstance.post("/auth/register", userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Se déconnecter
  logout: () => {
    localStorage.removeItem("token");
  },

  // Vérifier si l'utilisateur est connecté
  isAuthenticated: () => {
    return localStorage.getItem("token") !== null;
  },

  // Récupérer le profil utilisateur
  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get("/auth/profile");
      return response.data;
    } catch (error) {
      throw error;
    }
  },


// Récupérer tous les utilisateurs
getUsers: async () => {
  try {
    const response = await axiosInstance.get("/users");
    return response.data;
  } catch (error) {
    throw error;
  }
},

// Récupérer un utilisateur par son ID
getUserById: async (userId) => {
  try {
    const response = await axiosInstance.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
},

// Créer un nouvel utilisateur (pour l'admin)
createUser: async (userData) => {
  try {
    const response = await axiosInstance.post("/users", userData);
    return response.data;
  } catch (error) {
    throw error;
  }
},

// Mettre à jour un utilisateur
updateUser: async (userId, userData) => {
  try {
    const response = await axiosInstance.put(`/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    throw error;
  }
},

// Supprimer un utilisateur
deleteUser: async (userId) => {
  try {
    const response = await axiosInstance.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}};

export default AuthService;