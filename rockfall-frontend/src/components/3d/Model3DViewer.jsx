import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html, PerspectiveCamera, Environment } from '@react-three/drei';
import { useSelector } from 'react-redux';
import { getRiskColor } from '../../utils/riskHelpers';
import * as THREE from 'three';

// ─── Loading Component ───────────────────────────────────────────────────────
const Loader = () => (
  <Html center>
    <div className="flex flex-col items-center gap-2">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent 
        rounded-full animate-spin" />
      <p className="text-sm text-gray-500">Loading 3D Model...</p>
    </div>
  </Html>
);

// ─── Main 3D Mine Model ──────────────────────────────────────────────────────
const MineModel = ({ modelPath }) => {
  const { scene } = useGLTF(modelPath);
  const modelRef = useRef();

  // Auto-rotate animation (optional)
//   useFrame(() => {
//     if (modelRef.current) {
//       modelRef.current.rotation.y += 0.001; // Slow rotation
//     }
//   });

  return (
    <primitive 
      ref={modelRef}
      object={scene} 
      scale={2} 
      position={[0, 0, 0]} 
    />
  );
};



const RiskMarker = ({ position, zone }) => {
  const [clicked, setClicked] = useState(false);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef();
  const color = getRiskColor(zone.riskLevel);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(Date.now() * 0.002) * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => setClicked(!clicked)}
      >
        <sphereGeometry args={[clicked ? 1 : hovered ? 0.8 : 0.6, 32, 32]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={clicked ? 1.5 : hovered ? 1.2 : 0.8}
          transparent
          opacity={0.9}
        />
      </mesh>

      {(hovered || clicked) && (
        <Html distanceFactor={10} position={[0, 1.5, 0]}>
          <div className={`bg-gray-900 text-white px-4 py-3 rounded-lg shadow-xl 
            text-xs border border-gray-700 transition-all
            ${clicked ? 'w-48' : 'whitespace-nowrap'}`}>
            <p className="font-semibold text-sm">{zone.zoneName}</p>
            <p className="text-gray-300 capitalize mt-1">Risk: {zone.riskLevel}</p>
            <p className="text-gray-400">
              Confidence: {(zone.confidenceScore * 100).toFixed(1)}%
            </p>
            {clicked && (
              <>
                <hr className="border-gray-700 my-2" />
                <p className="text-gray-400 text-xs">Type: {zone.zoneType}</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setClicked(false); }}
                  className="mt-2 text-xs bg-blue-600 hover:bg-blue-700 
                    px-2 py-1 rounded w-full transition">
                  Close
                </button>
              </>
            )}
          </div>
        </Html>
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.7, clicked ? 1.5 : 1, 32]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const GroundPlane = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -8, 0]} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial 
        color="#794b29" 
        roughness={0.9}
        metalness={0.1}  
      />
    </mesh>
  );
};
// ─── Main Canvas Component ───────────────────────────────────────────────────
const Model3DViewer = ({ modelPath = '/models/pitmin.glb' }) => {
  const zones = useSelector((state) => state.risk.zones);

 
  const zonePositions = {
    'z1': [1, 2, 5],    // Zone A - North Face
    'z2': [-2, 1, 4],   // Zone B - East Slope
    'z3': [2, 1, -5],   // Zone C - Transport Route
    'z4': [-3, 1, -5],  // Zone D - Restricted
  };

  return (
    <div className="w-full h-full relative bg-gradient-to-b from-gray-900 to-gray-800">
      <Canvas shadows camera={{ position: [20, 15, 20], fov: 50 }}>
         {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />

         <color attach="background" args={['#57b7dd']} />

        {/* Environment (adds realistic reflections) */}
        <Environment preset="sunset" />

         <GroundPlane />

        {/* Camera Controls */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={25}
         maxPolarAngle={Math.PI / 3}
        />

        {/* The 3D Model */}
        <Suspense fallback={<Loader />}>
          <MineModel modelPath={modelPath} />
        </Suspense>

        {/* Risk Zone Markers */}
        {zones.map((zone) => {
          const position = zonePositions[zone._id];
          if (!position) return null;
          return <RiskMarker key={zone._id} position={position} zone={zone} />;
        })}

      
        
      </Canvas>

      {/* 3D Controls Legend */}
      <div className="absolute bottom-4 right-4 bg-gray-900 bg-opacity-90 text-white 
        px-4 py-3 rounded-lg text-xs space-y-1 shadow-xl border border-gray-700">
        <p className="font-semibold text-gray-300 mb-1">🎮 Controls</p>
        <p><span className="text-blue-400">Left Click + Drag:</span> Rotate</p>
        <p><span className="text-blue-400">Right Click + Drag:</span> Pan</p>
        <p><span className="text-blue-400">Scroll:</span> Zoom</p>
      </div>
    </div>
  );
};

// Preload the model for faster loading
useGLTF.preload('/models/pitmin.glb');

export default Model3DViewer;