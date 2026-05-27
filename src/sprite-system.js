/**
 * Sprite Management System - 通用 2D 游戏精灵图管理系统
 * 
 * 提供完整的精灵图动画、资源加载、粒子效果等功能
 * 可无缝集成到任何 HTML5 游戏中
 * 
 * @version 1.0.0
 * @license MIT
 */

// 全局调试模式控制
const DEBUG_MODE = false;

/**
 * 调试日志输出
 * @param  {...any} args - 日志参数
 */
function debugLog(...args) {
    if (DEBUG_MODE) {
        console.log('[DEBUG]', new Date().toISOString(), ...args);
    }
}

// ========================================
// SpriteAnimator - 精灵图动画器
// ========================================

/**
 * 精灵图动画器类
 * 管理精灵图的动画播放、状态切换和渲染
 */
class SpriteAnimator {
    /**
     * @param {string} spriteSheetPath - 精灵图路径
     * @param {Object} config - 配置对象
     */
    constructor(spriteSheetPath, config = {}) {
        this.sheet = new Image();
        this.sheet.src = spriteSheetPath;
        this.loaded = false;
        
        this.sheet.onload = () => {
            this.loaded = true;
            debugLog('精灵图加载完成:', spriteSheetPath);
        };
        
        this.sheet.onerror = () => {
            console.error('精灵图加载失败:', spriteSheetPath);
        };
        
        this.frameWidth = config.frameWidth || 64;
        this.frameHeight = config.frameHeight || 64;
        this.columns = config.columns || 8;
        
        this.animations = {};
        this.currentAnimation = null;
        this.currentFrame = 0;
        this.frameTimer = 0;
        this.frameSpeed = config.frameSpeed || 150;
        
        debugLog('SpriteAnimator 初始化', {
            path: spriteSheetPath,
            frameSize: `${this.frameWidth}x${this.frameHeight}`,
            columns: this.columns
        });
    }
    
    /**
     * 添加动画
     * @param {string} name - 动画名称
     * @param {Object} config - 配置 {row, startFrame, endFrame, loop}
     */
    addAnimation(name, config) {
        this.animations[name] = {
            row: config.row || 0,
            startFrame: config.startFrame || 0,
            endFrame: config.endFrame || (this.columns - 1),
            loop: config.loop !== false
        };
        
        debugLog('添加动画:', name, config);
    }
    
    /**
     * 播放动画
     * @param {string} name - 动画名称
     */
    play(name) {
        if (this.currentAnimation !== name && this.animations[name]) {
            this.currentAnimation = name;
            this.currentFrame = this.animations[name].startFrame;
            this.frameTimer = 0;
            debugLog('播放动画:', name);
        }
    }
    
    /**
     * 更新动画状态
     * @param {number} deltaTime - 时间增量(ms)
     */
    update(deltaTime) {
        if (!this.currentAnimation) return;
        
        this.frameTimer += deltaTime;
        
        if (this.frameTimer >= this.frameSpeed) {
            const anim = this.animations[this.currentAnimation];
            
            this.currentFrame++;
            
            if (this.currentFrame > anim.endFrame) {
                if (anim.loop) {
                    this.currentFrame = anim.startFrame;
                } else {
                    this.currentFrame = anim.endFrame;
                }
            }
            
            this.frameTimer = 0;
        }
    }
    
    /**
     * 渲染精灵
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} scale - 缩放
     * @param {boolean} mirror - 是否镜像
     */
    render(ctx, x, y, scale = 1, mirror = false) {
        if (!this.currentAnimation || !this.loaded) return;
        
        const anim = this.animations[this.currentAnimation];
        const frameX = this.currentFrame * this.frameWidth;
        const frameY = anim.row * this.frameHeight;
        
        ctx.save();
        
        if (mirror) {
            ctx.translate(x + this.frameWidth * scale / 2, 0);
            ctx.scale(-1, 1);
            ctx.translate(-(x + this.frameWidth * scale / 2), 0);
        }
        
        ctx.drawImage(
            this.sheet,
            frameX, frameY,
            this.frameWidth, this.frameHeight,
            x, y,
            this.frameWidth * scale,
            this.frameHeight * scale
        );
        
        ctx.restore();
    }
    
