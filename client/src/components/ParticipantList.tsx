import { motion, AnimatePresence } from "framer-motion";
import { User, Users } from "lucide-react";
import type { Participant } from "@shared/schema";

interface ParticipantListProps {
  participants: Participant[];
  totalCount: number;
}

export function ParticipantList({ participants, totalCount }: ParticipantListProps) {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-bold font-display text-white/90 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Participantes en vivo
        </h3>
        <div className="flex items-center gap-2 bg-primary/20 text-primary border border-primary/30 px-4 py-1.5 rounded-full font-bold">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
          {totalCount} Unido
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 min-h-[300px]">
        {participants.length === 0 ? (
          <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center text-white/40">
            <User className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg">Nadie se ha unido aún</p>
            <p className="text-sm">Esperando al primer valiente...</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <AnimatePresence>
              {participants.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 400, 
                    damping: 25 
                  }}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors cursor-default"
                  data-testid={`badge-participant-${p.id}`}
                >
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse-slow" />
                  {p.name}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
