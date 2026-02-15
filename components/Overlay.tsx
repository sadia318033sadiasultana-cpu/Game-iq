import React, { useState, useEffect } from 'react';
import { Brain, Zap, Trophy, Lock, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { PuzzleData, GameState } from '../types';

interface OverlayProps {
  gameState: GameState;
  currentPuzzle: PuzzleData | null;
  loading: boolean;
  onAnswerSubmit: (index: number) => void;
  onReset: () => void;
  onClosePuzzle: () => void;
}

export const Overlay: React.FC<OverlayProps> = ({ 
  gameState, 
  currentPuzzle, 
  loading, 
  onAnswerSubmit, 
  onReset,
  onClosePuzzle
}) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  // Reset local state when puzzle changes
  useEffect(() => {
    setSelectedOption(null);
    setShowResult(false);
    setIsCorrect(false);
  }, [currentPuzzle]);

  const handleOptionClick = (index: number) => {
    if (showResult) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null || !currentPuzzle) return;
    
    const correct = selectedOption === currentPuzzle.correctAnswerIndex;
    setIsCorrect(correct);
    setShowResult(true);

    // Delay calling parent submit to show animation/result first
    setTimeout(() => {
       onAnswerSubmit(selectedOption);
    }, 2000);
  };

  // Welcome Screen
  if (gameState.solvedNodes.length === 0 && !currentPuzzle && !loading) {
     return (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 pointer-events-none">
           <div className="bg-black/80 border border-purple-500/50 p-8 rounded-2xl max-w-lg w-full text-center backdrop-blur-md pointer-events-auto shadow-[0_0_50px_rgba(168,85,247,0.3)]">
              <div className="flex justify-center mb-6">
                 <div className="relative">
                    <div className="absolute inset-0 bg-purple-500 blur-xl opacity-50 animate-pulse"></div>
                    <Brain className="w-20 h-20 text-white relative z-10" />
                 </div>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2 font-tech tracking-wider">NEUROCORE</h1>
              <p className="text-purple-300 mb-8 font-sans">Cognitive Enhancement Interface</p>
              
              <div className="space-y-4 text-left text-gray-300 mb-8 bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                <div className="flex items-start gap-3">
                   <Zap className="w-5 h-5 text-yellow-400 mt-1 shrink-0" />
                   <p className="text-sm">Click on the floating nodes to activate a Neural Link.</p>
                </div>
                <div className="flex items-start gap-3">
                   <Brain className="w-5 h-5 text-blue-400 mt-1 shrink-0" />
                   <p className="text-sm">Solve the AI-generated logic puzzles to stabilize the core.</p>
                </div>
                <div className="flex items-start gap-3">
                   <Trophy className="w-5 h-5 text-green-400 mt-1 shrink-0" />
                   <p className="text-sm">Increase your IQ score by maintaining a streak.</p>
                </div>
              </div>

              <p className="text-white/60 text-sm animate-pulse">Click on any Node to Begin...</p>
           </div>
        </div>
     );
  }

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-6">
      
      {/* HUD Header */}
      <div className="flex justify-between items-start">
        <div className="bg-black/40 backdrop-blur-md border-l-4 border-purple-500 p-4 rounded-r-lg pointer-events-auto">
          <h2 className="text-purple-400 text-xs uppercase tracking-widest font-bold mb-1">Cortex Status</h2>
          <div className="flex items-center gap-4">
             <div>
                <span className="text-gray-400 text-xs block">IQ SCORE</span>
                <span className="text-3xl font-tech text-white">{100 + gameState.score * 5}</span>
             </div>
             <div className="h-8 w-px bg-white/20"></div>
             <div>
                <span className="text-gray-400 text-xs block">STREAK</span>
                <span className="text-xl font-tech text-yellow-400 flex items-center gap-1">
                   {gameState.streak} <Zap className="w-4 h-4 fill-yellow-400" />
                </span>
             </div>
          </div>
        </div>
        
        <div className="bg-black/40 backdrop-blur-md border-r-4 border-blue-500 p-4 rounded-l-lg pointer-events-auto">
          <h2 className="text-blue-400 text-xs uppercase tracking-widest font-bold mb-1">Neural Net</h2>
          <div className="text-right">
             <span className="text-3xl font-tech text-white">{gameState.solvedNodes.length}</span>
             <span className="text-gray-400 text-sm"> / 12 NODES</span>
          </div>
        </div>
      </div>

      {/* Puzzle Modal */}
      {currentPuzzle && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto bg-black/60 backdrop-blur-sm transition-all duration-300">
          <div className="bg-gray-900 border border-gray-700 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="bg-gray-800 p-4 flex justify-between items-center border-b border-gray-700">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  currentPuzzle.difficulty === 'Easy' ? 'bg-green-900 text-green-400' :
                  currentPuzzle.difficulty === 'Medium' ? 'bg-yellow-900 text-yellow-400' :
                  'bg-red-900 text-red-400'
                }`}>
                  {currentPuzzle.difficulty}
                </span>
                <span className="text-gray-400 text-sm uppercase tracking-wider">{currentPuzzle.category}</span>
              </div>
              <button onClick={onClosePuzzle} className="text-gray-400 hover:text-white transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar">
              <h3 className="text-2xl text-white font-medium leading-relaxed mb-8">
                {currentPuzzle.question}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentPuzzle.options.map((option, idx) => {
                  let btnClass = "bg-gray-800 hover:bg-gray-700 border-gray-600 text-gray-200";
                  
                  if (showResult) {
                    if (idx === currentPuzzle.correctAnswerIndex) {
                      btnClass = "bg-green-900/50 border-green-500 text-green-200";
                    } else if (idx === selectedOption && idx !== currentPuzzle.correctAnswerIndex) {
                      btnClass = "bg-red-900/50 border-red-500 text-red-200";
                    } else {
                       btnClass = "bg-gray-800 border-gray-700 text-gray-500 opacity-50";
                    }
                  } else if (selectedOption === idx) {
                    btnClass = "bg-purple-900/50 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionClick(idx)}
                      disabled={showResult}
                      className={`p-4 rounded-lg border text-left transition-all duration-200 relative group ${btnClass}`}
                    >
                      <span className="absolute top-4 left-4 text-xs font-bold opacity-50 group-hover:opacity-100">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="block pl-6">{option}</span>
                      
                      {showResult && idx === currentPuzzle.correctAnswerIndex && (
                        <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation / Result */}
              {showResult && (
                 <div className={`mt-6 p-4 rounded-lg border ${isCorrect ? 'bg-green-900/20 border-green-900/50' : 'bg-red-900/20 border-red-900/50'} animate-fade-in-up`}>
                    <h4 className={`text-sm font-bold uppercase mb-2 ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                       {isCorrect ? 'Analysis Correct' : 'Analysis Failed'}
                    </h4>
                    <p className="text-gray-300 text-sm leading-relaxed">
                       {currentPuzzle.explanation}
                    </p>
                 </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-800 p-4 border-t border-gray-700 flex justify-end">
              {!showResult ? (
                 <button 
                   onClick={handleSubmit}
                   disabled={selectedOption === null}
                   className={`px-8 py-3 rounded bg-purple-600 text-white font-bold tracking-wide transition-all ${
                      selectedOption === null ? 'opacity-50 cursor-not-allowed' : 'hover:bg-purple-500 hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]'
                   }`}
                 >
                   VERIFY
                 </button>
              ) : (
                <div className="text-gray-400 text-sm italic">
                   Updating Neural Network...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-[2px] z-50 pointer-events-none">
          <div className="relative">
             <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <Brain className="w-6 h-6 text-purple-300 animate-pulse" />
             </div>
          </div>
          <p className="mt-4 text-purple-300 font-tech tracking-wider animate-pulse">GENERATING LOGIC PUZZLE...</p>
        </div>
      )}

      {/* Game Over / Win State */}
      {gameState.solvedNodes.length === 12 && (
         <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-50 pointer-events-auto">
            <div className="text-center">
               <h1 className="text-6xl font-tech text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500 mb-6">
                  EVOLUTION COMPLETE
               </h1>
               <div className="text-2xl text-white mb-8">
                  Final IQ Score: <span className="text-yellow-400 font-bold">{100 + gameState.score * 5}</span>
               </div>
               <button 
                  onClick={onReset}
                  className="flex items-center gap-2 mx-auto px-8 py-4 bg-white text-black font-bold rounded hover:bg-gray-200 transition-colors"
               >
                  <RotateCcw className="w-5 h-5" /> REBOOT SYSTEM
               </button>
            </div>
         </div>
      )}
    </div>
  );
};
