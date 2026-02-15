export interface PuzzleData {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'Logic' | 'Math' | 'Pattern' | 'Spatial';
}

export interface GameState {
  score: number;
  streak: number;
  solvedNodes: string[]; // IDs of solved nodes
  isGameOver: boolean;
  level: number;
}

export type NodeStatus = 'locked' | 'active' | 'solved' | 'failed';

export interface NodeData {
  id: string;
  position: [number, number, number];
  status: NodeStatus;
}
