import Community from "../models/community.model.js";

const DEFAULT_COMMUNITY_META = {
  sports: {
    name: "Sports Community",
    description: "Default community for sports lovers",
  },
  fitness: {
    name: "Fitness Community",
    description: "Default community for fitness enthusiasts",
  },
  social: {
    name: "Social Causes Community",
    description: "Default community for social causes and meetups",
  },
};

export async function ensureDefaultCommunity(category) {
  const meta = DEFAULT_COMMUNITY_META[category];
  if (!meta) {
    throw new Error("Invalid community category");
  }

  const existing = await Community.findOne({ category });
  if (existing) return existing;

  return await Community.create({
    name: meta.name,
    description: meta.description,
    category,
    isDefault: true,
    groups: [],
  });
}
