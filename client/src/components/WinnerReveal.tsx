import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Trophy, Sparkles } from "lucide-react";
import type { Participant } from "@shared/schema";

interface WinnerRevealProps {
  winner: Participant;
  participants: Participant[];
}

export function WinnerReveal({ winner, participants }: WinnerRevealProps) {
  const [currentName, setCurrentName] = useState("...");
  const [isSpinning, setIsSpinning] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSpinning && participants.length > 0) {
      // Rapidly cycle through names for 3 seconds
      interval = setInterval(() => {
        const randomP = participants[Math.floor(Math.random() * participants.length)];
        setCurrentName(randomP?.name || "...");
      }, 75);

      const timeout = setTimeout(() => {
        setIsSpinning(false);
        setCurrentName(winner.name);
        
        // Trigger spectacular confetti
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
          confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#8b5cf6', '#d946ef', '#06b6d4']
          });
          confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#8b5cf6', '#d946ef', '#06b6d4']
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        };
        frame();
      }, 3500);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    } else {
      setCurrentName(winner.name);
    }
  }, [isSpinning, winner, participants]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-3xl mx-auto my-12 relative"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-accent/30 to-primary/30 blur-3xl opacity-50 rounded-full" />
      
      <div className={`glass-card rounded-3xl p-12 text-center relative overflow-hidden transition-all duration-700 ${!isSpinning ? 'border-primary/50 box-glow' : 'border-white/10'}`}>
        
        <AnimatePresence>
          {!isSpinning && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent pointer-events-none" 
            />
          )}
        </AnimatePresence>

        <motion.div 
          animate={isSpinning ? { y: [0, -10, 0] } : { scale: [1, 1.1, 1] }} 
          transition={isSpinning ? { repeat: Infinity, duration: 1 } : { duration: 0.5 }}
          className="inline-flex items-center justify-center p-4 bg-primary/20 rounded-full mb-6"
        >
          {isSpinning ? (
            <Sparkles className="w-10 h-10 text-primary animate-spin" style={{ animationDuration: '3s' }} />
          ) : (
            <Trophy className="w-12 h-12 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />
          )}
        </motion.div>
        
        <h2 className="text-2xl md:text-3xl font-bold text-white/70 mb-4 font-display uppercase tracking-widest">
          {isSpinning ? "Sorteando ganador..." : "¡Ganador revelado!"}
        </h2>
        
        <div className="bg-black/50 border border-white/5 rounded-2xl py-8 px-4 relative overflow-hidden">
          <motion.div
            key={currentName}
            initial={isSpinning ? { y: 20, opacity: 0 } : { scale: 0.8, opacity: 0 }}
            animate={isSpinning ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 }}
            exit={isSpinning ? { y: -20, opacity: 0 } : undefined}
            transition={{ duration: 0.15 }}
            className={`text-4xl md:text-6xl font-black font-display tracking-tight ${
              !isSpinning ? 'text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-300 to-accent text-glow' : 'text-white'
            }`}
          >
            {currentName}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
