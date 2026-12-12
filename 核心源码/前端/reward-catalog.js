(() => {
  "use strict";

  // The catalog is intentionally conservative. A reward may be shown in an
  // active draw only when it has both an official Chinese name and a dedicated,
  // unique local image mapping. Entries that are still being audited remain in
  // the announcement source data, but cannot silently borrow another reward's
  // thumbnail.
  const SUPPORTED_KINDS = new Set(["vehicle", "camouflage", "decal", "decoration", "profile", "loading", "other"]);

  // The historical prize data includes a legacy presentation registry.  Its
  // synthesized SVG entries were useful while locating assets, but they are
  // not reward art: they generate a label/monogram card rather than showing
  // the actual item.  Never expose those entries for any reward type.  A
  // missing exact image must fail closed instead of looking like an unrelated
  // collectible, both for new draws and restored inventories.
  const SYNTHESIZED_PRESENTATION_ASSET_PATHS = new Set(Object.values(window.LOCAL_REWARD_PRESENTATION_MEDIA ?? {})
    .filter((entry) => entry && typeof entry === "object" && entry.origin === "synthesized")
    .map((entry) => String(entry.assetPath ?? "")));

  function normalizedKind(kind) {
    const value = String(kind || "other").trim();
    return SUPPORTED_KINDS.has(value) ? value : "other";
  }

  function rewardId(kind, name) {
    return `${normalizedKind(kind)}|${String(name ?? "").normalize("NFKC").trim()}`;
  }

  function safeAssetPath(value) {
    const assetPath = String(value || "");
    return Boolean(assetPath)
      && !assetPath.startsWith("/")
      && !assetPath.startsWith("data:")
      && !assetPath.includes("\\")
      && !assetPath.includes("..")
      && /\.(?:png|jpe?g|webp|avif|svg)$/i.test(assetPath);
  }

  function isRejectedPresentationAsset(assetPath) {
    const path = String(assetPath ?? "");
    // Login-layer AVIFs are compositing inputs, not finished reward artwork.
    // Treat them exactly like generated cards even when an old registry or a
    // restored browser cache still points to one. Otherwise a player can see
    // grass, a bare sky, or another incomplete scene as a warehouse reward.
    return SYNTHESIZED_PRESENTATION_ASSET_PATHS.has(path)
      || /^collectibles\/local\/.+\.svg$/i.test(path)
      || /^collectibles\/local\/client\/loading-[^/]+\.avif$/i.test(path);
  }

  function assetVersion(value) {
    const hash = String(value || "").trim().toLowerCase();
    // The audit writes a SHA-256 for every approved local asset.  Only accept
    // a real hash here so a hand-edited registry cannot inject a query string.
    return /^[a-f0-9]{64}$/.test(hash) ? hash.slice(0, 16) : "";
  }

  function hasVerifiedAsset(entry) {
    return Boolean(entry)
      && typeof entry.localizedName === "string"
      && entry.localizedName.trim().length > 0
      && safeAssetPath(entry.assetPath)
      && Boolean(assetVersion(entry.assetSha256));
  }

  function versionedAssetPath(entry) {
    if (!entry) return "";
    const version = assetVersion(entry.assetSha256);
    return version ? `${entry.assetPath}?v=${version}` : entry.assetPath;
  }

  function normalizedBoxId(boxId) {
    return String(boxId ?? "").trim();
  }

  function canonicalNameFromRewardId(id, kind) {
    const prefix = `${kind}|`;
    const value = String(id ?? "");
    if (!value.startsWith(prefix)) return "";
    return value.slice(prefix.length).normalize("NFKC").trim();
  }

  function typographicAliasName(value) {
    // Historical saves and announcement copy do not consistently preserve
    // curly quotes. Restrict this normalization to quote glyphs: it is safe
    // for item identity and cannot collapse unrelated reward names.
    return String(value ?? "")
      .normalize("NFKC")
      .replace(/[\u2018\u2019\u201b\u2032]/g, "'")
      .replace(/[\u201c\u201d\u201e]/g, '"')
      .replace(/\s+/g, " ")
      .trim();
  }

  function addDisplayAlias(index, kind, alias, canonicalName) {
    const normalizedAlias = String(alias ?? "").normalize("NFKC").trim();
    const normalizedCanonicalName = String(canonicalName ?? "").normalize("NFKC").trim();
    if (!normalizedAlias || !normalizedCanonicalName || normalizedAlias === normalizedCanonicalName) return;

    const key = rewardId(kind, normalizedAlias);
    if (!index.has(key)) {
      index.set(key, normalizedCanonicalName);
      return;
    }
    // A localized label may describe more than one reward. Historical saves
    // may only use it as an alias when it identifies exactly one original
    // reward within the same type; otherwise fail closed and show archive art.
    if (index.get(key) !== normalizedCanonicalName) index.set(key, null);
  }

  function addTypographicAlias(index, kind, canonicalName) {
    addDisplayAlias(index, kind, typographicAliasName(canonicalName), canonicalName);
  }

  function addKeyedRegistryAliases(index, registry) {
    if (!registry || typeof registry !== "object") return;
    for (const rawId of Object.keys(registry)) {
      const separator = String(rawId).indexOf("|");
      if (separator <= 0) continue;
      const kind = normalizedKind(String(rawId).slice(0, separator));
      if (kind === "other" && !String(rawId).startsWith("other|")) continue;
      const canonicalName = canonicalNameFromRewardId(rawId, kind);
      if (canonicalName) addTypographicAlias(index, kind, canonicalName);
    }
  }

  function addFlatRegistryAliases(index, kind, registry) {
    if (!registry || typeof registry !== "object") return;
    for (const canonicalName of Object.keys(registry)) addTypographicAlias(index, kind, canonicalName);
  }

  function buildDisplayNameAliases() {
    const aliases = new Map();
    const verifiedEntries = window.VERIFIED_REWARD_MEDIA?.entries;
    if (verifiedEntries && typeof verifiedEntries === "object") {
      for (const [id, entry] of Object.entries(verifiedEntries)) {
        const kind = normalizedKind(entry?.kind);
        const canonicalName = canonicalNameFromRewardId(id, kind);
        if (canonicalName) addDisplayAlias(aliases, kind, entry?.localizedName, canonicalName);
      }
    }

    const officialNames = window.OFFICIAL_REWARD_NAMES;
    if (officialNames && typeof officialNames === "object") {
      for (const [rawKind, names] of Object.entries(officialNames)) {
        const kind = normalizedKind(rawKind);
        if (!names || typeof names !== "object") continue;
        for (const [canonicalName, localizedName] of Object.entries(names)) {
          addDisplayAlias(aliases, kind, localizedName, canonicalName);
        }
      }
    }

    // These maps cover historical display-only entries which deliberately do
    // not appear in the verified draw registry yet. They must receive the
    // same quote compatibility as verified artwork, otherwise an old save can
    // show a broken thumbnail despite its exact local asset being available.
    addKeyedRegistryAliases(aliases, window.COLLECTIBLE_IMAGE_PATHS);
    addKeyedRegistryAliases(aliases, window.LOCAL_REWARD_PRESENTATION_MEDIA);
    addFlatRegistryAliases(aliases, "vehicle", window.VEHICLE_IMAGE_PATHS);
    addFlatRegistryAliases(aliases, "profile", window.PROFILE_IMAGE_PATHS);
    return aliases;
  }

  const DISPLAY_NAME_ALIASES = buildDisplayNameAliases();

  function canonicalRewardName(name, kind) {
    const itemKind = normalizedKind(kind);
    const itemName = String(name ?? "").normalize("NFKC").trim();
    const alias = DISPLAY_NAME_ALIASES.get(rewardId(itemKind, itemName));
    return typeof alias === "string" ? alias : itemName;
  }

  function boxSpecificEntry(entry, boxId) {
    const selectedBoxId = normalizedBoxId(boxId);
    if (!entry?.boxAssets || typeof entry.boxAssets !== "object") {
      // `requireBoxAsset` is a fail-closed contract. A malformed or stale
      // registry must not make a box-bound reward fall back to generic art.
      return entry?.requireBoxAsset ? null : entry;
    }
    const boxAsset = entry.boxAssets[selectedBoxId];
    if (!boxAsset || !safeAssetPath(boxAsset.assetPath) || !assetVersion(boxAsset.assetSha256)) {
      // A seasonal image must never borrow a thumbnail from another box.
      // This also protects records restored from old saves that lack boxId.
      return entry.requireBoxAsset ? null : entry;
    }

    // The registry generator only emits box assets after audit validation.
    // Retain the reward metadata while selecting the exact official artwork
    // published for this box, rather than borrowing art from another season.
    return {
      ...entry,
      assetPath: boxAsset.assetPath,
      assetSha256: boxAsset.assetSha256
    };
  }

  function verifiedEntry(name, kind, boxId) {
    const itemKind = normalizedKind(kind);
    const entry = window.VERIFIED_REWARD_MEDIA?.entries?.[rewardId(itemKind, canonicalRewardName(name, itemKind))];
    if (entry?.kind !== itemKind || !hasVerifiedAsset(entry) || isRejectedPresentationAsset(entry.assetPath)) return null;
    const selectedBoxId = normalizedBoxId(boxId);
    // Pool memberships are part of the verification record. A caller with a
    // concrete box must not borrow a globally valid image from another season.
    if (selectedBoxId && (!Array.isArray(entry.boxIds) || !entry.boxIds.includes(selectedBoxId))) return null;
    const selected = boxSpecificEntry(entry, boxId);
    return hasVerifiedAsset(selected) && !isRejectedPresentationAsset(selected.assetPath) ? selected : null;
  }

  // The verification registry gates *new draws*: it needs both a confirmed
  // official Chinese label and traceable source evidence.  Existing player
  // saves predate that audit, however, and many already have a one-to-one
  // client asset in the local mapping tables.  Do not erase those assets just
  // because their announcement evidence is still being catalogued.  This
  // display-only path never substitutes one reward's art for another and is
  // intentionally kept separate from `verifiedEntry`.
  function mappedDisplayEntry(name, kind) {
    const itemKind = normalizedKind(kind);
    const itemName = canonicalRewardName(name, itemKind);
    if (!itemName) return null;

    const id = rewardId(itemKind, itemName);
    const collectiblePath = window.COLLECTIBLE_IMAGE_PATHS?.[id];
    const localPresentation = window.LOCAL_REWARD_PRESENTATION_MEDIA?.[id];
    const localPresentationPath = typeof localPresentation === "string"
      ? localPresentation
      : localPresentation?.assetPath;
    const localPresentationHash = typeof localPresentation === "object"
      ? String(localPresentation?.assetSha256 || "")
      : "";
    const assetPath = itemKind === "vehicle"
      ? window.VEHICLE_IMAGE_PATHS?.[itemName]
      : itemKind === "profile"
        ? window.PROFILE_IMAGE_PATHS?.[itemName] || collectiblePath
        : collectiblePath || (isRejectedPresentationAsset(localPresentationPath) ? "" : localPresentationPath);
    if (!safeAssetPath(assetPath)) return null;

    const localizedName = String(window.OFFICIAL_REWARD_NAMES?.[itemKind]?.[itemName] || itemName).trim();
    // A legacy save may carry a concrete box id that predates the current
    // pool membership audit. If the display-only mapping points at the exact
    // same verified raster as the global registry, retain its hash so cache
    // busting stays deterministic instead of falling back to a generic date
    // version. Do not borrow a hash when the paths differ.
    const verified = window.VERIFIED_REWARD_MEDIA?.entries?.[id];
    const verifiedHash = verified && verified.assetPath === assetPath
      ? String(verified.assetSha256 || "")
      : "";
    return {
      kind: itemKind,
      localizedName,
      assetPath: String(assetPath),
      assetSha256: /^[a-f0-9]{64}$/i.test(verifiedHash)
        ? verifiedHash
        : assetPath === localPresentationPath && /^[a-f0-9]{64}$/i.test(localPresentationHash)
          ? localPresentationHash
          : ""
    };
  }

  function displayEntry(name, kind, boxId) {
    return verifiedEntry(name, kind, boxId) || mappedDisplayEntry(name, kind);
  }

  function hasDedicatedImage(name, kind, boxId) {
    return Boolean(verifiedEntry(name, kind, boxId) || mappedDisplayEntry(name, kind));
  }

  function isVerifiedReward(name, kind, boxId) {
    return Boolean(verifiedEntry(name, kind, boxId));
  }

  function localizedVehicleName(name, boxId) {
    return displayEntry(name, "vehicle", boxId)?.localizedName || String(name || "");
  }

  function localizedItemName(name, kind, boxId) {
    return displayEntry(name, kind, boxId)?.localizedName || String(name || "");
  }

  function collectibleImage(name, kind, boxId) {
    return versionedAssetPath(verifiedEntry(name, kind, boxId));
  }

  function rewardImage(name, kind, boxId) {
    return versionedAssetPath(verifiedEntry(name, kind, boxId));
  }

  function displayImage(name, kind, boxId) {
    const entry = displayEntry(name, kind, boxId);
    if (!entry) return "";
    // Legacy direct mappings predate the hash registry.  Their paths are
    // local, static and one-to-one, so version them with the display catalog
    // version rather than pretending they have verified source hashes.
    return entry.assetSha256
      ? versionedAssetPath(entry)
      : `${entry.assetPath}?v=display-media-20260815`;
  }

  function variantArtworkKey(name, kind, boxId) {
    const itemKind = normalizedKind(kind);
    const id = rewardId(itemKind, canonicalRewardName(name, itemKind));
    const entry = window.VERIFIED_REWARD_MEDIA?.entries?.[id];
    return entry?.boxAssets ? displayEntry(name, itemKind, boxId)?.assetPath || "" : "";
  }

  function canPresentReward(name, kind) {
    const itemKind = normalizedKind(kind);
    if (!String(name ?? "").normalize("NFKC").trim() || !SUPPORTED_KINDS.has(itemKind)) return false;
    return hasDedicatedImage(name, itemKind);
  }

  window.REWARD_CATALOG = Object.freeze({
    canPresentReward,
    collectibleImage,
    displayEntry,
    displayImage,
    variantArtworkKey,
    hasDedicatedImage,
    isVerifiedReward,
    hasVerifiedAsset,
    localizedItemName,
    localizedVehicleName,
    normalizedBoxId,
    canonicalRewardName,
    rewardId,
    rewardImage,
    verifiedEntry,
    versionedAssetPath
  });
})();
