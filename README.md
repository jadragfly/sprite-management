# 🎮 Sprite Management System - 精灵图管理系统

通用的 2D 游戏精灵图管理系统，提供完整的精灵图动画、资源加载、粒子效果等功能。

## 📦 包含内容

```
sprite-management/
├── SKILL.md                    # 技能说明文档
├── src/
│   └── sprite-system.js       # 核心代码（所有组件）
├── examples/
│   └── demo.html              # 交互式演示页面
└── README.md                  # 本文档
```

## 🚀 快速开始

### 1. 复制核心文件

将 `src/sprite-system.js` 复制到你的项目：

```bash
cp .trae/skills/sprite-management/src/sprite-system.js your-project/js/
```

### 2. 在 HTML 中引入

```html
<script type="module">
    import { SpriteAnimator, ResourceLoader, ParticleSystem } from './js/sprite-system.js';
    
    // 开始使用
    const animator = new SpriteAnimator('./player.png', {
        frameWidth: 64,
        frameHeight: 64,
        columns: 8
    });
    
    animator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
    animator.play('idle');
</script>
```

### 3. 在游戏循环中使用

```javascript
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    
    // 更新动画
    animator.update(deltaTime);
    
    // 渲染
    animator.render(ctx, x, y, scale);
    
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
```

## 🎯 核心功能

### 1. 精灵图动画 (SpriteAnimator)

```javascript
import { SpriteAnimator } from './sprite-system.js';

// 创建动画器
const playerAnimator = new SpriteAnimator('./player.png', {
    frameWidth: 64,
    frameHeight: 64,
    columns: 8,
    frameSpeed: 150
});

// 添加动画
playerAnimator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
playerAnimator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
playerAnimator.addAnimation('jump', { row: 2, startFrame: 0, endFrame: 3 });

// 播放
playerAnimator.play('walk');

// 渲染
playerAnimator.render(ctx, 100, 200, 2);
```

### 2. 资源加载 (ResourceLoader)

```javascript
import { ResourceLoader } from './sprite-system.js';

const loader = new ResourceLoader();

// 设置进度回调
loader.onProgress((progress, name) => {
    console.log(`加载 ${name}: ${progress * 100}%`);
});

// 批量加载
await loader.loadImages([
    { name: 'player', path: './player.png' },
    { name: 'enemy', path: './enemy.png' },
    { name: 'bg', path: './background.jpg' }
]);

// 获取图片
const playerImg = loader.getImage('player');
```

### 3. 粒子效果 (ParticleSystem)

```javascript
import { ParticleSystem } from './sprite-system.js';

const particles = new ParticleSystem(500);

// 发射星星特效
particles.emitStarBurst(x, y, 10);

// 发射爆炸特效
particles.emitExplosion(x, y, 20);

// 游戏循环中更新
particles.update(deltaTime);
particles.render(ctx);
```

## 📚 完整示例

查看 `examples/demo.html` 获取交互式演示！

## 🎨 精灵图规格

### 标准布局

```
Atlas: 1536 x 1872 (8列 x 9行)
├─ 单帧: 192 x 208
├─ 动画行: 8帧
└─ 动画数: 9种
```

### 动画命名约定

| 动画 | 行 | 帧数 | 用途 |
|------|-----|------|------|
| idle | 0 | 4-8 | 待机 |
| walk | 1 | 6-8 | 行走 |
| jump | 2 | 4-6 | 跳跃 |
| attack | 3 | 4-8 | 攻击 |
| hit | 4 | 3-4 | 受击 |
| death | 5 | 5-8 | 死亡 |

## 🔧 配置选项

### SpriteAnimator

```javascript
{
    frameWidth: 64,      // 单帧宽度
    frameHeight: 64,      // 单帧高度
    columns: 8,          // 列数
    frameSpeed: 150      // 帧间隔(ms)
}
```

### ParticleSystem

```javascript
{
    maxParticles: 1000    // 最大粒子数
}
```

## 📖 详细文档

查看 [SKILL.md](SKILL.md) 获取完整的 API 文档和使用指南！

## 🤝 集成示例

### 集成到 simple-game-dev

```javascript
// player.js
import { SpriteAnimator } from './sprite-system.js';

class Player {
    constructor(config) {
        this.x = config.x;
        this.y = config.y;
        
        if (config.spriteSheet) {
            this.animator = new SpriteAnimator(config.spriteSheet, {
                frameWidth: config.width,
                frameHeight: config.height,
                columns: 8
            });
            
            this.animator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
            this.animator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
            this.animator.addAnimation('jump', { row: 2, startFrame: 0, endFrame: 3 });
        }
    }
    
    update(deltaTime) {
        if (this.animator) {
            this.animator.update(deltaTime);
        }
    }
    
    render(ctx) {
        if (this.animator) {
            this.animator.render(ctx, this.x, this.y, 2);
        }
    }
}
```

### 集成到 img-game-dev

```javascript
// game.js
import { ResourceLoader, SpriteAnimator, ParticleSystem } from './sprite-system.js';

class Game {
    constructor() {
        this.loader = new ResourceLoader();
        this.particles = new ParticleSystem(500);
    }
    
    async loadResources() {
        await this.loader.loadImages([
            { name: 'player', path: './assets/player.png' },
            { name: 'enemy', path: './assets/enemy.png' },
            { name: 'bg', path: './assets/background.jpg' }
        ]);
        
        this.initGame();
    }
}
```

## 🐛 调试

启用调试模式：

```javascript
import { DEBUG_MODE } from './sprite-system.js';

DEBUG_MODE = true; // 开启调试输出
```

## 📝 更新日志

### v1.0.0 (2024-01)
- ✅ 基础精灵图动画系统
- ✅ 资源加载管理
- ✅ 粒子效果系统
- ✅ 完整的文档和示例

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📜 许可证

MIT License

---

**提示**：查看 `examples/demo.html` 获取交互式演示！
