/**
 * The knowledge graph — a slow-drifting three.js network.
 *
 * Five labelled clusters orbit a central hub. Selecting a menu item pulls the
 * matching cluster into focus: its nodes brighten, its edges firm up, and the
 * rest of the graph recedes. The whole assembly turns almost imperceptibly so
 * the scene keeps a sense of depth without competing with the interface.
 */

import * as THREE from 'three';

/* ---------------------------------------------------------
   Layout
   --------------------------------------------------------- */

const CLUSTERS = [
  {
    key: 'projects',
    color: 0x5fd4e8,
    center: new THREE.Vector3(-3.8, 1.55, 0.9),
    spread: 1.62,
    count: 34,
  },
  {
    key: 'about',
    color: 0x9a8cf0,
    center: new THREE.Vector3(3.4, 2.35, -0.9),
    spread: 1.5,
    count: 28,
  },
  {
    key: 'skills',
    color: 0x6ee7b7,
    center: new THREE.Vector3(3.95, -1.95, 0.85),
    spread: 1.55,
    count: 30,
  },
  {
    key: 'contact',
    color: 0xf2c879,
    center: new THREE.Vector3(-3.35, -2.35, -0.8),
    spread: 1.35,
    count: 24,
  },
  {
    key: 'resume',
    color: 0xf0828f,
    center: new THREE.Vector3(0.15, 4.05, 1.7),
    spread: 1.25,
    count: 22,
  },
];

const HUB_INDEX = CLUSTERS.length;
const HUB_COLOR = 0xbfe9f4;
const FOCUS_INDEX = {
  home: -1,
  projects: 0,
  project: 0,
  about: 1,
  skills: 2,
  contact: 3,
  resume: 4,
};

/* ---------------------------------------------------------
   Shaders
   --------------------------------------------------------- */

const nodeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uFocus;

  attribute float aSize;
  attribute float aPhase;
  attribute float aCluster;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vFocus;

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.24 + aPhase) * 0.09;
    p.y += cos(uTime * 0.19 + aPhase * 1.31) * 0.09;
    p.z += sin(uTime * 0.16 + aPhase * 0.73) * 0.09;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = max(-mv.z, 0.1);
    float d = aCluster - uFocus;
    float focus = (uFocus < -0.5) ? 1.0 : exp(-d * d * 1.9);

    // Keep the central hub dimly present while a cluster is selected.
    if (uFocus > -0.5 && aCluster > 4.5) focus = max(focus, 0.3);

    gl_PointSize = aSize * uPixelRatio * (26.0 / dist) * (0.72 + focus * 0.62);
    gl_PointSize = clamp(gl_PointSize, 1.0, 46.0);

    vColor = aColor;
    vFocus = focus;
  }
