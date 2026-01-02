/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  BoltIcon,
  ChartBarIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
  SparklesIcon
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { AssistantMessage, AssistantResponse, BusinessObjective, BusinessProfile } from "@/lib/types";
import { safeJsonParse, uuid } from "@/lib/utils";

type MessageInputState = {
  focusArea: string;
  sentiment: "optimistic" | "neutral" | "concerned";
  signalStrength: number;
};

const LOCAL_STORAGE_KEY = "agentic-business-profile";

const defaultObjectives: BusinessObjective[] = [
  {
    id: uuid(),
    title: "Unlock $250k in new ARR from B2B channel partners",
    description: "Stand up partner program, enable top 5 accounts, and drive co-marketing.",
    timeframe: "90",
    owner: "VP Growth",
    priority: "high",
    progress: 35
  },
  {
    id: uuid(),
    title: "Increase net revenue retention to 115%",
    description: "Deploy expanded success playbooks and health scoring automation.",
    timeframe: "60",
    owner: "Head of CS",
    priority: "medium",
    progress: 48
  },
  {
    id: uuid(),
    title: "Cut onboarding cycle time from 21 to 12 days",
    description: "Automate provisioning, enhance training path, tighten QA.",
    timeframe: "30",
    owner: "Director of Ops",
    priority: "high",
    progress: 62
  }
];

const defaultProfile: BusinessProfile = {
  companyName: "NovaGrid Labs",
  industry: "AI-powered operations platform for distributed retail",
  positioning: "We orchestrate real-time operations for retail brands scaling from 10 to 200+ locations.",
  voice: "Pragmatic, decisive, optimistic, data-forward",
  revenueStage: "growth",
  coreSystems: ["HubSpot", "Salesforce", "Stripe", "NetSuite", "Webflow"],
  objectives: defaultObjectives
};

const defaultMessages: AssistantMessage[] = [
  {
    id: uuid(),
    role: "assistant",
    createdAt: new Date().toISOString(),
    content:
      "I am Atlas, your autonomous operations partner. Tell me the biggest pressure on the business right now and I will orchestrate the response across teams, automations, and KPIs.",
    confidence: 0.95
  }
];

const sentimentOptions: { value: MessageInputState["sentiment"]; label: string; icon: React.ElementType }[] = [
  { value: "optimistic", label: "Momentum", icon: SparklesIcon },
  { value: "neutral", label: "Steady", icon: ShieldCheckIcon },
  { value: "concerned", label: "Risk", icon: MegaphoneIcon }
];

const quickPrompts = [
  "We are missing revenue targets in EMEA. Diagnose root causes and propose a recovery sprint.",
  "Draft a 30/60/90 day scaling plan for the sales pod entering healthcare vertical.",
  "We just lost a strategic customer. Build a churn recovery play including messaging and workflow.",
  "Finance wants levers to protect 65% gross margin as we ramp paid pilots—outline options."
];

