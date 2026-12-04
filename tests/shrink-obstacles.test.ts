import test from "ava"
import {
  findRoute,
  isInObstacle,
  shrinkObstacles,
  type PathFindingParameters,
} from "../src"

test("shrinkObstacles shrinks obstacle edge away from terminal so findRoute succeeds without moving terminals", (t) => {
  const scenario: PathFindingParameters = {
    pointsToConnect: [
      { x: 10, y: 10 },
      { x: 50, y: 50 },
    ],
    obstacles: [
      {
        center: { x: 50, y: 70 },
        width: 30,
        height: 40,
      },
    ],
    grid: {
      segmentSize: 5,
      marginSegments: 1,
      maxGranularSearchSegments: 50,
    },
  }

  // Terminal (50, 50) lies directly on the bottom edge of obstacle [35..65, 50..90]
  t.true(
    isInObstacle({
      point: scenario.pointsToConnect[1],
      obstacles: scenario.obstacles,
    })
  )
  const unshrunkResult = findRoute(scenario)
  t.false(unshrunkResult.pathFound)

  const shrunkenScenario = shrinkObstacles(scenario)
  t.deepEqual(shrunkenScenario.pointsToConnect, scenario.pointsToConnect)
  t.is(shrunkenScenario.obstacles.length, 1)
  t.deepEqual(shrunkenScenario.obstacles[0], {
    center: { x: 50, y: 72.5 },
    width: 30,
    height: 35,
  })
  t.false(
    isInObstacle({
      point: shrunkenScenario.pointsToConnect[1],
      obstacles: shrunkenScenario.obstacles,
    })
  )

  const routed = findRoute(shrunkenScenario)
  t.true(routed.pathFound)
  if (routed.pathFound) {
    t.deepEqual(routed.points[0], { x: 10, y: 10 })
    t.deepEqual(routed.points[routed.points.length - 1], { x: 50, y: 50 })
  }
})

test("shrinkObstacles drops obstacles that collapse completely and leaves distant obstacles unchanged", (t) => {
  const scenario: PathFindingParameters = {
    pointsToConnect: [{ x: 4, y: 2.375 }],
    obstacles: [
      { center: { x: 4, y: 2 }, width: 0.75, height: 0.75 },
      { center: { x: 20, y: 20 }, width: 4, height: 4 },
    ],
    grid: {
      segmentSize: 1,
      marginSegments: 1,
      maxGranularSearchSegments: 50,
    },
  }

  const shrunken = shrinkObstacles(scenario)
  t.is(shrunken.obstacles.length, 1)
  t.deepEqual(shrunken.obstacles[0], {
    center: { x: 20, y: 20 },
    width: 4,
    height: 4,
  })
})
