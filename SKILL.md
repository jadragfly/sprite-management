---
name: "sprite-management"
description: "通用的 2D 游戏精灵图管理系统。支持精灵图动画、资源加载、粒子效果等核心功能。Invoke when user wants sprite animation, game asset management, or needs a reusable sprite system for 2D games."
---

# Sprite Management System

通用的 2D 游戏精灵图管理系统，提供完整的精灵图动画、资源加载、粒子效果等核心功能，可无缝集成到任何 HTML5 游戏中。

## 🎯 核心特性

### ✨ 最佳实践
- 配合 `doubao-api` 技能使用：自动生成游戏所需的精灵图、背景图、材质图等资源，无需手动制作美术素材
- 配合 `game-character-design` 技能使用：直接导入生成的角色精灵图和动画配置
- API密钥自动从环境变量获取，无需手动配置，开箱即用

---

### 1️⃣ 精灵图动画系统 (SpriteAnimator)

- 支持多帧动画播放
- 动画状态机管理
- 灵活的帧率控制
- 自动循环和非循环动画

### 2️⃣ 资源加载系统 (ResourceLoader)

- 图片预加载管理
- 进度追踪回调
- 批量加载支持
- 加载错误处理

### 3️⃣ 粒子效果系统 (ParticleSystem)

- 可配置的粒子行为
- 灵活的粒子属性
- 性能优化（对象池）
- 多种粒子类型

### 4️⃣ 精灵图裁剪工具 (SpriteSheet)

- 自动计算帧位置
- 网格布局支持
- 动画数据管理
- 配置导出/导入

## 📦 快速开始

### 安装

将 `src/sprite-system.js` 复制到你的项目：

```bash
cp .trae/skills/sprite-management/src/sprite-system.js your-project/js/
```

### 基本使用

```html
<!DOCTYPE html>
<html>
<head>
    <title>精灵图示例</title>
</head>
<body>
    <canvas id="gameCanvas" width="800" height="600"></canvas>
    
    <script type="module">
        import { SpriteAnimator, ResourceLoader, DEBUG_MODE } from './js/sprite-system.js';
        
        // 创建动画器
        const animator = new SpriteAnimator('./assets/character.png', {
            frameWidth: 64,
            frameHeight: 64,
            columns: 8,
            frameSpeed: 150
        });
        
        // 添加动画
        animator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
        animator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
        animator.addAnimation('jump', { row: 2, startFrame: 0, endFrame: 3 });
        
        // 播放动画
        animator.play('idle');
        
        // 游戏循环
        function gameLoop(timestamp) {
            animator.update(16); // deltaTime ~16ms
            
            const ctx = document.getElementById('gameCanvas').getContext('2d');
            animator.render(ctx, 100, 100, 2);
            
            requestAnimationFrame(gameLoop);
        }
        
        requestAnimationFrame(gameLoop);
    </script>
</body>
</html>
```

## 🎨 核心 API

### SpriteAnimator - 精灵图动画器

```javascript
const animator = new SpriteAnimator(spriteSheetPath, config);
```

#### 构造函数参数

```javascript
{
    spriteSheetPath: string,     // 精灵图路径
    frameWidth: number,          // 单帧宽度（默认64）
    frameHeight: number,        // 单帧高度（默认64）
    columns: number,            // 列数（默认8）
    frameSpeed: number          // 帧间隔ms（默认150）
}
```

#### 方法

```javascript
// 添加动画
animator.addAnimation('idle', {
    row: 0,                    // 动画所在行
    startFrame: 0,            // 开始帧
    endFrame: 3,              // 结束帧
    loop: true                // 是否循环
});

// 播放动画
animator.play('idle');

// 更新动画（每帧调用）
animator.update(deltaTime);

// 渲染精灵
animator.render(ctx, x, y, scale);

// 镜像渲染（用于左右翻转）
animator.render(ctx, x, y, scale, true);

// 获取当前动画是否完成
const isComplete = animator.isAnimationComplete();

// 获取动画器是否加载完成
const isLoaded = animator.isLoaded();

// 设置帧速度
animator.setFrameSpeed(100);

// 获取当前动画名称
const current = animator.getCurrentAnimation();
```

