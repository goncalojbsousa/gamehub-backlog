/** Does `mine` beat `target`? Lower wins when the game scores ASC (golf, time). */
export function beats(order: 'ASC' | 'DESC', mine: number, target: number): boolean {
    return order === 'ASC' ? mine < target : mine > target;
}

/** Points still needed to beat `target` (strictly). */
export function pointsToBeat(order: 'ASC' | 'DESC', mine: number, target: number): number {
    return beats(order, mine, target) ? 0 : Math.abs(target - mine) + 1;
}
