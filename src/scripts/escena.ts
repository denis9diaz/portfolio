import {
  BackSide, BoxGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Vector2, Vector3, VSMShadowMap, WebGLRenderer,
} from 'three';

const LUZ = new Vector3(-2.5, 3.9, 7);

/** Perfil de revolución con las esquinas redondeadas. Cada punto es [radio, altura, redondeo]. */
function torno(puntos: [number, number, number?][]) {
  const perfil: Vector2[] = [];
  puntos.forEach(([x, y, r = 0], i) => {
    const p = new Vector2(x, y);
    const antes = puntos[i - 1];
    const despues = puntos[i + 1];
    if (!r || !antes || !despues) return void perfil.push(p);
    const a = new Vector2(antes[0], antes[1]).sub(p).setLength(r).add(p);
    const b = new Vector2(despues[0], despues[1]).sub(p).setLength(r).add(p);
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      perfil.push(new Vector2(
        (1 - t) ** 2 * a.x + 2 * t * (1 - t) * p.x + t * t * b.x,
        (1 - t) ** 2 * a.y + 2 * t * (1 - t) * p.y + t * t * b.y,
      ));
    }
  });
  return new LatheGeometry(perfil, 96);
}

/** Cúpula achatada con falda recta. */
function cupula(radio: number, alto: number, falda: number) {
  const perfil = [new Vector2(radio, -falda)];
  for (let k = 0; k <= 32; k++) {
    const a = (k / 32) * (Math.PI / 2);
    // Superelipse: más llena que una esfera, como las setas de recreativa.
    perfil.push(new Vector2(radio * Math.cos(a) ** 0.8, alto * Math.sin(a) ** 0.9));
  }
  return new LatheGeometry(perfil, 96);
}

export function crearEscena(canvas: HTMLCanvasElement | OffscreenCanvas, exigirGrafica = true) {
  const render = new WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: exigirGrafica });
  render.toneMapping = NeutralToneMapping;
  render.shadowMap.enabled = true;
  render.shadowMap.type = VSMShadowMap;

  const escena = new Scene();
  const camara = new PerspectiveCamera(30, 1, 1, 30);
  camara.position.z = 10;

  // El reflejo sale del mismo sitio que la luz: un único panel de estudio en una sala gris.
  const sala = new Scene();
  sala.add(new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: 0x8b939a, side: BackSide })));
  const panel = new Mesh(new PlaneGeometry(6, 4), new MeshBasicMaterial({ color: 0xffffff }));
  panel.material.color.multiplyScalar(14);
  panel.position.copy(LUZ);
  panel.lookAt(0, 0, 0);
  sala.add(panel);
  const pmrem = new PMREMGenerator(render);
  escena.environment = pmrem.fromScene(sala, 0.02).texture;
  escena.environmentIntensity = 0.62;
  pmrem.dispose();

  const luz = new DirectionalLight(0xffffff, 2.1);
  luz.position.copy(LUZ);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  luz.shadow.radius = 14;
  luz.shadow.blurSamples = 24;
  luz.shadow.bias = -0.0005;
  luz.shadow.normalBias = 0.03;
  Object.assign(luz.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 2, far: 16 });
  escena.add(luz);

  const pared = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.26 }));
  pared.position.z = -1.1;
  pared.receiveShadow = true;
  escena.add(pared);

  const plastico = new MeshPhysicalMaterial({ color: 0xe9ecee, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const metal = new MeshPhysicalMaterial({ color: 0xc3c9ce, metalness: 1, roughness: 0.2 });
  const rojo = new MeshPhysicalMaterial({ color: 0xd3090f, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 });

  const base = new Mesh(torno([[0, -0.62], [1.42, -0.62, 0.08], [1.5, -0.2, 0.16], [1.32, 0.04, 0.1], [1.12, 0.04]]), plastico);
  const aro = new Mesh(torno([[1.24, 0], [1.24, 0.15, 0.05], [1.06, 0.15, 0.05], [0.99, -0.3]]), metal);
  const boton = new Mesh(cupula(1.02, 0.66, 0.4), rojo);
  const conjunto = new Group();
  for (const pieza of [base, aro, boton]) {
    pieza.castShadow = pieza.receiveShadow = true;
    conjunto.add(pieza);
  }
  conjunto.rotation.set(0.92, 0, 0.1);
  escena.add(conjunto);

  const REPOSO = 0.2;
  let hundido = 0;

  return {
    medir(lado: number, densidad: number) {
      render.setPixelRatio(densidad);
      render.setSize(lado, lado, false);
    },
    /** Pinta un fotograma. `t` son los segundos de flotación; `dt`, los pasados desde el anterior. */
    pintar(t: number, dt: number, pulsado: boolean) {
      hundido += ((pulsado ? 1 : 0) - hundido) * (1 - Math.exp(-dt * (pulsado ? 38 : 16)));
      boton.position.y = REPOSO - hundido * 0.34;
      conjunto.position.set(0, 0.16 + Math.sin(t * 0.8) * 0.07, 0);
      conjunto.rotation.z = 0.1 + Math.sin(t * 0.5) * 0.02;
      render.render(escena, camara);
    },
  };
}
