import type { LevelData } from '../core/types';

export const LEVELS: LevelData[] = [
  {
    name: 'Level 1',
    targetFood: 10,
    stones: [
      { x: 6, y: 6 }, { x: 19, y: 6 },
      { x: 6, y: 20 }, { x: 19, y: 20 },
    ],
    thorns: [],
    initialSpeed: 160,
  },
  {
    name: 'Level 2',
    targetFood: 15,
    stones: [
      { x: 4, y: 4 }, { x: 12, y: 4 }, { x: 13, y: 4 }, { x: 21, y: 4 },
      { x: 4, y: 22 }, { x: 12, y: 22 }, { x: 13, y: 22 }, { x: 21, y: 22 },
    ],
    thorns: [],
    initialSpeed: 150,
  },
  {
    name: 'Level 3',
    targetFood: 20,
    stones: [
      { x: 3, y: 3 }, { x: 22, y: 3 },
      { x: 8, y: 8 }, { x: 17, y: 8 },
      { x: 8, y: 18 }, { x: 17, y: 18 },
      { x: 3, y: 23 }, { x: 22, y: 23 },
      { x: 12, y: 13 }, { x: 13, y: 13 },
    ],
    thorns: [
      { x: 6, y: 6 }, { x: 19, y: 6 },
      { x: 6, y: 20 }, { x: 19, y: 20 },
    ],
    initialSpeed: 140,
  },
  {
    name: 'Level 4',
    targetFood: 25,
    stones: [
      { x: 5, y: 5 }, { x: 6, y: 5 }, { x: 19, y: 5 }, { x: 20, y: 5 },
      { x: 5, y: 21 }, { x: 6, y: 21 }, { x: 19, y: 21 }, { x: 20, y: 21 },
      { x: 12, y: 10 }, { x: 13, y: 10 }, { x: 12, y: 16 }, { x: 13, y: 16 },
    ],
    thorns: [
      { x: 3, y: 8 }, { x: 22, y: 8 },
      { x: 3, y: 18 }, { x: 22, y: 18 },
      { x: 10, y: 13 }, { x: 15, y: 13 },
    ],
    initialSpeed: 130,
  },
  {
    name: 'Level 5',
    targetFood: 30,
    stones: [
      { x: 4, y: 4 }, { x: 5, y: 4 }, { x: 20, y: 4 }, { x: 21, y: 4 },
      { x: 4, y: 22 }, { x: 5, y: 22 }, { x: 20, y: 22 }, { x: 21, y: 22 },
      { x: 11, y: 9 }, { x: 14, y: 9 }, { x: 11, y: 17 }, { x: 14, y: 17 },
      { x: 8, y: 13 }, { x: 17, y: 13 },
    ],
    thorns: [
      { x: 7, y: 7 }, { x: 18, y: 7 },
      { x: 7, y: 19 }, { x: 18, y: 19 },
      { x: 12, y: 12 }, { x: 13, y: 12 },
      { x: 12, y: 14 }, { x: 13, y: 14 },
    ],
    initialSpeed: 120,
  },
];

/** 动态关卡生成参数（Level 6+） */
export const DYNAMIC_LEVEL_PARAMS = {
  baseStoneCount: 20,
  stonePerLevel: 4,
  baseThornCount: 6,
  thornPerLevel: 2,
  baseTargetFood: 20,
  targetFoodPerLevel: 5,
  baseSpeed: 120,
  speedDecrement: 10,
  minSpeed: 85,
} as const;
