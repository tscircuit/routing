import { isInObstacle } from "./is-in-obstacle"
import type { Obstacle, PathFindingParameters } from "./types"

export const shrinkObstacles = (
  routingInput: PathFindingParameters,
  options?: { margin?: number }
): PathFindingParameters => {
  const { pointsToConnect, obstacles } = routingInput
  const margin = options?.margin ?? routingInput.grid.segmentSize

  const shrunkenObstacles: Obstacle[] = []

  for (const obstacle of obstacles) {
    let left = obstacle.center.x - obstacle.width / 2
    let right = obstacle.center.x + obstacle.width / 2
    let bottom = obstacle.center.y - obstacle.height / 2
    let top = obstacle.center.y + obstacle.height / 2

    for (const terminal of pointsToConnect) {
      const currentObstacle: Obstacle = {
        center: { x: (left + right) / 2, y: (bottom + top) / 2 },
        width: right - left,
        height: top - bottom,
      }

      if (currentObstacle.width <= 0 || currentObstacle.height <= 0) {
        break
      }

      if (
        isInObstacle({
          point: terminal,
          obstacles: [currentObstacle],
          margin,
        })
      ) {
        const distLeft = Math.abs(terminal.x - left)
        const distRight = Math.abs(right - terminal.x)
        const distBottom = Math.abs(terminal.y - bottom)
        const distTop = Math.abs(top - terminal.y)

        const minDistance = Math.min(distLeft, distRight, distBottom, distTop)

        if (minDistance === distTop) {
          top = Math.min(top, terminal.y - margin)
        } else if (minDistance === distBottom) {
          bottom = Math.max(bottom, terminal.y + margin)
        } else if (minDistance === distLeft) {
          left = Math.max(left, terminal.x + margin)
        } else {
          right = Math.min(right, terminal.x - margin)
        }
      }
    }

    const nextWidth = right - left
    const nextHeight = top - bottom
    if (nextWidth > 0 && nextHeight > 0) {
      shrunkenObstacles.push({
        center: {
          x: (left + right) / 2,
          y: (bottom + top) / 2,
        },
        width: nextWidth,
        height: nextHeight,
      })
    }
  }

  return {
    ...routingInput,
    obstacles: shrunkenObstacles,
  }
}
