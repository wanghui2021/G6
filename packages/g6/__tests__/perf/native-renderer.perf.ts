import { Graph } from '@antv/g6';
import type { Test } from 'iperf';

const renderGraph = (count: number): Test => {
  const data = {
    nodes: Array.from({ length: count }, (_, i) => ({
      id: `node-${i}`,
      style: { x: (i % 100) * 16, y: Math.floor(i / 100) * 16 },
    })),
    edges: Array.from({ length: count - 1 }, (_, i) => ({
      id: `edge-${i}`,
      source: `node-${i}`,
      target: `node-${i + 1}`,
    })),
  };

  const test: Test = async ({ container, perf }) => {
    await perf.evaluate(`${count} node graph first render`, async () => {
      container.replaceChildren();

      const graph = new Graph({
        container,
        animation: false,
        data,
        node: {
          type: 'circle',
          style: {
            size: 8,
            labelText: (datum) => datum.id!,
          },
        },
        edge: { type: 'line' },
      });

      await graph.render();
      graph.destroy();
    });
  };

  test.iteration = 3;
  return test;
};

export const nativeRendererGraph1000 = renderGraph(1000);
export const nativeRendererGraph5000 = renderGraph(5000);