    /**
     * 获取当前动画是否完成
     * @returns {boolean}
     */
    isAnimationComplete() {
        if (!this.currentAnimation) return true;
        
        const anim = this.animations[this.currentAnimation];
        return !anim.loop && this.currentFrame >= anim.endFrame;
    }
    
    /**
     * 获取动画器是否加载完成
     * @returns {boolean}
     */
    isLoaded() {
        return this.loaded;
    }
    
    /**
     * 设置帧速度
     * @param {number} speed - 帧间隔(ms)
     */
    setFrameSpeed(speed) {
        this.frameSpeed = speed;
    }
    
    /**
     * 获取当前动画名称
     * @returns {string|null}
     */
    getCurrentAnimation() {
        return this.currentAnimation;
    }
    
    /**
     * 获取精灵图尺寸
     * @returns {Object}
     */
    getSize() {
        return {
            width: this.frameWidth,
            height: this.frameHeight
        };
    }
}

// ========================================
// ResourceLoader - 资源加载器
// ========================================

/**
 * 资源加载器类
 * 管理游戏图片资源的预加载和批量加载
 */
class ResourceLoader {
    constructor() {
        this.images = {};
        this.loadedCount = 0;
        this.totalCount = 0;
        this.progressCallbacks = [];
        this.completeCallbacks = [];
    }
    
    /**
     * 加载单个图片
     * @param {string} name - 资源名称
     * @param {string} path - 图片路径
     * @returns {Promise}
     */
    loadImage(name, path) {
        return new Promise((resolve, reject) => {
            this.totalCount++;
            
            const img = new Image();
            img.onload = () => {
                this.images[name] = img;
                this.loadedCount++;
                this.notifyProgress(name);
                debugLog(`加载图片: ${name} (${this.loadedCount}/${this.totalCount})`);
                resolve(img);
            };
            
            img.onerror = () => {
                console.error(`图片加载失败: ${name} - ${path}`);
                this.totalCount--;
                reject(new Error(`Failed to load image: ${name}`));
            };
            
            img.src = path;
        });
    }
    
    /**
     * 批量加载图片
     * @param {Array} resources - 资源数组 [{name, path}, ...]
     * @returns {Promise}
     */
    async loadImages(resources) {
        debugLog('开始批量加载...');
        
        const promises = resources.map(res => this.loadImage(res.name, res.path));
        
        try {
            await Promise.all(promises);
            debugLog('所有资源加载完成');
            this.notifyComplete();
            return true;
        } catch (error) {
            console.error('资源加载失败:', error);
            return false;
        }
    }
    
    /**
     * 获取图片
     * @param {string} name - 资源名称
     * @returns {HTMLImageElement|null}
     */
    getImage(name) {
        return this.images[name] || null;
    }
    
    /**
     * 检查是否全部加载完成
     * @returns {boolean}
     */
    isLoaded() {
        return this.loadedCount >= this.totalCount && this.totalCount > 0;
    }
    
    /**
     * 获取加载进度
     * @returns {number}
     */
    getProgress() {
        if (this.totalCount === 0) return 1;
        return this.loadedCount / this.totalCount;
    }
    
    /**
     * 获取加载统计
     * @returns {Object}
     */
    getStats() {
        return {
            loaded: this.loadedCount,
            total: this.totalCount,
            progress: this.getProgress()
        };
    }
    
    /**
     * 设置进度更新回调
     * @param {Function} callback - 回调函数(progress, name)
     */
    onProgress(callback) {
        this.progressCallbacks.push(callback);
    }
    
    /**
     * 设置加载完成回调
     * @param {Function} callback - 回调函数
     */
    onComplete(callback) {
        this.completeCallbacks.push(callback);
    }
    
    /**
     * 通知进度更新
     * @param {string} name - 资源名称
     */
    notifyProgress(name) {
        const progress = this.getProgress();
        this.progressCallbacks.forEach(cb => cb(progress, name));
    }
    
    /**
     * 通知加载完成
     */
    notifyComplete() {
        this.completeCallbacks.forEach(cb => cb());
    }
    
    /**
     * 预加载资源（无阻塞）
     * @param {Array} resources - 资源数组
     * @returns {Promise}
     */
    preload(resources) {
        return this.loadImages(resources);
    }
    
