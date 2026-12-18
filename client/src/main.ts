import { Application, Container, Graphics, FillGradient } from 'pixi.js';
import { Map } from './game/Map';
import { Player } from './game/Player';

interface Particle {
  graphic: Graphics;
  vx: number;
  vy: number;
  alphaSpeed: number;
  baseAlpha: number;
}

class Game {
  private app!: Application;
  private map!: Map;
  private player!: Player;
  private worldContainer!: Container;
  private atmosphereLayer!: Container;
  private vignette!: Graphics;
  private particles: Particle[] = [];
  private elapsed = 0;
  private prevWorldX = 0;
  private prevWorldY = 0;

  private readonly CAMERA_LERP = 0.08;
  private readonly PARTICLE_COUNT = 65;

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    if (!canvas) throw new Error('Canvas element #gameCanvas not found.');

    this.app = new Application();
    await this.app.init({
      canvas,
      resizeTo: window,
      background: '#08121e',
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    this.setupWorld();
    this.setupAtmosphere();
    this.setupVignette();

    window.addEventListener('resize', () => this.drawVignette());
    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  private setupWorld(): void {
    this.worldContainer = new Container();
    this.app.stage.addChild(this.worldContainer);

    this.map = new Map();
    this.player = new Player(100, 100, 20);
    this.prevWorldX = this.player.worldX;
    this.prevWorldY = this.player.worldY;

    this.worldContainer.addChild(this.map);
    this.worldContainer.addChild(this.player);

    const screenCenterX = this.app.screen.width / 2;
    const screenCenterY = this.app.screen.height / 2;
    this.player.x = screenCenterX;
    this.player.y = screenCenterY;
    this.worldContainer.x = screenCenterX - this.player.worldX;
    this.worldContainer.y = screenCenterY - this.player.worldY;
  }

  private setupAtmosphere(): void {
    this.atmosphereLayer = new Container();
    this.worldContainer.addChild(this.atmosphereLayer);

    const colors = [0x6ee7b7, 0x38bdf8, 0xfde047, 0xc084fc];

    for (let i = 0; i < this.PARTICLE_COUNT; i++) {
      const graphic = new Graphics();
      const radius = 1.5 + Math.random() * 2.5;
      const color = colors[Math.floor(Math.random() * colors.length)];

      graphic.circle(0, 0, radius * 2.5).fill({ color, alpha: 0.15 });
      graphic.circle(0, 0, radius).fill({ color, alpha: 0.85 });

      graphic.x = this.player.worldX + (Math.random() - 0.5) * 2000;
      graphic.y = this.player.worldY + (Math.random() - 0.5) * 2000;

      this.atmosphereLayer.addChild(graphic);

      this.particles.push({
        graphic,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.15 - Math.random() * 0.35,
        alphaSpeed: 0.02 + Math.random() * 0.03,
        baseAlpha: 0.4 + Math.random() * 0.6,
      });
    }
  }

  private setupVignette(): void {
    this.vignette = new Graphics();
    this.vignette.eventMode = 'none';
    this.app.stage.addChild(this.vignette);
    this.drawVignette();
  }

  private drawVignette(): void {
    const { width, height } = this.app.screen;
    const radius = Math.hypot(width, height) * 0.55;

    const gradient = new FillGradient({
      type: 'radial',
      center: { x: width / 2, y: height / 2 },
      innerRadius: radius * 0.35,
      outerCenter: { x: width / 2, y: height / 2 },
      outerRadius: radius,
      colorStops: [
        { offset: 0, color: 'rgba(6, 12, 24, 0)' },
        { offset: 0.7, color: 'rgba(6, 12, 24, 0.25)' },
        { offset: 1, color: 'rgba(4, 8, 18, 0.72)' },
      ],
      textureSpace: 'global',
    });

    this.vignette.clear();
    this.vignette.rect(0, 0, width, height).fill(gradient);
  }

  private update(deltaTime: number): void {
    this.elapsed += deltaTime;
    this.player.update(deltaTime);

    const screenCenterX = this.app.screen.width / 2;
    const screenCenterY = this.app.screen.height / 2;

    const vx = this.player.worldX - this.prevWorldX;
    const vy = this.player.worldY - this.prevWorldY;
    this.prevWorldX = this.player.worldX;
    this.prevWorldY = this.player.worldY;

    const speed = Math.hypot(vx, vy);
    const targetScale = Math.max(0.92, 1 - speed * 0.008);
    const zoomLerp = 1 - Math.pow(1 - 0.05, deltaTime);
    const currentScale =
      this.worldContainer.scale.x + (targetScale - this.worldContainer.scale.x) * zoomLerp;
    this.worldContainer.scale.set(currentScale);

    const lookAheadX = vx * 12;
    const lookAheadY = vy * 12;

    const targetWorldX = screenCenterX - (this.player.worldX + lookAheadX) * currentScale;
    const targetWorldY = screenCenterY - (this.player.worldY + lookAheadY) * currentScale;

    const lerpFactor = 1 - Math.pow(1 - this.CAMERA_LERP, deltaTime);
    this.worldContainer.x += (targetWorldX - this.worldContainer.x) * lerpFactor;
    this.worldContainer.y += (targetWorldY - this.worldContainer.y) * lerpFactor;

    this.player.x = (screenCenterX - this.worldContainer.x) / currentScale;
    this.player.y = (screenCenterY - this.worldContainer.y) / currentScale;

    this.updateParticles(deltaTime);
  }

  private updateParticles(deltaTime: number): void {
    const bound = 1100;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.graphic.x += p.vx * deltaTime;
      p.graphic.y += p.vy * deltaTime;
      p.graphic.alpha =
        p.baseAlpha * (0.5 + 0.5 * Math.sin(this.elapsed * p.alphaSpeed + i));

      const dx = p.graphic.x - this.player.worldX;
      const dy = p.graphic.y - this.player.worldY;

      if (dx > bound) p.graphic.x -= bound * 2;
      else if (dx < -bound) p.graphic.x += bound * 2;

      if (dy > bound) p.graphic.y -= bound * 2;
      else if (dy < -bound) p.graphic.y += bound * 2;
    }
  }
}

new Game();
