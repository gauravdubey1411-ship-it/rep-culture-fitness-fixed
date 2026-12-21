// Ship the worker as-is: Vite transforms inside an inline worker can reference
// helpers that exist only in the main WebView context.
import maplibre from "maplibre-gl/dist/maplibre-gl-csp.js";
import worker from "maplibre-gl/dist/maplibre-gl-csp-worker.js?url";
maplibre.setWorkerUrl(worker);
export default maplibre;