#### 示例

```javascript
// 角色动画
const playerAnimator = new SpriteAnimator('./player.png', {
    frameWidth: 64,
    frameHeight: 64,
    columns: 8,
    frameSpeed: 120
});

playerAnimator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
playerAnimator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
playerAnimator.addAnimation('jump', { row: 2, startFrame: 0, endFrame: 3 });
playerAnimator.addAnimation('attack', { row: 3, startFrame: 0, endFrame: 5, loop: false });

// 敌人动画
const enemyAnimator = new SpriteAnimator('./enemy.png', {
    frameWidth: 48,
    frameHeight: 48,
    columns: 6,
    frameSpeed: 200
});

enemyAnimator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 5 });
enemyAnimator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
enemyAnimator.addAnimation('death', { row: 2, startFrame: 0, endFrame: 6, loop: false });
```

### ResourceLoader - 资源加载器

```javascript
const loader = new ResourceLoader();
```

#### 方法

```javascript
// 加载单个图片
await loader.loadImage('player', './player.png');
await loader.loadImage('enemy', './enemy.png');

// 批量加载
await loader.loadImages([
    { name: 'bg', path: './background.png' },
    { name: 'platform', path: './platform.png' },
    { name: 'coin', path: './coin.png' }
]);

// 获取图片
const playerImg = loader.getImage('player');

// 检查是否加载完成
const loaded = loader.isLoaded();

// 获取加载进度（0-1）
const progress = loader.getProgress();

// 设置进度回调
loader.onProgress((progress, name) => {
    console.log(`加载 ${name}: ${(progress * 100).toFixed(0)}%`);
});

// 设置加载完成回调
loader.onComplete(() => {
    console.log('所有资源加载完成！');
    startGame();
});

// 预加载（无阻塞）
loader.preload([
    { name: 'sprite1', path: './sprite1.png' },
    { name: 'sprite2', path: './sprite2.png' }
]).then(() => {
    console.log('预加载完成');
});

// 清除所有资源
loader.clear();

// 获取已加载数量
const { loaded, total } = loader.getStats();
```

#### 示例

```javascript
class Game {
    constructor() {
        this.loader = new ResourceLoader();
    }
    
    async loadResources() {
        // 设置进度回调
        this.loader.onProgress((progress, name) => {
            this.updateLoadingUI(progress, name);
        });
        
        // 加载所有资源
        await this.loader.loadImages([
            { name: 'player', path: './assets/player.png' },
            { name: 'enemy', path: './assets/enemy.png' },
            { name: 'bg', path: './assets/background.jpg' },
            { name: 'platform', path: './assets/platform.png' },
            { name: 'coin', path: './assets/coin.png' },
            { name: 'explosion', path: './assets/explosion.png' }
        ]);
        
        console.log('资源加载完成！');
        this.initGame();
    }
    
    updateLoadingUI(progress, name) {
        const percent = Math.round(progress * 100);
        const loadingBar = document.getElementById('loading-bar');
        const loadingText = document.getElementById('loading-text');
        
        loadingBar.style.width = `${percent}%`;
        loadingText.textContent = `加载 ${name}... ${percent}%`;
    }
}
```

### ParticleSystem - 粒子系统

```javascript
const particles = new ParticleSystem();
```

#### 方法

```javascript
// 发射粒子
particles.emit({
    x: 100,                   // X坐标
    y: 100,                   // Y坐标
    count: 10,               // 粒子数量
    config: {
        speed: { min: 1, max: 3 },
        life: { min: 0.5, max: 1 },
        size: { min: 2, max: 5 },
        color: '#FFD700',
        gravity: 0.1,
        spread: Math.PI * 2
    }
});

// 更新粒子（每帧调用）
particles.update(deltaTime);

// 渲染所有粒子
particles.render(ctx);

// 清除所有粒子
particles.clear();

// 获取存活粒子数量
const count = particles.getAliveCount();

// 暂停/恢复
particles.pause();
particles.resume();

// 设置最大粒子数（性能优化）
particles.setMaxParticles(1000);
```

#### 预设粒子效果

