import { useState } from "react";
import { Lock, LogOut, Settings, Play, Square, Trophy, RotateCcw, PlusCircle, Users, Activity } from "lucide-react";
import { 
  useLatestGiveaway, 
  useCreateGiveaway, 
  useUpdateGiveawayStatus, 
  useDrawWinner, 
  useResetGiveaway 
} from "@/hooks/use-giveaways";
import {
  getAdminPassword,
  setAdminPassword,
  clearAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin-auth";

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (await verifyAdminPassword(password)) {
        setAdminPassword(password);
        onSuccess();
      } else {
        setError("Contraseña incorrecta");
      }
    } catch (err: any) {
      setError(err.message || "No se pudo verificar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 px-4 flex items-center justify-center">
      <form onSubmit={submit} className="glass-card rounded-2xl p-8 w-full max-w-sm flex flex-col gap-4">
        <div className="flex items-center gap-3 text-xl font-bold font-display">
          <Lock className="text-primary w-6 h-6" />
          Acceso de administrador
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          autoFocus
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary"
          data-testid="input-admin-password"
        />
        {error && <p className="text-sm text-red-400" data-testid="text-admin-error">{error}</p>}
        <button
          type="submit"
          disabled={loading || !password}
          className="px-6 py-3 rounded-xl font-bold bg-primary text-white disabled:opacity-50"
          data-testid="button-admin-login"
        >
          {loading ? "Verificando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}

export default function AdminDashboard() {
  const [authed, setAuthed] = useState(() => getAdminPassword() !== "");
  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;
  return <AdminPanel onLogout={() => { clearAdminPassword(); setAuthed(false); }} />;
}

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const { data, isLoading } = useLatestGiveaway();
  const createMutation = useCreateGiveaway();
  const statusMutation = useUpdateGiveawayStatus();
  const drawMutation = useDrawWinner();
  const resetMutation = useResetGiveaway();

  const [title, setTitle] = useState("");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const giveaway = data?.giveaway;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate({ title });
    setTitle("");
  };

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 md:px-8 max-w-5xl mx-auto flex flex-col gap-8">
      
      <div className="flex items-center gap-4 border-b border-white/10 pb-6">
        <div className="p-3 bg-primary/20 rounded-xl">
          <Settings className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-black text-white">Panel de Streamer</h1>
          <p className="text-muted-foreground">Administra tus sorteos en vivo</p>
        </div>
        <button
          onClick={onLogout}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 text-white/70 hover:bg-white/10"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4" />
          Salir
        </button>
      </div>

      {!giveaway ? (
        <div className="glass-card rounded-2xl p-8 max-w-xl">
          <div className="flex items-center gap-3 mb-6 text-xl font-bold font-display">
            <PlusCircle className="text-primary w-6 h-6" />
            Crear nuevo sorteo
          </div>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-2 font-medium">Nombre del sorteo</label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ej: Teclado mecánico gratis"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                data-testid="input-title"
              />
            </div>
            <button 
              type="submit"
              disabled={createMutation.isPending}
              className="mt-2 px-6 py-3 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50"
              data-testid="button-create"
            >
              {createMutation.isPending ? "Creando..." : "Iniciar sorteo"}
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Current Status Card */}
          <div className="md:col-span-8 glass-card rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-1">Evento activo</h3>
                  <h2 className="text-3xl font-display font-black text-white">{giveaway.title}</h2>
                </div>
                <div className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider
                  ${giveaway.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 
                    giveaway.status === 'completed' ? 'bg-primary/10 text-primary border-primary/30' : 
                    'bg-white/5 text-white/60 border-white/10'}`}
                >
                  {giveaway.status === 'active' ? 'En vivo' : giveaway.status === 'completed' ? 'Completado' : 'En espera'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-accent/20 text-accent rounded-lg">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm text-white/50 font-medium">Participantes</div>
                    <div className="text-2xl font-bold font-display">{data?.totalParticipants || 0}</div>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4">
                  <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm text-white/50 font-medium">Estado</div>
                    <div className="text-lg font-bold font-display capitalize">{giveaway.status === 'active' ? 'En vivo' : giveaway.status === 'completed' ? 'Completado' : 'En espera'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap gap-3 pt-6 border-t border-white/10">
              {giveaway.status === 'idle' && (
                <button 
                  onClick={() => statusMutation.mutate({ id: giveaway.id, status: 'active' })}
                  disabled={statusMutation.isPending}
                  className="flex-1 min-w-[200px] flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-green-500 text-white shadow-lg shadow-green-500/20 hover:bg-green-400 transition-all hover:-translate-y-1 active:translate-y-0"
                  data-testid="button-start"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Iniciar
                </button>
              )}

              {giveaway.status === 'active' && (
                <>
                  <button 
                    onClick={() => statusMutation.mutate({ id: giveaway.id, status: 'paused' })}
                    disabled={statusMutation.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-amber-500 text-white shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all hover:-translate-y-1 active:translate-y-0"
                    data-testid="button-pause"
                  >
                    <Square className="w-5 h-5 fill-current" />
                    Pausar
                  </button>
                  <button 
                    onClick={() => drawMutation.mutate(giveaway.id)}
                    disabled={drawMutation.isPending || (data?.totalParticipants || 0) === 0}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-black text-lg bg-gradient-to-r from-primary to-accent text-white shadow-[0_0_20px_hsla(262,83%,58%,0.4)] hover:shadow-[0_0_30px_hsla(262,83%,58%,0.6)] transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:grayscale"
                    data-testid="button-draw"
                  >
                    <Trophy className="w-6 h-6" />
                    SORTEAR
                  </button>
                </>
              )}

              {giveaway.status === 'paused' && (
                <>
                  <button 
                    onClick={() => statusMutation.mutate({ id: giveaway.id, status: 'active' })}
                    disabled={statusMutation.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-green-500 text-white shadow-lg shadow-green-500/20 hover:bg-green-400 transition-all hover:-translate-y-1 active:translate-y-0"
                    data-testid="button-resume"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    Reanudar
                  </button>
                  <button 
                    onClick={() => drawMutation.mutate(giveaway.id)}
                    disabled={drawMutation.isPending || (data?.totalParticipants || 0) === 0}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-black text-lg bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-50"
                    data-testid="button-draw"
                  >
                    <Trophy className="w-6 h-6" />
                    SORTEAR
                  </button>
                </>
              )}

              {giveaway.status === 'completed' && (
                <button 
                  onClick={() => {
                    if(confirm('¿Estás seguro de que quieres reiniciar este sorteo?')) {
                      resetMutation.mutate(giveaway.id);
                    }
                  }}
                  disabled={resetMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-all"
                  data-testid="button-reset"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reiniciar sorteo
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats/Help Side Panel */}
          <div className="md:col-span-4 flex flex-col gap-6">
             <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold text-white/80 mb-4 flex items-center gap-2">
                   <Activity className="w-4 h-4 text-accent" />
                   Cómo funciona
                </h3>
                <ul className="text-sm space-y-3 text-white/60">
                   <li className="flex gap-2">
                     <span className="text-green-400 font-mono text-xs mt-0.5">●</span>
                     Cuando está activo, los espectadores se unen automáticamente al ingresar.
                   </li>
                   <li className="flex gap-2">
                     <span className="text-amber-400 font-mono text-xs mt-0.5">●</span>
                     Pausa para detener nuevas entradas sin sortear aún.
                   </li>
                   <li className="flex gap-2">
                     <span className="text-primary font-mono text-xs mt-0.5">●</span>
                     Sortear activa la animación de ruleta en vivo para todos.
                   </li>
                </ul>
             </div>
          </div>

        </div>
      )}
    </div>
  );
}
