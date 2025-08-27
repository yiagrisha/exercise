import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import gsap from 'gsap'
import GUI from 'lil-gui'
import { color, metalness } from 'three/tsl'
import { RGBELoader } from 'three/examples/jsm/Addons.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'

const canvas = document.querySelector('canvas.webgl')


/* 
debug
*/
const gui = new GUI({
   width: 200,
   title: 'nice debug UI',
   closeFolders: true,

}) 
gui.close()
const debugObject = {}

/* 
scene
*/
   const scene = new THREE.Scene()

/* 
cursour
*/
   const cursour = {
      x: 0,
      y: 0
   }
   window.addEventListener('mousemove', function(event) {
      cursour.x = event.clientX / sizes.width - 0.5
      cursour.y = -(event.clientY / sizes.height - 0.5)
   })

/* 
resize
*/
   const sizes = {
      width: window.innerWidth,
      height: window.innerHeight
   }

   window.addEventListener('resize', function(event) {
      sizes.width = window.innerWidth
      sizes.height = window.innerHeight

      camera.aspect = sizes.width/sizes.height
      camera.updateProjectionMatrix()

      renderer.setSize(sizes.width, sizes.height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
   })

   window.addEventListener('dblclick', function(event) {
      const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement

      if(!fullscreenElement) {
         if(canvas.requestFullscreen) {
            canvas.requestFullscreen()
         } else if(canvas.webkitRequestFullscreen) {
            canvas.webkitRequestFullscreen()
         }
      } else {
         if(document.exitFullscreen) {
            document.exitFullscreen()
         } else if(document.webkitExitFullscreen()) {
            document.webkitExitFullscreen()
         }
      }
   })


/* 
light
*/
   const pointLight = new THREE.PointLight(0xffffff, 1)
   pointLight.position.set(0, 0, 1)

   const ambientLight = new THREE.AmbientLight()

   //scene.add(pointLight, ambientLight)

/* 
Environment map
*/
const rgbeLoader = new RGBELoader()
rgbeLoader.load('static/textures/environmentMap/2k.hdr', function(environmentMap) {
   environmentMap.mapping = THREE.EquirectangularReflectionMapping

   scene.background = environmentMap
   scene.environment = environmentMap
})


/* 
textures
*/
   const loadingManager = new THREE.LoadingManager()

   loadingManager.onStart = function() {
      console.log('onStart')
   }
   loadingManager.onLoad = function() {
      console.log('onLoad')
   }
   loadingManager.onProgress = function() {
      console.log('onProgress')
   }

   const textureLoader = new THREE.TextureLoader(loadingManager)

   const doorColorTexture = textureLoader.load('static/textures/door/color.jpg')
   doorColorTexture.colorSpace = THREE.SRGBColorSpace

   const doorAlphaTexture = textureLoader.load('static/textures/door/alpha.jpg')
   doorAlphaTexture.colorSpace = THREE.SRGBColorSpace

   const doorHeightTexture = textureLoader.load('static/textures/door/height.jpg')
   doorHeightTexture.colorSpace = THREE.SRGBColorSpace

   const doorNormalTexture = textureLoader.load('static/textures/door/normal.jpg')
   doorNormalTexture.colorSpace = THREE.SRGBColorSpace

   const doorAmbientOcclusionTexture = textureLoader.load('static/textures/door/ambientOcclusion.jpg')
   doorAmbientOcclusionTexture.colorSpace = THREE.SRGBColorSpace

   const doorMetalnessTexture = textureLoader.load('static/textures/door/metalness.jpg')
   //doorMetalnessTexture.colorSpace = THREE.SRGBColorSpace

   const doorRoughnessTexture = textureLoader.load('static/textures/door/roughness.jpg')
   //doorRoughnessTexture.colorSpace = THREE.SRGBColorSpace

   const matcaps = textureLoader.load('static/textures/matcaps/3.png')
   matcaps.colorSpace = THREE.SRGBColorSpace
   const gradient = textureLoader.load('static/textures/gradients/3.jpg')
   gradient.colorSpace = THREE.SRGBColorSpace

   doorColorTexture.generateMipmaps = false
   doorColorTexture.magFilter = THREE.NearestFilter


/* 
Fonts 
*/
   const fontLoader = new FontLoader()
   fontLoader.load('static/fonts/Faculty Glyphic_Regular.json', function(font) {
      const textGeometry = new TextGeometry(
         'yiagrisha', {
            font: font,
            size: 0.5,
            depth: 0.2,
            curveSegments: 3,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.02,
            bevelOffset: 0,
            bevelSegments: 3

         }
      )

      textGeometry.center()

      const textMaterial = new THREE.MeshMatcapMaterial({
         wireframe: true,
         matcap: matcaps
         
      })
      const text = new THREE.Mesh(textGeometry, textMaterial)
      scene.add(text)
      
      const donutGeometry = new THREE.TorusGeometry(0.3, 0.2, 20, 45)
      const donutMaterial = new THREE.MeshMatcapMaterial({matcap: matcaps})
      for(let i=0; i<100; i++) {
         const donut = new THREE.Mesh(donutGeometry, donutMaterial)

         donut.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20)
         donut.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
         const scale = Math.random()
         donut.scale.set(scale, scale, scale)
         
         scene.add(donut)  
      }
   })

   const axesHelper = new THREE.AxesHelper()
   scene.add(axesHelper)





