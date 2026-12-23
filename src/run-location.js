import { Capacitor, registerPlugin } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
const background = registerPlugin("BackgroundGeolocation");
export const android = Capacitor.getPlatform() === "android";
export async function permission() {
  if (!android) return;
  let result = await Geolocation.checkPermissions();
  if (result.location !== "granted")
    result = await Geolocation.requestPermissions({
      permissions: ["location"],
    });
  if (result.location !== "granted")
    throw Error(
      "Allow precise location while using REP CULTURE in App settings.",
    );
}
export const settings = () => background.openSettings();
export async function watch(callback) {
  if (!android)
    return Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
      callback,
    );
  return background.addWatcher(
    {
      backgroundTitle: "REP RUN · Recording route",
      backgroundMessage:
        "Location is active. Return to REP CULTURE to pause or finish.",
      requestPermissions: false,
      stale: false,
      distanceFilter: 0,
    },
    (location, error) =>
      callback(
        location
          ? { coords: location, timestamp: location.time ?? Date.now() }
          : null,
        error,
      ),
  );
}
export function clearWatch(id,strict=false) {
  const task=android ? background.removeWatcher({ id }) : Geolocation.clearWatch({ id });
  return strict?task:task.catch(()=>{});
}

export const journal = registerPlugin("RepRunJournal");