    /**
     * 清除所有资源
     */
    clear() {
        this.images = {};
        this.loadedCount = 0;
        this.totalCount = 0;
        debugLog('资源已清除');
    }
}

// ========================================
// Particle - 粒子类
// ========================================

/**
 * 粒子类
 * 表示一个单独的粒子
 */
class Particle {
    constructor(x, y, config) {
        this.x = x;
        this.y = y;
        this.vx = config.vx || 0;
        this.vy = config.vy || 0;
        this.size = config.size || 5;
        this.color = config.color || '#FFD700';
        this.life = config.life || 1;
        this.maxLife = this.life;
        this.gravity = config.gravity || 0;
        this.alpha = 1;
        this.decay = config.decay || 0.02;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    }
    
    /**
     * 更新粒子状态
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.life -= this.decay;
        this.alpha = Math.max(0, this.life / this.maxLife);
        this.rotation += this.rotationSpeed;
    }
    
    /**
     * 渲染粒子
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    render(ctx) {
        if (this.life <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    /**
     * 检查粒子是否存活
     * @returns {boolean}
     */
    isAlive() {
        return this.life > 0;
    }
}

// ========================================
// ParticleSystem - 粒子系统
// ========================================

/**
 * 粒子系统类
 * 管理大量粒子的发射、更新和渲染
 */
class ParticleSystem {
    constructor(maxParticles = 1000) {
        this.particles = [];
        this.maxParticles = maxParticles;
        this.paused = false;
        this.presets = {};
        
        this.setupPresets();
        
        debugLog('ParticleSystem 初始化', { maxParticles });
    }
    
    /**
     * 设置预设粒子效果
     */
    setupPresets() {
        // 星星特效
        this.presets.star = {
            count: 10,
            config: {
                speed: { min: 2, max: 5 },
                size: { min: 3, max: 6 },
                life: { min: 0.5, max: 1 },
                color: '#FFD700',
                gravity: 0.1,
                decay: 0.02
            }
        };
        
        // 爆炸特效
        this.presets.explosion = {
            count: 20,
            config: {
                speed: { min: 3, max: 8 },
                size: { min: 5, max: 10 },
                life: { min: 0.3, max: 0.8 },
                color: '#FF4500',
                gravity: 0.2,
                decay: 0.03
            }
        };
        
        // 烟雾特效
        this.presets.smoke = {
            count: 5,
            config: {
                speed: { min: 0.5, max: 1.5 },
                size: { min: 8, max: 15 },
                life: { min: 1, max: 2 },
                color: '#808080',
                gravity: -0.05,
                decay: 0.01
            }
        };
        
        // 火花特效
        this.presets.spark = {
            count: 15,
            config: {
                speed: { min: 2, max: 6 },
                size: { min: 2, max: 4 },
                life: { min: 0.3, max: 0.6 },
                color: '#FFFF00',
                gravity: 0.15,
                decay: 0.04
            }
        };
    }
    
    /**
     * 发射粒子
     * @param {Object} options - 选项
     */
    emit(options) {
        const count = options.count || 10;
        const config = options.config || {};
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const angle = config.spread ? 
                Math.random() * config.spread - config.spread / 2 :
                Math.random() * Math.PI * 2;
            
            const speed = this.randomRange(config.speed?.min || 1, config.speed?.max || 3);
            
            const particle = new Particle(options.x, options.y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - (config.upwardBias || 0),
                size: this.randomRange(config.size?.min || 3, config.size?.max || 6),
                color: config.color || '#FFD700',
                life: this.randomRange(config.life?.min || 0.5, config.life?.max || 1),
                gravity: config.gravity || 0,
                decay: config.decay || 0.02
            });
            
