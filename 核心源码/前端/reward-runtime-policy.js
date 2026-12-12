(() => {
  "use strict";

  // Pool names are not globally unique. For example, an announcement can use
  // the same English label for a decal and a loading screen. Preserve the
  // declared reward kind all the way through selection and rendering instead
  // of trying to infer it from a name after separate lists were flattened.
  const COLLECTIBLE_POOL_KEYS = Object.freeze(["decal", "camouflage", "decoration", "profile", "loading", "other"]);
  const POOL_KEYS = Object.freeze(["vehicles", ...COLLECTIBLE_POOL_KEYS]);

  function normalizedName(value) {
    return String(value ?? "").normalize("NFKC").trim();
  }

  function directPoolEntries(pool, poolKey) {
    if (!pool || !POOL_KEYS.includes(poolKey)) return [];
    if (poolKey === "vehicles") {
      return (Array.isArray(pool.vehicles) ? pool.vehicles : [])
        .map((name) => ({ name: normalizedName(name), rewardType: "vehicle" }))
        .filter((entry) => entry.name);
    }
    return (Array.isArray(pool[poolKey]) ? pool[poolKey] : [])
      .map((name) => ({ name: normalizedName(name), rewardType: poolKey }))
      .filter((entry) => entry.name);
  }

  function poolEntries(pool, poolKey) {
    if (!pool || !POOL_KEYS.includes(poolKey)) return [];
    if (poolKey !== "other") return directPoolEntries(pool, poolKey);
    return COLLECTIBLE_POOL_KEYS
      .filter((kind) => kind !== "other")
      .flatMap((kind) => directPoolEntries(pool, kind))
      .concat(directPoolEntries(pool, "other"));
  }

  function rewardTypesForName(pool, name) {
    const expectedName = normalizedName(name);
    if (!expectedName) return [];
    return POOL_KEYS
      .flatMap((poolKey) => directPoolEntries(pool, poolKey))
      .filter((entry) => entry.name === expectedName)
      .map((entry) => entry.rewardType)
      .filter((type, index, types) => types.indexOf(type) === index);
  }

  // Historical saves may no longer carry a usable box id.  Keep the
  // declaration-aware lookup above for normal draws, but expose a read-only
  // cross-box lookup for migration of those old records.  Returning every
  // matching kind is intentional: callers must still refuse ambiguous names
  // (for example TailSpin, which exists as both a decal and a loading screen)
  // instead of borrowing another category's artwork.
  function rewardTypesForBoxes(boxPools, name) {
    if (!boxPools || typeof boxPools !== "object") return [];
    const expectedName = normalizedName(name);
    if (!expectedName) return [];
    return Object.values(boxPools)
      .flatMap((pool) => rewardTypesForName(pool, expectedName))
      .filter((type, index, types) => types.indexOf(type) === index);
  }

  function containsReward(pool, name, rewardType) {
    const expectedName = normalizedName(name);
    const expectedType = String(rewardType ?? "").trim();
    if (!expectedName || !expectedType) return false;
    const poolKey = expectedType === "vehicle" ? "vehicles" : expectedType;
    return directPoolEntries(pool, poolKey).some((entry) => entry.name === expectedName && entry.rewardType === expectedType);
  }

  function verifiedPoolEntries(pool, poolKey, boxId, isVerifiedReward) {
    if (typeof isVerifiedReward !== "function") return [];
    return poolEntries(pool, poolKey).filter((entry) => isVerifiedReward(entry.name, entry.rewardType, boxId));
  }

  window.REWARD_RUNTIME_POLICY = Object.freeze({
    COLLECTIBLE_POOL_KEYS,
    POOL_KEYS,
    containsReward,
    directPoolEntries,
    poolEntries,
    rewardTypesForName,
    rewardTypesForBoxes,
    verifiedPoolEntries
  });
})();
