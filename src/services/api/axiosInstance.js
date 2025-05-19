import axios from "axios";

// Créer une instance axios avec une configuration de base
const axiosInstance = axios.create({
  baseURL: "http://localhost:3000/api", // Remplacez par l'URL de votre backend
  timeout: 10000, // 10 secondes de timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur pour ajouter le token d'authentification
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs de réponse
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Gérer les erreurs d'authentification (401)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      // Rediriger vers la page de connexion si nécessaire
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;