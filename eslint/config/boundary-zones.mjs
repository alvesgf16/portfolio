import { readdirSync } from "node:fs";
import path from "node:path";

const sharedComponentFolder = "shared";

// Zones are checked against resolved file paths, so a relative import is
// caught at any depth. `target` folders may not import `from` folders.
const layerZones = [
  {
    target: "./src/content",
    from: ["./src/components", "./src/app"],
    message: "Content is a leaf data layer; do not import UI or app routes.",
  },
  {
    target: "./src/lib",
    from: ["./src/content", "./src/components", "./src/app", "./src/types/ui"],
    message:
      "Lib is a leaf helper layer; do not import content, UI, UI contracts, or app routes.",
  },
  {
    target: "./src/types",
    from: ["./src/lib", "./src/content", "./src/components", "./src/app"],
    message:
      "Types is the lowest leaf layer; do not import lib, content, UI, or app routes.",
  },
  {
    target: "./src/types/domain",
    from: ["./src/types/ui"],
    message: "Domain types must not import UI contracts.",
  },
  {
    target: "./src/components",
    from: ["./src/content", "./src/app"],
    message:
      "Components must not import content or app; app composes and passes props.",
  },
];

export function pathBoundaryZonesFrom(root) {
  return [...layerZones, ...peerImportZonesFrom(componentFoldersIn(root))];
}

function componentFoldersIn(root) {
  const isDirectory = (entry) => entry.isDirectory();
  const toName = (entry) => entry.name;

  return readdirSync(path.join(root, "src/components"), {
    withFileTypes: true,
  })
    .filter(isDirectory)
    .map(toName);
}

function peerImportZonesFrom(componentFolders) {
  const toPeerImportZone = (folder) => ({
    target: `./src/components/${folder}`,
    from: peerFolderPaths(componentFolders, folder),
    message: `Components/${folder} must not import peer feature folders; move shared code to components/${sharedComponentFolder}.`,
  });

  return componentFolders.map(toPeerImportZone);
}

function peerFolderPaths(componentFolders, folder) {
  const hasPeer = (peer) => peer !== folder && peer !== sharedComponentFolder;
  const toPeerPath = (peer) => `./src/components/${peer}`;

  return componentFolders.filter(hasPeer).map(toPeerPath);
}
