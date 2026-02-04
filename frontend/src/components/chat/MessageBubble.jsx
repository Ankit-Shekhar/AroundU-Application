
import React, { useEffect, useMemo, useRef, useState } from "react";
import { messageService } from "../../services/message.service";

export default function MessageBubble({ message, currentUserId, currentUserRole, onRemove, onUpdate }) {
	const [busy, setBusy] = useState(false);
	const [menu, setMenu] = useState({ open: false, x: 0, y: 0 });
	const [showHint, setShowHint] = useState(false);
	const hintTimerRef = useRef(null);
	const menuRef = useRef(null);
	const HINT_KEY = "aroundu:rightClickHintShown";
	const isSuperAdmin = useMemo(() => {
		return String(currentUserRole || "") === "superAdmin";
	}, [currentUserRole]);
	const sender = useMemo(() => {
		const senderObj = message?.senderId && typeof message.senderId === "object" ? message.senderId : null;
		const senderId = senderObj?._id || senderObj?.id || message?.senderId || message?.sender || null;
		const name = message?.senderName || senderObj?.name || "";
		const avatar = message?.senderAvatar || senderObj?.avatar || "";
		const initial = String(name || "M").trim().charAt(0).toUpperCase() || "M";
		return { senderId, name, avatar, initial };
	}, [message]);

	const isMe = useMemo(() => {
		if (!currentUserId) return false;
		if (!sender.senderId) return false;
		return String(sender.senderId) === String(currentUserId);
	}, [currentUserId, sender.senderId]);

	const canOpenMenu = isMe || isSuperAdmin;

	const mediaType = String(message?.mediaType || "").toLowerCase();
	const hasMedia = typeof message?.mediaUrl === "string" && message.mediaUrl.length > 0;
	const hasText = typeof message?.text === "string" && message.text.trim().length > 0;
	const isDeletedForEveryone = Boolean(message?.isDeletedForEveryone);

	const canDeleteForEveryone = useMemo(() => {
		if (isDeletedForEveryone) return false;
		if (isSuperAdmin) return true;
		if (!isMe) return false;
		const createdAt = message?.createdAt ? new Date(message.createdAt).getTime() : 0;
		if (!createdAt) return false;
		return Date.now() - createdAt <= 24 * 60 * 60 * 1000;
	}, [isMe, isSuperAdmin, isDeletedForEveryone, message?.createdAt]);

	async function handleDeleteForMe() {
		if (!isMe) return;
		if (busy) return;
		const ok = window.confirm("Delete this message for you?");
		if (!ok) return;
		setBusy(true);
		try {
			await messageService.deleteForMe(message?.id || message?._id);
			onRemove?.(message?.id || message?._id);
		} finally {
			setBusy(false);
			setMenu({ open: false, x: 0, y: 0 });
		}
	}

	async function handleDeleteForEveryone() {
		if (!canDeleteForEveryone) return;
		if (busy) return;
		const ok = window.confirm(
			isSuperAdmin
				? "Delete this message for everyone? (super admin)"
				: "Delete this message for everyone? (within 24 hours)"
		);
		if (!ok) return;
		setBusy(true);
		try {
			const updated = await messageService.deleteForEveryone(message?.id || message?._id);
			onUpdate?.(updated);
		} finally {
			setBusy(false);
			setMenu({ open: false, x: 0, y: 0 });
		}
	}

	function onRightClick(e) {
		if (!canOpenMenu) return;
		e.preventDefault();
		if (busy) return;
		setMenu({ open: true, x: e.clientX, y: e.clientY });
	}

	function onHoverStart() {
		if (!canOpenMenu) return;
		if (menu.open) return;
		try {
			if (window.sessionStorage?.getItem(HINT_KEY) === "1") return;
			window.sessionStorage?.setItem(HINT_KEY, "1");
		} catch {
			// ignore
		}
		if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
		setShowHint(true);
		hintTimerRef.current = setTimeout(() => {
			setShowHint(false);
			hintTimerRef.current = null;
		}, 2000);
	}

	function onHoverEnd() {
		if (hintTimerRef.current) {
			clearTimeout(hintTimerRef.current);
			hintTimerRef.current = null;
		}
		setShowHint(false);
	}

	useEffect(() => {
		if (!menu.open) return;
		const close = () => setMenu({ open: false, x: 0, y: 0 });
		const onPointerDown = (e) => {
			const el = menuRef.current;
			if (!el) return close();
			if (el.contains(e.target)) return;
			close();
		};
		const onKeyDown = (e) => {
			if (e.key === "Escape") close();
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("scroll", close, true);
		window.addEventListener("resize", close);
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("scroll", close, true);
			window.removeEventListener("resize", close);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [menu.open]);

	useEffect(() => {
		if (!menu.open) return;
		setShowHint(false);
	}, [menu.open]);

	return (
		<div className={isMe ? "flex justify-end" : "flex justify-start"}>
			<div className={isMe ? "flex gap-2 max-w-[85%]" : "flex gap-2 max-w-[85%]"}>
				{!isMe ? (
					sender.avatar ? (
						<img
							src={sender.avatar}
							alt=""
							title={sender.name || "Member"}
							className="h-7 w-7 rounded-full object-cover border border-slate-200 flex-shrink-0"
						/>
					) : (
						<div
							title={sender.name || "Member"}
							className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-700 flex-shrink-0"
						>
							{sender.initial}
						</div>
					)
				) : null}

				<div
					className="relative"
					onContextMenu={onRightClick}
					onMouseEnter={onHoverStart}
					onMouseLeave={onHoverEnd}
				>
					{canOpenMenu && showHint && !menu.open ? (
						<div className="pointer-events-none absolute -top-5 right-1 text-[10px] text-slate-500">
							Right-click for options
						</div>
					) : null}
					<div
						className={
							isMe
								? "bg-indigo-600 text-white rounded-2xl rounded-br-md px-3 py-2 shadow-sm"
								: "bg-slate-100 text-slate-900 rounded-2xl rounded-bl-md px-3 py-2 shadow-sm border border-slate-200"
						}
					>
						{isDeletedForEveryone ? (
							<div className={isMe ? "text-sm italic text-white/80" : "text-sm italic text-slate-600"}>
								This message was deleted
							</div>
						) : (
							<>
								{hasText ? <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</div> : null}

								{hasMedia ? (
									<div className={hasText ? "mt-2" : ""}>
										{mediaType === "image" ? (
											<img
												src={message.mediaUrl}
												alt="attachment"
												className="w-full max-w-[320px] rounded-xl border border-slate-200"
											/>
										) : mediaType === "video" ? (
											<video
												src={message.mediaUrl}
												controls
												className="w-full max-w-[320px] rounded-xl border border-slate-200"
											/>
										) : (
											<a
												href={message.mediaUrl}
												target="_blank"
												rel="noreferrer"
												className={isMe ? "underline text-white" : "underline text-slate-700"}
											>
												Open attachment
											</a>
										)}
									</div>
								) : null}

							</>
						)}
					</div>

					{canOpenMenu && menu.open ? (
						<div
							role="menu"
							ref={menuRef}
							className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white shadow-lg p-1"
							style={{ left: menu.x, top: menu.y }}
							onContextMenu={(e) => e.preventDefault()}
						>
							{isMe ? (
								<button
									type="button"
									onClick={handleDeleteForMe}
									disabled={busy}
									className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 disabled:opacity-60"
								>
									Delete for me
								</button>
							) : null}
							<button
								type="button"
								onClick={handleDeleteForEveryone}
								disabled={busy || !canDeleteForEveryone}
								className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 disabled:opacity-60"
								title={!canDeleteForEveryone ? "Only available within 24 hours" : ""}
							>
								Delete for everyone
							</button>
						</div>
					) : null}
				</div>
			</div>
		</div>
	);
}