/* 
objects
*/
   const cubeTweaks = gui.addFolder('Awesome cube')
   debugObject.color = '#ff3d3dff'

   const group = new THREE.Group()

   /* const material = new THREE.MeshToonMaterial({})
   gradient.minFilter = THREE.NearestFilter
   gradient.magFilter = THREE.NearestFilter
   gradient.generateMipmaps = false
   material.gradientMap = gradient */

   const material = new THREE.MeshStandardMaterial({
      map: doorColorTexture,
      
      aoMap: doorAmbientOcclusionTexture,
      aoMapIntensity: 1,
      
      displacementMap: doorHeightTexture,
      displacementScale: 0.2,
      
      metalness: 1,
      metalnessMap: doorMetalnessTexture,
      
      roughness: 1,
      roughnessMap: doorRoughnessTexture,
      
      normalMap: doorNormalTexture,
      normalScale: new THREE.Vector2(0.5, 0.5),
      
      transparent: true,
      alphaMap: doorAlphaTexture
   })
   gui.add(material, 'metalness').min(0).max(1).step(0.01)
   gui.add(material, 'roughness').min(0).max(1).step(0.01)


   /* const material = new THREE.MeshPhysicalMaterial({
      map: doorColorTexture,
      
      aoMap: doorAmbientOcclusionTexture,
      aoMapIntensity: 1,
      
      displacementMap: doorHeightTexture,
      displacementScale: 0.2,
      
      metalness: 1,
      metalnessMap: doorMetalnessTexture,
      
      roughness: 1,
      roughnessMap: doorRoughnessTexture,
      
      normalMap: doorNormalTexture,
      normalScale: new THREE.Vector2(0.5, 0.5),
      
      transparent: true,
      alphaMap: doorAlphaTexture,

   //Physical addjustments (for MeshPhysicalMaterial only)
      clearcoat: 0.5,
      clearcoatRoughness: 0,

      sheen: 1,
      sheenRoughness: 0.25,
      sheenColor: 0.25,

      iridescence: 1,
      iridescenceIOR: 1,
      iridescenceThicknessRange: [ 100, 800 ]

      transmission: 1,
      ior: 1,
      thickness: 1.5,



   })
   gui.add(material, 'metalness').min(0).max(1).step(0.01)
   gui.add(material, 'roughness').min(0).max(1).step(0.01)
   gui.add(material, 'clearcoat').min(0).max(1).step(0.01)
   gui.add(material, 'clearcoatRoughness').min(0).max(1).step(0.01)
   gui.add(material, 'iridescence').min(0).max(1).step(0.01)
   gui.add(material, 'iridescenceIOR').min(1).max(2.333).step(0.0001)
   gui.add(material.iridescenceThicknessRange, '0').min(1).max(1000).step(1)
   gui.add(material.iridescenceThicknessRange, '1').min(1).max(1000).step(1)
   gui.add(material, 'transmission').min(0).max(1).step(0.01)
   gui.add(material, 'ior').min(0).max(10).step(0.01)
   gui.add(material, 'thickness').min(0).max(10).step(0.01) */




   const plain = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2, 100, 100),
      material
   )

   const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 64, 64),
      material
   )

   const torus = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.5, 64, 128),
      material
   ) 

   plain.position.set(-3.5, 0.25, 0)
   sphere.position.set(0, 0, 0)
   torus.position.set(3, -0.25, 0)

   group.add(plain, sphere, torus)
   //scene.add(group)

   cubeTweaks.add(group.position, 'y').min(-3).max(3).step(0.01).name('elevation')
   cubeTweaks.add(material, 'wireframe')
   cubeTweaks.addColor(debugObject, 'color').onChange(function() {
      material.color.set(debugObject.color)
   })
   debugObject.spin = () => {
      gsap.to(group.rotation, { y: group.rotation.y + Math.PI * 2 })
   }
   cubeTweaks.add(debugObject, 'spin')

   /* debugObject.subdivision = 2
   cubeTweaks.add(debugObject, 'subdivision').min(1).max(20).step(1).onFinishChange(() => {
      plain.geometry.dispose()
      sphere.geometry.dispose()
      torus.geometry.dispose()

      plain.geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5, debugObject.subdivision, debugObject.subdivision, debugObject.subdivision),
      sphere.geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5, debugObject.subdivision, debugObject.subdivision, debugObject.subdivision),
      torus.geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5, debugObject.subdivision, debugObject.subdivision, debugObject.subdivision)
   }) */

/*
camera 
*/
   //const camera = new THREE.PerspectiveCamera(45, sizes.width/sizes.height, 0.1, 100)
   const camera = new THREE.PerspectiveCamera(25, sizes.width/sizes.height, 0.1, 100)
   camera.position.set(0, 0, 30)
   //camera.lookAt(mesh.position)

   scene.add(camera)

/* 
controls 
*/
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/* 
render 
*/
   const renderer = new THREE.WebGLRenderer({
      canvas: canvas
   })
   renderer.setSize(sizes.width, sizes.height)
   renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
   
   
/* 
animation 
*/
   //clock
   const clock = new THREE.Clock()

   //time
   let time = Date.now()

   function tick() {
      //clock
      const elapsedTime = clock.getElapsedTime()

      sphere.rotation.y = 0.1 * elapsedTime
      plain.rotation.y = 0.1 * elapsedTime
      torus.rotation.y = 0.1 * elapsedTime
 
      /* camera.position.x = Math.sin(cursour.x * Math.PI * 2)
      camera.position.z = Math.cos(cursour.x * Math.PI * 2)
      camera.position.y = cursour.y
      camera.lookAt(group.position) */


      controls.update()

      renderer.render(scene, camera)

      window.requestAnimationFrame(tick)
   }
   tick()

