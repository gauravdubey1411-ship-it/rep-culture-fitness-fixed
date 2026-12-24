import React, { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { LocateFixed, Layers, Maximize2, Minimize2 } from "lucide-react";
import { splitRoute } from "./gps-recovery.js";

const style =
  import.meta.env.VITE_RUN_MAP_STYLE ||
  "https://tiles.openfreemap.org/styles/dark";
const coord = (p) => [p.lon, p.lat];
const empty = () => ({ type: "FeatureCollection", features: [] });
function accuracyArea(p) {
  if (!p || !Number.isFinite(p.accuracy) || p.accuracy <= 0 || p.accuracy > 10000) return empty();
  const rad = Math.PI / 180, lat = p.lat * rad, lon = p.lon * rad;
  const arc = p.accuracy / 6371000;
  const ring = Array.from({ length: 65 }, (_, i) => {
    const bearing = i * 2 * Math.PI / 64;
    const y = Math.asin(Math.sin(lat) * Math.cos(arc) + Math.cos(lat) * Math.sin(arc) * Math.cos(bearing));
    const x = lon + Math.atan2(Math.sin(bearing) * Math.sin(arc) * Math.cos(lat), Math.cos(arc) - Math.sin(lat) * Math.sin(y));
    return [x / rad, y / rad];
  });
  return { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } }] };
}
export default function RunMap({
  points,
  position,
  locate,
  summary = false,
  visible = true,
  indoor = false,
}) {
  const host = useRef(),
    view = useRef(),
    tap = useRef(),
    follow = useRef(true);
  tap.current = summary ? null : locate;
  const [tilt, setTilt] = useState(false),
    [full, setFull] = useState(false),
    [offline, setOffline] = useState(false),
    [attempt, retry] = useState(0),
    [ready, setReady] = useState(0);
  useEffect(() => {
    if (indoor || !visible) return;
    let dead = false,
      map,
      observer;
    setOffline(false);
    setReady(0);
    const online = () => retry((x) => x + 1);
    window.addEventListener("online", online);
    import("./run-map-engine.js")
      .then(({ default: lib }) => {
        if (dead) return;
        map = new lib.Map({
          container: host.current,
          style,
          center: [0, 20],
          zoom: 1,
          attributionControl: false,
          renderWorldCopies: true,
        });
        view.current = { map };
        follow.current = true;
        map.addControl(
          new lib.AttributionControl({ compact: true }),
          "bottom-left",
        );
        map.addControl(
          new lib.NavigationControl({ showCompass: false }),
          "top-left",
        );
        map.on("error", (e) => {
          if (!map.isStyleLoaded() || e.sourceId === "openmaptiles")
            setOffline(true);
        });
        map.on("click", () => {
          follow.current = true;
          tap.current?.();
        });
        map.on("dragstart", () => (follow.current = false));
        map.on("load", () => {
          map.addSource("accuracy", { type: "geojson", data: empty() });
          map.addLayer({ id: "accuracy-fill", type: "fill", source: "accuracy", paint: { "fill-color": "#c6ff2e", "fill-opacity": 0.12 } });
          map.addLayer({ id: "accuracy-edge", type: "line", source: "accuracy", paint: { "line-color": "#c6ff2e", "line-opacity": 0.5, "line-width": 1 } });
          map.addSource("activity", {lineMetrics:true,
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
          });
          for (const [id, width, blur, opacity] of [
            ["glow", 15, 9, 0.6],
            ["trail", 5, 0, 1],
          ])
            map.addLayer({
              id,
              type: "line",
              source: "activity",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-gradient": ["interpolate",["linear"],["line-progress"],0,"#27D98B",1,"#2EC5E8"],
                "line-width": width,
                "line-blur": blur,
                "line-opacity": opacity,
              },
            });
          map.addSource("endpoints", { type: "geojson", data: empty() });
          map.addLayer({ id: "route-endpoints", type: "circle", source: "endpoints", paint: {
            "circle-radius": 7, "circle-color": ["match", ["get", "kind"], "start", "#c6ff2e", "#ffffff"],
            "circle-stroke-color": "#101710", "circle-stroke-width": 3
          } });
          setOffline(false);
          setReady((x) => x + 1);
        });
        observer = new ResizeObserver(() => map.resize());
        observer.observe(host.current);
      })
      .catch(() => {
        if (!dead) setOffline(true);
      });
    return () => {
      dead = true;
      window.removeEventListener("online", online);
      observer?.disconnect();
      map?.remove();
      view.current = null;
    };
  }, [indoor, visible, attempt]);
  useEffect(() => {
    const v = view.current,
      source = v?.map.getSource("activity");
    if (!source) return;
    const { map } = v;
    map.resize();
    source.setData({
      type: "FeatureCollection",
      features: splitRoute(points)
        .filter((s) => s.length > 1)
        .map((s) => ({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: s.map(coord) },
        })),
    });
    const p = position || points.at(-1);
    map.getSource("accuracy")?.setData(summary ? empty() : accuracyArea(position));
    const endpoints = points.length ? [{ type: "Feature", properties: { kind: "start" }, geometry: { type: "Point", coordinates: coord(points[0]) } }] : [];
    if (summary && points.length > 1) endpoints.push({ type: "Feature", properties: { kind: "finish" }, geometry: { type: "Point", coordinates: coord(points.at(-1)) } });
    map.getSource("endpoints")?.setData({ type: "FeatureCollection", features: endpoints });
    if (!p || summary) {
      v.marker?.remove();
      v.marker = null;
      if (!p) return;
    }
    if (!summary && !v.marker) {
      const el = document.createElement("div");
      el.className = "run-dot";
      import("./run-map-engine.js").then(({ default: { Marker } }) => {
        if (view.current === v && !v.marker)
          v.marker = new Marker({ element: el }).setLngLat(coord(p)).addTo(map);
      });
    } else if (!summary) v.marker?.setLngLat(coord(p));
    if (summary && points.length > 1) {
      if(!v.finish)import("./run-map-engine.js").then(({default:{Marker}})=>{
        if(view.current!==v||v.finish)return;
        const el=document.createElement("div");
        el.className="rc-finish-flag";
        el.setAttribute("aria-label","Finish");
        v.finish=new Marker({element:el}).setLngLat(coord(points.at(-1))).addTo(map);
      });
      const bounds = points.reduce(([west, south, east, north], p) => [Math.min(west, p.lon), Math.min(south, p.lat), Math.max(east, p.lon), Math.max(north, p.lat)], [Infinity, Infinity, -Infinity, -Infinity]);
      map.fitBounds(
        [
          [bounds[0], bounds[1]],
          [bounds[2], bounds[3]],
        ],
        { padding: {top:28,bottom:Math.min(92,Math.floor(map.getContainer().clientHeight*.49)),left:40,right:52}, maxZoom: 18, duration: 0 },
      );
    } else if (follow.current) {
      map.jumpTo({ center: coord(p), zoom: v.centered ? map.getZoom() : 16 });
      v.centered = true;
    }
  }, [points, position, ready, full, summary]);
  if (indoor)
    return <div className="indoor">Indoor timer · No GPS required</div>;
  return (
    <div className={"route-box " + (full && visible ? "expanded" : "")}>
      <div
        className="street-map"
        ref={host}
        aria-label="Interactive street map"
        data-map-ready={ready > 0 && !offline ? "true" : "false"}
      />
      {!position && !points.length && !summary && (
        <button className="map-prompt" onClick={locate}>
          Tap to enable location
        </button>
      )}
      <div className="map-keys">
        <button
          aria-label="Recenter map"
          onClick={() => {
            follow.current = true;
            const p = position || points.at(-1);
            if (p) view.current?.map.easeTo({ center: coord(p), zoom: 16 });
            if (!summary) locate();
            else setReady((x) => x + 1);
          }}
        >
          <LocateFixed />
        </button>
        <button
          aria-label="Tilt map"
          onClick={() => {
            view.current?.map.easeTo({ pitch: tilt ? 0 : 50 });
            setTilt(!tilt);
          }}
        >
          <Layers />
        </button>
        <button
          aria-label={full ? "Shrink map" : "Expand map"}
          onClick={() => setFull(!full)}
        >
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      {offline && (
        <button className="map-offline" onClick={() => retry((x) => x + 1)}>
          Map unavailable · Retry
        </button>
      )}
    </div>
  );
}
