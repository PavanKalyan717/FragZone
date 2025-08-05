
// GameCanvas.tsx
import { useEffect, useRef } from 'react';
import {
    PLAYER_RADIUS,
    PLAYER_COLOR,
    PLAYER_SPEED,
    PLAYER_INITIAL_HEALTH,
    HEALTH_BAR_WIDTH,
    HEALTH_BAR_HEIGHT,
    HEALTH_BAR_OFFSET,
    ARENA_BG_COLOR,
} from '../constants';

const GameCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const player = useRef({
        x: 0,
        y: 0,
        radius: PLAYER_RADIUS,
        color: PLAYER_COLOR,
        health: PLAYER_INITIAL_HEALTH,
    });

    const keysPressed: Record<string, boolean> = {};
    const mouse = useRef({ x: 0, y: 0 });

    const grenades = useRef<
        {
            x: number;
            y: number;
            vx: number;
            vy: number;
            radius: number;
            timeLeft: number;
            isPrimed?: boolean;
            armingTime?: number;
        }[]
    >([]);

    const explosions = useRef<
        {
            x: number;
            y: number;
            radius: number;
            frame: number;
            maxFrames: number;
        }[]
    >([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const speed = PLAYER_SPEED;
        const EXPLOSION_RADIUS = 50;
        const EXPLOSION_FRAMES = 15;
        const EXPLOSION_DAMAGE = 20;
        const ARMING_FRAMES = 80;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            player.current.x = canvas.width / 2;
            player.current.y = canvas.height / 2;
        };

        const drawPlayer = () => {
            const { x, y, radius, color } = player.current;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        };

        const drawHealthBar = () => {
            const { x, y, radius, health } = player.current;
            const barX = x - HEALTH_BAR_WIDTH / 2;
            const barY = y - radius - HEALTH_BAR_OFFSET;

            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT);

            const healthRatio = Math.max(0, Math.min(health / 100, 1));
            ctx.fillStyle =
                healthRatio > 0.5
                    ? '#4ade80'
                    : healthRatio > 0.25
                        ? '#facc15'
                        : '#ef4444';

            ctx.fillRect(barX, barY, HEALTH_BAR_WIDTH * healthRatio, HEALTH_BAR_HEIGHT);
        };

        const drawPowerArrow = (power: number, angle: number) => {
            const { x, y } = player.current;

            const shaftLength = 70;
            const shaftWidth = 8;
            const headLength = 8;
            const headAngle = Math.PI / 8;

            const dirX = Math.cos(angle);
            const dirY = Math.sin(angle);

            const shaftEndX = x + dirX * shaftLength;
            const shaftEndY = y + dirY * shaftLength;

            const fillLength = (power / 100) * shaftLength;

            ctx.strokeStyle = '#555';
            ctx.lineWidth = shaftWidth;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(shaftEndX, shaftEndY);
            ctx.stroke();

            ctx.strokeStyle =
                power > 80 ? '#ef4444' : power > 50 ? '#facc15' : '#4ade80';
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + dirX * fillLength, y + dirY * fillLength);
            ctx.stroke();

            const arrowTipX = shaftEndX;
            const arrowTipY = shaftEndY;
            const leftX = arrowTipX - headLength * Math.cos(angle - headAngle);
            const leftY = arrowTipY - headLength * Math.sin(angle - headAngle);
            const rightX = arrowTipX - headLength * Math.cos(angle + headAngle);
            const rightY = arrowTipY - headLength * Math.sin(angle + headAngle);

            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(arrowTipX, arrowTipY);
            ctx.lineTo(leftX, leftY);
            ctx.moveTo(arrowTipX, arrowTipY);
            ctx.lineTo(rightX, rightY);
            ctx.stroke();
        };

        const updatePlayerPosition = () => {
            const k = keysPressed;
            if (k['w'] || k['arrowup']) player.current.y -= speed;
            if (k['s'] || k['arrowdown']) player.current.y += speed;
            if (k['a'] || k['arrowleft']) player.current.x -= speed;
            if (k['d'] || k['arrowright']) player.current.x += speed;

            player.current.x = Math.max(
                player.current.radius,
                Math.min(canvas.width - player.current.radius, player.current.x)
            );
            player.current.y = Math.max(
                player.current.radius,
                Math.min(canvas.height - player.current.radius, player.current.y)
            );
        };

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = ARENA_BG_COLOR;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            updatePlayerPosition();
            drawPlayer();
            drawHealthBar();

            const dx = mouse.current.x - player.current.x;
            const dy = mouse.current.y - player.current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const clampedDistance = Math.min(distance, 150);
            const power = (clampedDistance / 150) * 100;
            const angle = Math.atan2(dy, dx);

            drawPowerArrow(power, angle);

            grenades.current = grenades.current.filter((g) => {
                if (g.timeLeft > 0) {
                    g.x += g.vx;
                    g.y += g.vy;
                    g.timeLeft--;
                } else {
                    g.vx = 0;
                    g.vy = 0;
                    g.isPrimed = true;
                    g.armingTime = (g.armingTime ?? ARMING_FRAMES) - 1;

                    if (g.armingTime <= 0) {
                        explosions.current.push({
                            x: g.x,
                            y: g.y,
                            radius: EXPLOSION_RADIUS,
                            frame: 0,
                            maxFrames: EXPLOSION_FRAMES,
                        });
                        return false;
                    }
                }

                // Draw grenade (blinking when primed)
                const blink = g.isPrimed && Math.floor((ARMING_FRAMES - g.armingTime) / 10) % 2 === 0;
                ctx.fillStyle = blink ? '#facc15' : '#f87171';
                ctx.beginPath();
                ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
                ctx.fill();

                return true;
            });

            explosions.current = explosions.current.filter((exp) => {
                const alpha = 1 - exp.frame / exp.maxFrames;
                ctx.fillStyle = `rgba(255, 87, 87, ${alpha})`;
                ctx.beginPath();
                ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
                ctx.fill();

                const dx = player.current.x - exp.x;
                const dy = player.current.y - exp.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (exp.frame === 0 && dist <= exp.radius) {
                    player.current.health = Math.max(0, player.current.health - EXPLOSION_DAMAGE);
                }

                exp.frame++;
                return exp.frame < exp.maxFrames;
            });

            requestAnimationFrame(render);
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            keysPressed[e.key.toLowerCase()] = true;
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            keysPressed[e.key.toLowerCase()] = false;
        };

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.current.x = e.clientX - rect.left;
            mouse.current.y = e.clientY - rect.top;
        };

        const handleMouseDown = () => {
            const playerPos = player.current;
            const dx = mouse.current.x - playerPos.x;
            const dy = mouse.current.y - playerPos.y;
            const angle = Math.atan2(dy, dx);
            const distance = Math.sqrt(dx * dx + dy * dy);
            const clampedDistance = Math.min(distance, 150);
            const power = (clampedDistance / 150) * 100;
            const velocityScale = power / 20;
            const timeInAir = Math.round(power * 0.8);

            grenades.current.push({
                x: playerPos.x,
                y: playerPos.y,
                vx: Math.cos(angle) * velocityScale,
                vy: Math.sin(angle) * velocityScale,
                radius: 5,
                timeLeft: timeInAir,
            });
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mousedown', handleMouseDown);

        render();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mousedown', handleMouseDown);
        };
    }, []);

    return <canvas ref={canvasRef} style={{ display: 'block' }} />;
};

export default GameCanvas;
