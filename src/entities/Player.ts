// entities/Player.ts
const PLAYER_RADIUS = 20;
const PLAYER_COLOR = '#3b82f6';
const PLAYER_SPEED = 4;
const PLAYER_INITIAL_HEALTH = 100;
const HEALTH_BAR_WIDTH = 50;
const HEALTH_BAR_HEIGHT = 6;
const HEALTH_BAR_OFFSET = 20;

export const player = {
    x: 0,
    y: 0,
    radius: PLAYER_RADIUS,
    color: PLAYER_COLOR,
    health: PLAYER_INITIAL_HEALTH,
};

export const updatePlayerPosition = (
    keysPressed: Record<string, boolean>,
    canvasWidth: number,
    canvasHeight: number
) => {
    if (keysPressed['w'] || keysPressed['arrowup']) player.y -= PLAYER_SPEED;
    if (keysPressed['s'] || keysPressed['arrowdown']) player.y += PLAYER_SPEED;
    if (keysPressed['a'] || keysPressed['arrowleft']) player.x -= PLAYER_SPEED;
    if (keysPressed['d'] || keysPressed['arrowright']) player.x += PLAYER_SPEED;

    player.x = Math.max(player.radius, Math.min(canvasWidth - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(canvasHeight - player.radius, player.y));
};

export const drawPlayer = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
};

export const drawHealthBar = (ctx: CanvasRenderingContext2D) => {
    const barX = player.x - HEALTH_BAR_WIDTH / 2;
    const barY = player.y - player.radius - HEALTH_BAR_OFFSET;

    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);

    const healthRatio = Math.max(0, Math.min(player.health / 100, 1));
    ctx.fillStyle =
        healthRatio > 0.5 ? '#4ade80' : healthRatio > 0.25 ? '#facc15' : '#ef4444';

    ctx.fillRect(barX, barY, HEALTH_BAR_WIDTH * healthRatio, HEALTH_BAR_HEIGHT);
};