            this.particles.push(particle);
        }
        
        debugLog('发射粒子:', count, options.x, options.y);
    }
    
    /**
     * 发射星星特效
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} count - 数量
     */
    emitStarBurst(x, y, count = 10) {
        this.emit({
            x, y,
            count,
            ...this.presets.star
        });
    }
    
    /**
     * 发射爆炸特效
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} count - 数量
     */
    emitExplosion(x, y, count = 20) {
        this.emit({
            x, y,
            count,
            ...this.presets.explosion
        });
    }
    
    /**
     * 发射烟雾特效
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} count - 数量
     */
    emitSmoke(x, y, count = 5) {
        this.emit({
            x, y,
            count,
            ...this.presets.smoke
        });
    }
    
    /**
     * 发射火花特效
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} count - 数量
     */
    emitSparks(x, y, count = 15) {
        this.emit({
            x, y,
            count,
            ...this.presets.spark
        });
    }
    
    /**
     * 更新所有粒子
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        if (this.paused) return;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            
            if (!this.particles[i].isAlive()) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    /**
     * 渲染所有粒子
     * @param {CanvasRenderingContext2D} ctx - 画布上下文
     */
    render(ctx) {
        for (const particle of this.particles) {
            particle.render(ctx);
        }
    }
    
    /**
     * 清除所有粒子
     */
    clear() {
        this.particles = [];
    }
    
    /**
     * 获取存活粒子数量
     * @returns {number}
     */
    getAliveCount() {
        return this.particles.length;
    }
    
    /**
     * 暂停粒子系统
     */
    pause() {
        this.paused = true;
    }
    
    /**
     * 恢复粒子系统
     */
    resume() {
        this.paused = false;
    }
    
    /**
     * 设置最大粒子数
     * @param {number} max - 最大数量
     */
    setMaxParticles(max) {
        this.maxParticles = max;
        debugLog('最大粒子数设置为:', max);
    }
    
    /**
     * 随机范围
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number}
     */
    randomRange(min, max) {
        return min + Math.random() * (max - min);
    }
}

// ========================================
// SpriteSheet - 精灵图裁剪工具
// ========================================

/**
 * 精灵图裁剪工具类
 * 提供精灵图的帧提取和动画数据管理
 */
class SpriteSheet {
    /**
     * @param {string} imagePath - 精灵图路径
     * @param {Object} config - 配置
     */
    constructor(imagePath, config = {}) {
        this.image = new Image();
        this.image.src = imagePath;
        
        this.frameWidth = config.frameWidth || 64;
        this.frameHeight = config.frameHeight || 64;
        this.columns = config.columns || 8;
        
        this.animationData = {};
    }
    
    /**
     * 获取单帧图片数据
     * @param {number} row - 行索引
     * @param {number} col - 列索引
     * @returns {Object}
     */
    getFrame(row, col) {
        return {
            x: col * this.frameWidth,
            y: row * this.frameHeight,
            width: this.frameWidth,
            height: this.frameHeight
        };
    }
    
    /**
     * 获取动画帧列表
     * @param {number} row - 行索引
     * @param {number} startCol - 开始列
     * @param {number} endCol - 结束列
     * @returns {Array}
     */
    getAnimationFrames(row, startCol, endCol) {
        const frames = [];
        
        for (let col = startCol; col <= endCol; col++) {
            frames.push(this.getFrame(row, col));
        }
        
        return frames;
    }
    
    /**
     * 获取精灵图尺寸
     * @returns {Object}
     */
    getSize() {
        return {
            width: this.frameWidth,
            height: this.frameHeight
        };
    }
    
    /**
     * 导出动画数据
     * @returns {Object}
     */
    exportAnimationData() {
        return {
            frameSize: {
                width: this.frameWidth,
                height: this.frameHeight
            },
            columns: this.columns,
            animations: this.animationData
        };
    }
    
    /**
     * 从数据导入
     * @param {Object} data - 动画数据
     */
    importAnimationData(data) {
        this.frameWidth = data.frameSize.width;
        this.frameHeight = data.frameSize.height;
        this.columns = data.columns;
        this.animationData = data.animations;
    }
}

// ========================================
// 导出
// ========================================

window.SpriteAnimator = SpriteAnimator;
window.ResourceLoader = ResourceLoader;
window.Particle = Particle;
window.ParticleSystem = ParticleSystem;
window.SpriteSheet = SpriteSheet;
window.DEBUG_MODE = DEBUG_MODE;
window.debugLog = debugLog;

// ES6 模块导出
export { 
    SpriteAnimator, 
    ResourceLoader, 
    Particle, 
    ParticleSystem, 
    SpriteSheet, 
    DEBUG_MODE, 
    debugLog 
};
