import { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as THREE from 'three';
import {
  Globe,
  Map as MapIcon,
  RotateCcw,
  Plus,
  Check,
  Navigation,
  Compass,
  Mountain,
} from 'lucide-react';
import { SRI_LANKA_GEOJSON } from '../lib/sriLankaOutline';

const CATEGORY_COLORS = {
  'Cultural & Historical': '#C8A45E',
  'Hill Country': '#5EC2A6',
  'Beach Destinations': '#5AA9E6',
  'Wildlife & Nature': '#E8925C',
};

function buildBaseStyle(outlineGeoJson, styleMode = 'satellite') {
  const sources = {
    srilankaOutline: {
      type: 'geojson',
      data: outlineGeoJson,
    },
  };
  const layers = [
    {
      id: 'ocean-bg',
      type: 'background',
      paint: { 'background-color': '#041230' },
    },
  ];

  if (styleMode === 'satellite') {
    sources.satellite = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution: '© Esri, Maxar, Earthstar Geographics',
    };
    sources.labels = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
    };
    layers.push(
      { id: 'satellite-layer', type: 'raster', source: 'satellite', paint: { 'raster-brightness-max': 0.92, 'raster-contrast': 0.1 } },
      { id: 'srilanka-glow', type: 'line', source: 'srilankaOutline', paint: { 'line-color': '#E6D09E', 'line-width': 2.5, 'line-opacity': 0.7 } },
      { id: 'labels-layer', type: 'raster', source: 'labels', paint: { 'raster-opacity': 0.9 } }
    );
  } else {
    sources.topo = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution: '© Esri, HERE, Garmin, OpenStreetMap contributors',
    };
    layers.push(
      { id: 'topo-layer', type: 'raster', source: 'topo', paint: { 'raster-saturation': -0.1 } },
      { id: 'srilanka-fill', type: 'fill', source: 'srilankaOutline', paint: { 'fill-color': '#00133B', 'fill-opacity': 0.1 } },
      { id: 'srilanka-outline', type: 'line', source: 'srilankaOutline', paint: { 'line-color': '#00133B', 'line-width': 2 } }
    );
  }

  return {
    version: 8,
    sources,
    layers,
  };
}

// Smooth curved route interpolation between consecutive real coordinates
function buildSmoothRouteCoords(stops) {
  if (stops.length < 2) return [];
  const coords = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    const steps = 28;
    const midLng = (a.longitude + b.longitude) / 2;
    const midLat = (a.latitude + b.latitude) / 2;
    const dLng = b.longitude - a.longitude;
    const dLat = b.latitude - a.latitude;
    const perpOffset = 0.08;
    const ctrlLng = midLng - dLat * perpOffset;
    const ctrlLat = midLat + dLng * perpOffset;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const lng = (1 - t) ** 2 * a.longitude + 2 * (1 - t) * t * ctrlLng + t ** 2 * b.longitude;
      const lat = (1 - t) ** 2 * a.latitude + 2 * (1 - t) * t * ctrlLat + t ** 2 * b.latitude;
      coords.push([lng, lat]);
    }
  }
  return coords;
}

