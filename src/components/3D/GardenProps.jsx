import { useMemo, useRef } from 'react'
import { Billboard, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ENV } from '../../story/assets'
import PlacementPicker from './PlacementPicker'
import { FIREFLY_ABSORB_AT } from './Fireflies'
import { PROPS } from './gardenLayout'

// ─────────────────────────────────────────────────────────────
// GardenProps — 연못 중앙의 미선나무 이미지, 연못 앞의 이름표 이미지
//   Scene3D 의 FlowerBillboard 와 같은 방식: 항상 카메라를 바라보는 2D 이미지
//
//   ▸ 좌표·크기는 gardenLayout.js 의 PROPS 에서 (반딧불도 같은 값을 씀)
//
//   이름표 빛 (NAMEPLATE_GLOW 에서 조절)
//     glow    : 3장 끝 { fx: 'nameplateGlow' } — 은은하게 숨 쉬듯 빛남 (이름을 고르면 꺼짐)
//     flashN  : 진엔딩 { fx: 'fireflies' } — 반딧불이 스며드는 순간 환하게, 그 뒤 은은하게 남음
// ─────────────────────────────────────────────────────────────

export { PROPS }

const NAMEPLATE_GLOW = {
  color:     '#ffdf9a',  // 빛 색
  haloScale: 2.6,        // 이름표 크기 대비 빛 번짐 크기
  brighten:  0.8,        // 이름표 그림 자체가 밝아지는 정도
  pulse:     [0.55, 0.25, 1.6],   // nameplateGlow: [기본 밝기, 숨쉬기 폭, 숨쉬기 속도]
  flash:     1.4,        // 반딧불이 스며드는 순간 최고 밝기
  afterglow: 0.35,       // 그 뒤 남는 밝기
}

// 투명도가 이 값보다 낮은 픽셀은 아예 그리지 않음 (0 ~ 1)
//   → 멀리서 볼 때 이미지 주위에 생기는 옅은 "투명막" 제거
//   가장자리가 너무 깎이면 낮추고(0.2), 막이 남으면 올리기(0.6)
const ALPHA_CUT = 0.4

function FacingImage({ src, position, size, materialRef, children }) {
  const texture = useTexture(src)
  texture.colorSpace = THREE.SRGBColorSpace   // png 색이 흐리게 바래 보이지 않도록
  const aspect = texture.image ? texture.image.width / texture.image.height : 1

  return (
    <Billboard follow position={position}>
      {children}
      <mesh>
        <planeGeometry args={[size * aspect, size]} />
        <meshBasicMaterial
          ref={materialRef}
          map={texture}
          transparent
          alphaTest={ALPHA_CUT}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </Billboard>
  )
}

// 이름표 뒤로 번지는 빛 텍스처 (그림 파일 없이 만듦)
function makeHaloTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0,   'rgba(255,255,255,0.9)')
  grd.addColorStop(0.4, 'rgba(255,255,255,0.35)')
  grd.addColorStop(1,   'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function NameTag({ glow, flashN }) {
  const { position, size } = PROPS.nameTag
  const tagMat  = useRef()
  const haloRef = useRef()
  const level   = useRef(0)
  const flash   = useRef({ n: null, t0: 0 })
  const haloTex = useMemo(() => makeHaloTexture(), [])
  const G = NAMEPLATE_GLOW

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime
    if (flashN != null && flash.current.n !== flashN) flash.current = { n: flashN, t0: now }

    // 목표 밝기
    let target = glow ? G.pulse[0] + G.pulse[1] * Math.sin(now * G.pulse[2]) : 0
    if (flash.current.n != null) {
      const dt = now - flash.current.t0 - FIREFLY_ABSORB_AT
      const f = dt < -1.5 ? 0
              : dt < 0    ? ((dt + 1.5) / 1.5) * 0.6                         // 반딧불이 다가오며 차오름
              :              G.afterglow + (G.flash - G.afterglow) * Math.exp(-dt * 1.2)   // 확 빛났다가 은은하게
      target = Math.max(target, f)
    }
    level.current += (target - level.current) * Math.min(1, delta * 4)
    const L = level.current

    if (tagMat.current) tagMat.current.color.setScalar(1 + L * G.brighten)
    if (haloRef.current) {
      haloRef.current.visible = L > 0.01
      haloRef.current.material.opacity = Math.min(1, L * 0.7)
      haloRef.current.scale.setScalar(1 + L * 0.25 + 0.04 * Math.sin(now * 2.2))
    }
  })

  return (
    <FacingImage src={ENV.nameTag} position={position} size={size} materialRef={tagMat}>
      <mesh ref={haloRef} position={[0, 0, -0.05]} visible={false}>
        <planeGeometry args={[size * G.haloScale, size * G.haloScale]} />
        <meshBasicMaterial
          map={haloTex}
          color={G.color}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </FacingImage>
  )
}

export default function GardenProps({ glow = false, flashN = null }) {
  return (
    <>
      <FacingImage src={ENV.miseonNamu} {...PROPS.miseonNamu} />
      <NameTag glow={glow} flashN={flashN} />
      <PlacementPicker />
    </>
  )
}

// Scene3DPrep 에서 미리 받아 두기용
GardenProps.preload = () => useTexture.preload([ENV.miseonNamu, ENV.nameTag])
