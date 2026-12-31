const path = require('node:path');
module.exports = {
  appId: 'org.rootenterprise.ancestral.desktop',
  extraMetadata: { version: require('./game/ancestral-checkpoint.json').version },
  electronVersion: require('./node_modules/electron/package.json').version,
  electronDist: path.join(__dirname, 'node_modules/electron/dist'),
  files: ['main.cjs', 'routes.cjs', 'icon.png', 'package.json'],
  extraResources: [{ from: 'game', to: 'game' }],
  linux: {
    category: 'Game', syncDesktopName: true, icon: 'icon.png',
    executableName: 'ancestral-desktop',
    artifactName: 'Ancestral-${version}-linux-x64.${ext}',
  },
};