```javascript
// 星星特效（收集物品）
particles.emitStarBurst(x, y, count = 10);

// 爆炸特效
particles.emitExplosion(x, y, count = 20);

// 烟雾特效
particles.emitSmoke(x, y, count = 5);

// 火花特效
particles.emitSparks(x, y, count = 15);
```

#### 示例

```javascript
const particleSystem = new ParticleSystem();

// 游戏循环中
function gameLoop() {
    // 更新
    particleSystem.update(deltaTime);
    
    // 渲染
    particleSystem.render(ctx);
    
    // 检测碰撞
    if (collision) {
        // 发射星星特效
        particleSystem.emitStarBurst(x, y, 10);
        
        // 发射爆炸特效
        particleSystem.emitExplosion(x, y, 15);
    }
}
```

### SpriteSheet - 精灵图裁剪工具

```javascript
const sheet = new SpriteSheet(spriteSheetPath, {
    frameWidth: 64,
    frameHeight: 64,
    columns: 8
});
```

#### 方法

```javascript
// 获取单帧图片
const frame = sheet.getFrame(row, col);

// 获取动画帧列表
const frames = sheet.getAnimationFrames(row, startCol, endCol);

// 获取精灵尺寸
const { width, height } = sheet.getSize();

// 导出动画数据（用于保存/传输）
const data = sheet.exportAnimationData();

// 从数据导入
sheet.importAnimationData(data);
```

## 🎮 实用示例

### 完整角色系统

```javascript
class GameCharacter {
    constructor(spritePath, config) {
        this.x = config.x || 0;
        this.y = config.y || 0;
        this.scale = config.scale || 2;
        
        this.animator = new SpriteAnimator(spritePath, {
            frameWidth: config.frameWidth || 64,
            frameHeight: config.frameHeight || 64,
            columns: config.columns || 8,
            frameSpeed: config.frameSpeed || 150
        });
        
        this.setupAnimations();
    }
    
    setupAnimations() {
        this.animator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 3 });
        this.animator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
        this.animator.addAnimation('jump', { row: 2, startFrame: 0, endFrame: 3 });
        this.animator.addAnimation('attack', { row: 3, startFrame: 0, endFrame: 5, loop: false });
        this.animator.addAnimation('hit', { row: 4, startFrame: 0, endFrame: 2, loop: false });
        this.animator.addAnimation('death', { row: 5, startFrame: 0, endFrame: 5, loop: false });
    }
    
    update(deltaTime) {
        this.animator.update(deltaTime);
    }
    
    render(ctx) {
        ctx.save();
        
        if (!this.facingRight) {
            ctx.translate(this.x + this.width * this.scale / 2, 0);
            ctx.scale(-1, 1);
            ctx.translate(-(this.x + this.width * this.scale / 2), 0);
        }
        
        this.animator.render(ctx, this.x, this.y, this.scale);
        
        ctx.restore();
    }
    
    playAnimation(name) {
        this.animator.play(name);
    }
}

// 使用
const player = new GameCharacter('./player.png', {
    x: 100,
    y: 200,
    scale: 2
});

player.playAnimation('walk');
```

### 敌人系统

```javascript
class Enemy extends GameCharacter {
    constructor(spritePath, config) {
        super(spritePath, config);
        
        this.health = config.health || 1;
        this.speed = config.speed || 2;
        this.patrolRange = config.patrolRange || 100;
        this.startX = this.x;
        this.direction = 1;
    }
    
    setupAnimations() {
        this.animator.addAnimation('idle', { row: 0, startFrame: 0, endFrame: 5 });
        this.animator.addAnimation('walk', { row: 1, startFrame: 0, endFrame: 7 });
        this.animator.addAnimation('attack', { row: 2, startFrame: 0, endFrame: 5 });
        this.animator.addAnimation('death', { row: 3, startFrame: 0, endFrame: 6, loop: false });
    }
    
    update(deltaTime) {
        super.update(deltaTime);
        
        // 巡逻逻辑
        this.x += this.speed * this.direction;
        
        if (this.x > this.startX + this.patrolRange) {
            this.direction = -1;
            this.facingRight = false;
            this.animator.play('walk');
        } else if (this.x < this.startX - this.patrolRange) {
            this.direction = 1;
            this.facingRight = true;
            this.animator.play('walk');
        }
    }
}
```

