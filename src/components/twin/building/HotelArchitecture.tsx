import { memo, useId } from 'react';
import { Grid } from '@react-three/drei';
import { HOTEL_FLOORS, serviceLevels } from './constants';
import { CoreStructure } from './CoreStructure';
import { FacadeWalls } from './FacadeWalls';
import { FloorShell } from './FloorShell';
import { RoofStructure } from './RoofStructure';
import { SiteGround } from './SiteGround';

export { CoreStructure as HotelFrame, FloorShell, serviceLevels };

export const HotelExterior = memo(function HotelExterior() {
  return (
    <>
      <SiteGround />
      <FacadeWalls />
      <RoofStructure />
    </>
  );
});

export const TechnicalGrid = memo(function TechnicalGrid() {
  const basementY =
    HOTEL_FLOORS.find((floor) => floor.id === 'basement')?.y ?? -3.4;
  return (
    <Grid
      position={[0, basementY - 0.66, 0]}
      infiniteGrid
      cellSize={0.85}
      sectionSize={4.25}
      cellThickness={0.55}
      sectionThickness={0.82}
      fadeDistance={31}
      fadeStrength={1.35}
      cellColor="#afbfcb"
      sectionColor="#879caf"
    />
  );
});

export function ArchitecturalSky() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1400 640"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={`${id}-air`} x2=".11" y2="1">
          <stop stopColor="#8b919e" />
          <stop offset=".48" stopColor="#d5d6d6" />
          <stop offset=".73" stopColor="#afbac9" />
          <stop offset="1" stopColor="#a9b4c7" />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x2="0" y2="1">
          <stop stopColor="#aab7c8" />
          <stop offset="1" stopColor="#bec7d4" />
        </linearGradient>
        <filter
          id={`${id}-cloud`}
          x="-30%"
          y="-55%"
          width="160%"
          height="210%"
        >
          <feGaussianBlur stdDeviation="38" />
        </filter>
        <filter id={`${id}-horizon`}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <path d="M0 0H1400V640H0z" fill={`url(#${id}-air)`} />
      <g filter={`url(#${id}-cloud)`}>
        <path
          d="M-90 220Q62 114 113 138T255 114Q381 39 525 63T645 102Q514 125 447 192T299 225Q187 231 122 289T-60 298Z"
          fill="#f3eee4"
          opacity=".68"
        />
        <path
          d="M-80 15Q115 81 204 46T378 28Q308 42 272 87T142 109Q15 123-66 137Z"
          fill="#778194"
          opacity=".52"
        />
        <path
          d="M882-32Q951 71 1044 55T1182 64q97 44 277-9v124q-90-44-169-10t-203-26Q977 120 942 125T788 86Z"
          fill="#808996"
          opacity=".6"
        />
        <path
          d="M1416 174q-102-45-214 31t-203 61q-108-32-156 23 169 29 303 8t283 5Z"
          fill="#f4f5f2"
          opacity=".76"
        />
      </g>
      <path
        d="M-10 457Q705 444 1410 460V660H-10z"
        fill={`url(#${id}-ground)`}
        filter={`url(#${id}-horizon)`}
      />
    </svg>
  );
}
