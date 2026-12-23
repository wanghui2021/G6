import type { CanvasConfig as EngineCanvasConfig, IRenderer } from '@antv/g';
import { CanvasEvent, AABB as EngineAABB, Canvas as EngineCanvas } from '@antv/g';
import { Renderer as CanvasRenderer } from '@antv/g-canvas';
import { Plugin as DragNDropPlugin } from '@antv/g-plugin-dragndrop';

type LayerName = 'background' | 'main' | 'label' | 'transient';

export type { Cursor, DisplayObject, IChildNode } from '@antv/g';
export type { EngineCanvasConfig, IRenderer };
export type GraphicsRenderer = IRenderer;
export type GraphicsCanvas = EngineCanvas;
export { CanvasEvent, CanvasRenderer, EngineAABB };

export function createGraphicsCanvas(config: EngineCanvasConfig): GraphicsCanvas {
  return new EngineCanvas(config);
}

export function createGraphicsRenderers(
  renderer: ((layer: LayerName) => IRenderer) | undefined,
  layersName: LayerName[],
) {
  return Object.fromEntries(
    layersName.map((layer) => {
      const instance = renderer?.(layer) || new CanvasRenderer();

      if (instance instanceof CanvasRenderer) {
        instance.setConfig({ enableDirtyRectangleRendering: false });
      }

      if (layer === 'main') {
        instance.registerPlugin(
          new DragNDropPlugin({
            isDocumentDraggable: true,
            isDocumentDroppable: true,
            dragstartDistanceThreshold: 10,
            dragstartTimeThreshold: 100,
          }),
        );
      } else {
        instance.unregisterPlugin(instance.getPlugin('dom-interaction'));
      }

      return [layer, instance];
    }),
  ) as Record<LayerName, GraphicsRenderer>;
}

export function createGraphicsCanvases(
  config: Omit<EngineCanvasConfig, 'renderer' | 'background' | 'cursor'>,
  renderers: Record<LayerName, GraphicsRenderer>,
  background: EngineCanvasConfig['background'],
  enableMultiLayer: boolean | undefined,
  layersName: LayerName[],
) {
  return Object.fromEntries(
    layersName.map((layer) => {
      const canvas = createGraphicsCanvas({
        ...config,
        supportsMutipleCanvasesInOneContainer: enableMultiLayer,
        renderer: renderers[layer],
        background: enableMultiLayer ? (layer === 'background' ? background : undefined) : background,
      });

      return [layer, canvas];
    }),
  ) as Record<LayerName, GraphicsCanvas>;
}
