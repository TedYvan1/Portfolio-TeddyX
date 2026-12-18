"use client";

import { useEffect, useRef } from "react";

/**
 * Scène 3D du héros : un réseau de nœuds en sphère, reliés à leurs voisins.
 * Le chemin ambre relie quatre nœuds (le parcours, saut par saut) et un paquet le parcourt.
 * - three.js est chargé à la demande, seulement côté client ;
 * - les couleurs viennent des variables CSS et suivent le thème clair / sombre ;
 * - la scène s'arrête hors écran, onglet caché, ou si l'utilisateur réduit les animations
 *   (une image fixe est alors rendue) ;
 * - sans WebGL, rien ne s'affiche : le bloc traceroute posé par-dessus suffit.
 */
export function NetworkScene({ label, className = "" }: { label: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    // three.js (~150 ko) ne se télécharge que lorsque la scène approche de l'écran.
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      start();
    }, { rootMargin: "600px 0px" });
    near.observe(el);

    const start = () => import("three").then(THREE => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 8.4);
      const world = new THREE.Group();
      world.rotation.x = 0.18;
      world.position.set(0, 0.1, 0);
      scene.add(world);

      // Nœuds : sphère de Fibonacci, rayon légèrement irrégulier (graine fixe : même dessin à chaque visite).
      const R = 2.4;
      const N = 120;
      let seed = 11;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const points: InstanceType<typeof THREE.Vector3>[] = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - ((i + 0.5) / N) * 2;
        const ring = Math.sqrt(1 - y * y);
        const angle = i * 2.399963;
        const k = R * (0.84 + rand() * 0.28);
        points.push(new THREE.Vector3(Math.cos(angle) * ring * k, y * k, Math.sin(angle) * ring * k));
      }

      // Liens : chaque nœud vers ses trois plus proches voisins.
      const segments: number[] = [];
      const seen = new Set<string>();
      points.forEach((p, i) => {
        points
          .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
          .filter(item => item.j !== i)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3)
          .forEach(({ j }) => {
            const key = i < j ? `${i}-${j}` : `${j}-${i}`;
            if (seen.has(key)) return;
            seen.add(key);
            segments.push(p.x, p.y, p.z, points[j].x, points[j].y, points[j].z);
          });
      });
      const edgeGeometry = new THREE.BufferGeometry();
      edgeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(segments, 3));
      const edgeMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0 });
      world.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));

      const nodeGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const nodeMaterial = new THREE.PointsMaterial({ size: 0.06, sizeAttenuation: true });
      world.add(new THREE.Points(nodeGeometry, nodeMaterial));

      // Le parcours : quatre sauts sur la face visible, reliés par des arcs qui sortent de la sphère.
      const targets = [[-1.6, -0.9, 1.5], [-0.6, 0.5, 2.1], [0.6, 1.2, 1.8], [1.5, -0.2, 1.6]];
      const hops = targets.map(([x, y, z]) => {
        const dir = new THREE.Vector3(x, y, z).normalize().multiplyScalar(R);
        return points.reduce((best, p) => (p.distanceToSquared(dir) < best.distanceToSquared(dir) ? p : best), points[0]);
      });
      const path: InstanceType<typeof THREE.Vector3>[] = [];
      hops.forEach((hop, index) => {
        path.push(hop);
        const next = hops[index + 1];
        if (next) path.push(hop.clone().add(next).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.2));
      });
      const curve = new THREE.CatmullRomCurve3(path, false, "centripetal");
      const routeGeometry = new THREE.TubeGeometry(curve, 320, 0.014, 6, false);
      const routeMaterial = new THREE.MeshBasicMaterial();
      world.add(new THREE.Mesh(routeGeometry, routeMaterial));

      const hopGeometry = new THREE.SphereGeometry(0.08, 20, 16);
      const lastMaterial = new THREE.MeshBasicMaterial();
      const satelliteMaterial = new THREE.MeshBasicMaterial();
      hops.forEach((hop, index) => {
        const marker = new THREE.Mesh(hopGeometry, index === hops.length - 1 ? lastMaterial : routeMaterial);
        marker.position.copy(hop);
        world.add(marker);
      });
      // Halo du dernier saut (« votre équipe ? ») : un anneau qui pulse.
      const ringGeometry = new THREE.RingGeometry(0.13, 0.155, 40);
      const ringMaterial = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.copy(hops[hops.length - 1]);
      ring.lookAt(hops[hops.length - 1].clone().multiplyScalar(2));
      world.add(ring);
      // Trois paquets qui voyagent sur le chemin, décalés d'un tiers.
      const packetGeometry = new THREE.SphereGeometry(0.055, 16, 12);
      const packets = [0, 1, 2].map(() => {
        const mesh = new THREE.Mesh(packetGeometry, lastMaterial);
        world.add(mesh);
        return mesh;
      });

      // Deux orbites inclinées autour de la sphère, chacune avec ses satellites.
      const orbitMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 });
      const satelliteGeometry = new THREE.SphereGeometry(0.045, 12, 10);
      const orbits = [
        { radius: R * 1.42, tilt: [1.15, 0.2, 0.35], speed: 0.32, count: 3 },
        { radius: R * 1.62, tilt: [1.45, -0.5, -0.2], speed: -0.2, count: 2 },
      ].map(({ radius, tilt, speed, count }) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(tilt[0], tilt[1], tilt[2]);
        const circle = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(128).map(p => new THREE.Vector3(p.x, p.y, 0));
        pivot.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(circle), orbitMaterial));
        const spinner = new THREE.Group();
        for (let i = 0; i < count; i++) {
          const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
          const angle = (i / count) * Math.PI * 2;
          satellite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
          spinner.add(satellite);
        }
        pivot.add(spinner);
        world.add(pivot);
        return { spinner, speed };
      });

      const readColors = () => {
        const css = getComputedStyle(document.documentElement);
        const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
        edgeMaterial.color.set(color("--ink-3", "#595959"));
        nodeMaterial.color.set(color("--ink", "#0a0a0a"));
        routeMaterial.color.set(color("--accent", "#f2a93b"));
        lastMaterial.color.set(color("--ok", "#7dd3a8"));
        ringMaterial.color.set(color("--ok", "#7dd3a8"));
        orbitMaterial.color.set(color("--ink", "#0a0a0a"));
        satelliteMaterial.color.set(color("--accent", "#1f3bff"));
      };
      readColors();

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let visible = false;
      let frame = 0;
      let pointerX = 0;
      let pointerY = 0;
      let lookX = 0;
      let lookY = 0;
      const start = performance.now();
      let baseZ = 9.6;
      // L'intro (zoom, liens qui apparaissent, chemin qui se trace) démarre quand le splash se replie.
      let introStart = 0;
      const routeCount = routeGeometry.index ? routeGeometry.index.count : 0;
      const ease = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);

      const draw = (time: number) => {
        const t = (time - start) / 1000;
        const still = motion.matches;
        if (!introStart && visible && document.documentElement.dataset.splash) introStart = time + (document.documentElement.dataset.splash === "done" ? 250 : 0);
        const intro = still ? 99 : introStart ? (time - introStart) / 1000 : -1;
        const zoom = ease(intro / 2);
        camera.position.z = baseZ + (1 - zoom) * 16;
        edgeMaterial.opacity = 0.45 * ease(intro / 1.6);
        orbitMaterial.opacity = 0.35 * ease((intro - 0.8) / 1.2);
        routeGeometry.setDrawRange(0, Math.floor(routeCount * ease((intro - 0.7) / 1.5) / 3) * 3);
        lookX += (pointerX - lookX) * 0.05;
        lookY += (pointerY - lookY) * 0.05;
        // Balancement plutôt qu'une rotation complète : le parcours reste face au visiteur.
        world.rotation.y = (still ? 0 : Math.sin(t * 0.3) * 0.6 + (1 - zoom) * -2.4) + lookX * 0.8;
        world.rotation.x = 0.18 + lookY * 0.45;
        nodeMaterial.size = still ? 0.06 : 0.06 + Math.sin(t * 2.2) * 0.012;
        const routeShown = intro > 2.2;
        packets.forEach((mesh, index) => {
          mesh.visible = routeShown;
          mesh.position.copy(curve.getPointAt(still ? 0.62 : (t * 0.16 + index / 3) % 1));
        });
        orbits.forEach(({ spinner, speed }) => { spinner.rotation.z = still ? 0 : t * speed; });
        const pulse = still ? 1 : 1 + ((t * 0.8) % 1) * 1.6;
        ring.scale.setScalar(pulse);
        ringMaterial.opacity = still ? 0.9 : 1 - ((t * 0.8) % 1);
        renderer.render(scene, camera);
      };

      const loop = (time: number) => {
        frame = 0;
        draw(time);
        schedule();
      };
      const schedule = () => {
        if (!frame && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(loop);
      };
      const redraw = () => {
        if (!frame) draw(performance.now());
        schedule();
      };

      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // Sur un écran étroit, la caméra recule pour que la sphère tienne en entier.
        baseZ = width / height < 0.9 ? 12.5 : 10.2;
        camera.updateProjectionMatrix();
        redraw();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(el);

      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      });
      intersection.observe(el);

      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointerX = event.clientX / window.innerWidth - 0.5;
        pointerY = event.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", schedule);
      motion.addEventListener("change", redraw);

      // Le thème change : nouvelles couleurs.
      const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
      const onTheme = () => { readColors(); redraw(); };
      const themeObserver = new MutationObserver(onTheme);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      themeMedia.addEventListener("change", onTheme);

      resize();

      cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        intersection.disconnect();
        themeObserver.disconnect();
        themeMedia.removeEventListener("change", onTheme);
        motion.removeEventListener("change", redraw);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", schedule);
        scene.traverse(object => {
          const mesh = object as InstanceType<typeof THREE.Mesh>;
          mesh.geometry?.dispose();
        });
        [edgeMaterial, nodeMaterial, routeMaterial, lastMaterial, ringMaterial, orbitMaterial, satelliteMaterial].forEach(material => material.dispose());
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  return <div ref={host} role="img" aria-label={label} className={className} />;
}