`;

const nodeFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vFocus;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 3.0);

    if (glow < 0.012) discard;

    vec3 color = vColor * (0.72 + vFocus * 0.55);
    float alpha = glow * (0.24 + vFocus * 0.76);

    gl_FragColor = vec4(color, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ---------------------------------------------------------
   Helpers
   --------------------------------------------------------- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function damp(current, target, lambda, delta) {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

function randomDirection(rand) {
  const z = rand() * 2 - 1;
  const angle = rand() * Math.PI * 2;
  const radius = Math.sqrt(Math.max(0, 1 - z * z));
  return new THREE.Vector3(Math.cos(angle) * radius, z, Math.sin(angle) * radius);
}

/* ---------------------------------------------------------
   Scene
   --------------------------------------------------------- */

export class GraphScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.mode = 'home';
    this.focusKey = 'home';
    this.focusTarget = -1;
    this.focusValue = -1;
    this.elapsed = 0;
    this.running = false;
    this.disposed = false;
    this.raf = null;
    this.resizeRaf = null;

    this.pointer = new THREE.Vector2();
    this.pointerTarget = new THREE.Vector2();

    this.targetOffset = new THREE.Vector3();
    this.targetScale = 1;
    this.targetZ = 19;
    this.cameraLook = new THREE.Vector3(0, 0.25, 0);
    this.focusLook = new THREE.Vector3();

    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x04060a, 0.019);

    this.camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );

    this.graph = new THREE.Group();
    this.scene.add(this.graph);

    this.clusterLines = [];
    this.bridgeLines = [];
    this.hubLine = null;

    this._disposables = [];

    this._buildNodes();
    this._buildEdges();
    this._buildCore();
    this._buildDust();
    this._buildGrid();

    this._updateLayoutTargets();
    this.graph.position.copy(this.targetOffset);
    this.graph.scale.setScalar(this.targetScale);
    this.camera.position.set(0, 0.6, this.targetZ);
    this.camera.lookAt(this.cameraLook);

    this._bindEvents();

    this.renderer.render(this.scene, this.camera);
  }

  /* ---------------- Build ---------------- */

  _track(object) {
    this._disposables.push(object);
    return object;
  }

  _buildNodes() {
    const rand = mulberry32(20260214);
    const positions = [];
    const colors = [];
    const sizes = [];
    const phases = [];
    const clusters = [];

    this.nodeGroups = [];

    const pushNode = (position, color, size, cluster) => {
      positions.push(position.x, position.y, position.z);
      colors.push(color.r, color.g, color.b);
      sizes.push(size);
      phases.push(rand() * Math.PI * 2);
      clusters.push(cluster);
    };

    // Orbiting clusters
    CLUSTERS.forEach((cluster, clusterIndex) => {
      const base = new THREE.Color(cluster.color);
      const nodes = [];

      for (let i = 0; i < cluster.count; i++) {
        const isCore = i === 0;
        const dir = randomDirection(rand);
        const radius = isCore
          ? 0
          : cluster.spread * (0.28 + 0.72 * Math.cbrt(rand()));

        const position = dir.multiplyScalar(radius).add(cluster.center);
        position.y += (rand() - 0.5) * 0.18;

        const tint = base.clone().lerp(new THREE.Color(0xffffff), isCore ? 0.6 : 0.12 + rand() * 0.32);
        const size = isCore ? 5.2 : 1.25 + rand() * 2.1;

        nodes.push(position);
        pushNode(position, tint, size, clusterIndex);
      }

      this.nodeGroups.push(nodes);
    });

    // Central hub
    const hubNodes = [];
    const hubBase = new THREE.Color(HUB_COLOR);

    for (let i = 0; i < 46; i++) {
      const dir = randomDirection(rand);
      const radius = 0.35 + 1.75 * Math.cbrt(rand());
      const position = dir.multiplyScalar(radius);
      position.y *= 0.78;

      const tint = hubBase.clone().lerp(new THREE.Color(0x5fd4e8), rand() * 0.5);
      const size = i === 0 ? 6.4 : 1.1 + rand() * 1.9;

      hubNodes.push(position);
      pushNode(position, tint, size, HUB_INDEX);
    }

    this.nodeGroups.push(hubNodes);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    geometry.setAttribute('aCluster', new THREE.Float32BufferAttribute(clusters, 1));

    this.nodeUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: this.dpr },
      uFocus: { value: -1 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: this.nodeUniforms,
      vertexShader: nodeVertex,
      fragmentShader: nodeFragment,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    this.graph.add(points);

    this.nodes = { geometry, material, points };
    this._track(geometry);
    this._track(material);
  }

  _buildEdges() {
    const rand = mulberry32(77103);

    // Intra-cluster connections
    CLUSTERS.forEach((cluster, clusterIndex) => {
      const nodes = this.nodeGroups[clusterIndex];
      const positions = [];
      const seen = new Set();

      const addEdge = (a, b) => {
        const key = a < b ? `${a}:${b}` : `${b}:${a}`;
        if (seen.has(key)) return;
        seen.add(key);

        const pa = nodes[a];
        const pb = nodes[b];
        if (pa.distanceTo(pb) > 3.6) return;

        positions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      };

      for (let i = 1; i < nodes.length; i++) {
        const nearest = [];

        for (let j = 1; j < nodes.length; j++) {
          if (j === i) continue;
          nearest.push({ index: j, distance: nodes[i].distanceTo(nodes[j]) });
        }

        nearest.sort((a, b) => a.distance - b.distance);
        const links = 1 + Math.floor(rand() * 2);
        for (let k = 0; k < links && k < nearest.length; k++) {
          addEdge(i, nearest[k].index);
        }
      }

      // Anchor the cluster core to a few satellites.
      for (let i = 1; i < Math.min(nodes.length, 6); i++) {
        addEdge(0, i);
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

      const material = new THREE.LineBasicMaterial({
        color: cluster.color,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: true,
      });

      const lines = new THREE.LineSegments(geometry, material);
      lines.frustumCulled = false;
      this.graph.add(lines);

      this.clusterLines.push(lines);
      this._track(geometry);
      this._track(material);
    });

    // Hub mesh
    const hubNodes = this.nodeGroups[HUB_INDEX];
    const hubPositions = [];
    const hubSeen = new Set();

    for (let i = 1; i < hubNodes.length; i++) {
      const nearest = [];

      for (let j = 1; j < hubNodes.length; j++) {
        if (j === i) continue;
        nearest.push({ index: j, distance: hubNodes[i].distanceTo(hubNodes[j]) });
      }

      nearest.sort((a, b) => a.distance - b.distance);

      for (let k = 0; k < 2 && k < nearest.length; k++) {
        const other = nearest[k].index;
        const key = i < other ? `${i}:${other}` : `${other}:${i}`;
        if (hubSeen.has(key)) continue;
        hubSeen.add(key);

        const pa = hubNodes[i];
        const pb = hubNodes[other];
        hubPositions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      }
    }

    const hubGeometry = new THREE.BufferGeometry();
    hubGeometry.setAttribute('position', new THREE.Float32BufferAttribute(hubPositions, 3));

    const hubMaterial = new THREE.LineBasicMaterial({
      color: 0x8fd8e8,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });

    const hubLines = new THREE.LineSegments(hubGeometry, hubMaterial);
    hubLines.frustumCulled = false;
    this.graph.add(hubLines);

    this.hubLine = hubLines;
    this._track(hubGeometry);
    this._track(hubMaterial);

    // Bridges between clusters and out to the hub
    const bridgePositions = [];
    const bridgePairs = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 0],
      [4, 2],
    ];

    bridgePairs.forEach(([a, b]) => {
      const from = this.nodeGroups[a][0];
      const to = this.nodeGroups[b][0];
      bridgePositions.push(from.x, from.y, from.z, to.x, to.y, to.z);
    });

    CLUSTERS.forEach((_, clusterIndex) => {
      const from = this.nodeGroups[clusterIndex][0];
      const to = hubNodes[0];
      bridgePositions.push(from.x, from.y, from.z, to.x, to.y, to.z);
    });

    const bridgeGeometry = new THREE.BufferGeometry();
    bridgeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(bridgePositions, 3));

    const bridgeMaterial = new THREE.LineBasicMaterial({
      color: 0x9fb9cf,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });

    const bridgeLines = new THREE.LineSegments(bridgeGeometry, bridgeMaterial);
    bridgeLines.frustumCulled = false;
    this.graph.add(bridgeLines);

    this.bridgeLines.push(bridgeLines);
    this._track(bridgeGeometry);
    this._track(bridgeMaterial);
  }

  _buildCore() {
    const coreGeometry = new THREE.IcosahedronGeometry(0.95, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0x5fd4e8,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });

    this.core = new THREE.Mesh(coreGeometry, coreMaterial);
    this.graph.add(this.core);
    this._track(coreGeometry);
    this._track(coreMaterial);

    const shellGeometry = new THREE.IcosahedronGeometry(1.55, 1);
    const shellMaterial = new THREE.MeshBasicMaterial({
      color: 0x9a8cf0,
      wireframe: true,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });

    this.shell = new THREE.Mesh(shellGeometry, shellMaterial);
    this.graph.add(this.shell);
    this._track(shellGeometry);
    this._track(shellMaterial);

    const ringMaterialA = new THREE.MeshBasicMaterial({
      color: 0x5fd4e8,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });
    const ringGeometryA = new THREE.TorusGeometry(2.65, 0.0075, 3, 180);
    this.ringA = new THREE.Mesh(ringGeometryA, ringMaterialA);
    this.ringA.rotation.set(1.16, 0.3, 0.2);
    this.graph.add(this.ringA);
    this._track(ringGeometryA);
    this._track(ringMaterialA);

    const ringMaterialB = new THREE.MeshBasicMaterial({
      color: 0x9a8cf0,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });
    const ringGeometryB = new THREE.TorusGeometry(3.35, 0.006, 3, 200);
    this.ringB = new THREE.Mesh(ringGeometryB, ringMaterialB);
    this.ringB.rotation.set(-0.72, 0.5, -0.35);
    this.graph.add(this.ringB);
    this._track(ringGeometryB);
    this._track(ringMaterialB);
  }

  _buildDust() {
    const rand = mulberry32(4310);
    const count = 520;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 46;
      positions[i * 3 + 1] = (rand() - 0.5) * 26;
      positions[i * 3 + 2] = -12 + rand() * 20;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x7fa6c0,
      size: 0.045,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
    });

    this.dust = new THREE.Points(geometry, material);
    this.dust.frustumCulled = false;
    this.scene.add(this.dust);
    this._track(geometry);
    this._track(material);
  }

  _buildGrid() {
    const grid = new THREE.GridHelper(52, 52, 0x1c4250, 0x0c1c24);
    grid.position.y = -7.4;
    grid.material.transparent = true;
    grid.material.opacity = 0.24;
    grid.material.depthWrite = false;
    grid.material.fog = true;
    this.scene.add(grid);
    this.grid = grid;
    this._track(grid.geometry);
    this._track(grid.material);
  }

  /* ---------------- Layout / input ---------------- */

  _updateLayoutTargets() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const panel = this.mode === 'panel';

    let x = 0;
    let y = 0.2;
    let scale = 1;
    let z = 19.2;

    if (width <= 900 && height < 520 && width > height) {
      // Short landscape phones: keep the graph beside the compact menu.
      x = 3.8;
      y = 0.15;
      scale = 0.55;
      z = 19.6;
    } else if (width <= 600) {
      x = 0;
      y = panel ? 1.1 : 3.9;
      scale = panel ? 0.56 : 0.5;
      z = 20.2;
    } else if (width <= 900) {
      const compact = height <= 820;

      x = 0;
      y = panel ? 1.2 : compact ? 3.5 : 3.7;
      scale = panel ? 0.7 : compact ? 0.55 : 0.58;
      z = 20;
    } else if (width <= 1100) {
      x = panel ? 0.6 : 5.5;
      y = 0.2;
      scale = panel ? 0.86 : 0.76;
      z = 19.4;
    } else {
      x = panel ? 1.05 : 5.35;
      y = 0.2;
      scale = panel ? 0.98 : 0.92;
      z = panel ? 18.5 : 19.2;
    }

    this.targetOffset.set(x, y, 0);
    this.targetScale = scale;
    this.targetZ = z;
  }

  _bindEvents() {
    this._onPointerMove = (event) => {
      if (this.reducedMotion || event.pointerType === 'touch') return;
      this.pointerTarget.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1
      );
    };

    this._onResize = () => {
      if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);
      this.resizeRaf = requestAnimationFrame(() => this._resize());
    };

    this._onVisibility = () => {
      if (document.hidden) {
        this._stop();
      } else if (!this.disposed) {
        this.clock.getDelta();
        this.start();
      }
    };

    this._onContextLost = (event) => {
      event.preventDefault();
      this._stop();
      document.body.classList.remove('scene-ready');
      document.body.classList.add('scene-fallback');
    };

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
  }

  _resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(width, height, false);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    if (this.nodeUniforms) this.nodeUniforms.uPixelRatio.value = this.dpr;

    this._updateLayoutTargets();
  }

  /* ---------------- Public API ---------------- */

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this._updateLayoutTargets();
  }

  setFocus(key) {
    if (this.focusKey === key) return;
    this.focusKey = key;
    this.focusTarget = FOCUS_INDEX[key] ?? -1;
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;

    if (!this.clock) this.clock = new THREE.Clock();
    this.clock.getDelta();

    const tick = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(tick);

      const delta = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += delta;

      this._update(delta);
      this.renderer.render(this.scene, this.camera);
    };

    this.raf = requestAnimationFrame(tick);
  }

  _stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  /* ---------------- Frame ---------------- */

  _update(delta) {
    const motion = this.reducedMotion ? 0 : 1;

    // Ease the whole assembly into its responsive position.
    this.graph.position.x = damp(this.graph.position.x, this.targetOffset.x, 3.2, delta);
    this.graph.position.y = damp(this.graph.position.y, this.targetOffset.y, 3.2, delta);
    this.graph.position.z = damp(this.graph.position.z, this.targetOffset.z, 3.2, delta);

    const scale = damp(this.graph.scale.x, this.targetScale, 3.2, delta);
    this.graph.scale.setScalar(scale);

    // Almost-still orbit. Enough to catch the light, not enough to distract.
    if (motion) {
      this.graph.rotation.y += delta * 0.026;
      this.graph.rotation.x = Math.sin(this.elapsed * 0.11) * 0.055;
    }

    // Focus crossfade for nodes and edges.
    this.focusValue = damp(this.focusValue, this.focusTarget, 6.5, delta);
    this.nodeUniforms.uFocus.value = this.focusValue;
    this.nodeUniforms.uTime.value = this.reducedMotion ? 0 : this.elapsed;

    this.clusterLines.forEach((line, index) => {
      const target = this.focusTarget < 0
        ? 0.2
        : index === this.focusTarget
          ? 0.52
          : 0.045;
      line.material.opacity = damp(line.material.opacity, target, 5.5, delta);
    });

    if (this.hubLine) {
      const target = this.focusTarget < 0 ? 0.14 : 0.09;
      this.hubLine.material.opacity = damp(this.hubLine.material.opacity, target, 5.5, delta);
    }

    this.bridgeLines.forEach((line) => {
      const target = this.focusTarget < 0 ? 0.1 : 0.05;
      line.material.opacity = damp(line.material.opacity, target, 5.5, delta);
    });

    // Camera: responsive dolly, pointer parallax, and a soft lean toward focus.
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-delta * 3.4));

    const px = motion ? this.pointer.x * 0.6 : 0;
    const py = motion ? this.pointer.y * 0.34 : 0;
    const driftY = motion ? Math.sin(this.elapsed * 0.13) * 0.07 : 0;
    const driftX = motion ? Math.sin(this.elapsed * 0.09 + 1.4) * 0.05 : 0;

    const zTarget = this.targetZ - (this.focusTarget >= 0 ? 0.45 : 0);
    this.camera.position.z = damp(this.camera.position.z, zTarget, 3, delta);
    this.camera.position.x = px + driftX;
    this.camera.position.y = 0.6 - py + driftY;

    this.focusLook.set(0, 0.25, 0);

    if (this.focusTarget >= 0 && this.nodeGroups[this.focusTarget]) {
      this.graph.updateMatrixWorld();
      const target = this.nodeGroups[this.focusTarget][0]
        .clone()
        .applyMatrix4(this.graph.matrixWorld);
      this.focusLook.x += target.x * 0.1;
      this.focusLook.y += target.y * 0.07;
    }

    this.cameraLook.x = damp(this.cameraLook.x, this.focusLook.x + px * 0.12, 3, delta);
    this.cameraLook.y = damp(this.cameraLook.y, this.focusLook.y - py * 0.14, 3, delta);
    this.camera.lookAt(this.cameraLook);

    // Core furniture keeps its own lazy spin.
    if (motion) {
      this.core.rotation.y += delta * 0.16;
      this.core.rotation.x += delta * 0.05;
      this.shell.rotation.y -= delta * 0.09;
      this.shell.rotation.z += delta * 0.04;
      this.ringA.rotation.z += delta * 0.05;
      this.ringB.rotation.z -= delta * 0.035;
      this.dust.rotation.y += delta * 0.008;
    }
  }

  /* ---------------- Cleanup ---------------- */

  dispose() {
    this.disposed = true;
    this._stop();

    if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);

    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);

    for (const item of this._disposables) {
      item.dispose?.();
    }

    this.renderer.dispose();
  }
}