// Interactive Three.js 3D Sculpted Sri Lanka Island Model
function ThreeIslandView({ destinations, selectedStops, onSelectDestination }) {
  const containerRef = useRef(null);
  const [hoveredDest, setHoveredDest] = useState(null);
  const selectedIds = useMemo(() => selectedStops.map((s) => s.id), [selectedStops]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020c24, 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 8.2, 10.6);
    camera.lookAt(0, 0, 0.2);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x020c24, 1);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xd4e2ff, 0.85);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffe6b3, 1.8);
    keyLight.position.set(7, 12, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x5aa9e6, 1.1);
    rimLight.position.set(-9, 5, -7);
    scene.add(rimLight);

    // Projection helper (WGS84 -> 3D island coords)
    const centerLat = 7.85;
    const centerLng = 80.72;
    const scale = 2.45;
    const toXZ = (lat, lng) => ({
      x: (lng - centerLng) * scale,
      z: -(lat - centerLat) * scale,
    });

    const islandGroup = new THREE.Group();
    scene.add(islandGroup);

    // Ocean ripple rings
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x3b67b0,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    for (const r of [5.8, 7.2, 8.8]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.04, 80), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.18;
      islandGroup.add(ring);
    }

    // Extruded Sri Lanka island shape
    const outlineCoords = SRI_LANKA_GEOJSON.geometry.coordinates[0];
    const shape = new THREE.Shape();
    outlineCoords.forEach(([lng, lat], i) => {
      const { x, z } = toXZ(lat, lng);
      // Shape is built in XY then rotated -90° around X so shape Y maps to -Z
      if (i === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.14,
      bevelThickness: 0.14,
    });
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x0a2b66,
      metalness: 0.28,
      roughness: 0.48,
      emissive: 0x03112e,
    });
    const islandMesh = new THREE.Mesh(extrudeGeo, islandMat);
    islandMesh.rotation.x = -Math.PI / 2;
    islandMesh.position.y = -0.05;
    islandGroup.add(islandMesh);

    // Gold coastline trim
    const linePts = outlineCoords.map(([lng, lat]) => {
      const { x, z } = toXZ(lat, lng);
      return new THREE.Vector3(x, 0.54, z);
    });
    const borderLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(linePts),
      new THREE.LineBasicMaterial({ color: 0xe6d09e, transparent: true, opacity: 0.9 })
    );
    islandGroup.add(borderLine);

    // Subtle central highland mound for real topography feel
    const highlands = new THREE.Mesh(
      new THREE.ConeGeometry(1.45, 1.05, 32),
      new THREE.MeshStandardMaterial({
        color: 0x164a78,
        roughness: 0.72,
        transparent: true,
        opacity: 0.65,
      })
    );
    const hlPos = toXZ(6.95, 80.72);
    highlands.position.set(hlPos.x, 0.65, hlPos.z);
    islandGroup.add(highlands);

    // Destination pins scaled slightly by real elevation
    const pinMeshes = [];
    const pinMeta = new Map();
    destinations.forEach((d) => {
      const { x, z } = toXZ(d.latitude, d.longitude);
      const isSelected = selectedIds.includes(d.id);
      const elevBoost = Math.min(0.65, (d.elevation_m || 0) / 3200);
      const baseY = 0.56 + elevBoost;
      const colorHex = isSelected
        ? 0xffd166
        : new THREE.Color(CATEGORY_COLORS[d.category] || '#C8A45E').getHex();

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.35 + elevBoost, 8),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: isSelected ? 0.95 : 0.55 })
      );
      stem.position.set(x, 0.5 + (0.35 + elevBoost) / 2, z);
      islandGroup.add(stem);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(isSelected ? 0.19 : 0.12, 18, 18),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: isSelected ? 0.75 : 0.28,
          roughness: 0.25,
          metalness: 0.5,
        })
      );
      head.position.set(x, baseY + 0.35, z);
      islandGroup.add(head);
      pinMeshes.push(head);
      pinMeta.set(head.uuid, d);
    });

    // Animated 3D route arcs between selected stops
    const pulseOrbs = [];
    const routeCurves = [];
    for (let i = 0; i < selectedStops.length - 1; i++) {
      const a = toXZ(selectedStops[i].latitude, selectedStops[i].longitude);
      const b = toXZ(selectedStops[i + 1].latitude, selectedStops[i + 1].longitude);
      const ya = 0.91 + Math.min(0.65, (selectedStops[i].elevation_m || 0) / 3200);
      const yb = 0.91 + Math.min(0.65, (selectedStops[i + 1].elevation_m || 0) / 3200);
      const midX = (a.x + b.x) / 2;
      const midZ = (a.z + b.z) / 2;
      const arcH = Math.max(ya, yb) + 0.65 + Math.hypot(a.x - b.x, a.z - b.z) * 0.18;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(a.x, ya, a.z),
        new THREE.Vector3(midX, arcH, midZ),
        new THREE.Vector3(b.x, yb, b.z)
      );
      routeCurves.push(curve);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.045, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xf4d27a, transparent: true, opacity: 0.92 })
      );
      islandGroup.add(tube);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      islandGroup.add(orb);
      pulseOrbs.push({ orb, curve, offset: i * 0.35 });
    }

    // Subtle starfield particles
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 32;
      starPos[i * 3 + 1] = Math.random() * 14 - 2;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xe6d09e, size: 0.07, transparent: true, opacity: 0.48 })
      )
    );

    // Drag to orbit + click raycasting
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = -0.25;
    let rotX = 0.0;
    let targetZoom = 10.6;
    let autoSpin = true;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onDown = (e) => {
      isDragging = true;
      autoSpin = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes);
      if (hits.length > 0) {
        const dest = pinMeta.get(hits[0].object.uuid);
        setHoveredDest(dest || null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredDest(null);
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
      }

      if (!isDragging) return;
      rotY += (e.clientX - prevX) * 0.008;
      rotX = Math.max(-0.35, Math.min(0.45, rotX + (e.clientY - prevY) * 0.005));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => { isDragging = false; };
    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes);
      if (hits.length > 0) {
        const dest = pinMeta.get(hits[0].object.uuid);
        if (dest && onSelectDestination) onSelectDestination(dest);
      }
    };
    const onWheel = (e) => {
      e.preventDefault();
      targetZoom = Math.max(6.2, Math.min(16.5, targetZoom + e.deltaY * 0.008));
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (autoSpin) rotY += 0.0022;
      islandGroup.rotation.y += (rotY - islandGroup.rotation.y) * 0.08;
      islandGroup.rotation.x += (rotX - islandGroup.rotation.x) * 0.08;
      camera.position.z += (targetZoom - camera.position.z) * 0.08;

      pulseOrbs.forEach(({ orb, curve, offset }) => {
        const u = (t * 0.35 + offset) % 1;
        orb.position.copy(curve.getPoint(u));
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [destinations, selectedStops, selectedIds, onSelectDestination]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-4 top-16 z-10 rounded-full border border-gold/30 bg-navy/85 px-3.5 py-1.5 text-[11px] font-medium text-gold-light backdrop-blur-md">
        Drag to rotate 3D island · Scroll to zoom · Click pins
      </div>
      {hoveredDest && (
        <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-gold/40 bg-navy/95 p-2.5 pr-4 shadow-luxury backdrop-blur-md">
          <img src={hoveredDest.image_url} alt={hoveredDest.name} className="h-14 w-16 rounded-xl object-cover" />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-gold-light">{hoveredDest.category}</div>
            <div className="font-display text-base font-bold text-white">{hoveredDest.name}</div>
            <div className="text-xs text-white/70">Elevation: {hoveredDest.elevation_m}m · Click to toggle route</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SriLankaMap3D({
  destinations = [],
  selectedIds = [],
  onToggleDestination,
  heightClass = 'h-[540px]',
  focusDestination = null,
  showControls = true,
  outlineGeoJson = SRI_LANKA_GEOJSON,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const animFrameRef = useRef(null);

  const [viewMode, setViewMode] = useState('map3d'); // 'map3d' | 'island3d'
  const [mapStyle, setMapStyle] = useState('satellite'); // 'satellite' | 'voyager'
  const [activeDest, setActiveDest] = useState(null);

  const selectedStops = useMemo(() => {
    const byId = new Map(destinations.map((d) => [d.id, d]));
    return selectedIds.map((id) => byId.get(id)).filter(Boolean);
  }, [destinations, selectedIds]);

  const outline = outlineGeoJson || SRI_LANKA_GEOJSON;

  // Initialize MapLibre GL JS 3D Map
  useEffect(() => {
    if (viewMode !== 'map3d' || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: buildBaseStyle(outline, mapStyle),
      center: [80.72, 7.62],
      zoom: 7.05,
      pitch: 48,
      bearing: -10,
      maxPitch: 75,
      antialias: true,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    mapRef.current = map;

    map.on('load', () => {
      map.addSource('route-source', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'route-glow',
        type: 'line',
        source: 'route-source',
        paint: {
          'line-color': '#C8A45E',
          'line-width': 10,
          'line-opacity': 0.28,
          'line-blur': 6,
        },
      });
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route-source',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#F5D88B',
          'line-width': 3.5,
          'line-dasharray': [2, 1.5],
        },
      });

      map.addSource('route-dot', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'route-dot-layer',
        type: 'circle',
        source: 'route-dot',
        paint: {
          'circle-radius': 6,
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#C8A45E',
        },
      });
    });

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [viewMode, mapStyle, outline]);

  // Update markers & animated routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || viewMode !== 'map3d') return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    destinations.forEach((dest) => {
      const orderIdx = selectedIds.indexOf(dest.id);
      const isSelected = orderIdx !== -1;
      const color = CATEGORY_COLORS[dest.category] || '#C8A45E';

      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', dest.name);
      el.className = 'group relative flex flex-col items-center focus:outline-none';
      el.style.cursor = 'pointer';
      el.innerHTML = `
        <div class="relative flex items-center justify-center">
          ${isSelected ? `<span class="marker-pulse-ring absolute h-8 w-8 rounded-full" style="background: rgba(200,164,94,0.55)"></span>` : ''}
          <span style="
            display:flex;align-items:center;justify-content:center;
            width:${isSelected ? '30px' : '22px'};
            height:${isSelected ? '30px' : '22px'};
            border-radius:9999px;
            background:${isSelected ? '#C8A45E' : '#00133B'};
            color:${isSelected ? '#00133B' : '#FFFFFF'};
            border:2.5px solid ${isSelected ? '#FFFFFF' : color};
            font-weight:800;
            font-size:11px;
            box-shadow:0 6px 18px rgba(0,0,0,0.45);
            transition:transform 0.2s ease;
          ">${isSelected ? orderIdx + 1 : '•'}</span>
        </div>
        <span style="
          margin-top:3px;
          padding:2px 7px;
          border-radius:9999px;
          background:rgba(0,19,59,0.88);
          color:#FFFFFF;
          font-size:10px;
          font-weight:600;
          letter-spacing:0.04em;
          white-space:nowrap;
          border:1px solid ${isSelected ? '#E6D09E' : 'rgba(255,255,255,0.22)'};
          box-shadow:0 4px 10px rgba(0,0,0,0.4);
        ">${dest.name}</span>
      `;

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setActiveDest(dest);
        map.flyTo({
          center: [dest.longitude, dest.latitude],
          zoom: Math.max(map.getZoom(), 8.8),
          pitch: 58,
          duration: 1100,
        });
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([dest.longitude, dest.latitude])
        .addTo(map);
      markersRef.current.push(marker);
    });

    const updateRoute = () => {
      const routeSrc = map.getSource('route-source');
      const dotSrc = map.getSource('route-dot');
      if (!routeSrc) return;

      const smoothCoords = buildSmoothRouteCoords(selectedStops);
      routeSrc.setData({
        type: 'FeatureCollection',
        features:
          smoothCoords.length >= 2
            ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: smoothCoords } }]
            : [],
      });

      cancelAnimationFrame(animFrameRef.current);
      if (dotSrc && smoothCoords.length >= 2) {
        let progress = 0;
        const tick = () => {
          progress = (progress + 0.0028) % 1;
          const idx = Math.min(smoothCoords.length - 1, Math.floor(progress * smoothCoords.length));
          const pt = smoothCoords[idx];
          dotSrc.setData({
            type: 'FeatureCollection',
            features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: pt } }],
          });
          animFrameRef.current = requestAnimationFrame(tick);
        };
        animFrameRef.current = requestAnimationFrame(tick);
      } else if (dotSrc) {
        dotSrc.setData({ type: 'FeatureCollection', features: [] });
      }
    };

    if (map.isStyleLoaded()) {
      updateRoute();
    } else {
      map.once('load', updateRoute);
    }
  }, [destinations, selectedIds, selectedStops, viewMode, mapStyle]);

  // Focus external destination
  useEffect(() => {
    if (!focusDestination || !mapRef.current || viewMode !== 'map3d') return;
    setActiveDest(focusDestination);
    mapRef.current.flyTo({
      center: [focusDestination.longitude, focusDestination.latitude],
      zoom: 9.2,
      pitch: 58,
      duration: 1200,
    });
  }, [focusDestination, viewMode]);

  const handleResetView = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [80.72, 7.62],
      zoom: 7.05,
      pitch: 48,
      bearing: -10,
      duration: 1000,
    });
  };

  const handleOrbit = () => {
    if (!mapRef.current) return;
    const current = mapRef.current.getBearing();
    mapRef.current.easeTo({ bearing: current + 45, pitch: 58, duration: 900 });
  };

  const isActiveSelected = activeDest && selectedIds.includes(activeDest.id);

  return (
    <div className={`relative w-full overflow-hidden rounded-3xl border border-gold/30 bg-[#041230] shadow-luxury ${heightClass}`}>
      {viewMode === 'map3d' ? (
        <div ref={mapContainerRef} className="h-full w-full" />
      ) : (
        <ThreeIslandView
          destinations={destinations}
          selectedStops={selectedStops}
          onSelectDestination={(dest) => {
            setActiveDest(dest);
            if (onToggleDestination) onToggleDestination(dest);
          }}
        />
      )}

      {/* Top-left Toolbar */}
      {showControls && (
        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-gold/35 bg-navy/85 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setViewMode('map3d')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
                viewMode === 'map3d' ? 'bg-gold text-navy' : 'text-white/80 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              3D Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode('island3d')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
                viewMode === 'island3d' ? 'bg-gold text-navy' : 'text-white/80 hover:text-white'
              }`}
            >
              <Mountain className="h-3.5 w-3.5" />
              3D Island
            </button>
          </div>

          {viewMode === 'map3d' && (
            <>
              <button
                type="button"
                onClick={() => setMapStyle((s) => (s === 'satellite' ? 'voyager' : 'satellite'))}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:border-gold hover:text-gold-light"
              >
                <Globe className="h-3.5 w-3.5" />
                {mapStyle === 'satellite' ? 'Terrain' : 'Satellite'}
              </button>
              <button
                type="button"
                onClick={handleOrbit}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:border-gold hover:text-gold-light"
                title="Rotate 3D perspective"
              >
                <Compass className="h-3.5 w-3.5" />
                Rotate
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-navy/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:border-gold hover:text-gold-light"
                title="Reset map view"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden flex-wrap gap-3 rounded-2xl border border-white/15 bg-navy/80 px-3.5 py-2 text-[10px] font-medium text-white/85 backdrop-blur-md sm:flex">
        {Object.entries(CATEGORY_COLORS).map(([label, hex]) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: hex }} />
            {label}
          </span>
        ))}
      </div>

      {/* Selected Destination Photographic Card Popup */}
      {activeDest && viewMode === 'map3d' && (
        <div className="absolute bottom-4 left-4 z-20 w-[calc(100%-2rem)] max-w-xs overflow-hidden rounded-2xl border border-gold/45 bg-navy/95 shadow-luxury backdrop-blur-md">
          <div className="relative h-32 w-full">
            <img src={activeDest.image_url} alt={activeDest.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
            <button
              type="button"
              onClick={() => setActiveDest(null)}
              aria-label="Close popup"
              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-navy/80 text-sm text-white hover:bg-gold hover:text-navy"
            >
              ×
            </button>
            <div className="absolute bottom-2 left-3 right-3">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-gold-light">
                {activeDest.category}
              </div>
              <div className="font-display text-lg font-bold leading-tight text-white">
                {activeDest.name}
              </div>
            </div>
          </div>
          <div className="p-3.5">
            <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
              {activeDest.short_description}
            </p>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-white/60">
              <span>{activeDest.latitude.toFixed(3)}°N, {activeDest.longitude.toFixed(3)}°E</span>
              <span>{activeDest.elevation_m}m elev.</span>
            </div>
            {onToggleDestination && (
              <button
                type="button"
                onClick={() => onToggleDestination(activeDest)}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  isActiveSelected
                    ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-red-500/25 hover:text-red-100'
                    : 'bg-gold text-navy hover:bg-gold-light'
                }`}
              >
                {isActiveSelected ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    In Your Route (#{selectedIds.indexOf(activeDest.id) + 1})
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    Add to My Dream Tour
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Selected Route Summary Badge */}
      {selectedStops.length >= 2 && (
        <div className="pointer-events-none absolute right-16 top-4 z-10 hidden items-center gap-2 rounded-full border border-gold/45 bg-navy/95 px-3.5 py-1.5 text-[11px] font-semibold text-gold-light shadow-card backdrop-blur-md md:flex">
          <Navigation className="h-3.5 w-3.5" />
          {selectedStops.length} Stops Connected
        </div>
      )}
    </div>
  );
}
