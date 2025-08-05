export type Player = {
    x: number
    y: number
    radius: number
    color: string
    health: number
}

export type Grenade = {
    x: number
    y: number
    radius: number
    color: string
    vx: number
    vy: number
    gravity: number
    isExploded: boolean
}

export type GameState = {
    player: Player
    grenade: Grenade
}
