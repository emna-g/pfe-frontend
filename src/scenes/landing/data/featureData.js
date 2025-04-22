import React from "react";
import SpeedIcon from "@mui/icons-material/Speed";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import TimelineIcon from "@mui/icons-material/Timeline";
import ShieldIcon from "@mui/icons-material/Shield";

const featureTabs = [
  {
    label: "Monitoring",
    content: {
      title: "Supervision en temps réel des systèmes internes",
      description: "Gardez un œil constant sur l'état des serveurs et sites hébergés grâce à une surveillance adaptée aux besoins internes de Poulina.",
      features: [
        "Suivi des performances des serveurs",
        "Affichage des logs en temps réel",
        "Dashboards dédiés pour chaque site ou service",
        "Visualisation claire des anomalies détectées"
      ],
      icon: <SpeedIcon fontSize="large" />,
      image: "/api/placeholder/600/400"
    }
  },
  {
    label: "Alertes",
    content: {
      title: "Alertes automatiques par e-mail",
      description: "Recevez des notifications par e-mail dès qu'un comportement anormal est détecté, selon des seuils que vous définissez.",
      features: [
        "Déclenchement d'alertes par e-mail",
        "Seuils configurables selon le type de log",
        "Réduction du temps de réaction face aux anomalies"
      ],
      icon: <NotificationsActiveIcon fontSize="large" />,
      image: "/api/placeholder/600/400"
    }
  },
  {
    label: "Solution",
    content: {
      title: "Suggestions automatiques basées sur les logs",
      description: "Bénéficiez de propositions de solutions générées automatiquement pour certaines anomalies détectées, afin de faciliter le diagnostic.",
      features: [
        "Analyse des logs par IA légère",
        "Recommandations basées sur des cas récurrents",
        "Facilite le travail de l'équipe IT",
        "Gain de temps lors des interventions"
      ],
      icon: <TimelineIcon fontSize="large" />,
      image: "/api/placeholder/600/400"
    }
  },
  {
    label: "Sécurité",
    content: {
      title: "Accès sécurisé et protection des dashboards",
      description: "L'accès à la plateforme est restreint aux utilisateurs autorisés. Chaque rôle dispose d'un accès dédié pour garantir l'intégrité des données affichées.",
      features: [
        "Connexion sécurisée par authentification",
        "Gestion des rôles (Administrateur, Agent)",
      ],
      icon: <ShieldIcon fontSize="large" />,
      image: "/api/placeholder/600/400"
    }
  }
];

export default featureTabs;