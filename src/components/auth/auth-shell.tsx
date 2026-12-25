import { TipButton } from "@/components/landing/hint";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import {
  Experience,
  Brand,
  Mascot,
  Controls,
} from "@/components/landing/experience";

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        d="M21.35 11.1H12v2.99h5.37a4.6 4.6 0 0 1-1.99 3.02v2.5h3.22c1.88-1.73 2.95-4.28 2.95-7.31 0-.41-.04-.81-.1-1.2Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.67 0 4.9-.88 6.53-2.39l-3.22-2.5c-.9.6-2.05.96-3.31.96-2.55 0-4.71-1.72-5.48-4.04H3.2v2.58A9.86 9.86 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.52 14.03a5.9 5.9 0 0 1 0-3.76V7.69H3.2a9.98 9.98 0 0 0 0 8.92l3.32-2.58Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.93c1.45 0 2.76.5 3.79 1.47l2.84-2.84C16.89 2.92 14.67 2 12 2a9.86 9.86 0 0 0-8.8 5.69l3.32 2.58C7.29 7.65 9.45 5.93 12 5.93Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function PasswordInput({ signup = false }: { signup?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="cb-password">
      <Input
        id="password"
        name="password"
        required
        type={visible ? "text" : "password"}
        autoComplete={signup ? "new-password" : "current-password"}
        minLength={signup ? 8 : 1}
        placeholder={signup ? "At least 8 characters" : "Enter your password"}
      />
      <TipButton
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </TipButton>
    </div>
  );
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <Experience auth>
      <div className="cb-sky" />
      <header>
        <Brand />
        <Controls />
      </header>
      <motion.section
        initial={{ y: 22, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="cb-form"
      >
        <Mascot home />
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
        <div className="cb-switch">{footer}</div>
      </motion.section>
    </Experience>
  );
}
