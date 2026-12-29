import type { World, WorldKit } from "../runtime";
export async function dive(kit: WorldKit): Promise<World> {
  throw new Error(`dive: ${kit.tier}`);
}
