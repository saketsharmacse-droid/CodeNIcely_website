import type { World, WorldKit } from "../runtime";
export async function fabrication(kit: WorldKit): Promise<World> {
  throw new Error(`fabrication: ${kit.tier}`);
}
