<<<<<<< HEAD
import React, { createContext, useMemo, useState } from "react";
import { userService } from "../services/user.service";

// Location must not be stored permanently.
// Keep only a flag that it was sent successfully.
export const LocationContext = createContext(null);

export default function LocationProvider({ children }) {
  const [locationStatus, setLocationStatus] = useState("idle"); 
  // idle | requesting | granted_sent | denied | error

  const value = useMemo(
    () => ({
      locationStatus,
      async requestAndSendLocationOnce() {
        if (locationStatus === "granted_sent") return;

        setLocationStatus("requesting");

        return new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                await userService.updateLocation({ latitude, longitude });

                setLocationStatus("granted_sent");
                resolve({ ok: true });
              } catch (e) {
                setLocationStatus("error");
                reject(e);
              }
            },
            (err) => {
              setLocationStatus("denied");
              reject(err);
            },
            {
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 0,
            }
          );
        });
      },
    }),
    [locationStatus]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
=======
import React, { createContext, useMemo, useState } from "react";
import { userService } from "../services/user.service";

// Location must not be stored permanently.
// Keep only a flag that it was sent successfully.
export const LocationContext = createContext(null);

export default function LocationProvider({ children }) {
  const [locationStatus, setLocationStatus] = useState("idle"); 
  // idle | requesting | granted_sent | denied | error

  const value = useMemo(
    () => ({
      locationStatus,
      async requestAndSendLocationOnce() {
        if (locationStatus === "granted_sent") return;

        setLocationStatus("requesting");

        return new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                await userService.updateLocation({ latitude, longitude });

                setLocationStatus("granted_sent");
                resolve({ ok: true });
              } catch (e) {
                setLocationStatus("error");
                reject(e);
              }
            },
            (err) => {
              setLocationStatus("denied");
              reject(err);
            },
            {
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 0,
            }
          );
        });
      },
    }),
    [locationStatus]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
