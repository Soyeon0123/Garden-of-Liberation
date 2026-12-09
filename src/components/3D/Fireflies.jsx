import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PROPS } from './gardenLayout'

// ─────────────────────────────────────────────────────────────
// Fireflies — 진엔딩 { fx: 'fireflies' }
//   ① 연못(미선나무 아래)에서 반딧불이 피어올라 나무 주위를 맴돌고
//   ② 하나둘 이름표로 모여들어 스며들면 (이 순간 이름표가 환하게 빛남 → GardenProps)
//   ③ 그 뒤로는 일부가 나무 주위를 은은하게 떠다님 (진엔딩 대화 동안 계속)
//
//   play : 신호 번호 (App 의 fx.fireflies). null 이면 안 보임, 번호가 바뀌면 처음부터
//   시간표(초)는 아래 FIREFLY_TIMING — true.js 의 { wait } 와 맞춰 두었어요
// ─────────────────────────────────────────────────────────────

export const FIREFLY_TIMING = {
  rise:      3.0,   // 연못에서 나무 주위로 떠오르는 시간
  riseDelay: 0.9,   // 하나씩 늦게 출발하는 최대 시간
  gather:    3.4,   // 이 시각부터 이름표로 모이기 시작
  gatherDur: 2.0,   // 이름표까지 날아가는 시간
  gatherDelay: 0.6, // 모이기 시작하는 최대 엇갈림
  ambient:   6.4,   // 이 시각부터 나무 주위에 은은하게 다시 나타남
}
// 이름표가 가장 밝게 빛나는 시각 (대부분이 도착하는 순간)
export const FIREFLY_ABSORB_AT = FIREFLY_TIMING.gather + FIREFLY_TIMING.gatherDur + 0.2

const COUNT         = 70          // 반딧불 수
const AMBIENT_SHARE = 0.45        // ③ 에서 다시 나타나는 비율
const SIZE          = 1.4         // 크기 (3D 단위, 멀수록 작게 보임)
const COLOR         = new THREE.Color('#ffd27a').multiplyScalar(1.6)   // 1 보다 크면 Bloom 으로 더 번짐
const POND_Y        = 0           // 반딧불이 피어오르는 높이 (연못 수면)

const TREE = PROPS.miseonNamu.position
const TAG  = PROPS.nameTag.position

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeIn  = (t) => t * t * t
const smooth  = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t) }

// 동그랗게 번지는 빛 점 텍스처 (그림 파일 없이 만듦)
function makeGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0,    'rgba(255,255,255,1)')
  grd.addColorStop(0.25, 'rgba(255,255,255,0.75)')
  grd.addColorStop(1,    'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const around = (center, rMin, rMax, yMin, yMax) => {
  const a = Math.random() * Math.PI * 2
  const r = rMin + Math.random() * (rMax - rMin)
  return [center[0] + Math.cos(a) * r, yMin + Math.random() * (yMax - yMin), center[2] + Math.sin(a) * r]
}

export default function Fireflies({ play = null }) {
  const pointsRef = useRef()
  const start = useRef({ play: null, t0: 0 })

  const texture = useMemo(() => makeGlowTexture(), [])

  const flies = useMemo(() => Array.from({ length: COUNT }, () => ({
    spawn:   around(TREE, 4, 26, POND_Y, POND_Y + 2),
    hover:   around(TREE, 6, 26, TREE[1] - 8, TREE[1] + 16),
    tagJit:  [(Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3],
    home:    around(TREE, 8, 34, TREE[1] - 10, TREE[1] + 18),
    ambient: Math.random() < AMBIENT_SHARE,
    riseDelay:   Math.random() * FIREFLY_TIMING.riseDelay,
    gatherDelay: Math.random() * FIREFLY_TIMING.gatherDelay,
    ambientIn:   Math.random() * 2.5,
    ph:  Math.random() * Math.PI * 2,
    fs:  2 + Math.random() * 4,           // 깜빡임 속도
    ds:  0.15 + Math.random() * 0.25,     // 떠다니는 속도
  })), [])

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3).setUsage(THREE.DynamicDrawUsage))
    // 색 + 투명도(RGBA). 밝기는 색을 어둡게 하지 않고 투명도로만 조절해요
    //   (색을 어둡게 하면 3D 가 없는 투명한 배경 위에서 검은 점으로 보여요)
    g.setAttribute('color',    new THREE.BufferAttribute(new Float32Array(COUNT * 4), 4).setUsage(THREE.DynamicDrawUsage))
    return g
  }, [])

  useFrame((state) => {
    if (play == null || !pointsRef.current) return
    const now = state.clock.elapsedTime
    if (start.current.play !== play) start.current = { play, t0: now }
    const t = now - start.current.t0
    const T = FIREFLY_TIMING
    const pos = geometry.attributes.position.array
    const col = geometry.attributes.color.array

    for (let i = 0; i < COUNT; i++) {
      const f = flies[i]
      const flicker = 0.7 + 0.3 * Math.sin(now * f.fs + f.ph)
      const wob = [Math.sin(now * 0.9 + f.ph) * 1.2, Math.sin(now * 1.3 + f.ph * 2) * 0.8, Math.cos(now * 0.8 + f.ph) * 1.2]
      let x, y, z, b

      const gStart = T.gather + f.gatherDelay
      if (t < gStart) {
        // ① 떠오름 → 맴돎
        const p = easeOut(clamp01((t - f.riseDelay) / T.rise))
        x = f.spawn[0] + (f.hover[0] - f.spawn[0]) * p + wob[0] * p
        y = f.spawn[1] + (f.hover[1] - f.spawn[1]) * p + wob[1] * p
        z = f.spawn[2] + (f.hover[2] - f.spawn[2]) * p + wob[2] * p
        b = smooth(f.riseDelay, f.riseDelay + 0.8, t)
      } else if (t < T.ambient) {
        // ② 이름표로 모여 스며듦
        const q = easeIn(clamp01((t - gStart) / T.gatherDur))
        const hx = f.hover[0] + wob[0], hy = f.hover[1] + wob[1], hz = f.hover[2] + wob[2]
        x = hx + (TAG[0] + f.tagJit[0] - hx) * q
        y = hy + (TAG[1] + f.tagJit[1] - hy) * q
        z = hz + (TAG[2] + f.tagJit[2] - hz) * q
        b = 1 - smooth(0.8, 1, q)
      } else {
        // ③ 나무 주위를 은은하게
        const a = t - T.ambient - f.ambientIn
        const d = now * f.ds
        x = f.home[0] + Math.sin(d + f.ph) * 4
        y = f.home[1] + Math.sin(d * 1.4 + f.ph) * 2
        z = f.home[2] + Math.cos(d * 0.9 + f.ph) * 4
        b = f.ambient ? smooth(0, 2, a) * 0.8 : 0
      }

      b *= flicker
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
      col[i * 4] = COLOR.r; col[i * 4 + 1] = COLOR.g; col[i * 4 + 2] = COLOR.b; col[i * 4 + 3] = clamp01(b)
    }
    geometry.attributes.position.needsUpdate = true
    geometry.attributes.color.needsUpdate = true
  })

  if (play == null) return null

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={texture}
        size={SIZE}
        sizeAttenuation
        vertexColors
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}
