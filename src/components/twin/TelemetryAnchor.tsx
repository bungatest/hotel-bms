import { useMemo, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

export type TelemetryAnchorRefs = {
  stage: RefObject<HTMLDivElement | null>;
  dock: RefObject<HTMLDivElement | null>;
  line: RefObject<SVGPathElement | null>;
};

export function TelemetryAnchor({
  at,
  refs,
}: {
  at: [number, number, number];
  refs: TelemetryAnchorRefs;
}) {
  const projected = useMemo(() => new Vector3(), []);

  useFrame(({ camera, gl, size }) => {
    const { stage, dock, line } = refs;
    if (
      !stage.current ||
      !dock.current ||
      !line.current ||
      !line.current.ownerSVGElement?.getClientRects().length
    ) {
      return;
    }
    const root = stage.current.getBoundingClientRect();
    const canvas = gl.domElement.getBoundingClientRect();
    const panel = dock.current.getBoundingClientRect();
    camera.updateMatrixWorld();
    projected.set(...at).project(camera);
    const x = canvas.left - root.left + ((projected.x + 1) / 2) * size.width;
    const y = canvas.top - root.top + ((1 - projected.y) / 2) * size.height;
    const top = Math.max(
      14,
      Math.min(y - panel.height * 0.44, root.height - panel.height - 14),
    );
    dock.current.style.setProperty('--telemetry-top', `${Math.round(top)}px`);
    if (
      Math.abs(projected.x) > 1 ||
      Math.abs(projected.y) > 1 ||
      Math.abs(projected.z) > 1
    ) {
      line.current.removeAttribute('d');
      return;
    }
    const right = panel.left - root.left;
    const end = top + Math.min(74, panel.height / 2);
    line.current.setAttribute(
      'd',
      `M ${x} ${y} h ${Math.max(0, right - x - 36)} l ${Math.min(24, Math.max(0, right - x - 12))} ${end - y} H ${right}`,
    );
  });

  return null;
}
