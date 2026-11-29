"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Modal({ className = "pause-dialog", titleId, onDismiss, children }: {
  className?: string;
  titleId: string;
  onDismiss?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  return (
    <dialog ref={ref} className={className} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      onDismiss?.();
    }} onClick={(event) => {
      if (!onDismiss || event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onDismiss();
    }}>
      {children}
    </dialog>
  );
}