### UI 按钮系统

```javascript
class UIButton {
    constructor(texturePath, config) {
        this.x = config.x || 0;
        this.y = config.y || 0;
        this.width = config.width || 200;
        this.height = config.height || 50;
        
        this.animator = new SpriteAnimator(texturePath, {
            frameWidth: this.width,
            frameHeight: this.height,
            columns: 3, // normal, hover, pressed
            frameSpeed: 0
        });
        
        this.animator.addAnimation('normal', { row: 0, startFrame: 0, endFrame: 0 });
        this.animator.addAnimation('hover', { row: 0, startFrame: 1, endFrame: 1 });
        this.animator.addAnimation('pressed', { row: 0, startFrame: 2, endFrame: 2 });
        
        this.state = 'normal';
        this.onClick = null;
        
        this.setupEvents();
    }
    
    setupEvents() {
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        if (this.isPointInButton(mouseX, mouseY)) {
            if (this.state !== 'hover') {
                this.state = 'hover';
                this.animator.play('hover');
            }
        } else {
            if (this.state !== 'normal') {
                this.state = 'normal';
                this.animator.play('normal');
            }
        }
    }
    
    handleMouseDown(e) {
        if (this.state === 'hover') {
            this.state = 'pressed';
            this.animator.play('pressed');
        }
    }
    
    handleMouseUp(e) {
        if (this.state === 'pressed' && this.onClick) {
            this.onClick();
        }
        this.state = 'hover';
        this.animator.play('hover');
    }
    
    isPointInButton(x, y) {
        return x >= this.x && x <= this.x + this.width &&
               y >= this.y && y <= this.y + this.height;
    }
    
    render(ctx) {
        this.animator.render(ctx, this.x, this.y, 1);
    }
}
```

## 🔧 调试工具

### 启用调试模式

```javascript
import { DEBUG_MODE } from './sprite-system.js';

DEBUG_MODE = true; // 启用调试输出
```

### 精灵图边框显示

在渲染时添加边框：

```javascript
// 精灵图边界
ctx.strokeStyle = 'yellow';
ctx.lineWidth = 2;
ctx.strokeRect(x, y, width * scale, height * scale);

// 当前帧信息
ctx.fillStyle = 'white';
ctx.font = '12px monospace';
ctx.fillText(`帧: ${animator.currentFrame}`, x, y - 5);
ctx.fillText(`动画: ${animator.getCurrentAnimation()}`, x, y - 20);
```

### 性能监控

```javascript
// 监控 FPS
let lastTime = performance.now();
let fps = 0;

function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    fps = 1000 / deltaTime;
    
    if (DEBUG_MODE && Math.floor(timestamp / 1000) !== Math.floor((timestamp - deltaTime) / 1000)) {
        console.log(`FPS: ${fps.toFixed(2)}`);
        console.log(`粒子数: ${particleSystem.getAliveCount()}`);
    }
}
```

## ⚡ 性能优化

### 1. 对象池

粒子系统使用对象池避免频繁创建销毁：

```javascript
particles.setMaxParticles(1000); // 根据需求调整
```

### 2. 离屏渲染

对复杂精灵预渲染：

```javascript
const offscreenCanvas = document.createElement('canvas');
offscreenCanvas.width = 64;
offscreenCanvas.height = 64;
const offCtx = offscreenCanvas.getContext('2d');

// 预渲染
offCtx.drawImage(spriteSheet, 0, 0, 64, 64, 0, 0, 64, 64);

// 使用
ctx.drawImage(offscreenCanvas, x, y);
```

### 3. 批量渲染

对同类型精灵合并渲染：

```javascript
class BatchRenderer {
    constructor() {
        this.sprites = [];
    }
    
    add(sprite, x, y) {
        this.sprites.push({ sprite, x, y });
    }
    
    render(ctx) {
        for (const { sprite, x, y } of this.sprites) {
            sprite.render(ctx, x, y);
        }
        this.sprites = [];
    }
}
```

### 4. 按需更新

```javascript
// 只在动画状态改变时更新
if (currentAnimation !== newAnimation) {
    animator.play(newAnimation);
}
```

## 📊 精灵图规格

### 标准规格

