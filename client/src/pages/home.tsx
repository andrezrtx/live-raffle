import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, PartyPopper } from "lucide-react";
import { useLatestGiveaway, useJoinGiveaway } from "@/hooks/use-giveaways";
import { useGiveawayWs } from "@/hooks/use-websocket";
import { getIdentity } from "@/lib/identity";
import { ParticipantList } from "@/components/ParticipantList";
import { WinnerReveal } from "@/components/WinnerReveal";
import { GiveawayStatusBadge } from "@/components/GiveawayStatusBadge";

export default function Home() {
  // Initialize WS connection
  useGiveawayWs();
  
  const { data, isLoading } = useLatestGiveaway();
  const joinMutation = useJoinGiveaway();
  const [identity] = useState(() => getIdentity());
  const [hasJoined, setHasJoined] = useState(false);

  // Auto-join logic
  useEffect(() => {
    if (!data?.giveaway || data.giveaway.status !== 'active') return;

    const currentlyJoined = data.participants?.some(p => p.identifier === identity.identifier);
    
    if (currentlyJoined) {
      setHasJoined(true);
      return;
    }

    if (!joinMutation.isPending && !hasJoined) {
      joinMutation.mutate(
        { id: data.giveaway.id, data: identity },
        { 
          onSuccess: () => setHasJoined(true),
          onError: (e) => console.error("Auto-join failed:", e)
        }
      );
    }
  }, [data?.giveaway?.status, data?.giveaway?.id, data?.participants, identity, joinMutation, hasJoined]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const giveaway = data?.giveaway;
  const participants = data?.participants || [];
  const winner = giveaway?.winnerId 
    ? participants.find(p => p.id === giveaway.winnerId)
    : null;

  return (
    <main className="min-h-screen flex flex-col items-center pt-20 pb-10 px-4 md:px-8">
      
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center w-full max-w-4xl mb-12"
      >
        <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-2xl mb-6 border border-white/10">
          <Gift className="w-8 h-8 text-primary mr-3" />
          <h1 className="text-3xl font-display font-black tracking-wider text-white">LIVE RAFFLE</h1>
        </div>
        
        {giveaway ? (
          <>
            <h2 className="text-4xl md:text-6xl font-black font-display text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 mb-6">
              {giveaway.title}
            </h2>
            <GiveawayStatusBadge status={giveaway.status as any} />
          </>
        ) : (
          <div className="glass-card rounded-3xl p-12 text-center max-w-2xl mx-auto mt-12">
            <PartyPopper className="w-16 h-16 text-white/20 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white/80">No Active Giveaway</h2>
            <p className="text-muted-foreground mt-2">Hang tight! The streamer will start a new giveaway soon.</p>
          </div>
        )}
      </motion.div>

      {/* Main Content Area */}
      {giveaway && (
        <div className="w-full flex flex-col items-center gap-8">
          
          {/* Join Notification Banner */}
          <AnimatePresence>
            {giveaway.status === 'active' && hasJoined && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-3 rounded-xl font-semibold flex items-center gap-3 box-shadow-[0_0_15px_rgba(34,197,94,0.2)]"
              >
                <div className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                You are registered as <span className="text-white font-black">{identity.name}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Winner Reveal OR Live List */}
          {giveaway.status === 'completed' && winner ? (
            <WinnerReveal winner={winner} participants={participants} />
          ) : (
            <ParticipantList 
              participants={participants} 
              totalCount={data.totalParticipants || 0} 
            />
          )}

        </div>
      )}
    </main>
  );
}
