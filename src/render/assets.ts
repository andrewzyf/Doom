// Optional, lazily loaded replacements use metres and Y-up like the room kit.
export async function loadModel(url: string) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  return (await new GLTFLoader().loadAsync(url)).scene
}