| 规格 | 尺寸 | 用途 |
|------|------|------|
| 小型 | 32x32 | 图标、道具 |
| 中型 | 64x64 | 角色、敌人 |
| 大型 | 96x96 | BOSS、大型角色 |
| 超大 | 128x128 | 特大型角色 |

### 网格布局

```
Atlas: 1536 x 1872 (8列 x 9行)
├─ 单帧: 192 x 208
├─ 动画行: 8帧
└─ 动画数: 9种
```

### 动画帧数建议

| 动画 | 帧数 | 时长(150ms/帧) |
|------|------|----------------|
| idle | 4-8 | 600-1200ms |
| walk | 6-8 | 900-1200ms |
| jump | 4-6 | 600-900ms |
| attack | 4-8 | 600-1200ms |
| hit | 3-4 | 450-600ms |
| death | 5-8 | 750-1200ms |

## 🎯 应用场景

### 1. 平台跳跃游戏

```javascript
// 角色
const player = new GameCharacter('./player.png', {
    x: 100, y: 400, scale: 2
});

// 敌人
const enemies = [
    new Enemy('./slime.png', { x: 300, y: 450, scale: 2 }),
    new Enemy('./skeleton.png', { x: 500, y: 450, scale: 2 })
];

// 道具
const coins = [
    new Collectible('./coin.png', { x: 200, y: 350 }),
    new Collectible('./coin.png', { x: 250, y: 350 })
];
```

### 2. RPG 游戏

```javascript
// 角色
const hero = new GameCharacter('./hero.png', {
    x: 400, y: 300, scale: 3
});

// 敌人
const dragon = new Enemy('./dragon.png', {
    x: 600, y: 250, scale: 4,
    health: 100,
    patrolRange: 200
});

// 技能特效
particles.emitStarBurst(hero.x, hero.y, 20);
```

### 3. 射击游戏

```javascript
// 子弹
const bullets = [];

function shoot(x, y) {
    bullets.push({
        x, y,
        speed: 10,
        animator: new SpriteAnimator('./bullet.png', {
            frameWidth: 16,
            frameHeight: 16,
            columns: 4,
            frameSpeed: 50
        })
    });
}

// 爆炸效果
particles.emitExplosion(x, y, 30);
```

## 🐛 常见问题

### Q: 精灵图加载失败？

**检查清单**：
1. 图片路径是否正确
2. CORS 是否配置
3. 文件格式是否支持

**解决方案**：
```javascript
const img = new Image();
img.crossOrigin = 'anonymous';
img.src = 'path/to/sprite.png';
```

### Q: 动画不流畅？

**优化建议**：
1. 增加帧数
2. 降低 frameSpeed
3. 使用插值平滑

### Q: 内存占用过高？

**优化方案**：
1. 使用 WebP 格式
2. 分批加载资源
3. 及时释放不需要的精灵图

### Q: 如何处理不同方向的动画？

**方法**：
```javascript
// 使用镜像
ctx.save();
ctx.translate(x + width / 2, 0);
ctx.scale(-1, 1);
ctx.translate(-(x + width / 2), 0);
sprite.render(ctx, x, y);
ctx.restore();
```

## 📝 更新日志

### v1.0.0
- ✅ 基础精灵图动画系统
- ✅ 资源加载管理
- ✅ 粒子效果系统
- ✅ 完整的文档和示例

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📜 许可证

MIT License - 可自由使用和修改。

---

## 💡 组合使用提示

结合其他技能使用可获得最佳效果：
- `Use Skill: game-character-design`：生成角色精灵图和完整动画配置，直接导入SpriteAnimator使用
- `Use Skill: doubao-api`：生成游戏背景、材质、UI等各类图片资源，通过ResourceLoader统一管理
- `Use Skill: img-game-dev`：快速开发完整的HTML5图片资源游戏，自动集成此精灵管理系统

---

**使用技巧**：
1. 先复制 `src/sprite-system.js` 到项目
2. 根据需求调整配置
3. 参考示例快速上手
4. 启用 DEBUG_MODE 调试

**技术支持**：
- 查看 examples/ 目录的完整示例
- 参考各组件的 API 文档
- 开启调试模式查看详细信息
