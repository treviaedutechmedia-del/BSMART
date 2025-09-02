import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  Sparkles,
  Star,
  Trophy,
  BookOpen,
  Flame,
  Shield,
  Coins,
  Play,
  Crown,
  Gift,
  Globe,
  BadgeCheck,
  Activity,
  Settings,
  Lock,
  CheckCircle2,
  Zap,
} from "lucide-react";

/**
 * Full single-file React preview: Gamified Learning App
 * - Drop into a Next.js / React project with Tailwind + shadcn/ui + framer-motion
 * - No external assets required (confetti uses canvas, sounds use WebAudio)
 * - Replace or adapt backend hooks where indicated
 */

// ---------- Demo Data ---------- //
const demoCourses = [
  { id: "math-101", title: "Math Quest 101", audience: "kids", color: "from-pink-500 to-yellow-400", xp: 450, level: 3, lessons: 24, completed: 12 },
  { id: "sci-lab", title: "Science Lab", audience: "kids", color: "from-green-400 to-emerald-600", xp: 760, level: 5, lessons: 40, completed: 26 },
  { id: "eng-adv", title: "English Mastery", audience: "adults", color: "from-indigo-500 to-sky-500", xp: 1280, level: 7, lessons: 60, completed: 32 },
];

const quests = [
  { id: "q1", title: "Daily Warm‑Up", xp: 20, audience: "all" },
  { id: "q2", title: "Complete 1 Lesson", xp: 50, audience: "all" },
  { id: "q3", title: "Score 90%+ Quiz", xp: 80, audience: "all" },
  { id: "q4", title: "Help a Friend", xp: 40, audience: "kids" },
];

const initialLeaderboard = [
  { name: "Aarav", xp: 4200 },
  { name: "Meera", xp: 3980 },
  { name: "Zara", xp: 3600 },
  { name: "Ravi", xp: 3300 },
  { name: "Fatima", xp: 3200 },
];

// ---------- Utilities ---------- //
const xpForNextLevel = (level: number) => level * 250 + 200;

function gradientRing(level: number) {
  const rings = [
    "bg-gradient-to-br from-pink-500 to-yellow-400",
    "bg-gradient-to-br from-indigo-500 to-sky-500",
    "bg-gradient-to-br from-green-400 to-emerald-600",
    "bg-gradient-to-br from-orange-400 to-red-500",
  ];
  return rings[level % rings.length];
}

// ---------- Simple sound (WebAudio) ---------- //
function useChime() {
  const ctxRef = useRef<AudioContext | null>(null);
  useEffect(() => {
    ctxRef.current = null; // created on-demand
  }, []);
  return (freq = 880, type: OscillatorType = "sine", duration = 0.12) => {
    try {
      if (!ctxRef.current) ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = ctxRef.current!;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.value = 0.0001;
      o.start();
      const now = ctx.currentTime;
      g.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      o.stop(now + duration + 0.02);
    } catch (e) {
      // audio blocked in some browsers until user gesture
    }
  };
}

// ---------- Confetti ---------- //
function ConfettiCanvas({ triggerKey }: { triggerKey: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);
    let pieces: any[] = [];
    function reset() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      pieces = [];
    }
    reset();
    window.addEventListener("resize", reset);

    let frame = 0;
    function spawn() {
      for (let i = 0; i < 80; i++) {
        pieces.push({
          x: w / 2 + (Math.random() - 0.5) * 200,
          y: h / 2 + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * 8,
          vy: Math.random() * -6 - 2,
          size: 6 + Math.random() * 8,
          color: [`#FF6B6B`, `#FFD93D`, `#6BCB77`, `#4D96FF`][Math.floor(Math.random() * 4)],
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.2,
        });
      }
    }

    let running = true;
    spawn();
    function render() {
      if (!running) return;
      frame++;
      ctx.clearRect(0, 0, w, h);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vy += 0.25; // gravity
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
        if (p.y > h + 50) pieces.splice(i, 1);
      }
      if (frame % 6 === 0 && pieces.length < 200) {
        for (let i = 0; i < 6; i++) spawn();
      }
      requestAnimationFrame(render);
    }
    render();
    return () => {
      running = false;
      window.removeEventListener("resize", reset);
    };
  }, [triggerKey]);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50" />;
}

