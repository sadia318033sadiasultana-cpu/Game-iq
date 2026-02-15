import React, { useState, useEffect, useCallback } from 'react';
import { GameScene } from './components/Scene';
import { Overlay } from './components/Overlay';
import { generatePuzzle } from './services/geminiService';
import { GameState, NodeData, PuzzleData } from './types';
import * as THREE from 'three';

// Helper to generate node positions on a sphere
const generateNodes = (count: number, radius: number): NodeData[] => {
  const nodes: NodeData[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y); // Radius at y
    const theta = phi * i; // Golden angle increment

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    nodes.push({
      id: `node-${i}`,
      position: [x * radius, y * radius, z * radius],
      status: 'locked'
    });
  }
  return nodes;
};

const INITIAL_STATE: GameState = {
  score: 0,
  streak: 0,
  solvedNodes: [],
  isGameOver: false,
  level: 1
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [nodes, setNodes] = useState<NodeData[]>(() => generateNodes(12, 3)); // 12 nodes, radius 3
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [currentPuzzle, setCurrentPuzzle] = useState<PuzzleData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleNodeClick = useCallback(async (nodeId: string) => {
    // Prevent clicking if already busy or node already solved
    const node = nodes.find(n => n.id === nodeId);
    if (!node || node.status === 'solved' || loading || activeNodeId) return;

    setActiveNodeId(nodeId);
    setLoading(true);

    // Determine difficulty based on current progress
    const difficulty = gameState.streak > 3 ? 'Hard' : gameState.streak > 1 ? 'Medium' : 'Easy';
    
    try {
      const puzzle = await generatePuzzle(difficulty);
      setCurrentPuzzle(puzzle);
      
      // Update node status to active
      setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, status: 'active' } : n));
    } catch (error) {
      console.error("Error starting puzzle:", error);
      setActiveNodeId(null);
    } finally {
      setLoading(false);
    }
  }, [nodes, loading, activeNodeId, gameState.streak]);

  const handleAnswerSubmit = (selectedIndex: number) => {
    if (!currentPuzzle || !activeNodeId) return;

    const isCorrect = selectedIndex === currentPuzzle.correctAnswerIndex;

    // Update Game State
    setGameState(prev => ({
      ...prev,
      score: isCorrect ? prev.score + 10 + (prev.streak * 2) : prev.score,
      streak: isCorrect ? prev.streak + 1 : 0,
      solvedNodes: isCorrect ? [...prev.solvedNodes, activeNodeId] : prev.solvedNodes
    }));

    // Update Node Visuals
    setNodes(prev => prev.map(n => {
      if (n.id === activeNodeId) {
        return { ...n, status: isCorrect ? 'solved' : 'failed' };
      }
      return n;
    }));

    // Reset if failed to allow retry (wait a bit so user sees red), keep solved if solved
    if (!isCorrect) {
       setTimeout(() => {
          setNodes(prev => prev.map(n => n.id === activeNodeId ? { ...n, status: 'locked' } : n));
       }, 2000);
    }

    // Close puzzle modal
    setCurrentPuzzle(null);
    setActiveNodeId(null);
  };

  const handleClosePuzzle = () => {
    // If user closes without answering, reset node
    if (activeNodeId) {
       setNodes(prev => prev.map(n => n.id === activeNodeId ? { ...n, status: 'locked' } : n));
    }
    setCurrentPuzzle(null);
    setActiveNodeId(null);
  };

  const resetGame = () => {
    setGameState(INITIAL_STATE);
    setNodes(generateNodes(12, 3));
    setCurrentPuzzle(null);
    setActiveNodeId(null);
  };

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden select-none">
      <GameScene 
        nodes={nodes} 
        onNodeClick={handleNodeClick}
        activeNodeId={activeNodeId}
      />
      <Overlay 
        gameState={gameState}
        currentPuzzle={currentPuzzle}
        loading={loading}
        onAnswerSubmit={handleAnswerSubmit}
        onReset={resetGame}
        onClosePuzzle={handleClosePuzzle}
      />
    </div>
  );
}
