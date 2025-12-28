// ============================================================================
// Types
// ============================================================================

interface SerializedNode {
  id: string;
  name: string;
  type: string;
  path: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  properties: Record<string, unknown>;
  children?: SerializedNode[];
}

// ============================================================================
// Property Extractors
// ============================================================================

/**
 * Base properties available on all SceneNodes
 */
function getBaseProperties(node: SceneNode): Record<string, unknown> {
  return {
    visible: node.visible,
    locked: node.locked,
  };
}

/**
 * Blend-related properties (opacity, blendMode, effects)
 */
function getBlendProperties(node: BlendMixin): Record<string, unknown> {
  return {
    opacity: node.opacity,
    blendMode: node.blendMode,
    isMask: node.isMask,
    effects: JSON.parse(JSON.stringify(node.effects)),
  };
}

/**
 * Geometry properties (fills, strokes)
 */
function getGeometryProperties(node: MinimalFillsMixin & MinimalStrokesMixin): Record<string, unknown> {
  return {
    fills: JSON.parse(JSON.stringify(node.fills)),
    strokes: JSON.parse(JSON.stringify(node.strokes)),
    strokeWeight: 'strokeWeight' in node ? node.strokeWeight : undefined,
    strokeAlign: 'strokeAlign' in node ? node.strokeAlign : undefined,
    strokeCap: 'strokeCap' in node ? (node as GeometryMixin).strokeCap : undefined,
    strokeJoin: 'strokeJoin' in node ? (node as GeometryMixin).strokeJoin : undefined,
  };
}

/**
 * Corner properties
 */
function getCornerProperties(node: CornerMixin | RectangleCornerMixin): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  
  if ('cornerRadius' in node) {
    props.cornerRadius = node.cornerRadius;
  }
  if ('topLeftRadius' in node) {
    props.topLeftRadius = node.topLeftRadius;
    props.topRightRadius = node.topRightRadius;
    props.bottomLeftRadius = node.bottomLeftRadius;
    props.bottomRightRadius = node.bottomRightRadius;
  }
  
  return props;
}

/**
 * Layout properties for auto-layout frames
 */
function getLayoutProperties(node: FrameNode | ComponentNode | InstanceNode): Record<string, unknown> {
  if (node.layoutMode === 'NONE') {
    return { layoutMode: 'NONE' };
  }
  
  return {
    layoutMode: node.layoutMode,
    layoutWrap: node.layoutWrap,
    primaryAxisSizingMode: node.primaryAxisSizingMode,
    counterAxisSizingMode: node.counterAxisSizingMode,
    primaryAxisAlignItems: node.primaryAxisAlignItems,
    counterAxisAlignItems: node.counterAxisAlignItems,
    paddingTop: node.paddingTop,
    paddingRight: node.paddingRight,
    paddingBottom: node.paddingBottom,
    paddingLeft: node.paddingLeft,
    itemSpacing: node.itemSpacing,
    counterAxisSpacing: node.counterAxisSpacing,
  };
}

/**
 * Constraints properties
 */
function getConstraintsProperties(node: ConstraintMixin): Record<string, unknown> {
  return {
    constraints: node.constraints,
  };
}

/**
 * Text-specific properties
 */
function getTextProperties(node: TextNode): Record<string, unknown> {
  return {
    characters: node.characters,
    fontSize: node.fontSize,
    fontName: node.fontName,
    fontWeight: node.fontWeight,
    textAlignHorizontal: node.textAlignHorizontal,
    textAlignVertical: node.textAlignVertical,
    textAutoResize: node.textAutoResize,
    textCase: node.textCase,
    textDecoration: node.textDecoration,
    letterSpacing: node.letterSpacing,
    lineHeight: node.lineHeight,
    paragraphIndent: node.paragraphIndent,
    paragraphSpacing: node.paragraphSpacing,
  };
}

/**
 * Component instance properties
 */
function getInstanceProperties(node: InstanceNode): Record<string, unknown> {
  const mainComponent = node.mainComponent;
  return {
    mainComponentId: mainComponent?.id,
    mainComponentName: mainComponent?.name,
    componentSetName: mainComponent?.parent?.type === 'COMPONENT_SET' 
      ? mainComponent.parent.name 
      : undefined,
  };
}

/**
 * Component properties
 */
function getComponentProperties(node: ComponentNode): Record<string, unknown> {
  return {
    componentSetName: node.parent?.type === 'COMPONENT_SET' 
      ? node.parent.name 
      : undefined,
  };
}

/**
 * Vector properties
 */
function getVectorProperties(node: VectorNode): Record<string, unknown> {
  return {
    vectorPaths: node.vectorPaths,
  };
}

// ============================================================================
// Node Serializer
// ============================================================================

/**
 * Get the full path of a node in the document hierarchy
 */