export const BusinessControlStudio = () => {
  const [profile, setProfile] = useState<BusinessProfile>(() =>
    safeJsonParse<BusinessProfile>(typeof window === "undefined" ? null : localStorage.getItem(LOCAL_STORAGE_KEY), defaultProfile)
  );
  const [messages, setMessages] = useState<AssistantMessage[]>(defaultMessages);
  const [isProcessing, setIsProcessing] = useState(false);
  const [input, setInput] = useState("");
  const [inputState, setInputState] = useState<MessageInputState>({
    focusArea: "Revenue acceleration",
    sentiment: "neutral",
    signalStrength: 72
  });
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isProcessing]);

  const handleSendMessage = useCallback(
    async (payloadMessage?: string) => {
      if ((!input && !payloadMessage) || isProcessing) return;
      const nextContent = (payloadMessage ?? input).trim();
      if (!nextContent) return;

      const userMessage: AssistantMessage = {
        id: uuid(),
        role: "user",
        createdAt: new Date().toISOString(),
        content: nextContent
      };

      setMessages(prev => [...prev, userMessage]);
      setInput("");
      setIsProcessing(true);

      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMessage],
            profile,
            focusArea: inputState.focusArea,
            sentiment: inputState.sentiment,
            signalStrength: inputState.signalStrength
          })
        });

        if (!response.ok) {
          throw new Error(`Unexpected status ${response.status}`);
        }

        const data = (await response.json()) as AssistantResponse;
        setMessages(prev => [...prev, data.message]);
      } catch (error) {
        console.error("Failed to contact assistant", error);
        const fallback: AssistantMessage = {
          id: uuid(),
          role: "assistant",
          createdAt: new Date().toISOString(),
          content:
            "I could not connect to the autonomous reasoning engine, but here is a rapid contingency plan: Review cash flow, protect top accounts, and focus on a single growth experiment you can ship today.",
          confidence: 0.25
        };
        setMessages(prev => [...prev, fallback]);
      } finally {
        setIsProcessing(false);
      }
    },
    [input, inputState.focusArea, inputState.sentiment, inputState.signalStrength, isProcessing, messages, profile]
  );

  const updateObjective = useCallback(
    (id: string, patch: Partial<BusinessObjective>) => {
      setProfile(prev => ({
        ...prev,
        objectives: prev.objectives.map(objective => (objective.id === id ? { ...objective, ...patch } : objective))
      }));
    },
    []
  );

  const addObjective = useCallback(() => {
    const newObjective: BusinessObjective = {
      id: uuid(),
      title: "Launch a new strategic objective",
      description: "Refine this goal to align with your exec cadence.",
      timeframe: "60",
      owner: "Exec Sponsor",
      priority: "medium",
      progress: 10
    };

    setProfile(prev => ({
      ...prev,
      objectives: [newObjective, ...prev.objectives]
    }));
  }, []);

  const removeSystem = useCallback(
    (system: string) => {
      setProfile(prev => ({
        ...prev,
        coreSystems: prev.coreSystems.filter(item => item !== system)
      }));
    },
    []
  );

  const addSystem = useCallback(
    (system: string) => {
      if (!system) return;
      setProfile(prev => ({
        ...prev,
        coreSystems: Array.from(new Set([...prev.coreSystems, system]))
      }));
    },
    []
  );

  const missionScore = useMemo(() => {
    const priorityWeight = { high: 1, medium: 0.65, low: 0.35 };
    const weightedProgress = profile.objectives.reduce((acc, objective) => {
      const weight = priorityWeight[objective.priority];
      return acc + objective.progress * weight;
    }, 0);
    const maxWeight = profile.objectives.reduce((acc, objective) => acc + priorityWeight[objective.priority], 0) || 1;
    return Math.round(weightedProgress / maxWeight);
  }, [profile.objectives]);

  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,117,255,0.25),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(28,92,245,0.18),transparent_45%)]" />
      </div>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 pb-20">
        <header className="glass-panel relative overflow-hidden rounded-3xl p-10">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex max-w-2xl flex-col gap-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-4 py-2 text-sm font-medium text-brand-700 shadow-inner">
                <SparklesIcon className="h-4 w-4 text-brand-500" />
                Atlas Autonomous Business Command
              </div>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                Operate your company with an agentic chief of staff.
              </h1>
              <p className="text-lg text-slate-700">
                Atlas synthesizes cross-functional signals, builds strategic directives, and drives execution across your business. Feed it the
                latest context and it will own the orchestration.
              </p>
            </div>
            <div className="glass-panel flex w-full max-w-sm flex-col gap-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium uppercase text-slate-600">Mission health</span>
                <span className="text-sm font-semibold text-brand-700">{missionScore}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-gradient-to-r from-brand-400 to-brand-600" style={{ width: `${missionScore}%` }} />
              </div>
              <div className="text-xs text-slate-600">Weighted progress across priority objectives.</div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[26rem_1fr]">
          <section className="glass-panel flex max-h-[calc(100vh-8rem)] flex-col gap-6 overflow-hidden rounded-3xl border border-white/50 p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Operating Canvas</h2>
                <p className="text-sm text-slate-600">This context feeds Atlas so it can drive the business like an embedded operator.</p>
              </div>
              <button
                type="button"
                onClick={addObjective}
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:bg-brand-600"
              >
                <BoltIcon className="h-4 w-4" />
                Add Objective
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto pr-2 scrollbar-thin">
              <ProfileComposer profile={profile} onProfileChange={setProfile} />
              <SystemsManager systems={profile.coreSystems} onAdd={addSystem} onRemove={removeSystem} />
              <ObjectivesBoard objectives={profile.objectives} onUpdate={updateObjective} />
              <InsightToggles inputState={inputState} onInputStateChange={setInputState} />
            </div>
          </section>

          <section className="glass-panel flex max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-3xl border border-white/50">
            <header className="flex items-center justify-between border-b border-white/50 bg-white/70 px-6 py-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-brand-700">
                  <ChatBubbleOvalLeftEllipsisIcon className="h-5 w-5" />
                  Atlas Control Room
                </div>
                <p className="text-sm text-slate-600">
                  Share a challenge or decision. Atlas will orchestrate execution with clear directives and automations.
                </p>
              </div>
              <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold uppercase text-brand-600">
                {isProcessing ? "Synthesizing" : "Standing by"}
              </span>
            </header>
            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-6 pb-20 pt-6 scrollbar-thin">
              {messages.map(message => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isProcessing && <ProcessingIndicator />}
            </div>
            <footer className="relative border-t border-white/50 bg-white/80 px-6 py-5">
              <div className="mb-3 flex flex-wrap gap-2">
                {quickPrompts.map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs text-brand-700 transition hover:bg-brand-100"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1 rounded-2xl border border-brand-200 bg-white p-4 shadow-inner">
                  <textarea
                    value={input}
                    onChange={event => setInput(event.target.value)}
                    placeholder="Highlight a pressure, opportunity, or decision. Atlas will respond with a decisive plan."
                    className="h-20 w-full resize-none bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  disabled={isProcessing || input.trim().length === 0}
                >
                  <ArrowPathIcon className={clsx("h-6 w-6", isProcessing && "animate-spin")} />
                </button>
              </div>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
};

type ProfileComposerProps = {
  profile: BusinessProfile;
  onProfileChange: (next: BusinessProfile) => void;
};

const ProfileComposer = ({ profile, onProfileChange }: ProfileComposerProps) => {
  const update = useCallback(
    (key: keyof BusinessProfile, value: string | BusinessProfile["coreSystems"] | BusinessObjective[]) => {
      onProfileChange({
        ...profile,
        [key]: value
      } as BusinessProfile);
    },
    [onProfileChange, profile]
  );

  return (
    <div className="space-y-4 rounded-2xl border border-white/50 bg-white/60 p-5 shadow-inner">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <AdjustmentsHorizontalIcon className="h-5 w-5 text-brand-500" />
        Strategic identity
      </div>
      <div className="grid grid-cols-1 gap-4">
        <fieldset className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Company</label>
          <input
            value={profile.companyName}
            onChange={event => update("companyName", event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
          />
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Industry & Audience</label>
          <input
            value={profile.industry}
            onChange={event => update("industry", event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
          />
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Positioning statement</label>
          <textarea
            value={profile.positioning}
            onChange={event => update("positioning", event.target.value)}
            className="min-h-[90px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
          />
        </fieldset>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <fieldset className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brand voice</label>
            <input
              value={profile.voice}
              onChange={event => update("voice", event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
            />
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Business stage</label>
            <select
              value={profile.revenueStage}
              onChange={event => update("revenueStage", event.target.value as BusinessProfile["revenueStage"])}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
            >
              <option value="pre-revenue">Pre-Revenue (0-20 customers)</option>
              <option value="early">Early (product-market fit forming)</option>
              <option value="growth">Growth (scaling GTM + ops)</option>
              <option value="scale">Scale (multi-market leadership)</option>
            </select>
          </fieldset>
        </div>
      </div>
    </div>
  );
};

type SystemsManagerProps = {
  systems: string[];
  onAdd: (system: string) => void;
  onRemove: (system: string) => void;
};

const SystemsManager = ({ systems, onAdd, onRemove }: SystemsManagerProps) => {
  const [input, setInput] = useState("");

  return (
    <div className="space-y-4 rounded-2xl border border-white/50 bg-white/60 p-5 shadow-inner">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <BoltIcon className="h-5 w-5 text-brand-500" />
        Connected stack
      </div>
      <div className="flex flex-wrap gap-2">
        {systems.map(system => (
          <span
            key={system}
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs text-brand-700"
          >
            {system}
            <button type="button" onClick={() => onRemove(system)} className="text-brand-500 hover:text-brand-700">
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="Add CRM, billing, analytics..."
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => {
            onAdd(input.trim());
            setInput("");
          }}
          className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
        >
          Link
        </button>
      </div>
    </div>
  );
};

type ObjectivesBoardProps = {
  objectives: BusinessObjective[];
  onUpdate: (id: string, patch: Partial<BusinessObjective>) => void;
};

const priorityChips: Record<BusinessObjective["priority"], string> = {
  high: "bg-red-50 text-red-600 border-red-200",
  medium: "bg-amber-50 text-amber-600 border-amber-200",
  low: "bg-emerald-50 text-emerald-600 border-emerald-200"
};

const ObjectivesBoard = ({ objectives, onUpdate }: ObjectivesBoardProps) => (
  <div className="space-y-4 rounded-2xl border border-white/50 bg-white/60 p-5 shadow-inner">
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <ChartBarIcon className="h-5 w-5 text-brand-500" />
      Boardroom objectives
    </div>
    <div className="space-y-4">
      {objectives.map(objective => (
        <div key={objective.id} className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <input
                value={objective.title}
                onChange={event => onUpdate(objective.id, { title: event.target.value })}
                className="w-full rounded-lg border border-transparent bg-transparent text-sm font-semibold text-slate-900 focus:border-brand-300 focus:outline-none"
              />
              <textarea
                value={objective.description}
                onChange={event => onUpdate(objective.id, { description: event.target.value })}
                className="w-full rounded-lg border border-transparent bg-transparent text-sm text-slate-600 focus:border-brand-300 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className={clsx("rounded-full border px-2 py-1 font-medium", priorityChips[objective.priority])}>
                  {objective.priority.toUpperCase()} priority
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-slate-600">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {objective.timeframe}-day horizon
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-slate-600">
                  <HeartIcon className="h-3.5 w-3.5" />
                  {objective.owner}
                </span>
              </div>
            </div>
            <div className="flex w-full max-w-xs flex-col gap-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 md:text-right">
              <label className="text-[0.65rem] uppercase tracking-widest text-slate-500">Progress</label>
              <input
                type="range"
                min={0}
                max={100}
                value={objective.progress}
                onChange={event => onUpdate(objective.id, { progress: Number(event.target.value) })}
              />
              <span className="text-sm font-semibold text-slate-700">{objective.progress}% momentum</span>
              <div className="flex flex-col gap-1 text-left text-[0.7rem] text-slate-500 md:text-right">
                <label className="font-semibold text-slate-600">Owner</label>
                <input
                  value={objective.owner}
                  onChange={event => onUpdate(objective.id, { owner: event.target.value })}
                  className="rounded-lg border border-transparent bg-white px-2 py-1 text-xs focus:border-brand-300 focus:outline-none"
                />
              </div>
              <select
                value={objective.priority}
                onChange={event => onUpdate(objective.id, { priority: event.target.value as BusinessObjective["priority"] })}
                className="rounded-lg border border-transparent bg-white px-2 py-1 text-xs uppercase tracking-wide text-slate-500 focus:border-brand-300 focus:outline-none"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select
                value={objective.timeframe}
                onChange={event => onUpdate(objective.id, { timeframe: event.target.value as BusinessObjective["timeframe"] })}
                className="rounded-lg border border-transparent bg-white px-2 py-1 text-xs uppercase tracking-wide text-slate-500 focus:border-brand-300 focus:outline-none"
              >
                <option value="30">30 Day</option>
                <option value="60">60 Day</option>
                <option value="90">90 Day</option>
              </select>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

type InsightTogglesProps = {
  inputState: MessageInputState;
  onInputStateChange: (state: MessageInputState) => void;
};

const InsightToggles = ({ inputState, onInputStateChange }: InsightTogglesProps) => (
  <div className="space-y-5 rounded-2xl border border-white/50 bg-white/60 p-5 shadow-inner">
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      <MegaphoneIcon className="h-5 w-5 text-brand-500" />
      Signal weighting
    </div>
    <div className="space-y-4">
      <fieldset className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Primary focus</label>
        <input
          value={inputState.focusArea}
          onChange={event => onInputStateChange({ ...inputState, focusArea: event.target.value })}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none"
        />
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Signal strength</label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            value={inputState.signalStrength}
            onChange={event => onInputStateChange({ ...inputState, signalStrength: Number(event.target.value) })}
            className="flex-1"
          />
          <span className="rounded-lg bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
            {inputState.signalStrength}%
          </span>
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Executive sentiment</label>
        <div className="grid grid-cols-3 gap-2">
          {sentimentOptions.map(option => {
            const active = inputState.sentiment === option.value;
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onInputStateChange({ ...inputState, sentiment: option.value })}
                className={clsx(
                  "flex flex-col items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                  active
                    ? "border-brand-400 bg-brand-50 text-brand-700 shadow-sm"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
                )}
              >
                <Icon className="h-4 w-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  </div>
);

type MessageBubbleProps = {
  message: AssistantMessage;
};

const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isAssistant = message.role === "assistant";

  return (
    <div className={clsx("flex w-full gap-3", isAssistant ? "justify-start" : "justify-end")}>
      {isAssistant && <Avatar seed="atlas" className="bg-brand-500 text-white" />}
      <div
        className={clsx(
          "max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
          isAssistant ? "glass-panel text-slate-800" : "bg-brand-600 text-white"
        )}
      >
        <MarkdownLite content={message.content} />
        <div className="mt-3 flex items-center justify-between text-[0.6rem] uppercase tracking-wide text-slate-400">
          <span>{new Date(message.createdAt ?? Date.now()).toLocaleTimeString()}</span>
          {typeof message.confidence === "number" && (
            <span className="inline-flex items-center gap-1">
              <ShieldCheckIcon className="h-3 w-3" />
              {Math.round(message.confidence * 100)}% confidence
            </span>
          )}
        </div>
      </div>
      {!isAssistant && <Avatar seed="you" className="bg-slate-900 text-white" />}
    </div>
  );
};

const Avatar = ({ seed, className }: { seed: string; className?: string }) => (
  <div className={clsx("flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold uppercase shadow-md", className)}>
    {seed
      .split(" ")
      .map(part => part[0])
      .join("")
      .slice(0, 2)}
  </div>
);

const ProcessingIndicator = () => (
  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.3em] text-slate-400">
    <ArrowPathIcon className="h-4 w-4 animate-spin text-brand-500" />
    Synthesizing playbook
  </div>
);

const MarkdownLite = ({ content }: { content: string }) => {
  const segmented = useMemo(() => {
    const lines = content.split("\n");
    const blocks: { type: "list" | "paragraph"; content: string[] }[] = [];
    let current: { type: "list" | "paragraph"; content: string[] } | null = null;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) {
        if (current) {
          blocks.push(current);
          current = null;
        }
        return;
      }

      const isList = /^[*-]\s/.test(trimmed);
      if (isList) {
        if (!current || current.type !== "list") {
          if (current) blocks.push(current);
          current = { type: "list", content: [] };
        }
        current.content.push(trimmed.replace(/^[-*]\s/, ""));
      } else {
        if (!current || current.type !== "paragraph") {
          if (current) blocks.push(current);
          current = { type: "paragraph", content: [] };
        }
        current.content.push(trimmed);
      }
    });

    if (current) blocks.push(current);
    return blocks;
  }, [content]);

  return (
    <div className="space-y-2">
      {segmented.map((block, index) => {
        if (block.type === "list") {
          return (
            <ul key={`list-${index}`} className="list-disc space-y-1 pl-4 text-left">
              {block.content.map((item, itemIndex) => (
                <li key={`item-${itemIndex}`} className="text-left">
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        return block.content.map((paragraph, paragraphIndex) => (
          <p key={`paragraph-${index}-${paragraphIndex}`} className="text-left">
            {paragraph}
          </p>
        ));
      })}
    </div>
  );
};
