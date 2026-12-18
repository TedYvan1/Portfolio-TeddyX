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

    import("three").then(THREE => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
      world.position.set(0.25, 0.45, 0);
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
      const edgeMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.7 });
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
      // Le paquet qui voyage sur le chemin.
      const packet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), lastMaterial);
      world.add(packet);

      const readColors = () => {
        const css = getComputedStyle(document.documentElement);
        const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
        edgeMaterial.color.set(color("--line-strong", "#3a3f4b"));
        nodeMaterial.color.set(color("--ink-2", "#9aa0a6"));
        routeMaterial.color.set(color("--accent", "#f2a93b"));
        lastMaterial.color.set(color("--ok", "#7dd3a8"));
        ringMaterial.color.set(color("--ok", "#7dd3a8"));
      };
      readColors();

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let visible = true;
      let frame = 0;
      let pointerX = 0;
      let pointerY = 0;
      let lookX = 0;
      let lookY = 0;
      const start = performance.now();

      const draw = (time: number) => {
        const t = (time - start) / 1000;
        const still = motion.matches;
        lookX += (pointerX - lookX) * 0.05;
        lookY += (pointerY - lookY) * 0.05;
        // Balancement plutôt qu'une rotation complète : le parcours reste face au visiteur.
        world.rotation.y = (still ? 0 : Math.sin(t * 0.16) * 0.55) + lookX * 0.6;
        world.rotation.x = 0.18 + lookY * 0.35;
        packet.position.copy(curve.getPointAt(still ? 0.62 : (t * 0.11) % 1));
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
        camera.position.z = width / height < 0.9 ? 11.5 : 9.6;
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
        [edgeMaterial, nodeMaterial, routeMaterial, lastMaterial, ringMaterial].forEach(material => material.dispose());
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={host} role="img" aria-label={label} className={className} />;
}
