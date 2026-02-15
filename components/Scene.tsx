import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  Stars, 
  Float, 
  Sparkles,
  Text,
  MeshTransmissionMaterial,
  Trail
} from '@react-three/drei';
import * as THREE from 'three';
import { NodeData, NodeStatus } from '../types';

interface SceneProps {
  nodes: NodeData[];
  onNodeClick: (nodeId: string) => void;
  activeNodeId: string | null;
}

// The central glowing core
const NeuroCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.2;
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh ref={meshRef} scale={[2, 2, 2]}>
        <icosahedronGeometry args={[1, 0]} />
        <MeshTransmissionMaterial 
          backside
          samples={16}
          resolution={512}
          transmission={1}
          roughness={0.0}
          thickness={0.5}
          ior={1.5}
          chromaticAberration={1}
          anisotropy={1}
          distortion={0.5}
          distortionScale={0.5}
          temporalDistortion={0.5}
          color="#4f46e5"
          emissive="#2e1065"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      {/* Inner wireframe for complexity */}
      <mesh scale={[1.5, 1.5, 1.5]}>
         <dodecahedronGeometry args={[1, 0]} />
         <meshStandardMaterial 
            color="#a855f7" 
            wireframe 
            emissive="#a855f7" 
            emissiveIntensity={0.5}
            transparent
            opacity={0.3}
         />
      </mesh>
    </Float>
  );
};

interface PuzzleNodeProps {
  position: [number, number, number];
  status: NodeStatus;
  onClick: () => void;
  isActive: boolean;
}

// Interactive Node Sphere
const PuzzleNode: React.FC<PuzzleNodeProps> = ({ 
  position, 
  status, 
  onClick, 
  isActive 
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  // Status colors
  const colorMap = {
    locked: '#64748b', // Slate 500
    active: '#fbbf24', // Amber 400
    solved: '#22c55e', // Green 500
    failed: '#ef4444'  // Red 500
  };

  const emissiveMap = {
    locked: '#0f172a',
    active: '#d97706',
    solved: '#15803d',
    failed: '#991b1b'
  };

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Pulse effect if active or hovered
      const scale = (isActive || hovered) ? 1.2 + Math.sin(state.clock.elapsedTime * 3) * 0.1 : 1;
      meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, scale, 0.1));
      
      if (status === 'solved') {
        meshRef.current.rotation.y += delta;
      }
    }
  });

  return (
    <group position={position}>
      {/* Connection Line to Center */}
      <line>
        <bufferGeometry attach="geometry" onUpdate={geo => {
            geo.setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(-position[0], -position[1], -position[2])])
        }} />
        <lineBasicMaterial attach="material" color={colorMap[status]} transparent opacity={0.3} />
      </line>

      {/* The Node Sphere */}
      <mesh 
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial 
          color={colorMap[status]} 
          emissive={emissiveMap[status]}
          emissiveIntensity={isActive || status === 'solved' ? 2 : 0.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      
      {/* Label/Icon */}
      {(hovered || isActive) && status === 'locked' && (
        <Text 
          position={[0, 0.5, 0]} 
          fontSize={0.2} 
          color="white"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/orbitron/v25/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nygyU.woff"
        >
          ANALYZE
        </Text>
      )}
    </group>
  );
};

export const GameScene: React.FC<SceneProps> = ({ nodes, onNodeClick, activeNodeId }) => {
  return (
    <Canvas className="w-full h-full bg-black">
      <PerspectiveCamera makeDefault position={[0, 0, 8]} />
      <OrbitControls 
        enablePan={false} 
        minDistance={4} 
        maxDistance={12} 
        autoRotate={!activeNodeId} 
        autoRotateSpeed={0.5} 
      />
      
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4f46e5" />
      <spotLight position={[0, 10, 0]} intensity={0.8} angle={0.5} penumbra={1} />

      {/* Environment */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={200} scale={10} size={2} speed={0.4} opacity={0.5} color="#a855f7" />
      
      {/* Game Objects */}
      <NeuroCore />
      
      {nodes.map((node) => (
        <PuzzleNode 
          key={node.id} 
          position={node.position} 
          status={node.status} 
          onClick={() => onNodeClick(node.id)}
          isActive={activeNodeId === node.id}
        />
      ))}
      
    </Canvas>
  );
};