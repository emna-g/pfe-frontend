/**
 * Fonction pour extraire une valeur d'un objet log par sa clé, peu importe son niveau d'imbrication
 * @param {Object} log - L'objet log complet
 * @param {String} key - La clé à rechercher (peut contenir des points pour accéder aux propriétés imbriquées)
 * @returns {*} - La valeur trouvée ou une chaîne vide si la clé n'existe pas
 */
const getValueByKey = (log, key) => {
    console.log('getValueByKey appelée avec:', { key, logType: typeof log });
    
    // Vérification de base pour éviter les erreurs
    if (!log || !key) {
      console.log('getValueByKey: log ou key manquant');
      return '';
    }
    
    // Si la clé contient un chemin (ex: "details.client.geo.geo.country_name")
    if (key.includes('.')) {
      const parts = key.split('.');
      let value = log;
      
      // Parcourir chaque partie du chemin
      for (const part of parts) {
        if (value === undefined || value === null) {
          console.log(`getValueByKey: chemin interrompu à "${part}"`);
          return '';
        }
        value = value[part];
      }
      
      console.log(`getValueByKey: valeur trouvée pour "${key}"`, value);
      // Convertir les valeurs null/undefined en chaîne vide pour éviter les erreurs d'affichage
      return value !== undefined && value !== null ? value : '';
    }
    
    // Si c'est une clé simple (ex: "level")
    const value = log[key];
    console.log(`getValueByKey: valeur simple pour "${key}"`, value);
    return value !== undefined && value !== null ? value : '';
  };
  
  export default getValueByKey;