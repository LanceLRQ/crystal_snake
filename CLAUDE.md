# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

《吃蟹的说说》Crystal Snake — 移动端 H5 像素风贪吃蛇游戏。
技术栈：Canvas 2D + TypeScript (strict) + Vite，无框架依赖。
三种模式：经典无尽 / 闯关模式 / 限时挑战，远期规划 4 蛇联机对战。

## Commands

```bash
npm run dev          # 启动开发服务器 http://localhost:3000
npm run build        # 构建到 dist/
npm run preview      # 预览构建产物
npx tsc --noEmit     # 类型检查
```

## Architecture

### 渲染管线

Canvas 逻辑分辨率 390×520（竖屏），物理屏幕等比缩放 + `imageSmoothingEnabled = false` 保持像素锐利。
场地 26×27 格（15px/格），联机规划 39×42 格（10px/格），`GRID_SIZE` 可配置。

### 游戏主循环

`requestAnimationFrame` + 固定时间步长（16.67ms），逻辑更新与渲染分离。
帧上限 200ms 防大帧跳跃。

### 状态机

Game 单例持有 12 个场景状态：`BOOT → MENU → MODE_SELECT → LEVEL_INTRO → PLAYING ↔ PAUSE`，分支至 `DEAD → PLAYING/GAME_OVER`，`LEVEL_COMPLETE → LEVEL_INTRO`，`BLITZ_RESULT → MENU`。

### 核心模块依赖

```
main.ts → Game(单例/状态机)
          ├── Renderer(清屏/屏震/精灵绘制)
          ├── InputManager(触摸→逻辑坐标→方向)
          ├── AudioManager(Web Audio API 方波合成)
          ├── StorageManager(localStorage 前缀 cs_)
          └── SceneLifecycle(enter/update/render/handleInput)
              └── GameScene(总调度)
                  ├── Snake(网格移动/增长/碰撞/护盾/加速)
                  ├── FoodManager(食物生成/消失/概率/Combo)
                  ├── FieldRenderer(边框/网格/障碍物)
                  └── ParticleSystem(对象池200粒子)
```

### 关键设计决策

- **格子系统可配置**：`GRID_SIZE` 为常量，单人 15px / 联机 10px，切换无需改业务代码
- **蛇实体独立**：`Snake` 类不含全局状态，可实例化多条（联机预留）
- **坐标系统**：障碍物网格 `obstacles[y][x]`（row=行，col=列），统一 `grid[pos.y][pos.x]`
- **速度阶梯**：根据 `dotsEaten` 查 `SPEED_STEPS` 表，加速鞋效果 = 阶梯速度 ÷ 2
- **护盾碰撞**：消耗护盾 + 蛇弹回上一格，不死亡
- **PixelMap 格式**：`(string | 0)[][]`，颜色 `#RRGGBB`，透明用数字 `0`
- **数值常量**：全部集中在 `GAME_CONFIG`，禁止魔法数字
- **方向控制**：缓冲 + 反向禁止 + 转弯容差 ±3px
- **Combo 系统**：连续特殊食物叠加倍率，吃苹果/3 秒超时重置

### 布局参数

```
390×520 逻辑分辨率
HUD 24px → 场地 390×405px (26×27格, 15px/格) → 操作区 91px
```

## Coding Conventions

- 2 空格缩进，PascalCase 类/接口，camelCase 函数/变量，UPPER_SNAKE 常量
- 严格模式，禁止 `any`，必须定义返回类型
- 一个文件一个职责，使用 named export/import
- 注释中文，仅对复杂逻辑加注释
- 禁止 AI 模型标识 / Co-Authored-By / 版本标识注释 / optimize/fix/improved 命名

## Design Documents

| 文档 | 路径 | 用途 |
|------|------|------|
| 需求分析 | `docs/design/requirements-analysis.md` | 核心玩法/食物道具/三种模式/联机规划 |
| 需求复核 | `docs/design/requirements-review.md` | 遗漏补充/数值平衡/边界情况 |
| 开发文档 | `docs/design/development-guide.md` | 实现细节/数据结构/配置常量/注意事项 |
| 界面设计 | `docs/design/interface-design.md` | 全部界面布局/交互规范/动效/色彩 |

开发时以 **development-guide.md** 为主要实施依据。

## Task Tracking

当 `docs/tasks.md` 存在时：
- 开发任务开始前阅读 tasks.md 查看当前进度和待办项
- 每完成一个任务项，将该任务状态从 `⬜` 更新为 `✅`
- Phase 全部完成后更新 Phase 级别状态
- tasks.md 已加入 `.gitignore`，仅用于本地进度跟踪
