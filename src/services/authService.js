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

}
export default AuthService;