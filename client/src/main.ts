import { Application, Container } from 'pixi.js';
import { Map } from './game/Map';
import { Player } from './game/Player';

class Game {
    private app!: Application;
    private map!: Map;
    private player!: Player;
    private worldContainer!: Container;
    private readonly CAMERA_LERP = 0.1;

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
            background: '#1099bb',
            antialias: true,
        });

        this.setupWorld();
        this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
    }

    private setupWorld(): void {
        this.worldContainer = new Container();
        this.app.stage.addChild(this.worldContainer);

        this.map = new Map();
        this.player = new Player(100, 100, 20);

        this.worldContainer.addChild(this.map);
        this.worldContainer.addChild(this.player);
    }

    private update(deltaTime: number): void {
        this.player.update(deltaTime);

        const screenCenterX = this.app.screen.width / 2;
        const screenCenterY = this.app.screen.height / 2;
        
        this.player.x = screenCenterX;
        this.player.y = screenCenterY;

        const targetWorldX = screenCenterX - this.player.worldX;
        const targetWorldY = screenCenterY - this.player.worldY;
        const lerpFactor = 1 - Math.pow(1 - this.CAMERA_LERP, deltaTime);

        this.worldContainer.x += (targetWorldX - this.worldContainer.x) * lerpFactor;
        this.worldContainer.y += (targetWorldY - this.worldContainer.y) * lerpFactor;
    }
}

new Game();
