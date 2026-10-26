import { IonRouterOutlet, IonTabs } from "@ionic/react";
import { Navigate, Route } from "react-router-dom";
import Tutorial from "../pages/Tutorial/Tutorial";
import Companion from "../pages/Companion/Companion";
import ProfileSetup from "../pages/ProfileSetup/ProfileSetup";
import Home from "../pages/Home/Home";
import Bitacora from "../pages/Bitacora/Bitacora";
import NewSighting from "../pages/NewSighting/NewSighting";
import SightingDetail from "../pages/SightingDetail/SightingDetail";
import MapPage from "../pages/Map/MapPage";
import Species from "../pages/Species/Species";
import SpeciesDetail from "../pages/SpeciesDetail/SpeciesDetail";
import Profile from "../pages/Profile/Profile";
import Settings from "../pages/Settings/Settings";
import SettingsInfo from "../pages/SettingsInfo/SettingsInfo";
import ChangeCompanion from "../pages/ChangeCompanion/ChangeCompanion";
import ChangePassword from "../pages/ChangePassword/ChangePassword";
import CompanionReactions from "../components/Companion/CompanionReactions";
import VoicePrompt from "../components/Companion/VoicePrompt";
import Menu from "../components/Shared/Menu";
import { useAuth } from "../hooks/useAuth";
import { useBackgroundSync } from "../hooks/useBackgroundSync";
import { OnboardingOnly, ReadyOnly } from "./guards";

/**
 * Rutas con sesión iniciada (/app/...).
 *  Configuración inicial: tutorial → companero → perfil-inicial (sin barra de navegación)
 *  Principales: home, bitacora (+ nuevo, detalle), mapa, especies, perfil (con la barra de navegación inferior)
 */
export default function UserRoutes() {
  const { user } = useAuth();
  useBackgroundSync(user); // sube los avistamientos pendientes cuando hay internet

  return (
    <>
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
                <NewSighting />
              </ReadyOnly>
            }
          />
          <Route
            path="bitacora/:id"
            element={
              <ReadyOnly>
                <SightingDetail />
              </ReadyOnly>
            }
          />
          <Route
            path="mapa"
            element={
              <ReadyOnly>
                <MapPage />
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
                <SpeciesDetail />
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
                <Settings />
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/companero"
            element={
              <ReadyOnly>
                <ChangeCompanion />
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/contrasena"
            element={
              <ReadyOnly>
                <ChangePassword />
              </ReadyOnly>
            }
          />
          <Route
            path="perfil/ajustes/info/:topic"
            element={
              <ReadyOnly>
                <SettingsInfo />
              </ReadyOnly>
            }
          />
          <Route path="*" element={<Navigate to="/app/home" replace />} />
        </IonRouterOutlet>
        <Menu />
      </IonTabs>
      <CompanionReactions />
      <VoicePrompt />
    </>
  );
}
