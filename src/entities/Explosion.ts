// entities/Explosion.ts
export interface Explosion {
    x: number;
    y: number;
    radius: number;
    frame: number;
    maxFrames: number;
}

export function updateAndDrawExplosions(
    explosions: Explosion[],
    ctx: CanvasRenderingContext2D,
    player: { x: number; y: number; radius: number; health: number },
    explosionDamage: number
): Explosion[] {
    return explosions.filter((exp) => {
        const alpha = 1 - exp.frame / exp.maxFrames;
        ctx.fillStyle = `rgba(255, 87, 87, ${alpha})`;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
        ctx.fill();

        const dx = player.x - exp.x;
        const dy = player.y - exp.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (exp.frame === 0 && dist <= exp.radius) {
            player.health = Math.max(0, player.health - explosionDamage);
        }

        exp.frame++;
        return exp.frame < exp.maxFrames;
    });
}
