import * as THREE from 'three'

// Lightweight pooled particle effects: one Points draw call, ring-buffer reuse.
// No per-frame allocation after creation.
const MAX_PARTICLES = 900

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = color;
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = min(aSize * (16.0 / -mvPosition.z), 90.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.12, d) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`

export function createEffectSystem(scene) {
  const positions = new Float32Array(MAX_PARTICLES * 3)
  const colors = new Float32Array(MAX_PARTICLES * 3)
  const sizes = new Float32Array(MAX_PARTICLES)
  const alphas = new Float32Array(MAX_PARTICLES)

  const velocities = new Float32Array(MAX_PARTICLES * 3)
  const life = new Float32Array(MAX_PARTICLES) // remaining seconds
  const maxLife = new Float32Array(MAX_PARTICLES)
  const gravity = new Float32Array(MAX_PARTICLES)
  const drag = new Float32Array(MAX_PARTICLES)
  const baseAlpha = new Float32Array(MAX_PARTICLES)
  const grow = new Float32Array(MAX_PARTICLES)

  // Park every particle far below the floor until spawned.
  for (let i = 0; i < MAX_PARTICLES; i++) positions[i * 3 + 1] = -100

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  })

  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 10
  scene.add(points)

  let cursor = 0
  const tmpColor = new THREE.Color()

  function spawnOne(x, y, z, vx, vy, vz, opts) {
    const i = cursor
    cursor = (cursor + 1) % MAX_PARTICLES
    const i3 = i * 3
    positions[i3] = x
    positions[i3 + 1] = y
    positions[i3 + 2] = z
    velocities[i3] = vx
    velocities[i3 + 1] = vy
    velocities[i3 + 2] = vz
    tmpColor.set(opts.color)
    colors[i3] = tmpColor.r
    colors[i3 + 1] = tmpColor.g
    colors[i3 + 2] = tmpColor.b
    sizes[i] = opts.size
    life[i] = opts.life
    maxLife[i] = opts.life
    gravity[i] = opts.gravity ?? 0
    drag[i] = opts.drag ?? 0
    baseAlpha[i] = opts.alpha ?? 1
    grow[i] = opts.grow ?? 0
    alphas[i] = baseAlpha[i]
  }

  // Burst of particles from a point. Direction/speed/life are randomized
  // inside the given ranges; `spreadY` biases the vertical component.
  function burst(origin, {
    count = 16,
    color = 0xffffff,
    colors: colorList = null,
    speed = 1.6,
    up = 1.2,
    life: lifeSec = 0.55,
    size = 10,
    gravity: grav = -3.5,
    drag: dragK = 1.6,
    alpha = 0.95,
    grow: growK = 0,
    flat = false,
  } = {}) {
    for (let n = 0; n < count; n++) {
      const angle = Math.random() * Math.PI * 2
      const radial = (0.25 + Math.random() * 0.75) * speed
      const vy = flat
        ? Math.random() * up * 0.35
        : (Math.random() * 2 - 0.6) * up
      spawnOne(
        origin.x + (Math.random() - 0.5) * 0.16,
        origin.y + Math.random() * 0.08,
        origin.z + (Math.random() - 0.5) * 0.16,
        Math.cos(angle) * radial,
        vy,
        Math.sin(angle) * radial,
        {
          color: colorList
            ? colorList[Math.floor(Math.random() * colorList.length)]
            : color,
          size: size * (0.6 + Math.random() * 0.8),
          life: lifeSec * (0.6 + Math.random() * 0.7),
          gravity: grav,
          drag: dragK,
          alpha,
          grow: growK,
        },
      )
    }
  }

  // Single particle with an explicit velocity (wind streaks, trails).
  function emit(origin, velocity, opts = {}) {
    spawnOne(origin.x, origin.y, origin.z, velocity.x, velocity.y, velocity.z, {
      color: 0xffffff,
      size: 7,
      life: 0.5,
      gravity: 0,
      drag: 0,
      alpha: 0.8,
      ...opts,
    })
  }

  function update(delta) {
    if (delta <= 0) return
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (life[i] <= 0) continue
      life[i] -= delta
      const i3 = i * 3
      if (life[i] <= 0) {
        alphas[i] = 0
        positions[i3 + 1] = -100
        continue
      }
      const dragFactor = Math.max(0, 1 - drag[i] * delta)
      velocities[i3] *= dragFactor
      velocities[i3 + 2] *= dragFactor
      velocities[i3 + 1] = velocities[i3 + 1] * dragFactor + gravity[i] * delta
      positions[i3] += velocities[i3] * delta
      positions[i3 + 1] += velocities[i3 + 1] * delta
      positions[i3 + 2] += velocities[i3 + 2] * delta
      if (positions[i3 + 1] < 0.02 && gravity[i] < 0) {
        positions[i3 + 1] = 0.02
        velocities[i3 + 1] = 0
      }
      sizes[i] += grow[i] * delta
      const t = life[i] / maxLife[i]
      alphas[i] = baseAlpha[i] * Math.min(1, t * 2.2)
    }
    geometry.attributes.position.needsUpdate = true
    geometry.attributes.color.needsUpdate = true
    geometry.attributes.aSize.needsUpdate = true
    geometry.attributes.aAlpha.needsUpdate = true
  }

  function clear() {
    life.fill(0)
    alphas.fill(0)
    for (let i = 0; i < MAX_PARTICLES; i++) positions[i * 3 + 1] = -100
    geometry.attributes.position.needsUpdate = true
    geometry.attributes.aAlpha.needsUpdate = true
  }

  return { burst, emit, update, clear }
}