function getNodePath(node: SceneNode): string {
  const parts: string[] = [node.name];
  let current: BaseNode | null = node.parent;
  
  while (current && current.type !== 'DOCUMENT') {
    if ('name' in current) {
      parts.unshift(current.name);
    }
    current = current.parent;
  }
  
  return parts.join(' / ');
}

/**
 * Safely extract properties, handling any errors
 */
function safeExtract<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

/**
 * Serialize a single node (without children)
 */
function serializeNode(node: SceneNode): SerializedNode {
  const properties: Record<string, unknown> = {
    ...getBaseProperties(node),
  };
  
  // Add properties based on mixins/node type
  if ('opacity' in node) {
    Object.assign(properties, safeExtract(() => getBlendProperties(node as BlendMixin), {}));
  }
  
  if ('fills' in node && 'strokes' in node) {
    Object.assign(properties, safeExtract(() => getGeometryProperties(node as MinimalFillsMixin & MinimalStrokesMixin), {}));
  }
  
  if ('cornerRadius' in node || 'topLeftRadius' in node) {
    Object.assign(properties, safeExtract(() => getCornerProperties(node as CornerMixin), {}));
  }
  
  if ('constraints' in node) {
    Object.assign(properties, safeExtract(() => getConstraintsProperties(node as ConstraintMixin), {}));
  }
  
  // Type-specific properties
  switch (node.type) {
    case 'TEXT':
      Object.assign(properties, safeExtract(() => getTextProperties(node), {}));
      break;
    case 'FRAME':
    case 'COMPONENT':
      Object.assign(properties, safeExtract(() => getLayoutProperties(node), {}));
      if (node.type === 'COMPONENT') {
        Object.assign(properties, safeExtract(() => getComponentProperties(node), {}));
      }
      break;
    case 'INSTANCE':
      Object.assign(properties, safeExtract(() => getLayoutProperties(node), {}));
      Object.assign(properties, safeExtract(() => getInstanceProperties(node), {}));
      break;
    case 'VECTOR':
      Object.assign(properties, safeExtract(() => getVectorProperties(node), {}));
      break;
  }
  
  return {
    id: node.id,
    name: node.name,
    type: node.type,
    path: getNodePath(node),
    position: {
      x: node.x,
      y: node.y,
    },
    size: {
      width: node.width,
      height: node.height,
    },
    properties,
  };
}

/**
 * Recursively serialize a node and all its children
 */
function serializeNodeTree(node: SceneNode): SerializedNode {
  const serialized = serializeNode(node);
  
  // Add children if the node has them
  if ('children' in node && node.children.length > 0) {
    serialized.children = node.children.map(child => serializeNodeTree(child));
  }
  
  return serialized;
}

/**
 * Count total nodes in a serialized tree
 */
function countNodes(node: SerializedNode): number {
  let count = 1;
  if (node.children) {
    for (const child of node.children) {
      count += countNodes(child);
    }
  }
  return count;
}

// ============================================================================
// Main Plugin Entry
// ============================================================================

export default function () {
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.notify('Please select a node first', { error: true });
    figma.closePlugin();
    return;
  }
  
  // Serialize selected node(s)
  const data = selection.length === 1
    ? serializeNodeTree(selection[0])
    : selection.map(node => serializeNodeTree(node));
  
  const jsonString = JSON.stringify(data, null, 2);
  
  const totalNodes = Array.isArray(data) 
    ? data.reduce((sum, node) => sum + countNodes(node), 0)
    : countNodes(data);
  
  // Create minimal HTML for clipboard access
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { margin: 0; padding: 8px; font-family: Inter, sans-serif; font-size: 11px; }
        textarea { width: 100%; height: 60px; font-size: 10px; }
        button { margin-top: 8px; width: 100%; padding: 6px; cursor: pointer; }
      </style>
    </head>
    <body>
      <div>JSON ready. Click to copy:</div>
      <textarea id="copyarea" readonly></textarea>
      <button id="copybtn">Copy to Clipboard</button>
      <script>
        const data = ${JSON.stringify(jsonString)};
        const textarea = document.getElementById('copyarea');
        const btn = document.getElementById('copybtn');
        
        textarea.value = data;
        
        btn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(data);
            parent.postMessage({ pluginMessage: { type: 'success' } }, '*');
          } catch (err) {
            textarea.select();
            document.execCommand('copy');
            parent.postMessage({ pluginMessage: { type: 'success' } }, '*');
          }
        });
        
        // Auto-focus and try to copy
        textarea.focus();
        textarea.select();
      </script>
    </body>
    </html>
  `;
  
  figma.showUI(html, { width: 300, height: 140 });
  
  figma.ui.onmessage = (msg) => {
    if (msg.type === 'success') {
      figma.notify(`Copied ${totalNodes} node(s) to clipboard`);
    } else {
      figma.notify('Failed to copy to clipboard', { error: true });
    }
    figma.closePlugin();
  };
}
