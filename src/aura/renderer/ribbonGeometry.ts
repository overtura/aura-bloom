import * as THREE from 'three'

export function createRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
): THREE.BufferGeometry {
  const vertices: number[] = []
  const indices: number[] = []
  for (let index = 0; index <= segments; index += 1) {
    const progress = index / segments
    const point = curve.getPoint(progress)
    const tangent = curve.getTangent(progress)
    const side = new THREE.Vector3(-tangent.y, tangent.x, 0)
    if (side.lengthSq() < 0.0001) side.set(1, 0, 0)
    side.normalize().multiplyScalar(width)
    vertices.push(point.x + side.x, point.y + side.y, point.z + side.z)
    vertices.push(point.x - side.x, point.y - side.y, point.z - side.z)
    if (index < segments) {
      indices.push(
        index * 2,
        index * 2 + 1,
        index * 2 + 2,
        index * 2 + 1,
        index * 2 + 3,
        index * 2 + 2,
      )
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
