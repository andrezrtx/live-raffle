import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, PartyPopper, Edit2 } from "lucide-react";
import { useLatestGiveaway, useJoinGiveaway } from "@/hooks/use-giveaways";
import { useGiveawayWs } from "@/hooks/use-websocket";
import {
  getIdentity,
  getOrCreateIdentifier,
  setName,
  getName,
} from "@/lib/identity";
import { ParticipantList } from "@/components/ParticipantList";
import { WinnerReveal } from "@/components/WinnerReveal";
import { GiveawayStatusBadge } from "@/components/GiveawayStatusBadge";
import { Button } from "@/components/ui/button";

export default function Home() {
  useGiveawayWs();

  const { data, isLoading } = useLatestGiveaway();
  const joinMutation = useJoinGiveaway();

  const [identifier] = useState(() => getOrCreateIdentifier());
  const [name, setNameState] = useState(() => getName());
  const [hasJoined, setHasJoined] = useState(false);
  const [showNameForm, setShowNameForm] = useState(!name || name.trim() === "");
  const [nameInput, setNameInput] = useState(name);

  const handleSetName = () => {
    if (nameInput.trim()) {
      setName(nameInput);
      setNameState(nameInput);
      setShowNameForm(false);
    }
  };

  // Auto-join when name is set and giveaway is active
  useEffect(() => {
    if (
      !data?.giveaway ||
      data.giveaway.status !== "active" ||
      !name ||
      showNameForm
    )
      return;

    const currentlyJoined = data.participants?.some(
      (p) => p.identifier === identifier,
    );

    if (currentlyJoined) {
      setHasJoined(true);
      return;
    }

    if (!joinMutation.isPending && !hasJoined) {
      joinMutation.mutate(
        { id: data.giveaway.id, data: { identifier, name } },
        {
          onSuccess: () => setHasJoined(true),
          onError: (e) => console.error("Error al unirse:", e),
        },
      );
    }
  }, [
    data?.giveaway?.status,
    data?.giveaway?.id,
    data?.participants,
    identifier,
    name,
    joinMutation,
    hasJoined,
    showNameForm,
  ]);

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
    ? participants.find((p) => p.id === giveaway.winnerId)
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
          <h1 className="text-3xl font-display font-black tracking-wider text-white">
            SORTEO EN VIVO
          </h1>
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
            <h2 className="text-2xl font-bold text-white/80">
              No hay sorteo activo
            </h2>
            <p className="text-muted-foreground mt-2">
              ¡Espera! Pronto iniciará un nuevo sorteo.
            </p>
          </div>
        )}
      </motion.div>

      {/* Main Content Area */}
      {giveaway && (
        <div className="w-full flex flex-col items-center gap-8">
          {/* Name Input Form or Join Banner */}
          <AnimatePresence>
            {showNameForm && giveaway.status === "active" ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="glass-card rounded-2xl p-6 max-w-md w-full border border-primary/30 bg-primary/5"
              >
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Edit2 className="w-5 h-5" />
                  Ingresa tu nombre
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSetName()}
                    placeholder="Tu nombre..."
                    className="flex-1 px-4 py-2 rounded-lg bg-background border border-white/10 text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                    autoFocus
                    data-testid="input-name"
                  />
                  <Button
                    onClick={handleSetName}
                    disabled={!nameInput.trim()}
                    data-testid="button-submit-name"
                  >
                    Unirse
                  </Button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          {/* Join Notification Banner */}
          <AnimatePresence>
            {giveaway.status === "active" && hasJoined && !showNameForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-3 rounded-xl font-semibold flex items-center gap-3 justify-between w-full max-w-2xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                  <span>
                    ¡Estás registrado como{" "}
                    <span className="text-white font-black">{name}</span>!
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowNameForm(true);
                    setNameInput(name);
                  }}
                  className="text-xs hover:text-green-300 transition-colors flex items-center gap-1"
                  data-testid="button-change-name"
                >
                  <Edit2 className="w-3 h-3" />
                  Cambiar
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          ss
          {/* Winner Reveal OR Live List */}
          {giveaway.status === "completed" && winner ? (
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
