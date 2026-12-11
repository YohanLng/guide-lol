/** Carte 3D de la Faille (modèle original construit avec Blender : blender/construire_carte.py).
 * Caméra fixe inclinée. Survol = surbrillance + étiquette ; clic = sélection.
 * Chaque objet cliquable du glTF porte userData.id (élément ou zone) et userData.zone (zone parente). */
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

interface Props {
  active?: string
  onSelect: (id: string) => void
  nomDe: (id: string) => string
  onErreur: () => void
}

const TAILLE = 14.8
const URL_MODELE = `${import.meta.env.BASE_URL}carte/faille.json`
const SURBRILLANCE = new THREE.Color('#ffd27a')

interface Cliquable {
  objet: THREE.Object3D
  id: string
  zone: string
  sol: boolean
  materiaux: { m: THREE.MeshStandardMaterial; emissif: THREE.Color; force: number }[]
}

function cliquableDe(o: THREE.Object3D | null): THREE.Object3D | null {
  while (o) {
    if (typeof o.userData.id === 'string') return o
    o = o.parent
  }
  return null
}

export default function Carte3D({ active, onSelect, nomDe, onErreur }: Props) {
  const conteneur = useRef<HTMLDivElement>(null)
  const [etat, setEtat] = useState<'chargement' | 'pret'>('chargement')
  const [survol, setSurvol] = useState<{ id: string; x: number; y: number } | null>(null)
  // Références stables pour les gestionnaires créés une seule fois
  const rappels = useRef({ onSelect, onErreur, active, survolId: undefined as string | undefined })
  rappels.current.onSelect = onSelect
  rappels.current.onErreur = onErreur
  const moteur = useRef<{ appliquer: () => void } | null>(null)

  useEffect(() => {
    const hote = conteneur.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      rappels.current.onErreur()
      return
    }
    let detruit = false
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.setAttribute('aria-label', 'Carte 3D de la Faille de l’invocateur')
    renderer.domElement.setAttribute('role', 'img')
    hote.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    const centre = new THREE.Vector3(TAILLE / 2, 0, -TAILLE / 2)
    scene.add(new THREE.HemisphereLight('#cfe2ff', '#3b3226', 1.4))
    const soleil = new THREE.DirectionalLight('#fff1d6', 2.6)
    soleil.position.set(centre.x - 6, 14, centre.z + 8)
    soleil.target.position.copy(centre)
    soleil.castShadow = true
    soleil.shadow.mapSize.set(2048, 2048)
    Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 })
    soleil.shadow.bias = -0.0008
    scene.add(soleil, soleil.target)

    const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 100)
    const cliquables: Cliquable[] = []
    const raycaster = new THREE.Raycaster()
    const pointeur = new THREE.Vector2()

    const rendre = () => renderer.render(scene, camera)

    const cadrer = () => {
      const l = hote.clientWidth
      const h = hote.clientHeight
      if (!l || !h) return
      renderer.setSize(l, h, false)
      camera.aspect = l / h
      // Recul calculé pour que la carte tienne en largeur comme en hauteur (angle fixe de ~55°).
      const recul = 27 / Math.min(1, camera.aspect * 1.08)
      const angle = THREE.MathUtils.degToRad(58)
      camera.position.set(centre.x, Math.sin(angle) * recul, centre.z + Math.cos(angle) * recul)
      camera.lookAt(centre.x, 0, centre.z + 0.2)
      camera.updateProjectionMatrix()
      rendre()
    }

    const appliquer = () => {
      const { active: a, survolId } = rappels.current
      for (const c of cliquables) {
        const choisi = !!a && (c.id === a || c.zone === a)
        // Le sol (grandes surfaces) s'allume moins fort que les objets posés dessus.
        const niveau = (choisi ? 0.55 : c.id === survolId ? 0.3 : 0) * (c.sol ? 0.35 : 1)
        for (const { m, emissif, force } of c.materiaux) {
          if (niveau) {
            m.emissive.copy(emissif).lerp(SURBRILLANCE, Math.min(1, niveau * 1.6))
            m.emissiveIntensity = Math.max(force, niveau * 0.8)
          } else {
            m.emissive.copy(emissif)
            m.emissiveIntensity = force
          }
        }
      }
      rendre()
    }
    moteur.current = { appliquer }

    const viser = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect()
      pointeur.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      raycaster.setFromCamera(pointeur, camera)
      const touche = raycaster.intersectObjects(cliquables.map((c) => c.objet), true)[0]
      const o = cliquableDe(touche?.object ?? null)
      return { id: o?.userData.id as string | undefined, x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const surMouvement = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const v = viser(e)
      if (v.id !== rappels.current.survolId) {
        rappels.current.survolId = v.id
        appliquer()
      }
      renderer.domElement.style.cursor = v.id ? 'pointer' : 'default'
      setSurvol(v.id ? { id: v.id, x: v.x, y: v.y } : null)
    }
    const surSortie = () => {
      rappels.current.survolId = undefined
      setSurvol(null)
      appliquer()
    }
    const surClic = (e: PointerEvent) => {
      const v = viser(e)
      if (v.id) rappels.current.onSelect(v.id)
    }
    renderer.domElement.addEventListener('pointermove', surMouvement)
    renderer.domElement.addEventListener('pointerleave', surSortie)
    renderer.domElement.addEventListener('click', surClic as (e: MouseEvent) => void)

    const chargeur = new GLTFLoader()
    chargeur.setMeshoptDecoder(MeshoptDecoder)
    chargeur.load(
      URL_MODELE,
      (gltf) => {
        if (detruit) return
        gltf.scene.traverse((o) => {
          const m = o as THREE.Mesh
          if (m.isMesh) {
            const terrain = /^terrain|^eau/.test(cliquableDe(m)?.name ?? '')
            m.castShadow = !terrain
            m.receiveShadow = true
          }
        })
        gltf.scene.traverse((o) => {
          if (typeof o.userData.id !== 'string') return
          const materiaux: Cliquable['materiaux'] = []
          o.traverse((enfant) => {
            const m = enfant as THREE.Mesh
            if (!m.isMesh) return
            // Matériaux clonés : la surbrillance d'un objet ne doit pas toucher ses voisins.
            const liste = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.clone() as THREE.MeshStandardMaterial)
            m.material = Array.isArray(m.material) ? liste : liste[0]
            for (const x of liste) materiaux.push({ m: x, emissif: x.emissive.clone(), force: x.emissiveIntensity })
          })
          cliquables.push({ objet: o, id: o.userData.id, zone: String(o.userData.zone ?? o.userData.id), sol: /^(terrain|eau)/.test(o.name), materiaux })
        })
        scene.add(gltf.scene)
        setEtat('pret')
        appliquer()
      },
      undefined,
      () => {
        if (!detruit) rappels.current.onErreur()
      },
    )

    const observateur = new ResizeObserver(cadrer)
    observateur.observe(hote)
    cadrer()

    return () => {
      detruit = true
      moteur.current = null
      observateur.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        m.geometry.dispose()
        ;(Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose())
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    rappels.current.active = active
    moteur.current?.appliquer()
  }, [active])

  return (
    <div ref={conteneur} className="carte-3d" data-etat={etat}>
      {etat === 'chargement' && <div className="carte-3d-attente">Chargement de la carte 3D…</div>}
      {survol && (
        <div className="carte-3d-etiquette" style={{ left: survol.x, top: survol.y }}>
          {nomDe(survol.id)}
        </div>
      )}
    </div>
  )
}
