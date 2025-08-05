// entities/Grenade.ts
export interface Grenade {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    timeLeft: number;
    isPrimed?: boolean;
    armingTime?: number;
    initialTime: number;
    bounceFlags?: {
        b1: boolean;
        b2: boolean;
        b3: boolean;
    };
}

const ARMING_FRAMES = 120;

export function spawnGrenade(
    x: number,
    y: number,
    angle: number,
    velocityScale: number,
    timeInAir: number
): Grenade {
    return {
        x,
        y,
        vx: Math.cos(angle) * velocityScale,
        vy: Math.sin(angle) * velocityScale,
        radius: 5,
        timeLeft: timeInAir,
        initialTime: timeInAir,
        bounceFlags: { b1: false, b2: false, b3: false }
    };
}

export function updateAndDrawGrenades(
    grenades: Grenade[],
    ctx: CanvasRenderingContext2D,
    explosions: {
        x: number;
        y: number;
        radius: number;
        frame: number;
        maxFrames: number;
    }[],
    explosionRadius: number,
    explosionFrames: number,
    onThud?: (x: number, y: number) => void
): Grenade[] {
    return grenades.filter((g) => {
        const totalTime = g.timeLeft + (g.armingTime ?? ARMING_FRAMES);
        const initialTime = g.initialTime ?? totalTime;
        const progress = 1 - g.timeLeft / initialTime;

        if (!g.bounceFlags) g.bounceFlags = { b1: false, b2: false, b3: false };

        if (!g.isPrimed && onThud) {
            if (progress >= 0.55 && !g.bounceFlags.b1) {
                onThud(g.x, g.y);
                g.bounceFlags.b1 = true;
            }
            if (progress >= 0.75 && !g.bounceFlags.b2) {
                onThud(g.x, g.y);
                g.bounceFlags.b2 = true;
            }
            if (progress >= 0.9 && !g.bounceFlags.b3) {
                onThud(g.x, g.y);
                g.bounceFlags.b3 = true;
            }
        }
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
                explosions.push({
                    x: g.x,
                    y: g.y,
                    radius: explosionRadius,
                    frame: 0,
                    maxFrames: explosionFrames,
                });
                return false;
            }
        }

        const blink =
            g.isPrimed &&
            Math.floor((ARMING_FRAMES - (g.armingTime ?? 0)) / 10) % 2 === 0;
        ctx.fillStyle = blink ? '#facc15' : '#f87171';
        let scale = 1;
        if (!g.isPrimed && g.initialTime > 0) {
            if (progress < 0.55) {
                const p = progress / 0.55;
                scale = 1 + Math.sin(p * Math.PI) * 1.6;
            } else if (progress < 0.75) {
                const p = (progress - 0.55) / 0.2;
                scale = 1 + Math.sin(p * Math.PI) * 1.2;
            } else if (progress < 0.9) {
                const p = (progress - 0.75) / 0.15;
                scale = 1 + Math.sin(p * Math.PI) * 0.8;
            }
        }

        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius * scale, 0, Math.PI * 2); // grenade draw
        ctx.fill();

        return true;
    });
}
