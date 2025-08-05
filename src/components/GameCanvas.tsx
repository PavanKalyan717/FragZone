// GameCanvas.tsx
import { useEffect, useRef } from 'react';
import { player, updatePlayerPosition, drawPlayer, drawHealthBar } from '../entities/Player';
import { updateAndDrawGrenades, spawnGrenade } from '../entities/Grenade';
import { updateAndDrawExplosions } from '../entities/Explosion';
import { ARENA_BG_COLOR } from '../constants';
import type { Grenade } from '../entities/Grenade';
import type { Explosion } from '../entities/Explosion';

interface Thud {
    x: number;
    y: number;
    radius: number;
    alpha: number;
    lifetime: number;
}

const GameCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const keysPressed: Record<string, boolean> = {};
    const mouse = useRef({ x: 0, y: 0 });
    const grenades = useRef<Grenade[]>([]);
    const explosions = useRef<Explosion[]>([]);
    const thuds = useRef<Thud[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const EXPLOSION_RADIUS = 50;
        const EXPLOSION_FRAMES = 15;
        const EXPLOSION_DAMAGE = 20;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            player.x = canvas.width / 2;
            player.y = canvas.height / 2;
        };

        const drawPowerArrow = (power: number, angle: number) => {
            const { x, y } = player;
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

            ctx.strokeStyle = power > 80 ? '#ef4444' : power > 50 ? '#facc15' : '#4ade80';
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

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = ARENA_BG_COLOR;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            updatePlayerPosition(keysPressed, canvas.width, canvas.height);
            drawPlayer(ctx);
            drawHealthBar(ctx);

            const dx = mouse.current.x - player.x;
            const dy = mouse.current.y - player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const clampedDistance = Math.min(distance, 150);
            const power = (clampedDistance / 150) * 100;
            const angle = Math.atan2(dy, dx);

            drawPowerArrow(power, angle);

            grenades.current = updateAndDrawGrenades(
                grenades.current,
                ctx,
                explosions.current,
                EXPLOSION_RADIUS,
                EXPLOSION_FRAMES,
                (x, y) => {
                    thuds.current.push({ x, y, radius: 5, alpha: 0.5, lifetime: 30 });
                }
            );

            explosions.current = updateAndDrawExplosions(
                explosions.current,
                ctx,
                player,
                EXPLOSION_DAMAGE
            );

            thuds.current.forEach((t) => {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 255, ${t.alpha})`;
                ctx.lineWidth = 2;
                ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
                ctx.stroke();
            });
            thuds.current = thuds.current
                .map((t) => ({
                    ...t,
                    radius: t.radius + 0.6,
                    alpha: t.alpha - 0.02,
                    lifetime: t.lifetime - 1
                }))
                .filter((t) => t.lifetime > 0);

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
            const dx = mouse.current.x - player.x;
            const dy = mouse.current.y - player.y;
            const angle = Math.atan2(dy, dx);
            const distance = Math.sqrt(dx * dx + dy * dy);
            const clampedDistance = Math.min(distance, 150);
            const power = (clampedDistance / 150) * 100;
            const velocityScale = power / 20;
            const timeInAir = Math.round(power * 0.8);

            grenades.current.push(
                spawnGrenade(player.x, player.y, angle, velocityScale, timeInAir)
            );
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
