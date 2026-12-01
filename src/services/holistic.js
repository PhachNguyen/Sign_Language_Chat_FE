import runtimeUrl from '@mediapipe/holistic/holistic.js?url&no-inline'

const files = import.meta.glob(
  '../../node_modules/@mediapipe/holistic/{holistic.binarypb,holistic_solution_*,pose_landmark_full.tflite}',
  { eager: true, query: '?url&no-inline', import: 'default' },
)
const urls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').at(-1), url]),
)
let loading

function loadRuntime() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = runtimeUrl
    script.onload = () => {
      if (typeof globalThis.Holistic === 'function') resolve(globalThis.Holistic)
      else reject(new Error('MediaPipe Holistic did not initialize'))
    }
    script.onerror = () => reject(new Error('MediaPipe Holistic failed to load'))
    document.head.append(script)
  }).catch((error) => {
    loading = undefined
    throw error
  })
  return loading
}

function axes(points, count) {
  if (points?.length !== count) return Array(count * 3).fill(0)
  return points.flatMap(({ x, y, z }) => [x, y, z])
}

export async function createTracker(onLandmarks) {
  const Holistic = await loadRuntime()
  const tracker = new Holistic({ locateFile: (file) => urls[file] ?? file })
  tracker.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
  tracker.onResults((results) =>
    onLandmarks([
      ...axes(results.poseLandmarks, 33),
      ...axes(results.leftHandLandmarks, 21),
      ...axes(results.rightHandLandmarks, 21),
    ]),
  )
  return tracker
}
