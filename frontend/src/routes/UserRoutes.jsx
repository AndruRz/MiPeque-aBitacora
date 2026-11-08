import { lazy } from "react";
import { IonRouterOutlet, IonTabs } from "@ionic/react";
import { Navigate, Route } from "react-router-dom";
import Tutorial from "../pages/Tutorial/Tutorial";
import Companion from "../pages/Companion/Companion";
import ProfileSetup from "../pages/ProfileSetup/ProfileSetup";
import Home from "../pages/Home/Home";
import Bitacora from "../pages/Bitacora/Bitacora";
import Species from "../pages/Species/Species";
import Profile from "../pages/Profile/Profile";
import CompanionReactions from "../components/Companion/CompanionReactions";
import VoicePrompt from "../components/Companion/VoicePrompt";
import LazyPage from "../components/Shared/LazyPage";
import Menu from "../components/Shared/Menu";
import NotificationsProvider from "../context/NotificationsProvider";
import ZoneProvider from "../context/ZoneProvider";
import { useAuth } from "../hooks/useAuth";
import { useBackgroundSync } from "../hooks/useBackgroundSync";
import { OnboardingOnly, ReadyOnly } from "./guards";

const NewSighting = lazy(() => import("../pages/NewSighting/NewSighting"));
const SightingDetail = lazy(() => import("../pages/SightingDetail/SightingDetail"));
const MapPage = lazy(() => import("../pages/Map/MapPage"));
const SpeciesDetail = lazy(() => import("../pages/SpeciesDetail/SpeciesDetail"));
const Settings = lazy(() => import("../pages/Settings/Settings"));
const SettingsInfo = lazy(() => import("../pages/SettingsInfo/SettingsInfo"));
const ChangeCompanion = lazy(() => import("../pages/ChangeCompanion/ChangeCompanion"));
const ChangePassword = lazy(() => import("../pages/ChangePassword/ChangePassword"));
const EditProfile = lazy(() => import("../pages/EditProfile/EditProfile"));
const Notifications = lazy(() => import("../pages/Notifications/Notifications"));
const NotificationSettings = lazy(() => import("../pages/NotificationSettings/NotificationSettings"));

/**
 * Rutas con sesión iniciada (/app/...).
 *  Configuración inicial: tutorial → companero → perfil-inicial (sin barra de navegación)
 *  Principales: home, bitacora (+ nuevo, detalle), mapa, especies, perfil (con la barra de navegación inferior)
 */
export default function UserRoutes() {
  const { user } = useAuth();
  useBackgroundSync(user); // sube los avistamientos pendientes cuando hay internet

  return (
    <ZoneProvider>
      <NotificationsProvider>
      <IonTabs>
        <IonRouterOutlet>
          <Route
            path="tutorial"
            element={
              <OnboardingOnly>
                <Tutorial />
              </OnboardingOnly>
            }
          />
          <Route
            path="companero"
            element={
              <OnboardingOnly>
                <Companion />
              </OnboardingOnly>
            }
          />
          <Route
            path="perfil-inicial"
            element={
              <OnboardingOnly>
                <ProfileSetup />
              </OnboardingOnly>
            }
          />
          <Route
            path="home"
            element={
              <ReadyOnly>
                <Home />
              </ReadyOnly>
            }
          />
          <Route
            path="bitacora"
            element={
              <ReadyOnly>
                <Bitacora />
              </ReadyOnly>
            }
          />
          <Route
            path="bitacora/nuevo"
            element={
              <ReadyOnly>
                <LazyPage><NewSighting /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="bitacora/:id"
            element={
              <ReadyOnly>
                <LazyPage><SightingDetail /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="mapa"
            element={
              <ReadyOnly>
                <LazyPage><MapPage /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="especies"
            element={
              <ReadyOnly>
                <Species />
              </ReadyOnly>
            }
          />
          <Route
            path="especies/:id"
            element={
              <ReadyOnly>
                <LazyPage><SpeciesDetail /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil"
            element={
              <ReadyOnly>
                <Profile />
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes"
            element={
              <ReadyOnly>
                <LazyPage><Settings /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/companero"
            element={
              <ReadyOnly>
                <LazyPage><ChangeCompanion /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/perfil"
            element={
              <ReadyOnly>
                <LazyPage><EditProfile /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/notificaciones"
            element={
              <ReadyOnly>
                <LazyPage><NotificationSettings /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="notificaciones"
            element={
              <ReadyOnly>
                <LazyPage><Notifications /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/contrasena"
            element={
              <ReadyOnly>
                <LazyPage><ChangePassword /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/info/:topic"
            element={
              <ReadyOnly>
                <LazyPage><SettingsInfo /></LazyPage>
              </ReadyOnly>
            }
          />
          <Route path="*" element={<Navigate to="/app/home" replace />} />
        </IonRouterOutlet>
        <Menu />
      </IonTabs>
      <CompanionReactions />
      <VoicePrompt />
      </NotificationsProvider>
    </ZoneProvider>
  );
}
