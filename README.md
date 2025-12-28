# Copy Node Structure

A Figma plugin that exports the structure and properties of selected nodes to JSON format, making it easy to analyze and document design systems.

## Features

- **Complete Node Serialization**: Exports comprehensive node properties including:
  - Basic node information (id, name, type, path, position, size)
  - Visibility and locked state
  - Blend modes, opacity, and effects
  - Fills and strokes with full style details
  - Corner radius (including individual corner radii)
  - Auto-layout settings (layout mode, padding, spacing, alignment)
  - Constraints
  - Typography properties (for text nodes)
  - Component and instance relationships
  - Vector paths (for vector nodes)

- **Hierarchical Structure**: Preserves the full node hierarchy with nested children

- **Clipboard Export**: One-click export to system clipboard as formatted JSON

## Usage

1. Select one or more nodes in Figma
2. Run the "Copy Node Structure" plugin
3. Click "Copy to Clipboard" in the plugin window
4. Paste the JSON anywhere you need it

## Output Format

The plugin exports a JSON object (for single node) or array (for multiple nodes) with the following structure:

```json
{
  "id": "1:2",
  "name": "Button",
  "type": "FRAME",
  "path": "Page / Components / Button",
  "position": { "x": 100, "y": 200 },
  "size": { "width": 120, "height": 40 },
  "properties": {
    "visible": true,
    "locked": false,
    "opacity": 1,
    "blendMode": "NORMAL",
    "isMask": false,
    "effects": [],
    "fills": [...],
    "layoutMode": "HORIZONTAL",
    "itemSpacing": 8,
    "paddingTop": 12,
    "paddingRight": 16,
    "paddingBottom": 12,
    "paddingLeft": 16
  },
  "children": [...]
}
```

## Development

This plugin is built with [Create Figma Plugin](https://yuanqing.github.io/create-figma-plugin/).

### Pre-requisites

- [Node.js](https://nodejs.org) – v18 or later
- [Figma desktop app](https://figma.com/downloads/)

### Build the plugin

```bash
npm run build
```

This generates the `manifest.json` file and creates a `build/` directory with the compiled JavaScript bundles.

### Watch for changes

```bash
npm run watch
```

Automatically rebuilds when source files change.

### Install the plugin in Figma

1. Open a Figma document in the desktop app
2. Press `Cmd+/` (Mac) or `Ctrl+/` (Windows) to open Quick Actions
3. Search for "Import plugin from manifest…"
4. Select the `manifest.json` file from the project root

### Debugging

Use `console.log` statements to debug. Open the developer console by searching for "Open Console" via Quick Actions.

## See also

- [Create Figma Plugin docs](https://yuanqing.github.io/create-figma-plugin/)
- [Figma Plugin API docs](https://figma.com/plugin-docs/)
- [`figma/plugin-samples`](https://github.com/figma/plugin-samples)