// ---------- UI Components ---------- //
function Header({ audience, onToggleAudience }: { audience: "kids" | "adults"; onToggleAudience: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }} className={`h-14 w-14 rounded-3xl flex items-center justify-center shadow-2xl ${audience === "kids" ? "bg-gradient-to-br from-pink-500 to-yellow-400" : "bg-gradient-to-br from-indigo-500 to-sky-500"}`}>
          <Sparkles className="h-7 w-7 text-white" />
        </motion.div>
        <div>
          <h1 className="text-2xl font-extrabold">B SMART</h1>
          <div className="text-xs text-muted-foreground">Learn • Play • Level Up</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <select className="rounded-xl border p-2 text-sm bg-white">
            <option>English</option>
            <option>हिन्दी</option>
            <option>తెలుగు</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs">Kids</div>
          <Switch checked={audience === "adults"} onCheckedChange={onToggleAudience} />
          <div className="text-xs">Adults</div>
        </div>
        <Button className="rounded-full">Sign in</Button>
      </div>
    </motion.div>
  );
}

function Hero({ onOpenLesson }: { onOpenLesson: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl p-6 bg-white/60 shadow-lg backdrop-blur-sm">
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 text-center md:text-left">
          <motion.h2 className="text-3xl font-bold mb-2" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>Earn XP • Unlock Fun Rewards</motion.h2>
          <p className="text-sm text-muted-foreground">Short lessons, playful quests, and badges that sparkle. Perfect for kids and adults learning together.</p>
          <div className="mt-4 flex justify-center md:justify-start gap-3">
            <Button onClick={onOpenLesson} className="rounded-2xl px-4 py-2 flex items-center gap-2"><Play className="h-4 w-4" />Try Demo Lesson</Button>
            <Button variant="outline" className="rounded-2xl px-4 py-2">Browse Courses</Button>
          </div>
        </div>
        <div className="w-48 h-48 relative">
          <motion.div initial={{ scale: 0.85 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 120 }} className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-300 to-yellow-200 shadow-xl flex items-center justify-center">
            <Trophy className="h-12 w-12 text-white drop-shadow" />
          </motion.div>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="absolute -bottom-6 -right-6 p-2 bg-white rounded-2xl shadow">
            <div className="text-xs text-muted-foreground">Streak</div>
            <div className="text-sm font-semibold">6 🔥</div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function CourseCard({ course, onPlay }: { course: any; onPlay: () => void }) {
  const pct = Math.round((course.completed / course.lessons) * 100);
  return (
    <motion.div whileHover={{ y: -6, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="rounded-2xl overflow-hidden">
      <Card>
        <CardHeader className={`py-4 text-white bg-gradient-to-br ${course.color}`}>
          <CardTitle className="flex items-center justify-between">
            <div>{course.title}</div>
            <Badge className="bg-white/90 text-black">Lvl {course.level}</Badge>
          </CardTitle>
          <CardDescription>{course.lessons} lessons • {course.xp} XP</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-3">
            <div className="text-xs text-muted-foreground flex justify-between"><span>Progress</span><span>{pct}%</span></div>
            <Progress value={pct} />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 rounded-2xl" onClick={onPlay}><Play className="h-4 w-4 mr-2" />Continue</Button>
            <Button variant="outline" className="rounded-2xl">Lessons</Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function QuestList({ audience, onComplete }: { audience: "kids" | "adults"; onComplete: (xp: number) => void }) {
  const items = useMemo(() => quests.filter(q => q.audience === "all" || q.audience === audience), [audience]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Quests</CardTitle>
        <CardDescription>Complete these to earn XP</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {items.map((q) => (
          <motion.div key={q.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center justify-between rounded-xl border p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-200 to-indigo-100 rounded-lg animate-pulse"><Flame className="h-5 w-5" /></div>
              <div>
                <div className="font-medium">{q.title}</div>
                <div className="text-xs text-muted-foreground">+{q.xp} XP</div>
              </div>
            </div>
            <Button variant="ghost" onClick={() => onComplete(q.xp)}>Claim</Button>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}

function Badges({ badges }: { badges: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Badges</CardTitle>
        <CardDescription>Collect shiny badges!</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-4 gap-2">
        {badges.map((b, i) => (
          <motion.div key={b.id} whileHover={{ scale: 1.08 }} className="flex flex-col items-center gap-2 p-3 rounded-xl border">
            <div className={`h-12 w-12 rounded-full ${i % 2 === 0 ? "bg-gradient-to-br from-pink-400 to-yellow-300" : "bg-gradient-to-br from-indigo-400 to-sky-300"} flex items-center justify-center text-white shadow`}>
              <BadgeCheck className="h-6 w-6" />
            </div>
            <div className="text-xs text-center">{b.name}</div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}

function Leaderboard({ list }: { list: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
        <CardDescription>Top learners this week</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <AnimatePresence>
          {list.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex items-center justify-between rounded-xl border p-3">
              <div className="flex items-center gap-3">
                <Avatar><AvatarFallback>{p.name[0]}</AvatarFallback></Avatar>
                <div className="font-medium">{i + 1}. {p.name}</div>
              </div>
              <div className="text-sm text-muted-foreground">{p.xp} XP</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function LessonPlayer({ open, onClose, onComplete }: { open: boolean; onClose: () => void; onComplete: (xp: number, levelUp?: boolean) => void }) {
  const [step, setStep] = useState<"video" | "quiz" | "result">("video");
  const [score, setScore] = useState(0);
  const chime = useChime();

  useEffect(() => {
    if (!open) {
      setStep("video");
      setScore(0);
    }
  }, [open]);

  function submitAnswer(correct: boolean) {
    const points = correct ? 100 : 20;
    setScore(points);
    setStep("result");
    chime(correct ? 1200 : 600, "sine", 0.14);
    setTimeout(() => {
      onComplete(points, correct && Math.random() > 0.7);
    }, 700);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>Lesson: Fun Fractions</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 p-2">
          {step === "video" && (
            <div>
              <div className="aspect-video rounded-lg bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center">Video Placeholder</div>
              <div className="mt-3 flex justify-end">
                <Button onClick={() => setStep("quiz")}>Take Quiz</Button>
              </div>
            </div>
          )}
          {step === "quiz" && (
            <div>
              <div className="font-medium">Q. What is 1/2 + 1/4?</div>
              <div className="grid gap-2 mt-3">
                {["3/4", "2/4", "1/8", "1/2"].map((opt) => (
                  <Button key={opt} variant="outline" onClick={() => submitAnswer(opt === "3/4")}>{opt}</Button>
                ))}
              </div>
            </div>
          )}
          {step === "result" && (
            <div className="text-center">
              <div className="text-2xl font-bold">{score >= 100 ? "Great!" : "Nice Try"}</div>
              <div className="text-sm text-muted-foreground">You earned {score} XP</div>
              <div className="mt-4 flex justify-center gap-2">
                <Button onClick={onClose}>Close</Button>
                <Button variant="outline" onClick={() => { setStep("quiz"); }}>Retry</Button>
              </div>
            </div>
          )}
        </div>
        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}

function Marketplace({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [buying, setBuying] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Rewards Marketplace</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 p-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Pro Subscription</div>
              <div className="text-xs text-muted-foreground">Unlock premium quizzes & reports</div>
            </div>
            <Button onClick={() => { setBuying(true); setTimeout(() => setBuying(false), 900); }}>{buying ? "Processing..." : "Buy • Razorpay"}</Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Badge Pack</div>
              <div className="text-xs text-muted-foreground">Limited edition badges</div>
            </div>
            <Button variant="outline">Redeem 500 XP</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Main App ---------- //
export default function GamifiedLearningApp() {
  const [audience, setAudience] = useState<"kids" | "adults">("kids");
  const [tab, setTab] = useState("dashboard");
  const [openLesson, setOpenLesson] = useState(false);
  const [openMarket, setOpenMarket] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [user, setUser] = useState({ name: "Guest", level: 4, xp: 1120, streak: 6 });
  const [badges, setBadges] = useState([{ id: "b1", name: "Streak Novice" }, { id: "b2", name: "Quiz Ace" }]);
  const [leaderboard, setLeaderboard] = useState(initialLeaderboard);
  const chime = useChime();

  const nextXP = xpForNextLevel(user.level);
  const progress = Math.min(100, Math.round((user.xp % nextXP) / nextXP * 100));

  useEffect(() => {
    // Sync leaderboard with user (local demo)
    setLeaderboard((prev) => {
      const copy = prev.slice();
      copy[4] = { name: user.name || "You", xp: user.xp };
      copy.sort((a, b) => b.xp - a.xp);
      return copy;
    });
  }, [user]);

  function handleComplete(xp: number, levelUp = false) {
    chime(900, "triangle", 0.12);
    setUser((u) => {
      const newXP = u.xp + xp;
      let newLevel = u.level;
      if (newXP >= xpForNextLevel(u.level) + (u.level > 0 ? Math.floor(u.level * 0.5) : 0)) newLevel = u.level + 1;
      return { ...u, xp: newXP, level: newLevel, streak: u.streak + 1 };
    });
    if (Math.random() > 0.6) {
      // award badge sometimes
      const id = `b-${Date.now()}`;
      setBadges((b) => [...b, { id, name: "Sparkle Star" }]);
      setTimeout(() => {
        setConfettiKey(k => k + 1);
        chime(1400, "sine", 0.18);
      }, 250);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header audience={audience} onToggleAudience={() => setAudience(audience === "kids" ? "adults" : "kids")} />
        <Hero onOpenLesson={() => setOpenLesson(true)} />

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="rounded-2xl p-1 bg-white/60">
            <TabsTrigger value="dashboard" className="rounded-xl">Dashboard</TabsTrigger>
            <TabsTrigger value="courses" className="rounded-xl">Courses</TabsTrigger>
            <TabsTrigger value="community" className="rounded-xl">Community</TabsTrigger>
            <TabsTrigger value="settings" className="rounded-xl">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardContent className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Level</div>
                      <div className="text-2xl font-bold">Lvl {user.level}</div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">XP</div>
                      <div className="flex items-center gap-4">
                        <div className={`h-16 w-16 rounded-xl flex items-center justify-center ${gradientRing(user.level)} text-white font-bold`}>{user.level}</div>
                        <div className="flex-1">
                          <div className="text-sm">{user.xp} / {xpForNextLevel(user.level)}</div>
                          <Progress value={progress} />
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Streak</div>
                      <div className="text-xl font-semibold">{user.streak} 🔥</div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid sm:grid-cols-2 gap-4">
                  {demoCourses.filter(c => audience === "kids" ? c.audience !== "adults" : c.audience !== "kids").map((c) => (
                    <CourseCard key={c.id} course={c} onPlay={() => setOpenLesson(true)} />
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <QuestList audience={audience} onComplete={(xp) => handleComplete(xp)} />
                <Badges badges={badges} />
                <Leaderboard list={leaderboard} />
                <Card>
                  <CardHeader>
                    <CardTitle>Rewards</CardTitle>
                    <CardDescription>Use XP to unlock goodies</CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-12 w-12 rounded-xl ${gradientRing(user.level)} flex items-center justify-center text-white`}>🎁</div>
                      <div>
                        <div className="font-medium">You have {user.xp} XP</div>
                        <div className="text-xs text-muted-foreground">Redeem for badges or upgrade</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => setOpenMarket(true)}>Open Marketplace</Button>
                      <Button variant="outline">Go Pro</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="courses" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">All Courses</h3>
              <div className="flex items-center gap-2">
                <Input placeholder="Search" className="w-48" />
                <Button variant="outline">Filter</Button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {demoCourses.map((c) => (
                <CourseCard key={c.id} course={c} onPlay={() => setOpenLesson(true)} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="community" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Study Circles</CardTitle>
                <CardDescription>Join groups, challenge friends</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border p-4">Family Mode — Parental controls and together play</div>
                <div className="rounded-xl border p-4">Study Sprints — Timeboxed group sessions for adults</div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Control what learners see</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium">Parental Controls</div>
                  <div className="text-xs text-muted-foreground">PIN, content filters</div>
                  <Button variant="outline" className="mt-2">Set PIN</Button>
                </div>
                <div>
                  <div className="text-sm font-medium">Learning Goals</div>
                  <div className="text-xs text-muted-foreground">Target XP/week and reminders</div>
                  <Button variant="outline" className="mt-2">Edit Goals</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <LessonPlayer open={openLesson} onClose={() => setOpenLesson(false)} onComplete={(xp, levelUp) => handleComplete(xp, levelUp)} />
        <Marketplace open={openMarket} onOpenChange={setOpenMarket} />
        <ConfettiCanvas triggerKey={confettiKey} />
      </div>
    </div>
  );
}
